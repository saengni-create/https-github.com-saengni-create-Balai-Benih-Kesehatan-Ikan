/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  UserRole,
  User,
  FishSeed,
  SeedOrder,
  FishHealthConsultation,
  WaterQualityRecord,
  MarketPrice,
  DailyWorkLog,
  FinancialTransaction,
  ProductionRecord,
  Employee,
  FeedProduct,
  FeedOrder,
  MarketArticle,
  GroupWaterRecord,
  FixedAsset,
  BudidayaCycle,
  BudidayaTransaction,
  SecretariatRecord,
  SecretariatRecap,
  PakanAlamiRecord,
  PakanBuatanRecord,
  SpjSubKegiatanRecord,
  SopRecord,
  SopCategory,
} from '../types';
import {
  COLLECTIONS,
  saveDocument,
  removeDocument,
  subscribeCollection,
  saveAppSetting,
  forceSyncCollection,
  testFirestoreConnection,
  fetchFirestoreCollectionStats,
} from '../services/firestoreService';

const logoSaijaan = '/src/assets/images/logo_saijaan_1783736241120.jpg';

interface AppContextType {
  currentUser: User;
  setCurrentUser: (user: User) => void;
  isLoggedIn: boolean;
  setIsLoggedIn: (loggedIn: boolean) => void;
  darkMode: boolean;
  setDarkMode: (dark: boolean) => void;
  isFirebaseReady: boolean;
  
  // Seeds
  seeds: FishSeed[];
  addSeed: (seed: Omit<FishSeed, 'id'>) => void;
  updateSeed: (seed: FishSeed) => void;
  deleteSeed: (id: string) => void;

  // Orders
  orders: SeedOrder[];
  addOrder: (order: Omit<SeedOrder, 'id' | 'createdAt' | 'receiptNumber'>) => SeedOrder;
  updateOrder: (order: SeedOrder) => void;
  deleteOrder: (id: string) => void;

  // Feed Products (Pakan Mandiri)
  feedProducts: FeedProduct[];
  addFeedProduct: (feed: Omit<FeedProduct, 'id'>) => void;
  updateFeedProduct: (feed: FeedProduct) => void;
  deleteFeedProduct: (id: string) => void;

  // Feed Orders
  feedOrders: FeedOrder[];
  addFeedOrder: (order: Omit<FeedOrder, 'id' | 'createdAt' | 'receiptNumber'>) => FeedOrder;
  updateFeedOrder: (order: FeedOrder) => void;
  deleteFeedOrder: (id: string) => void;

  // Consultations
  consultations: FishHealthConsultation[];
  addConsultation: (consultation: Omit<FishHealthConsultation, 'id' | 'createdAt' | 'status'>) => void;
  updateConsultation: (consultation: FishHealthConsultation) => void;
  deleteConsultation: (id: string) => void;

  // Water Quality
  waterRecords: WaterQualityRecord[];
  addWaterRecord: (record: Omit<WaterQualityRecord, 'id' | 'createdAt'>) => void;
  deleteWaterRecord: (id: string) => void;

  // Group Water Quality
  groupWaterRecords: GroupWaterRecord[];
  addGroupWaterRecord: (record: Omit<GroupWaterRecord, 'id' | 'createdAt'>) => void;
  updateGroupWaterRecord: (record: GroupWaterRecord) => void;
  deleteGroupWaterRecord: (id: string) => void;

  // Market Prices
  marketPrices: MarketPrice[];
  updateMarketPrice: (price: MarketPrice) => void;
  addMarketPrice: (price: Omit<MarketPrice, 'id' | 'lastUpdated'>) => void;
  deleteMarketPrice: (id: string) => void;

  // Market Articles (Kilas Berita)
  marketArticles: MarketArticle[];
  addMarketArticle: (article: Omit<MarketArticle, 'id' | 'date'>) => void;
  updateMarketArticle: (article: MarketArticle) => void;
  deleteMarketArticle: (id: string) => void;

  // Daily Work Logs
  workLogs: DailyWorkLog[];
  addWorkLog: (log: Omit<DailyWorkLog, 'id'> | Omit<DailyWorkLog, 'id' | 'date'>) => void;
  updateWorkLog: (log: DailyWorkLog) => void;
  deleteWorkLog: (id: string) => void;

  // Financial Transactions
  transactions: FinancialTransaction[];
  addTransaction: (transaction: Omit<FinancialTransaction, 'id' | 'date' | 'receiptNumber'>) => void;
  deleteTransaction: (id: string) => void;

  // Production Records
  productionRecords: ProductionRecord[];
  addProductionRecord: (record: Omit<ProductionRecord, 'id'>) => void;
  updateProductionRecord: (record: ProductionRecord) => void;
  deleteProductionRecord: (id: string) => void;

  // Employees
  employees: Employee[];
  addEmployee: (employee: Omit<Employee, 'id'>) => void;
  updateEmployee: (employee: Employee) => void;
  deleteEmployee: (id: string) => void;

  // Notification Banner
  notifications: string[];
  addNotification: (message: string) => void;
  clearNotifications: () => void;

  // UPTD Logo
  uptdLogoUrl: string;
  setUptdLogoUrl: (url: string) => void;

  // Login Background Photo
  loginBgUrl: string;
  setLoginBgUrl: (url: string) => void;

  // Fixed Assets
  fixedAssets: FixedAsset[];
  addFixedAsset: (asset: Omit<FixedAsset, 'id'>) => void;
  updateFixedAsset: (asset: FixedAsset) => void;
  deleteFixedAsset: (id: string) => void;

  // Budidaya Operasional
  budidayaCycles: BudidayaCycle[];
  addBudidayaCycle: (cycle: Omit<BudidayaCycle, 'id'> & { id?: string }) => string;
  updateBudidayaCycle: (cycle: BudidayaCycle) => void;
  deleteBudidayaCycle: (id: string) => void;

  budidayaTransactions: BudidayaTransaction[];
  addBudidayaTransaction: (transaction: Omit<BudidayaTransaction, 'id'>) => void;
  updateBudidayaTransaction: (transaction: BudidayaTransaction) => void;
  deleteBudidayaTransaction: (id: string) => void;

  // Laporan Administrasi Kesekretariatan
  secretariatRecords: SecretariatRecord[];
  addSecretariatRecord: (record: Omit<SecretariatRecord, 'id' | 'createdAt'>) => void;
  updateSecretariatRecord: (record: SecretariatRecord) => void;
  deleteSecretariatRecord: (id: string) => void;

  secretariatRecaps: SecretariatRecap[];
  addSecretariatRecap: (recap: Omit<SecretariatRecap, 'id' | 'uploadedAt'>) => void;
  deleteSecretariatRecap: (id: string) => void;

  // Catatan Pakan Alami
  pakanAlamiRecords: PakanAlamiRecord[];
  addPakanAlamiRecord: (record: Omit<PakanAlamiRecord, 'id' | 'createdAt'>) => void;
  updatePakanAlamiRecord: (record: PakanAlamiRecord) => void;
  deletePakanAlamiRecord: (id: string) => void;

  // Catatan Pakan Buatan
  pakanBuatanRecords: PakanBuatanRecord[];
  addPakanBuatanRecord: (record: Omit<PakanBuatanRecord, 'id' | 'createdAt'>) => void;
  updatePakanBuatanRecord: (record: PakanBuatanRecord) => void;
  deletePakanBuatanRecord: (id: string) => void;

  // Laporan SPJ Sub Kegiatan
  spjSubKegiatanRecords: SpjSubKegiatanRecord[];
  addSpjSubKegiatanRecord: (record: Omit<SpjSubKegiatanRecord, 'id' | 'createdAt'>) => void;
  updateSpjSubKegiatanRecord: (record: SpjSubKegiatanRecord) => void;
  deleteSpjSubKegiatanRecord: (id: string) => void;

  // Catatan SOP (Pembenihan, Pembesaran, Pembuatan Pakan Mandiri)
  sopRecords: SopRecord[];
  addSopRecord: (record: Omit<SopRecord, 'id' | 'createdAt'>) => void;
  updateSopRecord: (record: SopRecord) => void;
  deleteSopRecord: (id: string) => void;

