import {
  collection,
  doc,
  setDoc,
  deleteDoc,
  onSnapshot,
  getDocs,
  writeBatch,
  DocumentData,
  Unsubscribe
} from 'firebase/firestore';
import { db } from '../firebase';

export const COLLECTIONS = {
  FISH_SEEDS: 'fish_seeds',
  SEED_ORDERS: 'seed_orders',
  FEED_PRODUCTS: 'feed_products',
  FEED_ORDERS: 'feed_orders',
  CONSULTATIONS: 'consultations',
  WATER_RECORDS: 'water_records',
  GROUP_WATER_RECORDS: 'group_water_records',
  MARKET_PRICES: 'market_prices',
  MARKET_ARTICLES: 'market_articles',
  WORK_LOGS: 'work_logs',
  FINANCIAL_TRANSACTIONS: 'financial_transactions',
  PRODUCTION_RECORDS: 'production_records',
  EMPLOYEES: 'employees',
  FIXED_ASSETS: 'fixed_assets',
  BUDIDAYA_CYCLES: 'budidaya_cycles',
  BUDIDAYA_TRANSACTIONS: 'budidaya_transactions',
  SECRETARIAT_RECORDS: 'secretariat_records',
  SECRETARIAT_RECAPS: 'secretariat_recaps',
  PAKAN_ALAMI_RECORDS: 'pakan_alami_records',
  PAKAN_BUATAN_RECORDS: 'pakan_buatan_records',
  SPJ_SUB_KEGIATAN: 'spj_sub_kegiatan',
  SOP_RECORDS: 'sop_records',
  APP_SETTINGS: 'app_settings',
} as const;

/**
 * Recursively remove undefined values from objects/arrays so Firestore doesn't throw unsupported field value errors
 */
export function sanitizeForFirestore<T>(data: T): T {
  if (data === undefined) return null as unknown as T;
  if (data === null || typeof data !== 'object') return data;
  if (Array.isArray(data)) {
    return data.map(sanitizeForFirestore) as unknown as T;
  }
  const cleaned: Record<string, any> = {};
  for (const [key, value] of Object.entries(data as Record<string, any>)) {
    if (value !== undefined) {
      cleaned[key] = sanitizeForFirestore(value);
    }
  }
  return cleaned as T;
}

/**
 * Generic save / update document to Firestore
 */
export async function saveDocument<T extends { id: string }>(
  collectionName: string,
  data: T
): Promise<void> {
  try {
    const docRef = doc(db, collectionName, data.id);
    const sanitized = sanitizeForFirestore(data);
    await setDoc(docRef, sanitized, { merge: true });
  } catch (error) {
    console.error(`Error saving to Firestore [${collectionName}/${data.id}]:`, error);
  }
}

/**
 * Generic delete document from Firestore
 */
export async function removeDocument(
  collectionName: string,
  id: string
): Promise<void> {
  try {
    const docRef = doc(db, collectionName, id);
    await deleteDoc(docRef);
  } catch (error) {
    console.error(`Error deleting from Firestore [${collectionName}/${id}]:`, error);
  }
}

/**
 * Realtime subscription to a collection
 */
export function subscribeCollection<T extends { id: string }>(
  collectionName: string,
  callback: (items: T[]) => void,
  defaultItems?: T[]
): Unsubscribe {
  const colRef = collection(db, collectionName);

  return onSnapshot(
    colRef,
    (snapshot) => {
      if (snapshot.empty && defaultItems && defaultItems.length > 0) {
        // Seed default items if collection is completely fresh and empty
        seedCollectionIfEmpty(collectionName, defaultItems);
        callback(defaultItems);
      } else {
        const items = snapshot.docs.map((docSnap) => ({
          ...docSnap.data(),
          id: docSnap.id,
        })) as T[];
        callback(items);
      }
    },
    (error) => {
      console.warn(`Firestore subscription error for [${collectionName}]:`, error);
      if (defaultItems) {
        callback(defaultItems);
      }
    }
  );
}

/**
 * Seed initial data if Firestore collection is empty
 */
export async function seedCollectionIfEmpty<T extends { id: string }>(
  collectionName: string,
  items: T[]
): Promise<void> {
  try {
    const colRef = collection(db, collectionName);
    const snap = await getDocs(colRef);
    if (snap.empty && items.length > 0) {
      const batch = writeBatch(db);
      for (const item of items) {
        const docRef = doc(db, collectionName, item.id);
        const sanitized = sanitizeForFirestore(item);
        batch.set(docRef, sanitized);
      }
      await batch.commit();
      console.info(`Successfully seeded ${items.length} records into Firestore [${collectionName}]`);
    }
  } catch (error) {
    console.error(`Error seeding Firestore collection [${collectionName}]:`, error);
  }
}

/**
 * App Settings persistence
 */
export async function saveAppSetting(key: string, value: string): Promise<void> {
  try {
    const docRef = doc(db, COLLECTIONS.APP_SETTINGS, 'global_config');
    await setDoc(docRef, { [key]: value }, { merge: true });
  } catch (error) {
    console.error('Error saving app settings to Firestore:', error);
  }
}

/**
 * Force write a list of items to a Firestore collection in batches
 */
export async function forceSyncCollection<T extends { id: string }>(
  collectionName: string,
  items: T[]
): Promise<number> {
  if (!items || items.length === 0) return 0;
  
  const CHUNK_SIZE = 400; // Under 500 Firestore batch limit
  let totalSaved = 0;

  for (let i = 0; i < items.length; i += CHUNK_SIZE) {
    const chunk = items.slice(i, i + CHUNK_SIZE);
    const batch = writeBatch(db);
    for (const item of chunk) {
      if (!item.id) continue;
      const docRef = doc(db, collectionName, item.id);
      const sanitized = sanitizeForFirestore(item);
      batch.set(docRef, sanitized, { merge: true });
      totalSaved++;
    }
    await batch.commit();
  }

  return totalSaved;
}

/**
 * Test live connection to Firestore
 */
export async function testFirestoreConnection(): Promise<{ connected: boolean; latencyMs: number; error?: string }> {
  const start = Date.now();
  try {
    const pingRef = doc(db, COLLECTIONS.APP_SETTINGS, 'connectivity_ping');
    await setDoc(pingRef, { lastPing: new Date().toISOString(), status: 'online' }, { merge: true });
    const latency = Date.now() - start;
    return { connected: true, latencyMs: latency };
  } catch (err: any) {
    console.warn('Firestore connection test failed:', err);
    return { connected: false, latencyMs: -1, error: err?.message || 'Connection failed' };
  }
}

/**
 * Fetch document count for each collection directly from Firestore
 */
export async function fetchFirestoreCollectionStats(): Promise<Record<string, number>> {
  const stats: Record<string, number> = {};
  const collectionKeys = Object.values(COLLECTIONS).filter(k => k !== COLLECTIONS.APP_SETTINGS);

  await Promise.allSettled(
    collectionKeys.map(async (colName) => {
      try {
        const colRef = collection(db, colName);
        const snap = await getDocs(colRef);
        stats[colName] = snap.size;
      } catch (err) {
        stats[colName] = 0;
      }
    })
  );

  return stats;
}
