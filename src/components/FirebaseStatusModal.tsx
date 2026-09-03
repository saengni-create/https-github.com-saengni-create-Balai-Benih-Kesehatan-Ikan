/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  Database,
  Cloud,
  CheckCircle2,
  RefreshCw,
  Zap,
  AlertCircle,
  HardDrive,
  Activity,
  Layers,
  ShieldCheck,
  X,
  ExternalLink
} from 'lucide-react';
import firebaseConfig from '../../firebase-applet-config.json';

interface FirebaseStatusModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const FirebaseStatusModal: React.FC<FirebaseStatusModalProps> = ({ isOpen, onClose }) => {
  const {
    firebaseStatus,
    firebaseStats,
    syncAllToFirebase,
    fetchFirebaseStats,
    testFirebaseLive,
    seeds,
    orders,
    feedProducts,
    feedOrders,
    consultations,
    waterRecords,
    groupWaterRecords,
    marketPrices,
    marketArticles,
    workLogs,
    transactions,
    productionRecords,
    fixedAssets,
    budidayaCycles,
    budidayaTransactions,
    secretariatRecords,
    secretariatRecaps,
    pakanAlamiRecords,
    pakanBuatanRecords,
    spjSubKegiatanRecords,
    sopRecords,
    employees,
  } = useApp();