  // Firebase Database State & Actions
  firebaseStatus: 'connected' | 'connecting' | 'syncing' | 'error';
  firebaseStats: Record<string, number>;
  syncAllToFirebase: () => Promise<{ success: boolean; totalUploaded: number; error?: string }>;
  fetchFirebaseStats: () => Promise<void>;
  testFirebaseLive: () => Promise<{ connected: boolean; latencyMs: number; error?: string }>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

// Helper to generate receipt numbers
const generateReceiptNumber = (type: 'INV' | 'FIN') => {
  const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `${type}-${dateStr}-${rand}`;
};

const DEFAULT_SEEDS: FishSeed[] = [
  {
    id: 'seed-1',
    name: 'Nila Merah Prima',
    scientificName: 'Oreochromis niloticus',
    size: '3-5 cm',
    stock: 75000,
    pricePerUnit: 350,
    priceMin: 300,
    priceMax: 400,
    image: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?w=500&auto=format&fit=crop&q=60',
    description: 'Benih Nila Merah unggul dengan ketahanan penyakit tinggi and pertumbuhan sangat cepat.',
    category: 'benih',
  },
  {
    id: 'seed-2',
    name: 'Gurame Soang',
    scientificName: 'Osphronemus goramy',
    size: '4-6 cm',
    stock: 22000,
    pricePerUnit: 1200,
    priceMin: 1000,
    priceMax: 1500,
    image: 'https://images.unsplash.com/photo-1522069169874-c58ec4b76be5?w=500&auto=format&fit=crop&q=60',
    description: 'Benih Gurame pilihan, laju makan stabil, cocok untuk kolam tanah maupun terpal.',
    category: 'benih',
  },
  {
    id: 'seed-3',
    name: 'Patin Siam',
    scientificName: 'Pangasianodon hypophthalmus',
    size: '2-3 inch',
    stock: 40000,
    pricePerUnit: 600,
    priceMin: 500,
    priceMax: 700,
    image: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=500&auto=format&fit=crop&q=60',
    description: 'Patin siam dengan FCR rendah and toleransi oksigen rendah yang baik.',
    category: 'benih',
  },
  {
    id: 'seed-4',
    name: 'Lele Sangkuriang',
    scientificName: 'Clarias gariepinus',
    size: '5-7 cm',
    stock: 120000,
    pricePerUnit: 150,
    priceMin: 120,
    priceMax: 180,
    image: 'https://images.unsplash.com/photo-1508249014592-7efc9bd34fdf?w=500&auto=format&fit=crop&q=60',
    description: 'Benih Lele bersertifikasi CPIB (Cara Pembenihan Ikan yang Baik), kuat dan sehat.',
    category: 'benih',
  },
  {
    id: 'seed-5',
    name: 'Bandeng Premium',
    scientificName: 'Chanos chanos',
    size: '3-4 cm',
    stock: 35000,
    pricePerUnit: 250,
    priceMin: 200,
    priceMax: 300,
    image: 'https://images.unsplash.com/photo-1516684732162-798a0062be99?w=500&auto=format&fit=crop&q=60',
    description: 'Nener bandeng pilihan siap tebar untuk kolam payau atau tambak.',
    category: 'payau',
  },
  {
    id: 'seed-py1',
    name: 'Kepiting Bakau Unggul',
    scientificName: 'Scylla serrata',
    size: 'Crablet (1-2 cm)',
    stock: 15000,
    pricePerUnit: 1500,
    priceMin: 1300,
    priceMax: 1800,
    image: 'https://images.unsplash.com/photo-1551244072-5d12893278ab?w=500&auto=format&fit=crop&q=60',
    description: 'Crablet kepiting bakau berkualitas tinggi, gerakan lincah, cangkang bersih, siap tebar di tambak mangrove.',
    category: 'payau'
  },
  {
    id: 'seed-py2',
    name: 'Ikan Kakap Putih (Barramundi)',
    scientificName: 'Lates calcarifer',
    size: '5-7 cm',
    stock: 25000,
    pricePerUnit: 1800,
    priceMin: 1500,
    priceMax: 2000,
    image: 'https://images.unsplash.com/photo-1522069169874-c58ec4b76be5?w=500&auto=format&fit=crop&q=60',
    description: 'Benih Kakap Putih pilihan yang diadaptasi pada salinitas payau, nafsu makan tinggi dan laju tumbuh cepat.',
    category: 'payau'
  },
  {
    id: 'seed-v1',
    name: 'Udang Vaname Post Larva (PL-10)',
    scientificName: 'Litopenaeus vannamei',
    size: 'PL-10',
    stock: 250000,
    pricePerUnit: 45,
    priceMin: 40,
    priceMax: 50,
    image: 'https://images.unsplash.com/photo-1553618551-fba689030290?w=500&auto=format&fit=crop&q=60',
    description: 'Benih Udang Vaname PL-10 bersertifikasi bebas patogen (SPF), sangat aktif dan siap tebar di tambak intensif.',
    category: 'vaname'
  },
  {
    id: 'seed-v2',
    name: 'Udang Vaname Post Larva (PL-12)',
    scientificName: 'Litopenaeus vannamei',
    size: 'PL-12',
    stock: 180000,
    pricePerUnit: 50,
    priceMin: 45,
    priceMax: 60,
    image: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=500&auto=format&fit=crop&q=60',
    description: 'Udang Vaname PL-12 kualitas prima, toleransi salinitas tinggi, tingkat kelangsungan hidup (SR) optimal.',
    category: 'vaname'
  },
  {
    id: 'seed-c1',
    name: 'Nila Merah Konsumsi Segar',
    scientificName: 'Oreochromis niloticus',
    size: '3-4 ekor / kg',
    stock: 3500,
    pricePerUnit: 32000,
    priceMin: 30000,
    priceMax: 35000,
    image: 'https://images.unsplash.com/photo-1534482421-64566f976cfa?w=500&auto=format&fit=crop&q=60',
    description: 'Ikan Nila Merah siap konsumsi dipanen langsung dari kolam UPTD, sehat, daging tebal dan tidak berbau lumpur.',
    category: 'konsumsi'
  },
  {
    id: 'seed-c2',
    name: 'Ikan Patin Konsumsi Segar',
    scientificName: 'Pangasianodon hypophthalmus',
    size: '1-2 ekor / kg',
    stock: 5000,
    pricePerUnit: 24000,
    priceMin: 22000,
    priceMax: 26000,
    image: 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?w=500&auto=format&fit=crop&q=60',
    description: 'Ikan Patin ukuran konsumsi dari kolam air mengalir, tekstur daging lembut dan kaya omega-3.',
    category: 'konsumsi'
  },
  {
    id: 'seed-c3',
    name: 'Lele Konsumsi Segar',
    scientificName: 'Clarias gariepinus',
    size: '6-8 ekor / kg',
    stock: 4500,
    pricePerUnit: 20000,
    priceMin: 18000,
    priceMax: 22000,
    image: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=500&auto=format&fit=crop&q=60',
    description: 'Lele segar ukuran konsumsi harian, dipelihara dengan pakan berkualitas tinggi (FCR teratur).',
    category: 'konsumsi'
  }
];

const DEFAULT_FEED_PRODUCTS: FeedProduct[] = [
  {
    id: 'feed-1',
    name: 'Pelet Mandiri UPTD-1 (Starter)',
    type: 'Pelet Apung',
    proteinContent: '30-32%',
    size: '1-2 mm',
    stock: 1200,
    pricePerKg: 8500,
    image: 'https://images.unsplash.com/photo-1599599810769-bcde5a160d32?w=500&auto=format&fit=crop&q=60',
    description: 'Formulasi pakan mandiri kualitas tinggi buatan UPTD BBKI untuk fase awal pendederan benih ikan agar pertumbuhan seragam.',
  },
  {
    id: 'feed-2',
    name: 'Pelet Mandiri UPTD-2 (Grower)',
    type: 'Pelet Apung',
    proteinContent: '26-28%',
    size: '3 mm',
    stock: 2500,
    pricePerKg: 7500,
    image: 'https://images.unsplash.com/photo-1615485290382-441e4d049cb5?w=500&auto=format&fit=crop&q=60',
    description: 'Formulasi pakan mandiri ekonomis kaya gizi untuk fase pembesaran ikan Nila, Patin, Gurame, dan Mas.',
  },
  {
    id: 'feed-3',
    name: 'Pakan Alternatif Maggot Kering',
    type: 'Pakan Tambahan',
    proteinContent: '40-45%',
    size: 'Utuh',
    stock: 350,
    pricePerKg: 18000,
    image: 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?w=500&auto=format&fit=crop&q=60',
    description: 'Maggot BSF kering kaya asam amino dan lemak baik, sangat cocok untuk mempercepat kematangan gonad induk ikan.',
  }
];

const DEFAULT_FEED_ORDERS: FeedOrder[] = [
  {
    id: 'feed-order-1',
    customerName: 'Pokdakan Mina Berkah',
    customerPhone: '081399887766',
    customerAddress: 'Kec. Karang Intan, Kab. Banjar',
    feedId: 'feed-2',
    feedName: 'Pelet Mandiri UPTD-2 (Grower)',
    quantityKg: 200,
    totalPrice: 1500000,
    status: 'Selesai',
    createdAt: '2026-07-02T10:00:00.000Z',
    paymentMethod: 'Transfer Bank Mandiri',
    receiptNumber: 'INV-PAK-20260702-8921',
    notes: 'Diambil langsung menggunakan mobil pick up Pokdakan.',
    recipientName: 'Heri (Ketua Pokdakan)',
  },
  {
    id: 'feed-order-2',
    customerName: 'Bapak Ruslan',
    customerPhone: '085298765432',
    customerAddress: 'Gedambaan, Kotabaru',
    feedId: 'feed-1',
    feedName: 'Pelet Mandiri UPTD-1 (Starter)',
    quantityKg: 50,
    totalPrice: 4250000,
    status: 'Diproses',
    createdAt: '2026-07-08T15:30:00.000Z',
    paymentMethod: 'Tunai / Cash',
    receiptNumber: 'INV-PAK-20260708-4122',
    notes: 'Mohon disiapkan pagi hari.',
    recipientName: 'Bapak Ruslan',
  }
];

const DEFAULT_ORDERS: SeedOrder[] = [
  {
    id: 'order-1',
    customerName: 'H. Jamhari',
    customerPhone: '081234567890',
    customerAddress: 'Kec. Pulau Laut Utara, Kotabaru',
    seedId: 'seed-1',
    seedName: 'Nila Merah Prima',
    quantity: 10000,
    totalPrice: 3500000,
    status: 'Selesai',
    createdAt: '2026-06-25T14:30:00.000Z',
    paymentMethod: 'Transfer Bank Mandiri',
    receiptNumber: 'INV-20260625-7821',
    notes: 'Pengiriman menggunakan tabung oksigen bertekanan.',
    recipientName: 'H. Jamhari',
  },
  {
    id: 'order-2',
    customerName: 'Bapak Sugeng',
    customerPhone: '085722233445',
    customerAddress: 'Kec. Pulau Laut Timur, Kotabaru',
    seedId: 'seed-2',
    seedName: 'Gurame Soang',
    quantity: 3000,
    totalPrice: 3600000,
    status: 'Diproses',
    createdAt: '2026-06-26T08:15:00.000Z',
    paymentMethod: 'Tunai',
    receiptNumber: 'INV-20260626-9042',
    notes: 'Akan diambil langsung ke balai hari Sabtu pagi.',
    recipientName: 'Bapak Sugeng',
  },
  {
    id: 'order-3',
    customerName: 'Kelompok Budidaya Mina Makmur',
    customerPhone: '082199887766',
    customerAddress: 'Gedambaan, Kotabaru',
    seedId: 'seed-4',
    seedName: 'Lele Sangkuriang',
    quantity: 50000,
    totalPrice: 7500000,
    status: 'Menunggu Pembayaran',
    createdAt: '2026-06-26T11:45:00.000Z',
    paymentMethod: 'Transfer BNI',
    receiptNumber: 'INV-20260626-1184',
    notes: 'Mohon dicek kembali keseragaman ukuran sebelum packing.',
    recipientName: 'Budi Santoso',
  }
];

const DEFAULT_CONSULTATIONS: FishHealthConsultation[] = [
  {
    id: 'consult-1',
    requesterName: 'Syarifuddin',
    requesterPhone: '087855566677',
    location: 'Kelumpang Selatan, Kotabaru',
    fishSpecies: 'Nila Merah',
    symptoms: 'Ikan mengambang di permukaan kolam, insang berwarna pucat, terdapat bercak merah di bagian sirip dada.',
    serviceType: 'Uji Penyakit Ikan',
    status: 'Selesai',
    technicianName: 'Suryadi, A.Md',
    diagnosis: 'Terinfeksi bakteri Aeromonas hydrophila dipicu oleh penurunan drastis kualitas air akibat sisa pakan berlebih.',
    recommendation: 'Hentikan pemberian pakan selama 2 hari. Lakukan pergantian air kolam sebanyak 30%. Berikan campuran Oxytetracycline pada pakan dosis 50mg/kg ikan selama 5-7 hari setelah puasa.',
    createdAt: '2026-06-23T09:00:00.000Z',
    updatedAt: '2026-06-24T15:30:00.000Z',
  },
  {
    id: 'consult-2',
    requesterName: 'Ibu Rahmah',
    requesterPhone: '081344455511',
    location: 'Kec. Pulau Laut Sigam, Kotabaru',
    fishSpecies: 'Gurame',
    symptoms: 'Ikan gurame berenang lambat, sering menggosokkan badan ke dinding kolam beton. Tampak bintik putih kecil mirip pasir di seluruh tubuh.',
    serviceType: 'Konsultasi Budidaya',
    status: 'Sedang Ditangani',
    technicianName: 'Hendra Wijaya, S.Pi',
    createdAt: '2026-06-25T14:20:00.000Z',
  },
  {
    id: 'consult-3',
    requesterName: 'Budi Santoso',
    requesterPhone: '085299001122',
    location: 'Stagen, Kotabaru',
    fishSpecies: 'Patin',
    symptoms: 'Kematian massal mendadak sekitar 50-100 ekor per hari. Air kolam berbau sangat menyengat dan berwarna keruh pekat.',
    serviceType: 'Uji Kualitas Air',
    status: 'Menunggu Review',
    createdAt: '2026-06-26T16:10:00.000Z',
  }
];

const DEFAULT_WATER_RECORDS: WaterQualityRecord[] = [
  {
    id: 'water-1',
    poolName: 'Kolam Pembenihan Nila A1',
    ph: 7.2,
    temperature: 28.5,
    dissolvedOxygen: 5.4,
    salinity: 0,
    status: 'Normal',
    checkedBy: 'Ahmad Fauzi (Teknisi)',
    createdAt: '2026-06-26T07:30:00.000Z',
    timeOfDay: 'Pagi',
    checkTime: '07:30',
    ammonia: 0.005,
    alkalinity: 120,
    waterColor: 'Hijau Muda',
    nitrite: 0.02,
    nitrate: 10.0
  },
  {
    id: 'water-2',
    poolName: 'Bak Pendederan Gurame B3',
    ph: 6.1,
    temperature: 29.2,
    dissolvedOxygen: 3.8,
    salinity: 1,
    status: 'Peringatan',
    checkedBy: 'Rian Hidayat (Teknisi)',
    createdAt: '2026-06-26T08:00:00.000Z',
    timeOfDay: 'Pagi',
    checkTime: '08:00',
    ammonia: 0.012, // slightly higher than 0.01
    alkalinity: 95,
    waterColor: 'Hijau Kecoklatan',
    nitrite: 0.08,
    nitrate: 25.0
  },
  {
    id: 'water-3',
    poolName: 'Kolam Induk Patin C2',
    ph: 7.5,
    temperature: 27.8,
    dissolvedOxygen: 4.8,
    salinity: 0,
    status: 'Normal',
    checkedBy: 'Ahmad Fauzi (Teknisi)',
    createdAt: '2026-06-26T16:30:00.000Z',
    timeOfDay: 'Sore',
    checkTime: '16:30',
    ammonia: 0.002,
    alkalinity: 115,
    waterColor: 'Bening',
    nitrite: 0.01,
    nitrate: 8.0
  }
];

const DEFAULT_GROUP_WATER_RECORDS: GroupWaterRecord[] = [
  {
    id: 'gwater-1',
    groupName: 'Kelompok Budidaya Mina Makmur',
    location: 'Desa Pantai, Kec. Pulau Laut Tengah',
    coordinates: '-3.4521, 116.2104',
    commodity: 'Nila Merah',
    ph: 7.4,
    temperature: 28.2,
    dissolvedOxygen: 5.1,
    salinity: 0,
    ammonia: 0.003,
    nitrite: 0.01,
    nitrate: 5.2,
    waterColor: 'Hijau Muda',
    notes: 'Kondisi air kolam cukup stabil, nafsu makan ikan tinggi.',
    status: 'Normal',
    checkedBy: 'Sukiman (Ketua Kelompok)',
    createdAt: '2026-07-01T08:30:00.000Z',
    recommendation: {
      advisorName: 'Ahmad Fauzi (Teknisi)',
      advice: 'Sangat bagus. Pertahankan sirkulasi air di siang hari untuk menjaga oksigen terlarut.',
      date: '2026-07-01T10:00:00.000Z'
    }
  },
  {
    id: 'gwater-2',
    groupName: 'Poktan Jaya',
    location: 'Desa Dirgahayu, Kec. Pulau Laut Utara',
    coordinates: '-3.2104, 116.2251',
    commodity: 'Udang Vaname',
    ph: 8.4,
    temperature: 30.5,
    dissolvedOxygen: 3.6,
    salinity: 15,
    ammonia: 0.015,
    nitrite: 0.08,
    nitrate: 12.5,
    waterColor: 'Hijau Tua Pekat',
    notes: 'Plankton terlalu lebat, pH agak tinggi di siang hari.',
    status: 'Peringatan',
    checkedBy: 'Budi Santoso (Anggota Poktan)',
    createdAt: '2026-07-02T09:00:00.000Z',
    recommendation: {
      advisorName: 'H. Abdul Samad, S.Pi (Teknisi)',
      advice: 'Lakukan pembuangan air dasar (siphon) sebanyak 10% dan tambahkan air baru untuk mengurangi kepadatan plankton.',
      date: '2026-07-02T11:30:00.000Z'
    }
  },
  {
    id: 'gwater-3',
    groupName: 'Mina Sejahtera',
    location: 'Desa Sarang Tiung, Kec. Pulau Laut Sigam',
    coordinates: '-3.2501, 116.2730',
    commodity: 'Kepiting Bakau',
    ph: 6.2,
    temperature: 27.5,
    dissolvedOxygen: 4.2,
    salinity: 25,
    ammonia: 0.005,
    nitrite: 0.02,
    nitrate: 4.0,
    waterColor: 'Coklat Keruh',
    notes: 'Habis hujan lebat semalam, air payau menjadi agak asam.',
    status: 'Peringatan',
    checkedBy: 'Anwar (Ketua Kelompok)',
    createdAt: '2026-07-03T07:45:00.000Z'
  }
];

const DEFAULT_MARKET_PRICES: MarketPrice[] = [
  {
    id: 'mp-1',
    fishName: 'Benih Nila Merah Prima',
    size: '3-5 cm (per ekor)',
    localPrice: 350,
    marketPriceRange: 'Rp 450 - Rp 600',
    region: 'Kotabaru & Sekitarnya',
    lastUpdated: '2026-06-26'
  },
  {
    id: 'mp-2',
    fishName: 'Benih Gurame Soang',
    size: '4-6 cm (per ekor)',
    localPrice: 1200,
    marketPriceRange: 'Rp 1.500 - Rp 1.800',
    region: 'Pasar Kemakmuran Kotabaru',
    lastUpdated: '2026-06-25'
  },
  {
    id: 'mp-3',
    fishName: 'Benih Patin Siam',
    size: '2-3 inch (per ekor)',
    localPrice: 600,
    marketPriceRange: 'Rp 750 - Rp 950',
    region: 'Kotabaru & Sekitarnya',
    lastUpdated: '2026-06-26'
  },
  {
    id: 'mp-4',
    fishName: 'Benih Lele Sangkuriang',
    size: '5-7 cm (per ekor)',
    localPrice: 150,
    marketPriceRange: 'Rp 220 - Rp 300',
    region: 'Pasar Serongga Kotabaru',
    lastUpdated: '2026-06-26'
  }
];

const DEFAULT_MARKET_ARTICLES: MarketArticle[] = [
  {
    id: 'art-1',
    title: 'Strategi Menghadapi Fluktuasi Harga Pakan Ikan Mandiri',
    category: 'Tips Budidaya',
    date: '2026-06-26',
    excerpt: 'Kenaikan harga bahan baku pakan impor memaksa pembudidaya di Banjarbaru berinovasi meramu pakan alternatif kaya protein berbasis maggot dan ampas tahu.',
    author: 'Ir. Hendra (Penyuluh Perikanan)'
  },
  {
    id: 'art-2',
    title: 'Dinas Perikanan Luncurkan Program Benih Nila Bersertifikat Unggul',
    category: 'Berita Daerah',
    date: '2026-06-24',
    excerpt: 'UPTD Balai Benih & Kesehatan Ikan mendistribusikan subsidi 200.000 nener nila prima siap tebar untuk kelompok pembudidaya mina makmur demi genjot produksi lokal.',
    author: 'Humas Pemkab'
  }
];

const DEFAULT_WORK_LOGS: DailyWorkLog[] = [
  {
    id: 'log-1',
    employeeName: 'Supriyadi',
    role: 'Staf',
    date: '2026-06-25',
    shiftType: 'Shift Pagi',
    shiftStartTime: '07:30',
    shiftEndTime: '15:30',
    shiftHours: '07:30 - 15:30',
    activity: 'Melakukan pembersihan kolam pendederan nila blok B4 dan pemberian pakan induk nila sebanyak 15 kg pagi & sore.',
    durationHours: 8,
    status: 'Disetujui',
    approvedBy: 'H. Marzuki, S.Pi (Kasubbag TU)'
  },
  {
    id: 'log-2',
    employeeName: 'Rian Hidayat',
    role: 'Teknisi',
    date: '2026-06-26',
    shiftType: 'Shift Reguler',
    shiftStartTime: '08:00',
    shiftEndTime: '16:00',
    shiftHours: '08:00 - 16:00',
    activity: 'Melakukan pengecekan parameter kualitas air harian di 12 kolam pembenihan nila dan gurame. Menangani konsultasi Ibu Rahmah.',
    durationHours: 8,
    status: 'Diajukan',
  },
  {
    id: 'log-3',
    employeeName: 'Ahmad Fauzi',
    role: 'Teknisi',
    date: '2026-06-26',
    shiftType: 'Shift Siang / Sore',
    shiftStartTime: '14:00',
    shiftEndTime: '21:00',
    shiftHours: '14:00 - 21:00',
    activity: 'Membantu proses seleksi induk lele sangkuriang yang siap pijah, mempersiapkan bak pemijahan semi intensif.',
    durationHours: 7,
    status: 'Draft',
  }
];

const DEFAULT_TRANSACTIONS: FinancialTransaction[] = [
  {
    id: 'trans-1',
    type: 'Pemasukan',
    category: 'Penjualan Benih',
    amount: 3500000,
    description: 'Pembayaran Pemesanan Benih Nila Merah Prima 10.000 ekor (H. Jamhari)',
    date: '2026-06-25',
    recordedBy: 'Muliati (Bendahara)',
    referenceId: 'order-1',
    receiptNumber: 'FIN-20260625-1029',
  },
  {
    id: 'trans-2',
    type: 'Pengeluaran',
    category: 'Pakan Ikan',
    amount: 5400000,
    description: 'Pembelian pakan apung indukan nila protein tinggi 10 karung @ 50kg.',
    date: '2026-06-24',
    recordedBy: 'Muliati (Bendahara)',
    receiptNumber: 'FIN-20260624-4321',
  },
  {
    id: 'trans-3',
    type: 'Pengeluaran',
    category: 'Sarana & Prasarana',
    amount: 1250000,
    description: 'Pembelian tabung oksigen portable isi ulang dan plastik packing benih 2 roll.',
    date: '2026-06-26',
    recordedBy: 'Muliati (Bendahara)',
    receiptNumber: 'FIN-20260626-9911',
  }
];

const DEFAULT_PRODUCTION: ProductionRecord[] = [
  {
    id: 'prod-1',
    poolId: 'Kolam Induk A1',
    fishName: 'Nila Merah Prima',
    quantityPlanted: 100000,
    quantityHarvested: 82000,
    survivalRate: 82,
    startDate: '2026-03-10',
    harvestDate: '2026-06-15',
    pokjaLeader: 'Irwan Saputra (Ketua Tim Pokja)',
    recordedBy: 'Zainal Abidin (Teknisi)',
    notes: 'Hasil pembenihan sangat memuaskan, pertumbuhan merata dengan FCR pakan induk cukup efisien.',
  },
  {
    id: 'prod-2',
    poolId: 'Kolam Pendederan B4',
    fishName: 'Gurame Soang',
    quantityPlanted: 30000,
    quantityHarvested: 21500,
    survivalRate: 71.6,
    startDate: '2026-02-15',
    harvestDate: '2026-06-20',
    pokjaLeader: 'Irwan Saputra (Ketua Tim Pokja)',
    recordedBy: 'Zainal Abidin (Teknisi)',
    notes: 'Kematian terpantau akibat serangan parasit Ichthyophthirius multifiliis pada minggu ke-4 namun teratasi.',
  }
];

const DEFAULT_EMPLOYEES: Employee[] = [];

const DEFAULT_FIXED_ASSETS: FixedAsset[] = [
  {
    id: 'asset-1',
    code: 'AST-TNB-001',
    name: 'Tanah & Bangunan Balai Benih',
    category: 'Tanah & Bangunan',
    acquisitionDate: '2016-03-12',
    acquisitionCost: 1250000000,
    condition: 'Baik',
    location: 'Gedambaan, Pulau Laut Sigam',
    depreciationYears: 20,
    accumulatedDepreciation: 80000000,
    description: 'Kantor Administrasi, Laboratorium, dan Hatchery Utama'
  },
  {
    id: 'asset-2',
    code: 'AST-KLM-001',
    name: 'Sistem Kolam Beton & Hatchery',
    category: 'Kolam & Sarana',
    acquisitionDate: '2020-05-18',
    acquisitionCost: 320000000,
    condition: 'Baik',
    location: 'Area Kolam UPTD BBKI',
    depreciationYears: 10,
    accumulatedDepreciation: 40000000,
    description: '12 Kolam Beton, Saluran Irigasi Pasok, dan Mesin Aerator'
  },
  {
    id: 'asset-3',
    code: 'AST-KND-001',
    name: 'Mobil Pick-up Dinas Operasional (Hilux)',
    category: 'Kendaraan Dinas',
    acquisitionDate: '2022-01-10',
    acquisitionCost: 120000000,
    condition: 'Rusak Ringan',
    location: 'Garasi Kendaraan UPTD',
    depreciationYears: 8,
    accumulatedDepreciation: 20000000,
    description: 'Kendaraan distribusi benih ikan dan logistik pakan'
  },
  {
    id: 'asset-4',
    code: 'AST-PRL-001',
    name: 'Alat Spektrofotometer Laboratorium',
    category: 'Peralatan & Mesin',
    acquisitionDate: '2024-02-15',
    acquisitionCost: 45000000,
    condition: 'Baik',
    location: 'Ruang Lab UPTD BBKI',
    depreciationYears: 5,
    accumulatedDepreciation: 5000000,
    description: 'Alat pengujian presisi parameter kualitas air & tanah'
  }
];

const DEFAULT_SECRETARIAT: SecretariatRecord[] = [
  {
    id: 'sec-1',
    docType: 'Surat Masuk',
    docNumber: '045.2/112/DKP-KOTABARU/2026',
    docDate: '2026-07-02',
    senderOrRecipient: 'Dinas Kelautan dan Perikanan Prov. Kalsel',
    subject: 'Undangan Koordinasi Pengelolaan Budidaya Air Payau Kalsel',
    recapMonth: '2026-07',
    attachmentName: 'surat_undangan_koordinasi.docx',
    attachmentSize: '45 KB',
    createdAt: '2026-07-02T09:00:00.000Z'
  },
  {
    id: 'sec-2',
    docType: 'Surat Keluar',
    docNumber: '523/089/UPTD-BBKI/2026',
    docDate: '2026-07-05',
    senderOrRecipient: 'Kepala Dinas Kelautan dan Perikanan Prov. Kalsel',
    subject: 'Laporan Triwulan II Kegiatan Balai Budidaya Air Payau Kotabaru',
    recapMonth: '2026-07',
    attachmentName: 'Laporan_Triwulan_II_BBKI.docx',
    attachmentSize: '1.2 MB',
    createdAt: '2026-07-05T14:30:00.000Z'
  },
  {
    id: 'sec-3',
    docType: 'Nota Dinas',
    docNumber: 'ND.08/UPTD-BBKI/VII/2026',
    docDate: '2026-07-08',
    senderOrRecipient: 'Kepala UPTD BBKI Kotabaru',
    subject: 'Pemeliharaan Rutin Saluran Intek Air Laut Hatchery Utama',
    recapMonth: '2026-07',
    attachmentName: 'nota_dinas_intek_hatchery.docx',
    attachmentSize: '24 KB',
    createdAt: '2026-07-08T08:15:00.000Z'
  },
  {
    id: 'sec-4',
    docType: 'Surat Tugas',
    docNumber: 'ST.094/056/UPTD-BBKI/2026',
    docDate: '2026-07-10',
    senderOrRecipient: 'Firman Santoso, S.Pi (Staf Penguji Mutu)',
    subject: 'Monitoring Kualitas Air Tambak Budidaya di Kecamatan Pulau Laut',
    recapMonth: '2026-07',
    attachmentName: 'surat_tugas_monitoring.docx',
    attachmentSize: '32 KB',
    createdAt: '2026-07-10T07:30:00.000Z'
  },
  {
    id: 'sec-5',
    docType: 'Surat Undangan',
    docNumber: 'SU.005/112/UPTD-BBKI/2026',
    docDate: '2026-07-15',
    senderOrRecipient: 'Seluruh Kelompok Pembudidaya Air Payau Kotabaru',
    subject: 'Sosialisasi Teknik Pendederan Kakap Putih Ramah Lingkungan',
    recapMonth: '2026-07',
    attachmentName: 'surat_undangan_sosialisasi.docx',
    attachmentSize: '38 KB',
    createdAt: '2026-07-15T10:00:00.000Z'
  }
];

const DEFAULT_SECRETARIAT_RECAPS: SecretariatRecap[] = [
  {
    id: 'recap-1',
    month: '2026-06',
    fileName: 'Rekapitulasi_Administrasi_Kesekretariatan_Juni_2026.docx',
    fileSize: '156 KB',
    uploadedAt: '2026-06-30T16:00:00.000Z',
    notes: 'Arsip bulanan dinas kesekretariatan bulan Juni 2026 lengkap ditandatangani Kepala UPTD.'
  }
];

const DEFAULT_PAKAN_ALAMI: PakanAlamiRecord[] = [
  {
    id: 'pakan-alami-1',
    jenisPakan: 'Artemia',
    jadwalPemberian: '08:00, 12:00, 16:00, 20:00',
    takaranPerLiter: '5 ind/ml',
    bahanUtama: 'Kista Artemia, Air Laut Salinitas 28-30 ppt, Aerasi Kuat',
    kulturMasal: 'Kultur wadah kerucut 500L dengan pencahayaan konstan 24 jam',
    tanggalPencatatan: '2026-07-10',
    catatan: 'Diberikan pada larva Kakap Putih umur D2 hingga D15.',
    createdAt: '2026-07-10T08:00:00.000Z'
  },
  {
    id: 'pakan-alami-2',
    jenisPakan: 'Skeletonema',
    jadwalPemberian: 'Setiap pagi pkl 09:00',
    takaranPerLiter: '10.000 sel/ml',
    bahanUtama: 'Pupuk Conway, NaSiO3, Air Laut steril salinitas 30 ppt',
    kulturMasal: 'Kultur semi-massal di toples kaca 20L ditingkatkan ke bak serat sempit 1 ton',
    tanggalPencatatan: '2026-07-12',
    catatan: 'Untuk pakan alami Zoea udang vaname.',
    createdAt: '2026-07-12T09:00:00.000Z'
  }
];

const DEFAULT_PAKAN_BUATAN: PakanBuatanRecord[] = [
  {
    id: 'pakan-buatan-1',
    jenisPakan: 'Udang Vaname',
    jadwalPemberian: '07:00, 11:00, 15:00, 19:00, 23:00',
    takaranPakan: '2.5 kg',
    bahanUtama: 'Tepung Ikan kualitas tinggi, Tepung Rebon, Minyak Ikan, Vitamin Premix, Binder',
    tanggalPencatatan: '2026-07-14',
    catatan: 'Pakan buatan crumble nomor 2 untuk fase post-larva (PL10-PL20).',
    createdAt: '2026-07-14T07:00:00.000Z'
  },
  {
    id: 'pakan-buatan-2',
    jenisPakan: 'Bandeng',
    jadwalPemberian: '08:00 dan 16:00',
    takaranPakan: '500 gr',
    bahanUtama: 'Tepung Kedelai, Dedak Halus, Tepung Ikan, Mineral Premix',
    tanggalPencatatan: '2026-07-15',
    catatan: 'Pakan tipe sinking pellets mini untuk pendederan Bandeng.',
    createdAt: '2026-07-15T08:00:00.000Z'
  }
];

const DEFAULT_BUDIDAYA_CYCLES: BudidayaCycle[] = [
  {
    id: 'cycle-1',
    name: 'Siklus Nila Merah - Kolam B1 (Semester I)',
    commodity: 'Nila Merah',
    startDate: '2026-03-01',
    endDate: '2026-06-15',
    status: 'Selesai',
    notes: 'Siklus pembesaran nila merah di kolam beton luar ruangan.'
  },
  {
    id: 'cycle-2',
    name: 'Siklus Patin Unggul - Hatchery Utama',
    commodity: 'Patin',
    startDate: '2026-06-20',
    status: 'Aktif',
    notes: 'Pembenihan dan pendederan ikan patin intensif.'
  }
];

const DEFAULT_BUDIDAYA_TRANSACTIONS: BudidayaTransaction[] = [
  // Cycle 1: Nila Merah
  {
    id: 'bt-1',
    cycleId: 'cycle-1',
    date: '2026-03-05',
    itemType: 'benih',
    itemName: 'Benih Nila Merah Ukuran 3-5 cm',
    volume: 15000,
    unit: 'ekor',
    unitPrice: 350,
    totalPrice: 5250000,
    notes: 'Pembelian benih berkualitas dari balai sertifikasi',
    technicianName: 'Bambang Haryanto, S.St (Teknisi)',
    pokjaStatus: 'Terverifikasi',
    verifiedByPokja: 'Irwan Saputra (Ketua Tim Pokja)',
    kasubbagStatus: 'Diketahui',
    acknowledgedByKasubbag: 'H. Marzuki, S.Pi (Kasubbag TU)',
    kepalaStatus: 'Disetujui',
    approvedByKepalaUPTD: 'Dr. Ir. H. Ahmad, M.Si (Kepala UPTD)'
  },
  {
    id: 'bt-2',
    cycleId: 'cycle-1',
    date: '2026-03-10',
    itemType: 'pakan pabrikan',
    itemName: 'Pakan Apung Starter (Feng Li)',
    volume: 10,
    unit: 'sak',
    unitPrice: 320000,
    totalPrice: 3200000,
    notes: 'Pakan khusus masa awal penebaran',
    technicianName: 'Bambang Haryanto, S.St (Teknisi)',
    pokjaStatus: 'Terverifikasi',
    verifiedByPokja: 'Irwan Saputra (Ketua Tim Pokja)',
    kasubbagStatus: 'Diketahui',
    acknowledgedByKasubbag: 'H. Marzuki, S.Pi (Kasubbag TU)',
    kepalaStatus: 'Disetujui',
    approvedByKepalaUPTD: 'Dr. Ir. H. Ahmad, M.Si (Kepala UPTD)'
  },
  {
    id: 'bt-3',
    cycleId: 'cycle-1',
    date: '2026-04-12',
    itemType: 'pakan buatan',
    itemName: 'Pakan Mandiri Hasil Produksi UPTD',
    volume: 500,
    unit: 'kg',
    unitPrice: 8500,
    totalPrice: 4250000,
    notes: 'Pakan mandiri hemat biaya produksi',
    technicianName: 'Bambang Haryanto, S.St (Teknisi)',
    pokjaStatus: 'Terverifikasi',
    verifiedByPokja: 'Irwan Saputra (Ketua Tim Pokja)',
    kasubbagStatus: 'Diketahui',
    acknowledgedByKasubbag: 'H. Marzuki, S.Pi (Kasubbag TU)',
    kepalaStatus: 'Disetujui',
    approvedByKepalaUPTD: 'Dr. Ir. H. Ahmad, M.Si (Kepala UPTD)'
  },
  {
    id: 'bt-4',
    cycleId: 'cycle-1',
    date: '2026-04-20',
    itemType: 'vitamin',
    itemName: 'Multivitamin & Probiotik Air',
    volume: 5,
    unit: 'liter',
    unitPrice: 120000,
    totalPrice: 600000,
    notes: 'Suplemen pencernaan ikan dan penstabil kualitas air',
    technicianName: 'Bambang Haryanto, S.St (Teknisi)',
    pokjaStatus: 'Terverifikasi',
    verifiedByPokja: 'Irwan Saputra (Ketua Tim Pokja)',
    kasubbagStatus: 'Diketahui',
    acknowledgedByKasubbag: 'H. Marzuki, S.Pi (Kasubbag TU)',
    kepalaStatus: 'Pending',
  },
  {
    id: 'bt-5',
    cycleId: 'cycle-1',
    date: '2026-05-02',
    itemType: 'Jasa',
    itemName: 'Jasa Tenaga Harian Sortir Ikan',
    volume: 3,
    unit: 'kali',
    unitPrice: 250000,
    totalPrice: 750000,
    notes: 'Upah tenaga sortir ukuran (grading)',
    technicianName: 'Bambang Haryanto, S.St (Teknisi)',
    pokjaStatus: 'Terverifikasi',
    verifiedByPokja: 'Irwan Saputra (Ketua Tim Pokja)',
    kasubbagStatus: 'Pending',
    kepalaStatus: 'Pending',
  },
  {
    id: 'bt-6',
    cycleId: 'cycle-1',
    date: '2026-06-15',
    itemType: 'harga jual',
    itemName: 'Hasil Panen Nila Merah Konsumsi',
    volume: 1850,
    unit: 'kg',
    unitPrice: 32000,
    totalPrice: 59200000,
    notes: 'Penjualan ke pengepul pasar lokal Kotabaru',
    technicianName: 'Bambang Haryanto, S.St (Teknisi)',
    pokjaStatus: 'Terverifikasi',
    verifiedByPokja: 'Irwan Saputra (Ketua Tim Pokja)',
    kasubbagStatus: 'Diketahui',
    acknowledgedByKasubbag: 'H. Marzuki, S.Pi (Kasubbag TU)',
    kepalaStatus: 'Disetujui',
    approvedByKepalaUPTD: 'Dr. Ir. H. Ahmad, M.Si (Kepala UPTD)'
  },

  // Cycle 2: Patin Unggul
  {
    id: 'bt-7',
    cycleId: 'cycle-2',
    date: '2026-06-22',
    itemType: 'induk',
    itemName: 'Induk Patin Unggul Bersertifikat',
    volume: 10,
    unit: 'pasang',
    unitPrice: 450000,
    totalPrice: 4500000,
    notes: 'Induk matang gonad siap pijah',
    technicianName: 'Siti Rahmah, A.Md (Teknisi)',
    pokjaStatus: 'Terverifikasi',
    verifiedByPokja: 'Irwan Saputra (Ketua Tim Pokja)',
    kasubbagStatus: 'Diketahui',
    acknowledgedByKasubbag: 'H. Marzuki, S.Pi (Kasubbag TU)',
    kepalaStatus: 'Disetujui',
    approvedByKepalaUPTD: 'Dr. Ir. H. Ahmad, M.Si (Kepala UPTD)'
  },
  {
    id: 'bt-8',
    cycleId: 'cycle-2',
    date: '2026-06-25',
    itemType: 'pakan alami',
    itemName: 'Artemia Cysts Premium',
    volume: 2,
    unit: 'kaleng',
    unitPrice: 750000,
    totalPrice: 1500000,
    notes: 'Pakan alami untuk larva setelah menetas',
    technicianName: 'Siti Rahmah, A.Md (Teknisi)',
    pokjaStatus: 'Terverifikasi',
    verifiedByPokja: 'Irwan Saputra (Ketua Tim Pokja)',
    kasubbagStatus: 'Diketahui',
    acknowledgedByKasubbag: 'H. Marzuki, S.Pi (Kasubbag TU)',
    kepalaStatus: 'Pending',
  },
  {
    id: 'bt-9',
    cycleId: 'cycle-2',
    date: '2026-07-05',
    itemType: 'obat-obatan',
    itemName: 'Methylene Blue & Garam Ikan',
    volume: 10,
    unit: 'paket',
    unitPrice: 45000,
    totalPrice: 450000,
    notes: 'Pencegahan infeksi jamur pada telur patin',
    technicianName: 'Siti Rahmah, A.Md (Teknisi)',
    pokjaStatus: 'Pending',
    kasubbagStatus: 'Pending',
    kepalaStatus: 'Pending',
  }
];

const DEFAULT_SPJ_SUB_KEGIATAN: SpjSubKegiatanRecord[] = [
  {
    id: 'spj-1',
    kodeSubKegiatan: '1.02.02.2.01.0003',
    namaSubKegiatan: 'Penyediaan Benih dan Induk Ikan Air Tawar/Payau/Laut',
    kodeRekening: '5.1.02.01.01.0024',
    namaRekening: 'Belanja Bahan-Bahan Pakan Ikan & Suplemen',
    nomorSpj: 'SPJ/001/BBKI/2026',
    tanggalSpj: '2026-08-02',
    pptkName: 'Irwan Saputra, S.Pi (PPTK Sub Kegiatan)',
    bendaharaName: 'Siti Rahmah, A.Md (Bendahara Pembantu)',
    penerimaName: 'Toko Pakan Bahari Kotabaru',
    uraianBelanja: 'Pembelian Pakan Formulasi Pellet Tenggelam Patin & Bandeng (500 kg)',
    nominalRp: 7500000,
    paguSubKegiatan: 75000000,
    bulan: '2026-08',
    statusSpj: 'Lengkap',
    buktiUrl: 'Kuitansi_Pellet_August2026.pdf',
    catatan: 'Kuitansi & nota toko lengkap dengan materai 10.000',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'spj-2',
    kodeSubKegiatan: '1.02.02.2.01.0003',
    namaSubKegiatan: 'Penyediaan Benih dan Induk Ikan Air Tawar/Payau/Laut',
    kodeRekening: '5.1.02.01.01.0052',
    namaRekening: 'Belanja Alat/Bahan untuk Kegiatan Kantor & Operasional Balai',
    nomorSpj: 'SPJ/002/BBKI/2026',
    tanggalSpj: '2026-08-05',
    pptkName: 'Irwan Saputra, S.Pi (PPTK Sub Kegiatan)',
    bendaharaName: 'Siti Rahmah, A.Md (Bendahara Pembantu)',
    penerimaName: 'CV. Saijaan Sarana Utama Kotabaru',
    uraianBelanja: 'Pengadaan Alat Pengukur Kualitas Air (DO Meter & Refraktometer Salinitas)',
    nominalRp: 4850000,
    paguSubKegiatan: 75000000,
    bulan: '2026-08',
    statusSpj: 'Disetujui PA',
    buktiUrl: 'Baster_DoMeter_Refraktometer.pdf',
    catatan: 'Disetujui Pengguna Anggaran (Dinas Perikanan Kotabaru)',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'spj-3',
    kodeSubKegiatan: '1.02.02.2.01.0004',
    namaSubKegiatan: 'Pengembangan Budidaya Air Payau dan Laut UPTD BBKI Kotabaru',
    kodeRekening: '5.1.02.04.01.0001',
    namaRekening: 'Belanja Perjalanan Dinas Biasa / Monitoring Kolam Kelompok',
    nomorSpj: 'SPJ/003/BBKI/2026',
    tanggalSpj: '2026-08-07',
    pptkName: 'Bambang Haryanto, S.St (PPTK Sub Kegiatan)',
    bendaharaName: 'Siti Rahmah, A.Md (Bendahara Pembantu)',
    penerimaName: 'Tim Monitoring Pembudidaya Gedambaan',
    uraianBelanja: 'Perjalanan Dinas Pendampingan dan Sampling Kesehatan Ikan Pembudidaya Teluk Masjid',
    nominalRp: 2400000,
    paguSubKegiatan: 50000000,
    bulan: '2026-08',
    statusSpj: 'Verifikasi PPTK',
    buktiUrl: 'SPD_Laporan_Perjadin_TelukMasjid.pdf',
    catatan: 'Sedang diverifikasi berkas SPD oleh PPTK',
    createdAt: new Date().toISOString(),
  }
];

const DEFAULT_SOP_RECORDS: SopRecord[] = [
  {
    id: 'sop-1',
    category: 'Pembenihan',
    title: 'SOP Seleksi Induk & Pemijahan Ikan Nila Merah',
    commodityOrType: 'Ikan Nila Merah',
    targetStage: 'Unit Pembenihan Tawar (Hatchery)',
    standardProcedure: '1. Seleksi induk jantan & betina matang gonad (bobot min 300g, perut buncit & urogenital merah).\n2. Persiapan kolam pemijahan dengan pengeringan & pengapuran 50g/m².\n3. Tebar induk rasio 1 jantan : 3 betina.\n4. Pengumpulan larva usia 10-14 hari menggunakan serokan halus ke hapa pendederan.',
    parameterStandards: 'pH: 7.0 - 8.2, DO > 4.5 mg/L, Suhu: 28 - 30°C, Kedalaman air: 60 - 80 cm',
    safetyNotes: 'Gunakan APD boots karet dan sarung tangan saat menangani induk & bahan desinfektan kolam.',
    revisedDate: '2026-01-15',
    preparedBy: 'Bambang Haryanto, S.St (Teknisi Pembenihan)',
    approvedBy: 'Susi Aengraini, S.Pi, M.Pi (Kepala UPTD)',
    createdAt: new Date().toISOString()
  },
  {
    id: 'sop-2',
    category: 'Pembenihan',
    title: 'SOP Pengelolaan Nauplii & Pemeliharaan Larva Udang Vaname',
    commodityOrType: 'Udang Vaname',
    targetStage: 'Hatchery Payau & Laut',
    standardProcedure: '1. Desinfeksi bak benur dengan kaporit 10 ppm & bilas netralisasi thiosulfat.\n2. Tebar nauplii stadium N6 kepadatan 100-150 ekor/liter.\n3. Pemberian pakan alami Skeletonema costatum mulai stadium Zoea 1 (50.000-100.000 sel/ml).\n4. Penambahan Artemia nauplii mulai Mysis 3 hingga Post Larva (PL10).',
    parameterStandards: 'Salinitas: 30 - 32 ppt, Suhu: 29 - 31°C, pH: 7.8 - 8.4, DO > 5.0 mg/L',
    safetyNotes: 'Sterilisasi semua peralatan dengan alkohol 70% sebelum kontak dengan bak pemeliharaan larva.',
    revisedDate: '2026-02-01',
    preparedBy: 'Syamsul Bahri, A.Md (Teknisi Payau)',
    approvedBy: 'Susi Aengraini, S.Pi, M.Pi (Kepala UPTD)',
    createdAt: new Date().toISOString()
  },
  {
    id: 'sop-3',
    category: 'Pembesaran',
    title: 'SOP Persiapan Kolam & Aklimatisasi Pembesaran Udang Vaname',
    commodityOrType: 'Udang Vaname',
    targetStage: 'Petak Tambak Pembesaran',
    standardProcedure: '1. Pengeringan tanah dasar tambak & pembasmian hama dengan saponin 15-20 ppm.\n2. Pengisian air laut steril & aplikasi kincir aerasi minimal 2 hari sebelum tebar benur.\n3. Aklimatisasi suhu & salinitas kantong benur selama 30-45 menit di permukaan air tambak.\n4. Pelepasan benur secara perlahan pada pagi hari pukul 06.00 - 08.00 WITA.',
    parameterStandards: 'Salinitas: 15 - 25 ppt, pH Pagi: 7.5 - 8.0, Transparansi Secchi: 30 - 40 cm, Alkalinitas > 120 ppm',
    safetyNotes: 'Pastikan kincir air dan sistem kelistrikan grounded dengan aman dari resiko korsleting.',
    revisedDate: '2026-03-10',
    preparedBy: 'Muhammad Erwin (Teknisi Pembesaran)',
    approvedBy: 'Susi Aengraini, S.Pi, M.Pi (Kepala UPTD)',
    createdAt: new Date().toISOString()
  },
  {
    id: 'sop-4',
    category: 'Pembesaran',
    title: 'SOP Manajemen Pakan & Kualitas Air Pembesaran Ikan Patin & Nila',
    commodityOrType: 'Ikan Patin & Nila',
    targetStage: 'Kolam Beton & Terpal Pembesaran',
    standardProcedure: '1. Penentuan Feeding Rate (FR) 3-5% dari biomasa total berdasarkan sampling 10 hari sekali.\n2. Pemberian pakan harian 3 kali sehari (pagi 08.00, siang 13.00, sore 17.00 WITA).\n3. Pengamatan respon pakan (sisa pakan di anco/permukaan kolam).\n4. Penyiponan lumpur sisa pakan & penggantian air 10-20% setiap minggu.',
    parameterStandards: 'Kadar Protein Pakan: 28-32%, DO > 4.0 mg/L, Amonia < 0.01 mg/L',
    safetyNotes: 'Hindari overfeeding untuk mencegah pembentukan amonia berlebih & hipoksia malam hari.',
    revisedDate: '2026-04-05',
    preparedBy: 'Radiatul Adawiah (Staf Teknis)',
    approvedBy: 'Susi Aengraini, S.Pi, M.Pi (Kepala UPTD)',
    createdAt: new Date().toISOString()
  },
  {
    id: 'sop-5',
    category: 'Pembuatan Pakan Mandiri',
    title: 'SOP Formulasi & Penimbangan Bahan Baku Pakan Mandiri',
    commodityOrType: 'Pakan Pelet Apung / Tenggelam',
    targetStage: 'Unit Mesin Pakan Mandiri BBKI',
    standardProcedure: '1. Pengujian kadar air & kuantitas bahan baku (tepung ikan 35%, tepung kedelai 25%, dedak halus 20%, tepung tapioka 15%, premix vitamin 5%).\n2. Penimbangan presisi tiap bahan baku menggunakan timbangan digital kalibrasi.\n3. Penepungan halus bahan kasar menggunakan hammer mill ukuran mesh 60.\n4. Pencampuran kering (dry mixing) selama 15 menit hingga homogen.',
    parameterStandards: 'Target Kadar Protein Kadar: 30-32%, Kadar Air Bahan < 12%, Ukuran Partikel < 0.5 mm',
    safetyNotes: 'Wajib menggunakan masker respirator N95 & kacamata goggle pencegah debu tepung.',
    revisedDate: '2026-05-12',
    preparedBy: 'Muhammad Rafsan Jani (Teknisi Pakan)',
    approvedBy: 'Susi Aengraini, S.Pi, M.Pi (Kepala UPTD)',
    createdAt: new Date().toISOString()
  },
  {
    id: 'sop-6',
    category: 'Pembuatan Pakan Mandiri',
    title: 'SOP Pencetakan Extrusion Pelet & Pengeringan Pakan',
    commodityOrType: 'Pelet Apung Ikan Air Tawar',
    targetStage: 'Mesin Extruder & Oven Pengering Pakan',
    standardProcedure: '1. Penambahan air hangat 25-30% & binder tapioka cair pada adonan pakan.\n2. Pengadukan basah (wet mixing) hingga adonan kalis & siap cetak.\n3. Pengoperasian mesin extruder pada suhu barrel 110-120°C untuk pemekaran (expansion) pelet apung.\n4. Pengeringan pakan di oven rotary/oven sinar matahari hingga kadar air < 10%.\n5. Pengemasan dalam karung kedap udara 20 kg dan pelabelan kode produksi.',
    parameterStandards: 'Daya Apung Pelet > 95% selama min 2 jam, Water Stability > 3 jam, Moisture < 10%',
    safetyNotes: 'Gunakan sarung tangan tahan panas saat mengoperasikan barrel extruder & oven.',
    revisedDate: '2026-06-01',
    preparedBy: 'Muhammad Rafsan Jani (Teknisi Pakan)',
    approvedBy: 'Susi Aengraini, S.Pi, M.Pi (Kepala UPTD)',
    createdAt: new Date().toISOString()
  }
];

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Current logged in user (Default to Kepala UPTD for full testing capabilities, but role can be switched)
  const [currentUser, setCurrentUser] = useState<User>(() => {
    const saved = localStorage.getItem('uptd_current_user');
    return saved ? JSON.parse(saved) : {
      id: 'emp-1',
      name: 'Susi Aengraini, S.Pi, M.Pi',
      role: 'Kepala UPTD',
      email: 'susi@uptd.go.id',
      phone: '081255566677',
      avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=60'
    };
  });

  const [darkMode, setDarkMode] = useState<boolean>(() => {
    return localStorage.getItem('uptd_dark_mode') === 'true';
  });

  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => {
    return localStorage.getItem('uptd_is_logged_in') !== 'false';
  });

  // State arrays loaded from localStorage or default
  const [seeds, setSeeds] = useState<FishSeed[]>(() => {
    const saved = localStorage.getItem('uptd_seeds');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.some((p: any) => p.id === 'seed-v1')) {
          return parsed;
        }
      } catch (e) {
        // Fallback on error
      }
    }
    return DEFAULT_SEEDS;
  });

  const [orders, setOrders] = useState<SeedOrder[]>(() => {
    const saved = localStorage.getItem('uptd_orders');
    return saved ? JSON.parse(saved) : DEFAULT_ORDERS;
  });

  const [feedProducts, setFeedProducts] = useState<FeedProduct[]>(() => {
    const saved = localStorage.getItem('uptd_feed_products');
    return saved ? JSON.parse(saved) : DEFAULT_FEED_PRODUCTS;
  });

  const [feedOrders, setFeedOrders] = useState<FeedOrder[]>(() => {
    const saved = localStorage.getItem('uptd_feed_orders');
    return saved ? JSON.parse(saved) : DEFAULT_FEED_ORDERS;
  });

  const [consultations, setConsultations] = useState<FishHealthConsultation[]>(() => {
    const saved = localStorage.getItem('uptd_consultations');
    return saved ? JSON.parse(saved) : DEFAULT_CONSULTATIONS;
  });

  const [waterRecords, setWaterRecords] = useState<WaterQualityRecord[]>(() => {
    const saved = localStorage.getItem('uptd_water_records');
    return saved ? JSON.parse(saved) : DEFAULT_WATER_RECORDS;
  });

  const [groupWaterRecords, setGroupWaterRecords] = useState<GroupWaterRecord[]>(() => {
    const saved = localStorage.getItem('uptd_group_water_records');
    return saved ? JSON.parse(saved) : DEFAULT_GROUP_WATER_RECORDS;
  });

  const [marketPrices, setMarketPrices] = useState<MarketPrice[]>(() => {
    const saved = localStorage.getItem('uptd_market_prices');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.some((p: any) => p.region && (p.region.includes('Martapura') || p.region.includes('Banjarbaru') || p.region.includes('Gedambaan')))) {
          return DEFAULT_MARKET_PRICES;
        }
        return parsed;
      } catch (e) {
        return DEFAULT_MARKET_PRICES;
      }
    }
    return DEFAULT_MARKET_PRICES;
  });

  const [marketArticles, setMarketArticles] = useState<MarketArticle[]>(() => {
    const saved = localStorage.getItem('uptd_market_articles');
    return saved ? JSON.parse(saved) : DEFAULT_MARKET_ARTICLES;
  });

  const [workLogs, setWorkLogs] = useState<DailyWorkLog[]>(() => {
    const saved = localStorage.getItem('uptd_work_logs');
    return saved ? JSON.parse(saved) : DEFAULT_WORK_LOGS;
  });

  const [transactions, setTransactions] = useState<FinancialTransaction[]>(() => {
    const saved = localStorage.getItem('uptd_transactions');
    return saved ? JSON.parse(saved) : DEFAULT_TRANSACTIONS;
  });

  const [productionRecords, setProductionRecords] = useState<ProductionRecord[]>(() => {
    const saved = localStorage.getItem('uptd_production');
    return saved ? JSON.parse(saved) : DEFAULT_PRODUCTION;
  });

  const [fixedAssets, setFixedAssets] = useState<FixedAsset[]>(() => {
    const saved = localStorage.getItem('uptd_fixed_assets');
    return saved ? JSON.parse(saved) : DEFAULT_FIXED_ASSETS;
  });

  const [budidayaCycles, setBudidayaCycles] = useState<BudidayaCycle[]>(() => {
    const saved = localStorage.getItem('uptd_budidaya_cycles');
    return saved ? JSON.parse(saved) : DEFAULT_BUDIDAYA_CYCLES;
  });

  const [budidayaTransactions, setBudidayaTransactions] = useState<BudidayaTransaction[]>(() => {
    const saved = localStorage.getItem('uptd_budidaya_transactions');
    return saved ? JSON.parse(saved) : DEFAULT_BUDIDAYA_TRANSACTIONS;
  });

  const [secretariatRecords, setSecretariatRecords] = useState<SecretariatRecord[]>(() => {
    const saved = localStorage.getItem('uptd_secretariat_records');
    return saved ? JSON.parse(saved) : DEFAULT_SECRETARIAT;
  });

  const [secretariatRecaps, setSecretariatRecaps] = useState<SecretariatRecap[]>(() => {
    const saved = localStorage.getItem('uptd_secretariat_recaps');
    return saved ? JSON.parse(saved) : DEFAULT_SECRETARIAT_RECAPS;
  });

  const [pakanAlamiRecords, setPakanAlamiRecords] = useState<PakanAlamiRecord[]>(() => {
    const saved = localStorage.getItem('uptd_pakan_alami_records');
    return saved ? JSON.parse(saved) : DEFAULT_PAKAN_ALAMI;
  });

  const [pakanBuatanRecords, setPakanBuatanRecords] = useState<PakanBuatanRecord[]>(() => {
    const saved = localStorage.getItem('uptd_pakan_buatan_records');
    return saved ? JSON.parse(saved) : DEFAULT_PAKAN_BUATAN;
  });

  const [spjSubKegiatanRecords, setSpjSubKegiatanRecords] = useState<SpjSubKegiatanRecord[]>(() => {
    const saved = localStorage.getItem('uptd_spj_sub_kegiatan');
    return saved ? JSON.parse(saved) : DEFAULT_SPJ_SUB_KEGIATAN;
  });

  const [sopRecords, setSopRecords] = useState<SopRecord[]>(() => {
    const saved = localStorage.getItem('uptd_sop_records');
    return saved ? JSON.parse(saved) : DEFAULT_SOP_RECORDS;
  });

  const [employees, setEmployees] = useState<Employee[]>(() => {
    const saved = localStorage.getItem('uptd_employees');
    const baseList = saved ? JSON.parse(saved) : [];
    // Clean out legacy default employees
    const defaultEmployeeIds = [
      'emp-1', 'emp-2', 'emp-3', 'emp-4', 'emp-5', 'emp-6', 'emp-7', 'emp-8',
      'emp-rahmat', 'emp-fatahul', 'emp-firman', 'emp-arjun', 'emp-reza',
      'emp-syamsul', 'emp-dessy', 'emp-hamdani', 'emp-rizaldy', 'emp-akbar',
      'emp-ziadatul', 'emp-alyfah', 'emp-fajriannoor'
    ];
    return baseList.filter((e: any) => !defaultEmployeeIds.includes(e.id));
  });

  const [notifications, setNotifications] = useState<string[]>([]);
  const [isFirebaseReady, setIsFirebaseReady] = useState<boolean>(true);
  const [firebaseStatus, setFirebaseStatus] = useState<'connected' | 'connecting' | 'syncing' | 'error'>('connecting');
  const [firebaseStats, setFirebaseStats] = useState<Record<string, number>>({});

  const [uptdLogoUrl, setUptdLogoUrl] = useState<string>(() => {
    return localStorage.getItem('uptd_logo_url') || logoSaijaan;
  });

  const [loginBgUrl, setLoginBgUrl] = useState<string>(() => {
    return localStorage.getItem('uptd_login_bg_url') || 'https://images.unsplash.com/photo-1504618223053-559bdef9dd5a?auto=format&fit=crop&w=1920&q=80';
  });

  const fetchFirebaseStats = async () => {
    try {
      const stats = await fetchFirestoreCollectionStats();
      setFirebaseStats(stats);
      setFirebaseStatus('connected');
    } catch (err) {
      console.warn('Gagal memuat statistik Firestore:', err);
      setFirebaseStatus('error');
    }
  };

  const testFirebaseLive = async () => {
    try {
      const result = await testFirestoreConnection();
      if (result.connected) {
        setFirebaseStatus('connected');
        await fetchFirebaseStats();
      } else {
        setFirebaseStatus('error');
      }
      return result;
    } catch (err: any) {
      setFirebaseStatus('error');
      return { connected: false, latencyMs: -1, error: err?.message || 'Gagal koneksi' };
    }
  };

  const syncAllToFirebase = async (): Promise<{ success: boolean; totalUploaded: number; error?: string }> => {
    setFirebaseStatus('syncing');
    try {
      let total = 0;
      total += await forceSyncCollection(COLLECTIONS.FISH_SEEDS, seeds);
      total += await forceSyncCollection(COLLECTIONS.SEED_ORDERS, orders);
      total += await forceSyncCollection(COLLECTIONS.FEED_PRODUCTS, feedProducts);
      total += await forceSyncCollection(COLLECTIONS.FEED_ORDERS, feedOrders);
      total += await forceSyncCollection(COLLECTIONS.CONSULTATIONS, consultations);
      total += await forceSyncCollection(COLLECTIONS.WATER_RECORDS, waterRecords);
      total += await forceSyncCollection(COLLECTIONS.GROUP_WATER_RECORDS, groupWaterRecords);
      total += await forceSyncCollection(COLLECTIONS.MARKET_PRICES, marketPrices);
      total += await forceSyncCollection(COLLECTIONS.MARKET_ARTICLES, marketArticles);
      total += await forceSyncCollection(COLLECTIONS.WORK_LOGS, workLogs);
      total += await forceSyncCollection(COLLECTIONS.FINANCIAL_TRANSACTIONS, transactions);
      total += await forceSyncCollection(COLLECTIONS.PRODUCTION_RECORDS, productionRecords);
      total += await forceSyncCollection(COLLECTIONS.FIXED_ASSETS, fixedAssets);
      total += await forceSyncCollection(COLLECTIONS.BUDIDAYA_CYCLES, budidayaCycles);
      total += await forceSyncCollection(COLLECTIONS.BUDIDAYA_TRANSACTIONS, budidayaTransactions);
      total += await forceSyncCollection(COLLECTIONS.SECRETARIAT_RECORDS, secretariatRecords);
      total += await forceSyncCollection(COLLECTIONS.SECRETARIAT_RECAPS, secretariatRecaps);
      total += await forceSyncCollection(COLLECTIONS.PAKAN_ALAMI_RECORDS, pakanAlamiRecords);
      total += await forceSyncCollection(COLLECTIONS.PAKAN_BUATAN_RECORDS, pakanBuatanRecords);
      total += await forceSyncCollection(COLLECTIONS.SPJ_SUB_KEGIATAN, spjSubKegiatanRecords);
      total += await forceSyncCollection(COLLECTIONS.SOP_RECORDS, sopRecords);
      if (employees && employees.length > 0) {
        total += await forceSyncCollection(COLLECTIONS.EMPLOYEES, employees);
      }

      await fetchFirebaseStats();
      setFirebaseStatus('connected');
      addNotification(`🔥 Sinkronisasi berhasil: ${total} dokumen tersimpan di Cloud Firestore!`);
      return { success: true, totalUploaded: total };
    } catch (err: any) {
      console.error('Error saat sinkronisasi Firebase:', err);
      setFirebaseStatus('error');
      addNotification(`⚠️ Sinkronisasi Firebase terhambat: ${err?.message || 'Error'}`);
      return { success: false, totalUploaded: 0, error: err?.message || 'Error tidak dikenal' };
    }
  };

  // Realtime Firestore synchronization for all collections
  useEffect(() => {
    testFirebaseLive();
    fetchFirebaseStats();
    const unsubs = [
      subscribeCollection<FishSeed>(COLLECTIONS.FISH_SEEDS, (data) => setSeeds(data), DEFAULT_SEEDS),
      subscribeCollection<SeedOrder>(COLLECTIONS.SEED_ORDERS, (data) => setOrders(data), DEFAULT_ORDERS),
      subscribeCollection<FeedProduct>(COLLECTIONS.FEED_PRODUCTS, (data) => setFeedProducts(data), DEFAULT_FEED_PRODUCTS),
      subscribeCollection<FeedOrder>(COLLECTIONS.FEED_ORDERS, (data) => setFeedOrders(data), DEFAULT_FEED_ORDERS),
      subscribeCollection<FishHealthConsultation>(COLLECTIONS.CONSULTATIONS, (data) => setConsultations(data), DEFAULT_CONSULTATIONS),
      subscribeCollection<WaterQualityRecord>(COLLECTIONS.WATER_RECORDS, (data) => setWaterRecords(data), DEFAULT_WATER_RECORDS),
      subscribeCollection<GroupWaterRecord>(COLLECTIONS.GROUP_WATER_RECORDS, (data) => setGroupWaterRecords(data), DEFAULT_GROUP_WATER_RECORDS),
      subscribeCollection<MarketPrice>(COLLECTIONS.MARKET_PRICES, (data) => setMarketPrices(data), DEFAULT_MARKET_PRICES),
      subscribeCollection<MarketArticle>(COLLECTIONS.MARKET_ARTICLES, (data) => setMarketArticles(data), DEFAULT_MARKET_ARTICLES),
      subscribeCollection<DailyWorkLog>(COLLECTIONS.WORK_LOGS, (data) => setWorkLogs(data), DEFAULT_WORK_LOGS),
      subscribeCollection<FinancialTransaction>(COLLECTIONS.FINANCIAL_TRANSACTIONS, (data) => setTransactions(data), DEFAULT_TRANSACTIONS),
      subscribeCollection<ProductionRecord>(COLLECTIONS.PRODUCTION_RECORDS, (data) => setProductionRecords(data), DEFAULT_PRODUCTION),
      subscribeCollection<FixedAsset>(COLLECTIONS.FIXED_ASSETS, (data) => setFixedAssets(data), DEFAULT_FIXED_ASSETS),
      subscribeCollection<BudidayaCycle>(COLLECTIONS.BUDIDAYA_CYCLES, (data) => setBudidayaCycles(data), DEFAULT_BUDIDAYA_CYCLES),
      subscribeCollection<BudidayaTransaction>(COLLECTIONS.BUDIDAYA_TRANSACTIONS, (data) => setBudidayaTransactions(data), DEFAULT_BUDIDAYA_TRANSACTIONS),
      subscribeCollection<SecretariatRecord>(COLLECTIONS.SECRETARIAT_RECORDS, (data) => setSecretariatRecords(data), DEFAULT_SECRETARIAT),
      subscribeCollection<SecretariatRecap>(COLLECTIONS.SECRETARIAT_RECAPS, (data) => setSecretariatRecaps(data), DEFAULT_SECRETARIAT_RECAPS),
      subscribeCollection<PakanAlamiRecord>(COLLECTIONS.PAKAN_ALAMI_RECORDS, (data) => setPakanAlamiRecords(data), DEFAULT_PAKAN_ALAMI),
      subscribeCollection<PakanBuatanRecord>(COLLECTIONS.PAKAN_BUATAN_RECORDS, (data) => setPakanBuatanRecords(data), DEFAULT_PAKAN_BUATAN),
      subscribeCollection<SpjSubKegiatanRecord>(COLLECTIONS.SPJ_SUB_KEGIATAN, (data) => setSpjSubKegiatanRecords(data), DEFAULT_SPJ_SUB_KEGIATAN),
      subscribeCollection<SopRecord>(COLLECTIONS.SOP_RECORDS, (data) => setSopRecords(data), DEFAULT_SOP_RECORDS),
      subscribeCollection<Employee>(COLLECTIONS.EMPLOYEES, (data) => setEmployees(data)),
    ];

    setIsFirebaseReady(true);

    return () => {
      unsubs.forEach((unsub) => {
        try {
          unsub();
        } catch (e) {
          // ignore
        }
      });
    };
  }, []);

  // LocalStorage & Firebase settings synchronizers
  useEffect(() => {
    localStorage.setItem('uptd_logo_url', uptdLogoUrl);
    saveAppSetting('uptd_logo_url', uptdLogoUrl);
  }, [uptdLogoUrl]);

  useEffect(() => {
    localStorage.setItem('uptd_login_bg_url', loginBgUrl);
    saveAppSetting('uptd_login_bg_url', loginBgUrl);
  }, [loginBgUrl]);

  useEffect(() => {
    localStorage.setItem('uptd_current_user', JSON.stringify(currentUser));
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem('uptd_is_logged_in', String(isLoggedIn));
  }, [isLoggedIn]);

  useEffect(() => {
    localStorage.setItem('uptd_dark_mode', String(darkMode));
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  useEffect(() => {
    localStorage.setItem('uptd_seeds', JSON.stringify(seeds));
  }, [seeds]);

  useEffect(() => {
    localStorage.setItem('uptd_orders', JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem('uptd_feed_products', JSON.stringify(feedProducts));
  }, [feedProducts]);

  useEffect(() => {
    localStorage.setItem('uptd_feed_orders', JSON.stringify(feedOrders));
  }, [feedOrders]);

  useEffect(() => {
    localStorage.setItem('uptd_consultations', JSON.stringify(consultations));
  }, [consultations]);

  useEffect(() => {
    localStorage.setItem('uptd_water_records', JSON.stringify(waterRecords));
  }, [waterRecords]);

  useEffect(() => {
    localStorage.setItem('uptd_group_water_records', JSON.stringify(groupWaterRecords));
  }, [groupWaterRecords]);

  useEffect(() => {
    localStorage.setItem('uptd_market_prices', JSON.stringify(marketPrices));
  }, [marketPrices]);

  useEffect(() => {
    localStorage.setItem('uptd_market_articles', JSON.stringify(marketArticles));
  }, [marketArticles]);

  useEffect(() => {
    localStorage.setItem('uptd_work_logs', JSON.stringify(workLogs));
  }, [workLogs]);

  useEffect(() => {
    localStorage.setItem('uptd_transactions', JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem('uptd_production', JSON.stringify(productionRecords));
  }, [productionRecords]);

  useEffect(() => {
    localStorage.setItem('uptd_fixed_assets', JSON.stringify(fixedAssets));
  }, [fixedAssets]);

  useEffect(() => {
    localStorage.setItem('uptd_budidaya_cycles', JSON.stringify(budidayaCycles));
  }, [budidayaCycles]);

  useEffect(() => {
    localStorage.setItem('uptd_budidaya_transactions', JSON.stringify(budidayaTransactions));
  }, [budidayaTransactions]);

  useEffect(() => {
    localStorage.setItem('uptd_secretariat_records', JSON.stringify(secretariatRecords));
  }, [secretariatRecords]);

  useEffect(() => {
    localStorage.setItem('uptd_secretariat_recaps', JSON.stringify(secretariatRecaps));
  }, [secretariatRecaps]);

  useEffect(() => {
    localStorage.setItem('uptd_pakan_alami_records', JSON.stringify(pakanAlamiRecords));
  }, [pakanAlamiRecords]);

  useEffect(() => {
    localStorage.setItem('uptd_pakan_buatan_records', JSON.stringify(pakanBuatanRecords));
  }, [pakanBuatanRecords]);

  useEffect(() => {
    localStorage.setItem('uptd_spj_sub_kegiatan', JSON.stringify(spjSubKegiatanRecords));
  }, [spjSubKegiatanRecords]);

  useEffect(() => {
    localStorage.setItem('uptd_sop_records', JSON.stringify(sopRecords));
  }, [sopRecords]);

  useEffect(() => {
    localStorage.setItem('uptd_employees', JSON.stringify(employees));
  }, [employees]);

  // Notifications helper
  const addNotification = (message: string) => {
    setNotifications(prev => [message, ...prev.slice(0, 9)]);
  };

  const clearNotifications = () => {
    setNotifications([]);
  };

  // CRUD Implementations with Firestore Realtime Sync
  // -- Seeds
  const addSeed = (seedData: Omit<FishSeed, 'id'>) => {
    const newSeed: FishSeed = {
      ...seedData,
      id: `seed-${Date.now()}`
    };
    setSeeds(prev => [...prev, newSeed]);
    saveDocument(COLLECTIONS.FISH_SEEDS, newSeed);
    addNotification(`Stok Benih baru ditambahkan: ${newSeed.name}`);
  };

  const updateSeed = (updatedSeed: FishSeed) => {
    setSeeds(prev => prev.map(s => s.id === updatedSeed.id ? updatedSeed : s));
    saveDocument(COLLECTIONS.FISH_SEEDS, updatedSeed);
    addNotification(`Stok Benih '${updatedSeed.name}' berhasil diperbarui`);
  };

  const deleteSeed = (id: string) => {
    const seed = seeds.find(s => s.id === id);
    if (seed) {
      setSeeds(prev => prev.filter(s => s.id !== id));
      removeDocument(COLLECTIONS.FISH_SEEDS, id);
      addNotification(`Benih '${seed.name}' berhasil dihapus`);
    }
  };

  // -- Orders
  const addOrder = (orderData: Omit<SeedOrder, 'id' | 'createdAt' | 'receiptNumber'>) => {
    const receiptNum = generateReceiptNumber('INV');
    const newOrder: SeedOrder = {
      ...orderData,
      id: `order-${Date.now()}`,
      createdAt: new Date().toISOString(),
      receiptNumber: receiptNum
    };
    
    setOrders(prev => [newOrder, ...prev]);
    saveDocument(COLLECTIONS.SEED_ORDERS, newOrder);
    
    // Automatically reduce seed stock if status is not 'Dibatalkan'
    if (newOrder.status !== 'Dibatalkan') {
      setSeeds(prev => prev.map(s => {
        if (s.id === newOrder.seedId) {
          const updated = { ...s, stock: Math.max(0, s.stock - newOrder.quantity) };
          saveDocument(COLLECTIONS.FISH_SEEDS, updated);
          return updated;
        }
        return s;
      }));
    }

    // If order is paid/completed immediately, or marked process, we could log finance as well
    if (newOrder.status === 'Selesai') {
      const financeTrans: FinancialTransaction = {
        id: `trans-${Date.now()}`,
        type: 'Pemasukan',
        category: 'Penjualan Benih',
        amount: newOrder.totalPrice,
        description: `Pembayaran Benih ${newOrder.seedName} ${newOrder.quantity} ekor (${newOrder.customerName})`,
        date: new Date().toISOString().slice(0, 10),
        recordedBy: currentUser.name,
        referenceId: newOrder.id,
        receiptNumber: generateReceiptNumber('FIN')
      };
      setTransactions(prev => [financeTrans, ...prev]);
      saveDocument(COLLECTIONS.FINANCIAL_TRANSACTIONS, financeTrans);
    }

    addNotification(`Pesanan baru dibuat untuk ${newOrder.customerName} (${newOrder.receiptNumber})`);
    return newOrder;
  };

  const updateOrder = (updatedOrder: SeedOrder) => {
    const originalOrder = orders.find(o => o.id === updatedOrder.id);
    
    setOrders(prev => prev.map(o => o.id === updatedOrder.id ? updatedOrder : o));
    saveDocument(COLLECTIONS.SEED_ORDERS, updatedOrder);
    
    // Adjust stock depending on changes in seedId, status, or quantity
    if (originalOrder) {
      if (originalOrder.seedId !== updatedOrder.seedId) {
        setSeeds(prev => prev.map(s => {
          if (s.id === originalOrder.seedId && originalOrder.status !== 'Dibatalkan') {
            const restored = { ...s, stock: s.stock + originalOrder.quantity };
            saveDocument(COLLECTIONS.FISH_SEEDS, restored);
            return restored;
          }
          if (s.id === updatedOrder.seedId && updatedOrder.status !== 'Dibatalkan') {
            const deducted = { ...s, stock: Math.max(0, s.stock - updatedOrder.quantity) };
            saveDocument(COLLECTIONS.FISH_SEEDS, deducted);
            return deducted;
          }
          return s;
        }));
      } else if (originalOrder.status === 'Dibatalkan' && updatedOrder.status !== 'Dibatalkan') {
        // Was canceled, now active -> reduce stock
        setSeeds(prev => prev.map(s => {
          if (s.id === updatedOrder.seedId) {
            const updated = { ...s, stock: Math.max(0, s.stock - updatedOrder.quantity) };
            saveDocument(COLLECTIONS.FISH_SEEDS, updated);
            return updated;
          }
          return s;
        }));
      } else if (originalOrder.status !== 'Dibatalkan' && updatedOrder.status === 'Dibatalkan') {
        // Was active, now canceled -> restore stock
        setSeeds(prev => prev.map(s => {
          if (s.id === updatedOrder.seedId) {
            const updated = { ...s, stock: s.stock + updatedOrder.quantity };
            saveDocument(COLLECTIONS.FISH_SEEDS, updated);
            return updated;
          }
          return s;
        }));
      } else if (originalOrder.quantity !== updatedOrder.quantity && updatedOrder.status !== 'Dibatalkan') {
        // Quantity changed -> adjust variance
        const variance = updatedOrder.quantity - originalOrder.quantity;
        setSeeds(prev => prev.map(s => {
          if (s.id === updatedOrder.seedId) {
            const updated = { ...s, stock: Math.max(0, s.stock - variance) };
            saveDocument(COLLECTIONS.FISH_SEEDS, updated);
            return updated;
          }
          return s;
        }));
      }

      // Financial sync on Order Status complete
      if (originalOrder.status !== 'Selesai' && updatedOrder.status === 'Selesai') {
        const hasFinance = transactions.some(t => t.referenceId === updatedOrder.id);
        if (!hasFinance) {
          const financeTrans: FinancialTransaction = {
            id: `trans-${Date.now()}`,
            type: 'Pemasukan',
            category: 'Penjualan Benih',
            amount: updatedOrder.totalPrice,
            description: `Pembayaran Benih ${updatedOrder.seedName} ${updatedOrder.quantity} ekor (${updatedOrder.customerName})`,
            date: new Date().toISOString().slice(0, 10),
            recordedBy: currentUser.name,
            referenceId: updatedOrder.id,
            receiptNumber: generateReceiptNumber('FIN')
          };
          setTransactions(prev => [financeTrans, ...prev]);
          saveDocument(COLLECTIONS.FINANCIAL_TRANSACTIONS, financeTrans);
        }
      }
    }

    addNotification(`Pesanan ${updatedOrder.receiptNumber} diupdate ke status: ${updatedOrder.status}`);
  };

  const deleteOrder = (id: string) => {
    const order = orders.find(o => o.id === id);
    if (order) {
      setOrders(prev => prev.filter(o => o.id !== id));
      removeDocument(COLLECTIONS.SEED_ORDERS, id);
      // If it wasn't canceled, restore stock upon deletion
      if (order.status !== 'Dibatalkan') {
        setSeeds(prev => prev.map(s => {
          if (s.id === order.seedId) {
            const updated = { ...s, stock: s.stock + order.quantity };
            saveDocument(COLLECTIONS.FISH_SEEDS, updated);
            return updated;
          }
          return s;
        }));
      }
      addNotification(`Pesanan ${order.receiptNumber} berhasil dihapus`);
    }
  };

  // -- Feed Products (Pakan Mandiri)
  const addFeedProduct = (feedData: Omit<FeedProduct, 'id'>) => {
    const newFeed: FeedProduct = {
      ...feedData,
      id: `feed-${Date.now()}`
    };
    setFeedProducts(prev => [...prev, newFeed]);
    saveDocument(COLLECTIONS.FEED_PRODUCTS, newFeed);
    addNotification(`Produk Pakan Mandiri baru ditambahkan: ${newFeed.name}`);
  };

  const updateFeedProduct = (updatedFeed: FeedProduct) => {
    setFeedProducts(prev => prev.map(f => f.id === updatedFeed.id ? updatedFeed : f));
    saveDocument(COLLECTIONS.FEED_PRODUCTS, updatedFeed);
    addNotification(`Pakan Mandiri '${updatedFeed.name}' berhasil diperbarui`);
  };

  const deleteFeedProduct = (id: string) => {
    const feed = feedProducts.find(f => f.id === id);
    if (feed) {
      setFeedProducts(prev => prev.filter(f => f.id !== id));
      removeDocument(COLLECTIONS.FEED_PRODUCTS, id);
      addNotification(`Pakan Mandiri '${feed.name}' berhasil dihapus`);
    }
  };

  // -- Feed Orders (Pemesanan Pakan Mandiri)
  const addFeedOrder = (orderData: Omit<FeedOrder, 'id' | 'createdAt' | 'receiptNumber'>) => {
    const receiptNum = generateReceiptNumber('INV');
    const newOrder: FeedOrder = {
      ...orderData,
      id: `feed-order-${Date.now()}`,
      createdAt: new Date().toISOString(),
      receiptNumber: receiptNum
    };

    setFeedOrders(prev => [newOrder, ...prev]);
    saveDocument(COLLECTIONS.FEED_ORDERS, newOrder);

    // Automatically reduce feed stock if status is not 'Dibatalkan'
    if (newOrder.status !== 'Dibatalkan') {
      setFeedProducts(prev => prev.map(f => {
        if (f.id === newOrder.feedId) {
          const updated = { ...f, stock: Math.max(0, f.stock - newOrder.quantityKg) };
          saveDocument(COLLECTIONS.FEED_PRODUCTS, updated);
          return updated;
        }
        return f;
      }));
    }

    // Financial sync if completed immediately
    if (newOrder.status === 'Selesai') {
      const financeTrans: FinancialTransaction = {
        id: `trans-${Date.now()}`,
        type: 'Pemasukan',
        category: 'Pakan',
        amount: newOrder.totalPrice,
        description: `Pembayaran Pakan ${newOrder.feedName} ${newOrder.quantityKg} kg (${newOrder.customerName})`,
        date: new Date().toISOString().slice(0, 10),
        recordedBy: currentUser.name,
        referenceId: newOrder.id,
        receiptNumber: generateReceiptNumber('FIN')
      };
      setTransactions(prev => [financeTrans, ...prev]);
      saveDocument(COLLECTIONS.FINANCIAL_TRANSACTIONS, financeTrans);
    }

    addNotification(`Pesanan pakan mandiri berhasil dibuat untuk ${newOrder.customerName} (${newOrder.receiptNumber})`);
    return newOrder;
  };

  const updateFeedOrder = (updatedOrder: FeedOrder) => {
    const originalOrder = feedOrders.find(o => o.id === updatedOrder.id);

    setFeedOrders(prev => prev.map(o => o.id === updatedOrder.id ? updatedOrder : o));
    saveDocument(COLLECTIONS.FEED_ORDERS, updatedOrder);

    // Adjust feed stock based on changes in status or quantity
    if (originalOrder) {
      if (originalOrder.status === 'Dibatalkan' && updatedOrder.status !== 'Dibatalkan') {
        // Was canceled, now active -> reduce stock
        setFeedProducts(prev => prev.map(f => {
          if (f.id === updatedOrder.feedId) {
            const updated = { ...f, stock: Math.max(0, f.stock - updatedOrder.quantityKg) };
            saveDocument(COLLECTIONS.FEED_PRODUCTS, updated);
            return updated;
          }
          return f;
        }));
      } else if (originalOrder.status !== 'Dibatalkan' && updatedOrder.status === 'Dibatalkan') {
        // Was active, now canceled -> restore stock
        setFeedProducts(prev => prev.map(f => {
          if (f.id === updatedOrder.feedId) {
            const updated = { ...f, stock: f.stock + updatedOrder.quantityKg };
            saveDocument(COLLECTIONS.FEED_PRODUCTS, updated);
            return updated;
          }
          return f;
        }));
      } else if (originalOrder.quantityKg !== updatedOrder.quantityKg && updatedOrder.status !== 'Dibatalkan') {
        // Quantity changed -> adjust variance
        const variance = updatedOrder.quantityKg - originalOrder.quantityKg;
        setFeedProducts(prev => prev.map(f => {
          if (f.id === updatedOrder.feedId) {
            const updated = { ...f, stock: Math.max(0, f.stock - variance) };
            saveDocument(COLLECTIONS.FEED_PRODUCTS, updated);
            return updated;
          }
          return f;
        }));
      }

      // Financial sync on Order Status complete
      if (originalOrder.status !== 'Selesai' && updatedOrder.status === 'Selesai') {
        const hasFinance = transactions.some(t => t.referenceId === updatedOrder.id);
        if (!hasFinance) {
          const financeTrans: FinancialTransaction = {
            id: `trans-${Date.now()}`,
            type: 'Pemasukan',
            category: 'Pakan',
            amount: updatedOrder.totalPrice,
            description: `Pembayaran Pakan ${updatedOrder.feedName} ${updatedOrder.quantityKg} kg (${updatedOrder.customerName})`,
            date: new Date().toISOString().slice(0, 10),
            recordedBy: currentUser.name,
            referenceId: updatedOrder.id,
            receiptNumber: generateReceiptNumber('FIN')
          };
          setTransactions(prev => [financeTrans, ...prev]);
          saveDocument(COLLECTIONS.FINANCIAL_TRANSACTIONS, financeTrans);
        }
      }
    }

    addNotification(`Pesanan pakan ${updatedOrder.receiptNumber} diupdate ke status: ${updatedOrder.status}`);
  };

  const deleteFeedOrder = (id: string) => {
    const order = feedOrders.find(o => o.id === id);
    if (order) {
      setFeedOrders(prev => prev.filter(o => o.id !== id));
      removeDocument(COLLECTIONS.FEED_ORDERS, id);
      if (order.status !== 'Dibatalkan') {
        setFeedProducts(prev => prev.map(f => {
          if (f.id === order.feedId) {
            const updated = { ...f, stock: f.stock + order.quantityKg };
            saveDocument(COLLECTIONS.FEED_PRODUCTS, updated);
            return updated;
          }
          return f;
        }));
      }
      addNotification(`Pesanan pakan ${order.receiptNumber} berhasil dihapus`);
    }
  };

  // -- Consultations
  const addConsultation = (consultData: Omit<FishHealthConsultation, 'id' | 'createdAt' | 'status'>) => {
    const newConsult: FishHealthConsultation = {
      ...consultData,
      id: `consult-${Date.now()}`,
      status: 'Menunggu Review',
      createdAt: new Date().toISOString(),
    };
    setConsultations(prev => [newConsult, ...prev]);
    saveDocument(COLLECTIONS.CONSULTATIONS, newConsult);
    addNotification(`Konsultasi baru diajukan oleh ${newConsult.requesterName} untuk ikan ${newConsult.fishSpecies}`);
  };

  const updateConsultation = (updatedConsult: FishHealthConsultation) => {
    const updated = { ...updatedConsult, updatedAt: new Date().toISOString() };
    setConsultations(prev => prev.map(c => c.id === updatedConsult.id ? updated : c));
    saveDocument(COLLECTIONS.CONSULTATIONS, updated);
    addNotification(`Konsultasi dari ${updatedConsult.requesterName} diperbarui (${updatedConsult.status})`);
  };

  const deleteConsultation = (id: string) => {
    const consult = consultations.find(c => c.id === id);
    if (consult) {
      setConsultations(prev => prev.filter(c => c.id !== id));
      removeDocument(COLLECTIONS.CONSULTATIONS, id);
      addNotification(`Konsultasi ${consult.requesterName} dihapus`);
    }
  };

  // -- Water Quality
  const addWaterRecord = (recordData: Omit<WaterQualityRecord, 'id' | 'createdAt'>) => {
    const ph = recordData.ph;
    const temp = recordData.temperature;
    const doVal = recordData.dissolvedOxygen;
    const ammonia = recordData.ammonia;
    
    // Determine status based on parameters
    let status: 'Normal' | 'Peringatan' | 'Bahaya' = 'Normal';
    if (ph < 5.5 || ph > 9.0 || temp < 24 || temp > 33 || doVal < 3.0 || (ammonia !== undefined && ammonia > 0.01)) {
      status = 'Bahaya';
    } else if (ph < 6.5 || ph > 8.5 || temp < 26 || temp > 31 || doVal < 4.0 || (ammonia !== undefined && ammonia > 0.008)) {
      status = 'Peringatan';
    }

    const newRecord: WaterQualityRecord = {
      ...recordData,
      status,
      id: `water-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    setWaterRecords(prev => [newRecord, ...prev]);
    saveDocument(COLLECTIONS.WATER_RECORDS, newRecord);
    addNotification(`Kualitas Air Kolam '${newRecord.poolName}' dicatat. Status: ${status}`);
  };

  const deleteWaterRecord = (id: string) => {
    const record = waterRecords.find(w => w.id === id);
    if (record) {
      setWaterRecords(prev => prev.filter(w => w.id !== id));
      removeDocument(COLLECTIONS.WATER_RECORDS, id);
      addNotification(`Catatan kualitas air ${record.poolName} dihapus`);
    }
  };

  // -- Group Water Quality
  const addGroupWaterRecord = (recordData: Omit<GroupWaterRecord, 'id' | 'createdAt'>) => {
    const ph = recordData.ph;
    const temp = recordData.temperature;
    const doVal = recordData.dissolvedOxygen;
    const ammonia = recordData.ammonia;
    const nitrite = recordData.nitrite;
    const nitrate = recordData.nitrate;
    
    // Determine status based on parameters
    let status: 'Normal' | 'Peringatan' | 'Bahaya' = 'Normal';
    if (
      ph < 5.5 || ph > 9.0 || 
      temp < 24 || temp > 33 || 
      doVal < 3.0 || 
      (ammonia !== undefined && ammonia > 0.05) ||
      (nitrite !== undefined && nitrite > 0.25) ||
      (nitrate !== undefined && nitrate > 50)
    ) {
      status = 'Bahaya';
    } else if (
      ph < 6.5 || ph > 8.5 || 
      temp < 26 || temp > 31 || 
      doVal < 4.0 || 
      (ammonia !== undefined && ammonia > 0.02) ||
      (nitrite !== undefined && nitrite > 0.05) ||
      (nitrate !== undefined && nitrate > 10)
    ) {
      status = 'Peringatan';
    }

    const newRecord: GroupWaterRecord = {
      ...recordData,
      status,
      id: `gwater-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    setGroupWaterRecords(prev => [newRecord, ...prev]);
    saveDocument(COLLECTIONS.GROUP_WATER_RECORDS, newRecord);
    addNotification(`Parameter kualitas air Kelompok '${newRecord.groupName}' berhasil dicatat.`);
  };

  const updateGroupWaterRecord = (updatedRecord: GroupWaterRecord) => {
    setGroupWaterRecords(prev => prev.map(rec => rec.id === updatedRecord.id ? updatedRecord : rec));
    saveDocument(COLLECTIONS.GROUP_WATER_RECORDS, updatedRecord);
    addNotification(`Parameter air Kelompok '${updatedRecord.groupName}' berhasil diperbarui.`);
  };

  const deleteGroupWaterRecord = (id: string) => {
    const record = groupWaterRecords.find(w => w.id === id);
    if (record) {
      setGroupWaterRecords(prev => prev.filter(w => w.id !== id));
      removeDocument(COLLECTIONS.GROUP_WATER_RECORDS, id);
      addNotification(`Catatan kualitas air kelompok ${record.groupName} dihapus`);
    }
  };

  // -- Market Prices
  const updateMarketPrice = (updatedPrice: MarketPrice) => {
    const updated = { ...updatedPrice, lastUpdated: new Date().toISOString().slice(0, 10) };
    setMarketPrices(prev => prev.map(mp => mp.id === updatedPrice.id ? updated : mp));
    saveDocument(COLLECTIONS.MARKET_PRICES, updated);
    addNotification(`Harga pasar untuk ${updatedPrice.fishName} diperbarui`);
  };

  const addMarketPrice = (priceData: Omit<MarketPrice, 'id' | 'lastUpdated'>) => {
    const newPrice: MarketPrice = {
      ...priceData,
      id: `mp-${Date.now()}`,
      lastUpdated: new Date().toISOString().slice(0, 10),
    };
    setMarketPrices(prev => [...prev, newPrice]);
    saveDocument(COLLECTIONS.MARKET_PRICES, newPrice);
    addNotification(`Informasi harga pasar baru ditambahkan untuk ${newPrice.fishName}`);
  };

  const deleteMarketPrice = (id: string) => {
    const price = marketPrices.find(p => p.id === id);
    if (price) {
      setMarketPrices(prev => prev.filter(p => p.id !== id));
      removeDocument(COLLECTIONS.MARKET_PRICES, id);
      addNotification(`Harga pasar ${price.fishName} dihapus`);
    }
  };

  // -- Market Articles (Kilas Berita)
  const addMarketArticle = (articleData: Omit<MarketArticle, 'id' | 'date'>) => {
    const newArticle: MarketArticle = {
      ...articleData,
      id: `art-${Date.now()}`,
      date: new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }),
    };
    setMarketArticles(prev => [newArticle, ...prev]);
    saveDocument(COLLECTIONS.MARKET_ARTICLES, newArticle);
    addNotification(`Kilas Berita baru ditambahkan: "${newArticle.title}"`);
  };

  const updateMarketArticle = (updatedArticle: MarketArticle) => {
    setMarketArticles(prev => prev.map(art => art.id === updatedArticle.id ? updatedArticle : art));
    saveDocument(COLLECTIONS.MARKET_ARTICLES, updatedArticle);
    addNotification(`Kilas Berita "${updatedArticle.title}" berhasil diperbarui`);
  };

  const deleteMarketArticle = (id: string) => {
    const article = marketArticles.find(art => art.id === id);
    if (article) {
      setMarketArticles(prev => prev.filter(art => art.id !== id));
      removeDocument(COLLECTIONS.MARKET_ARTICLES, id);
      addNotification(`Kilas Berita "${article.title}" telah dihapus`);
    }
  };

  // -- Daily Work Logs
  const addWorkLog = (logData: (Omit<DailyWorkLog, 'id'> & { date?: string }) | Omit<DailyWorkLog, 'id' | 'date'>) => {
    const newLog: DailyWorkLog = {
      ...logData,
      id: `log-${Date.now()}`,
      date: ('date' in logData && logData.date) ? logData.date : new Date().toISOString().slice(0, 10),
    };
    setWorkLogs(prev => [newLog, ...prev]);
    saveDocument(COLLECTIONS.WORK_LOGS, newLog);
    addNotification(`Kinerja Harian diajukan oleh ${newLog.employeeName}`);
  };

  const updateWorkLog = (updatedLog: DailyWorkLog) => {
    setWorkLogs(prev => prev.map(l => l.id === updatedLog.id ? updatedLog : l));
    saveDocument(COLLECTIONS.WORK_LOGS, updatedLog);
    addNotification(`Kinerja harian ${updatedLog.employeeName} berstatus ${updatedLog.status}`);
  };

  const deleteWorkLog = (id: string) => {
    const log = workLogs.find(l => l.id === id);
    if (log) {
      setWorkLogs(prev => prev.filter(l => l.id !== id));
      removeDocument(COLLECTIONS.WORK_LOGS, id);
      addNotification(`Kinerja harian tanggal ${log.date} dihapus`);
    }
  };

  // -- Financial Transactions
  const addTransaction = (transData: Omit<FinancialTransaction, 'id' | 'date' | 'receiptNumber'>) => {
    const newTrans: FinancialTransaction = {
      ...transData,
      id: `trans-${Date.now()}`,
      date: new Date().toISOString().slice(0, 10),
      receiptNumber: generateReceiptNumber('FIN'),
    };
    setTransactions(prev => [newTrans, ...prev]);
    saveDocument(COLLECTIONS.FINANCIAL_TRANSACTIONS, newTrans);
    addNotification(`Transaksi ${newTrans.type} baru dicatat: ${newTrans.category} - Rp ${newTrans.amount.toLocaleString('id-ID')}`);
  };

  const deleteTransaction = (id: string) => {
    const trans = transactions.find(t => t.id === id);
    if (trans) {
      setTransactions(prev => prev.filter(t => t.id !== id));
      removeDocument(COLLECTIONS.FINANCIAL_TRANSACTIONS, id);
      addNotification(`Transaksi keuangan ${trans.receiptNumber} dihapus`);
    }
  };

  // -- Fixed Assets (Aset Tetap)
  const addFixedAsset = (assetData: Omit<FixedAsset, 'id'>) => {
    const newAsset: FixedAsset = {
      ...assetData,
      id: `asset-${Date.now()}`,
    };
    setFixedAssets(prev => [newAsset, ...prev]);
    saveDocument(COLLECTIONS.FIXED_ASSETS, newAsset);
    addNotification(`Aset Tetap baru berhasil dicatat: ${newAsset.name} (${newAsset.code})`);
  };

  const updateFixedAsset = (updatedAsset: FixedAsset) => {
    setFixedAssets(prev => prev.map(a => a.id === updatedAsset.id ? updatedAsset : a));
    saveDocument(COLLECTIONS.FIXED_ASSETS, updatedAsset);
    addNotification(`Informasi Aset Tetap ${updatedAsset.name} diperbarui.`);
  };

  const deleteFixedAsset = (id: string) => {
    const asset = fixedAssets.find(a => a.id === id);
    if (asset) {
      setFixedAssets(prev => prev.filter(a => a.id !== id));
      removeDocument(COLLECTIONS.FIXED_ASSETS, id);
      addNotification(`Aset Tetap ${asset.name} (${asset.code}) dihapus.`);
    }
  };

  // -- Budidaya Operasional Cycles
  const addBudidayaCycle = (cycleData: Omit<BudidayaCycle, 'id'> & { id?: string }): string => {
    const newCycle: BudidayaCycle = {
      commodity: cycleData.commodity,
      name: cycleData.name,
      startDate: cycleData.startDate,
      endDate: cycleData.endDate,
      status: cycleData.status,
      notes: cycleData.notes,
      id: cycleData.id || `cycle-${Date.now()}`,
    };
    setBudidayaCycles(prev => [newCycle, ...prev]);
    saveDocument(COLLECTIONS.BUDIDAYA_CYCLES, newCycle);
    addNotification(`Siklus Budidaya Baru berhasil dimulai: ${newCycle.name}`);
    return newCycle.id;
  };

  const updateBudidayaCycle = (updatedCycle: BudidayaCycle) => {
    setBudidayaCycles(prev => prev.map(c => c.id === updatedCycle.id ? updatedCycle : c));
    saveDocument(COLLECTIONS.BUDIDAYA_CYCLES, updatedCycle);
    addNotification(`Informasi Siklus Budidaya ${updatedCycle.name} diperbarui.`);
  };

  const deleteBudidayaCycle = (id: string) => {
    const cycle = budidayaCycles.find(c => c.id === id);
    if (cycle) {
      setBudidayaCycles(prev => prev.filter(c => c.id !== id));
      removeDocument(COLLECTIONS.BUDIDAYA_CYCLES, id);
      // Also delete associated transactions to keep data clean
      setBudidayaTransactions(prev => prev.filter(t => t.cycleId !== id));
      addNotification(`Siklus Budidaya ${cycle.name} berhasil dihapus.`);
    }
  };

  // -- Budidaya Operasional Transactions
  const addBudidayaTransaction = (transData: Omit<BudidayaTransaction, 'id'>) => {
    const newTrans: BudidayaTransaction = {
      ...transData,
      id: `bt-${Date.now()}`,
    };
    setBudidayaTransactions(prev => [newTrans, ...prev]);
    saveDocument(COLLECTIONS.BUDIDAYA_TRANSACTIONS, newTrans);
    addNotification(`Catatan transaksi budidaya berhasil ditambahkan.`);
  };

  const updateBudidayaTransaction = (updatedTrans: BudidayaTransaction) => {
    setBudidayaTransactions(prev => prev.map(t => t.id === updatedTrans.id ? updatedTrans : t));
    saveDocument(COLLECTIONS.BUDIDAYA_TRANSACTIONS, updatedTrans);
    addNotification(`Catatan transaksi budidaya berhasil diperbarui.`);
  };

  const deleteBudidayaTransaction = (id: string) => {
    const trans = budidayaTransactions.find(t => t.id === id);
    if (trans) {
      setBudidayaTransactions(prev => prev.filter(t => t.id !== id));
      removeDocument(COLLECTIONS.BUDIDAYA_TRANSACTIONS, id);
      addNotification(`Catatan transaksi budidaya berhasil dihapus.`);
    }
  };

  // -- Laporan Administrasi Kesekretariatan
  const addSecretariatRecord = (recordData: Omit<SecretariatRecord, 'id' | 'createdAt'>) => {
    const newRecord: SecretariatRecord = {
      ...recordData,
      id: `sec-${Date.now()}`,
      createdAt: new Date().toISOString()
    };
    setSecretariatRecords(prev => [newRecord, ...prev]);
    saveDocument(COLLECTIONS.SECRETARIAT_RECORDS, newRecord);
    addNotification(`Dokumen Kesekretariatan berhasil didaftarkan: ${newRecord.docNumber}`);
  };

  const updateSecretariatRecord = (updatedRecord: SecretariatRecord) => {
    setSecretariatRecords(prev => prev.map(r => r.id === updatedRecord.id ? updatedRecord : r));
    saveDocument(COLLECTIONS.SECRETARIAT_RECORDS, updatedRecord);
    addNotification(`Dokumen Kesekretariatan ${updatedRecord.docNumber} berhasil diperbarui.`);
  };

  const deleteSecretariatRecord = (id: string) => {
    const rec = secretariatRecords.find(r => r.id === id);
    if (rec) {
      setSecretariatRecords(prev => prev.filter(r => r.id !== id));
      removeDocument(COLLECTIONS.SECRETARIAT_RECORDS, id);
      addNotification(`Dokumen Kesekretariatan ${rec.docNumber} berhasil dihapus.`);
    }
  };

  // -- Secretariat Recaps
  const addSecretariatRecap = (recapData: Omit<SecretariatRecap, 'id' | 'uploadedAt'>) => {
    const newRecap: SecretariatRecap = {
      ...recapData,
      id: `recap-${Date.now()}`,
      uploadedAt: new Date().toISOString()
    };
    setSecretariatRecaps(prev => [newRecap, ...prev]);
    saveDocument(COLLECTIONS.SECRETARIAT_RECAPS, newRecap);
    addNotification(`Berkas Rekapan Bulanan berhasil diunggah: ${newRecap.fileName}`);
  };

  const deleteSecretariatRecap = (id: string) => {
    const rec = secretariatRecaps.find(r => r.id === id);
    if (rec) {
      setSecretariatRecaps(prev => prev.filter(r => r.id !== id));
      removeDocument(COLLECTIONS.SECRETARIAT_RECAPS, id);
      addNotification(`Berkas Rekapan Bulanan ${rec.fileName} berhasil dihapus.`);
    }
  };

  // -- Catatan Pakan Alami
  const addPakanAlamiRecord = (recordData: Omit<PakanAlamiRecord, 'id' | 'createdAt'>) => {
    const newRecord: PakanAlamiRecord = {
      ...recordData,
      id: `pakan-alami-${Date.now()}`,
      createdAt: new Date().toISOString()
    };
    setPakanAlamiRecords(prev => [newRecord, ...prev]);
    saveDocument(COLLECTIONS.PAKAN_ALAMI_RECORDS, newRecord);
    addNotification(`Catatan Pakan Alami (${newRecord.jenisPakan}) berhasil disimpan.`);
  };

  const updatePakanAlamiRecord = (updatedRecord: PakanAlamiRecord) => {
    setPakanAlamiRecords(prev => prev.map(r => r.id === updatedRecord.id ? updatedRecord : r));
    saveDocument(COLLECTIONS.PAKAN_ALAMI_RECORDS, updatedRecord);
    addNotification(`Catatan Pakan Alami (${updatedRecord.jenisPakan}) berhasil diperbarui.`);
  };

  const deletePakanAlamiRecord = (id: string) => {
    const rec = pakanAlamiRecords.find(r => r.id === id);
    if (rec) {
      setPakanAlamiRecords(prev => prev.filter(r => r.id !== id));
      removeDocument(COLLECTIONS.PAKAN_ALAMI_RECORDS, id);
      addNotification(`Catatan Pakan Alami (${rec.jenisPakan}) berhasil dihapus.`);
    }
  };

  // -- Catatan Pakan Buatan
  const addPakanBuatanRecord = (recordData: Omit<PakanBuatanRecord, 'id' | 'createdAt'>) => {
    const newRecord: PakanBuatanRecord = {
      ...recordData,
      id: `pakan-buatan-${Date.now()}`,
      createdAt: new Date().toISOString()
    };
    setPakanBuatanRecords(prev => [newRecord, ...prev]);
    saveDocument(COLLECTIONS.PAKAN_BUATAN_RECORDS, newRecord);
    addNotification(`Catatan Pakan Buatan (${newRecord.jenisPakan}) berhasil disimpan.`);
  };

  const updatePakanBuatanRecord = (updatedRecord: PakanBuatanRecord) => {
    setPakanBuatanRecords(prev => prev.map(r => r.id === updatedRecord.id ? updatedRecord : r));
    saveDocument(COLLECTIONS.PAKAN_BUATAN_RECORDS, updatedRecord);
    addNotification(`Catatan Pakan Buatan (${updatedRecord.jenisPakan}) berhasil diperbarui.`);
  };

  const deletePakanBuatanRecord = (id: string) => {
    const rec = pakanBuatanRecords.find(r => r.id === id);
    if (rec) {
      setPakanBuatanRecords(prev => prev.filter(r => r.id !== id));
      removeDocument(COLLECTIONS.PAKAN_BUATAN_RECORDS, id);
      addNotification(`Catatan Pakan Buatan (${rec.jenisPakan}) berhasil dihapus.`);
    }
  };

  // -- Laporan SPJ Sub Kegiatan
  const addSpjSubKegiatanRecord = (recordData: Omit<SpjSubKegiatanRecord, 'id' | 'createdAt'>) => {
    const newRecord: SpjSubKegiatanRecord = {
      ...recordData,
      id: `spj-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    setSpjSubKegiatanRecords(prev => [newRecord, ...prev]);
    saveDocument(COLLECTIONS.SPJ_SUB_KEGIATAN, newRecord);
    addNotification(`Dokumen SPJ Sub-Kegiatan (${newRecord.nomorSpj}) berhasil ditambahkan.`);
  };

  const updateSpjSubKegiatanRecord = (updatedRecord: SpjSubKegiatanRecord) => {
    setSpjSubKegiatanRecords(prev => prev.map(r => r.id === updatedRecord.id ? updatedRecord : r));
    saveDocument(COLLECTIONS.SPJ_SUB_KEGIATAN, updatedRecord);
    addNotification(`Dokumen SPJ Sub-Kegiatan (${updatedRecord.nomorSpj}) berhasil diperbarui.`);
  };

  const deleteSpjSubKegiatanRecord = (id: string) => {
    const rec = spjSubKegiatanRecords.find(r => r.id === id);
    if (rec) {
      setSpjSubKegiatanRecords(prev => prev.filter(r => r.id !== id));
      removeDocument(COLLECTIONS.SPJ_SUB_KEGIATAN, id);
      addNotification(`Dokumen SPJ Sub-Kegiatan (${rec.nomorSpj}) berhasil dihapus.`);
    }
  };

  // -- Catatan SOP (Pembenihan, Pembesaran, Pembuatan Pakan Mandiri)
  const addSopRecord = (recordData: Omit<SopRecord, 'id' | 'createdAt'>) => {
    const newRecord: SopRecord = {
      ...recordData,
      id: `sop-${Date.now()}`,
      createdAt: new Date().toISOString()
    };
    setSopRecords(prev => [newRecord, ...prev]);
    saveDocument(COLLECTIONS.SOP_RECORDS, newRecord);
    addNotification(`Catatan SOP (${newRecord.title}) berhasil ditambahkan.`);
  };

  const updateSopRecord = (updatedRecord: SopRecord) => {
    setSopRecords(prev => prev.map(r => r.id === updatedRecord.id ? updatedRecord : r));
    saveDocument(COLLECTIONS.SOP_RECORDS, updatedRecord);
    addNotification(`Catatan SOP (${updatedRecord.title}) berhasil diperbarui.`);
  };

  const deleteSopRecord = (id: string) => {
    const rec = sopRecords.find(r => r.id === id);
    if (rec) {
      setSopRecords(prev => prev.filter(r => r.id !== id));
      removeDocument(COLLECTIONS.SOP_RECORDS, id);
      addNotification(`Catatan SOP (${rec.title}) berhasil dihapus.`);
    }
  };

  // -- Production Records
  const addProductionRecord = (prodData: Omit<ProductionRecord, 'id'>) => {
    const newProd: ProductionRecord = {
      ...prodData,
      id: `prod-${Date.now()}`,
    };
    setProductionRecords(prev => [newProd, ...prev]);
    saveDocument(COLLECTIONS.PRODUCTION_RECORDS, newProd);
    addNotification(`Catatan Produksi kolam ${newProd.poolId} ditambahkan.`);
  };

  const updateProductionRecord = (updatedProd: ProductionRecord) => {
    setProductionRecords(prev => prev.map(p => p.id === updatedProd.id ? updatedProd : p));
    saveDocument(COLLECTIONS.PRODUCTION_RECORDS, updatedProd);
    addNotification(`Catatan Produksi kolam ${updatedProd.poolId} diperbarui.`);
  };

  const deleteProductionRecord = (id: string) => {
    const prod = productionRecords.find(p => p.id === id);
    if (prod) {
      setProductionRecords(prev => prev.filter(p => p.id !== id));
      removeDocument(COLLECTIONS.PRODUCTION_RECORDS, id);
      addNotification(`Catatan Produksi kolam ${prod.poolId} dihapus.`);
    }
  };

  // -- Employees
  const addEmployee = (empData: Omit<Employee, 'id'>) => {
    const newEmp: Employee = {
      ...empData,
      id: `emp-${Date.now()}`,
    };
    setEmployees(prev => [...prev, newEmp]);
    saveDocument(COLLECTIONS.EMPLOYEES, newEmp);
    addNotification(`Karyawan baru ditambahkan: ${newEmp.name}`);
  };

  const updateEmployee = (updatedEmp: Employee) => {
    setEmployees(prev => prev.map(e => e.id === updatedEmp.id ? updatedEmp : e));
    saveDocument(COLLECTIONS.EMPLOYEES, updatedEmp);
    addNotification(`Data karyawan ${updatedEmp.name} diperbarui.`);
  };

  const deleteEmployee = (id: string) => {
    const emp = employees.find(e => e.id === id);
    if (emp) {
      setEmployees(prev => prev.filter(e => e.id !== id));
      removeDocument(COLLECTIONS.EMPLOYEES, id);
      addNotification(`Karyawan ${emp.name} dinonaktifkan/dihapus.`);
    }
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        setCurrentUser,
        isLoggedIn,
        setIsLoggedIn,
        darkMode,
        setDarkMode,
        isFirebaseReady,
        seeds,
        addSeed,
        updateSeed,
        deleteSeed,
        orders,
        addOrder,
        updateOrder,
        deleteOrder,
        feedProducts,
        addFeedProduct,
        updateFeedProduct,
        deleteFeedProduct,
        feedOrders,
        addFeedOrder,
        updateFeedOrder,
        deleteFeedOrder,
        consultations,
        addConsultation,
        updateConsultation,
        deleteConsultation,
        waterRecords,
        addWaterRecord,
        deleteWaterRecord,
        groupWaterRecords,
        addGroupWaterRecord,
        updateGroupWaterRecord,
        deleteGroupWaterRecord,
        marketPrices,
        updateMarketPrice,
        addMarketPrice,
        deleteMarketPrice,
        marketArticles,
        addMarketArticle,
        updateMarketArticle,
        deleteMarketArticle,
        workLogs,
        addWorkLog,
        updateWorkLog,
        deleteWorkLog,
        transactions,
        addTransaction,
        deleteTransaction,
        productionRecords,
        addProductionRecord,
        updateProductionRecord,
        deleteProductionRecord,
        employees,
        addEmployee,
        updateEmployee,
        deleteEmployee,
        notifications,
        addNotification,
        clearNotifications,
        uptdLogoUrl,
        setUptdLogoUrl,
        loginBgUrl,
        setLoginBgUrl,
        fixedAssets,
        addFixedAsset,
        updateFixedAsset,
        deleteFixedAsset,
        budidayaCycles,
        addBudidayaCycle,
        updateBudidayaCycle,
        deleteBudidayaCycle,
        budidayaTransactions,
        addBudidayaTransaction,
        updateBudidayaTransaction,
        deleteBudidayaTransaction,
        secretariatRecords,
        addSecretariatRecord,
        updateSecretariatRecord,
        deleteSecretariatRecord,
        secretariatRecaps,
        addSecretariatRecap,
        deleteSecretariatRecap,
        pakanAlamiRecords,
        addPakanAlamiRecord,
        updatePakanAlamiRecord,
        deletePakanAlamiRecord,
        pakanBuatanRecords,
        addPakanBuatanRecord,
        updatePakanBuatanRecord,
        deletePakanBuatanRecord,
        spjSubKegiatanRecords,
        addSpjSubKegiatanRecord,
        updateSpjSubKegiatanRecord,
        deleteSpjSubKegiatanRecord,
        sopRecords,
        addSopRecord,
        updateSopRecord,
        deleteSopRecord,
        firebaseStatus,
        firebaseStats,
        syncAllToFirebase,
        fetchFirebaseStats,
        testFirebaseLive,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