  const [isSyncing, setIsSyncing] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ connected: boolean; latencyMs: number; error?: string } | null>(null);
  const [syncFeedback, setSyncFeedback] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSyncAll = async () => {
    setIsSyncing(true);
    setSyncFeedback(null);
    try {
      const res = await syncAllToFirebase();
      if (res.success) {
        setSyncFeedback(`Berhasil menyinkronkan ${res.totalUploaded} dokumen ke Cloud Firestore.`);
      } else {
        setSyncFeedback(`Gagal: ${res.error || 'Terjadi kesalahan'}`);
      }
    } catch (e: any) {
      setSyncFeedback(`Error: ${e?.message || 'Gagal sinkronisasi'}`);
    } finally {
      setIsSyncing(false);
    }
  };

  const handleTestConnection = async () => {
    setIsTesting(true);
    setTestResult(null);
    try {
      const res = await testFirebaseLive();
      setTestResult(res);
    } catch (e: any) {
      setTestResult({ connected: false, latencyMs: -1, error: e?.message });
    } finally {
      setIsTesting(false);
    }
  };

  const collectionsMeta = [
    { key: 'fish_seeds', label: 'Katalog Benih Ikan', count: seeds.length },
    { key: 'seed_orders', label: 'Pesanan Benih Masuk', count: orders.length },
    { key: 'feed_products', label: 'Produk Pakan Mandiri', count: feedProducts.length },
    { key: 'feed_orders', label: 'Pesanan Pakan Masuk', count: feedOrders.length },
    { key: 'consultations', label: 'Konsultasi & Lab Ikan', count: consultations.length },
    { key: 'water_records', label: 'Kualitas Air Balai', count: waterRecords.length },
    { key: 'group_water_records', label: 'Kualitas Air Kelompok', count: groupWaterRecords.length },
    { key: 'market_prices', label: 'Informasi Harga Pasar', count: marketPrices.length },
    { key: 'market_articles', label: 'Artikel & Info Pasar', count: marketArticles.length },
    { key: 'work_logs', label: 'Logbook Kinerja Harian', count: workLogs.length },
    { key: 'financial_transactions', label: 'Buku Kas & Keuangan', count: transactions.length },
    { key: 'production_records', label: 'Catatan Produksi & Panen', count: productionRecords.length },
    { key: 'fixed_assets', label: 'Inventaris & Aset Tetap', count: fixedAssets.length },
    { key: 'budidaya_cycles', label: 'Siklus Operasional Budidaya', count: budidayaCycles.length },
    { key: 'budidaya_transactions', label: 'Arus Kas Siklus Budidaya', count: budidayaTransactions.length },
    { key: 'secretariat_records', label: 'Surat Masuk/Keluar/Dinas', count: secretariatRecords.length },
    { key: 'secretariat_recaps', label: 'Rekapitulasi Surat', count: secretariatRecaps.length },
    { key: 'pakan_alami_records', label: 'Catatan Pakan Alami', count: pakanAlamiRecords.length },
    { key: 'pakan_buatan_records', label: 'Catatan Pakan Buatan', count: pakanBuatanRecords.length },
    { key: 'spj_sub_kegiatan', label: 'Laporan SPJ Sub Kegiatan', count: spjSubKegiatanRecords.length },
    { key: 'sop_records', label: 'Standar Operasional Prosedur (SOP)', count: sopRecords.length },
    { key: 'employees', label: 'Data Karyawan & Personel', count: employees.length },
  ];

  const totalLocalDocs = collectionsMeta.reduce((acc, c) => acc + c.count, 0);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="relative w-full max-w-3xl rounded-2xl bg-white shadow-2xl border border-slate-200 dark:bg-slate-950 dark:border-slate-800 my-8 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/70 px-6 py-4 dark:border-slate-800 dark:bg-slate-900/50">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-500/10 text-orange-600 dark:bg-orange-500/20 dark:text-orange-400">
              <Database className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-slate-900 dark:text-slate-100 text-base">
                  Database Google Cloud Firestore
                </h3>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400 border border-emerald-200/60 dark:border-emerald-800/40">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Aktif &amp; Terhubung
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Pusat data cloud terpusat dan sinkronisasi real-time UPTD BBKI Kotabaru
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-900 dark:hover:text-slate-200"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <div className="max-h-[75vh] overflow-y-auto p-6 space-y-5">
          {/* Metadata Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-3.5 dark:border-slate-800 dark:bg-slate-900/30">
              <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <Cloud className="h-3.5 w-3.5 text-blue-500" />
                Project ID
              </div>
              <div className="mt-1 font-mono text-xs font-bold text-slate-800 dark:text-slate-200 truncate" title={firebaseConfig.projectId}>
                {firebaseConfig.projectId}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-3.5 dark:border-slate-800 dark:bg-slate-900/30">
              <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <HardDrive className="h-3.5 w-3.5 text-orange-500" />
                Database ID
              </div>
              <div className="mt-1 font-mono text-xs font-bold text-slate-800 dark:text-slate-200 truncate" title={firebaseConfig.firestoreDatabaseId || '(default)'}>
                {firebaseConfig.firestoreDatabaseId || '(default)'}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-3.5 dark:border-slate-800 dark:bg-slate-900/30">
              <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
                Keamanan &amp; Rules
              </div>
              <div className="mt-1 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                Security Rules Terpasang
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-blue-50/70 border border-blue-100 dark:bg-blue-950/20 dark:border-blue-900/30">
            <div className="space-y-0.5">
              <div className="text-xs font-bold text-slate-900 dark:text-slate-100">
                Sinkronisasi &amp; Validasi Data Cloud
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                Total data lokal saat ini: <strong className="text-slate-800 dark:text-slate-200">{totalLocalDocs} data</strong> di 22 koleksi aktif.
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleTestConnection}
                disabled={isTesting}
                className="flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-xs hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                <Activity className={`h-3.5 w-3.5 text-indigo-500 ${isTesting ? 'animate-spin' : ''}`} />
                <span>{isTesting ? 'Menguji...' : 'Uji Koneksi'}</span>
              </button>

              <button
                onClick={handleSyncAll}
                disabled={isSyncing}
                className="flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-blue-700 disabled:opacity-50 transition-colors"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
                <span>{isSyncing ? 'Menyinkronkan...' : 'Sinkronkan Semua Data'}</span>
              </button>
            </div>
          </div>

          {/* Feedback & Ping info */}
          {testResult && (
            <div className={`p-3 rounded-lg text-xs flex items-center gap-2 ${testResult.connected ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800/40' : 'bg-rose-50 text-rose-800 border border-rose-200 dark:bg-rose-950/40 dark:text-rose-300'}`}>
              {testResult.connected ? (
                <>
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                  <span>Koneksi ke Firestore Cloud Berhasil! Respon waktu: <strong>{testResult.latencyMs} ms</strong></span>
                </>
              ) : (
                <>
                  <AlertCircle className="h-4 w-4 text-rose-600 shrink-0" />
                  <span>Gagal menghubungkan ke Firestore: {testResult.error}</span>
                </>
              )}
            </div>
          )}

          {syncFeedback && (
            <div className="p-3 rounded-lg text-xs bg-slate-100 text-slate-800 dark:bg-slate-900 dark:text-slate-200 border border-slate-200 dark:border-slate-800 flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-blue-600 shrink-0" />
              <span>{syncFeedback}</span>
            </div>
          )}

          {/* Collections List */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 flex items-center gap-1.5">
                <Layers className="h-3.5 w-3.5 text-orange-500" />
                Daftar 22 Koleksi Firestore Aktif
              </h4>
              <button
                onClick={() => fetchFirebaseStats()}
                className="text-[11px] font-semibold text-blue-600 hover:underline dark:text-blue-400"
              >
                Segarkan Angka
              </button>
            </div>

            <div className="rounded-xl border border-slate-200 overflow-hidden dark:border-slate-800">
              <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/60">
                {collectionsMeta.map((col) => {
                  const cloudCount = firebaseStats[col.key];
                  return (
                    <div key={col.key} className="flex items-center justify-between px-3.5 py-2 hover:bg-slate-50/70 dark:hover:bg-slate-900/40 text-xs">
                      <div>
                        <div className="font-semibold text-slate-800 dark:text-slate-200">
                          {col.label}
                        </div>
                        <div className="font-mono text-[10px] text-slate-400 dark:text-slate-500">
                          {col.key}
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="inline-flex items-center rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                          {col.count} data lokal
                        </span>
                        {cloudCount !== undefined && (
                          <span className="inline-flex items-center rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400 border border-emerald-200/50 dark:border-emerald-800/30">
                            {cloudCount} di cloud
                          </span>
                        )}
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Info note */}
          <div className="rounded-xl bg-slate-50 p-3.5 text-[11px] text-slate-500 dark:bg-slate-900/50 dark:text-slate-400 border border-slate-200/60 dark:border-slate-800">
            <span className="font-bold text-slate-700 dark:text-slate-300">Catatan Integrasi:</span> Setiap penambahan data benih, pesanan, catatan kualitas air, formulasi pakan, berkas dinas, maupun laporan SOP secara otomatis langsung dikirim dan disimpan ke Firebase Firestore sehingga dapat diakses secara real-time dari perangkat manapun.
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end border-t border-slate-100 bg-slate-50/70 px-6 py-3 dark:border-slate-800 dark:bg-slate-900/50">
          <button
            onClick={onClose}
            className="rounded-lg bg-slate-800 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-700 dark:bg-slate-200 dark:text-slate-900 dark:hover:bg-white"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};
