/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  TrendingUp,
  ShoppingBag,
  HeartPulse,
  Coins,
  CheckCircle2,
  AlertTriangle,
  Waves,
  ArrowUpRight,
  PlusCircle,
  FileCheck,
  Award,
  Database,
  RefreshCw,
  Cloud
} from 'lucide-react';
import { FirebaseStatusModal } from './FirebaseStatusModal';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell
} from 'recharts';

interface DashboardViewProps {
  setActiveTab: (tab: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({ setActiveTab }) => {
  const {
    currentUser,
    seeds,
    orders,
    consultations,
    waterRecords,
    transactions,
    productionRecords,
    syncAllToFirebase,
    firebaseStatus
  } = useApp();

  const [showFirebaseModal, setShowFirebaseModal] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);

  // 1. KPI Calculations
  const totalStock = seeds.reduce((sum, s) => sum + s.stock, 0);
  
  const pendingOrders = orders.filter(o => o.status !== 'Selesai' && o.status !== 'Dibatalkan').length;
  
  const pendingConsults = consultations.filter(c => c.status !== 'Selesai').length;

  const totalRevenue = transactions
    .filter(t => t.type === 'Pemasukan')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpense = transactions
    .filter(t => t.type === 'Pengeluaran')
    .reduce((sum, t) => sum + t.amount, 0);

  const netCashFlow = totalRevenue - totalExpense;

  // 2. Charts Data Preparation
  // A. Seed Species Distribution (Donut Chart)
  const speciesData = seeds.map(s => {
    const totalOrdered = orders
      .filter(o => o.seedId === s.id && o.status !== 'Dibatalkan')
      .reduce((sum, o) => sum + o.quantity, 0);
    return {
      id: s.id,
      name: s.name.replace(/^(Benih|Larva)\s+/i, ''),
      value: totalOrdered || 1000 // default dummy weight if no orders
    };
  });

  const COLORS = ['#0891b2', '#0d9488', '#10b981', '#2dd4bf', '#14b8a6'];

  // B. Production Data (Bar Chart)
  const productionData = productionRecords.map(p => ({
    name: p.fishName.replace(/^(Benih|Larva)\s+/i, ''),
    Target: p.quantityPlanted,
    Realisasi: p.quantityHarvested,
    SurvivalRate: p.survivalRate
  }));

  // C. Water Temp & pH Trends (Line Chart)
  const waterTrendData = waterRecords.map((w, idx) => ({
    time: `Log ${idx + 1}`,
    pH: w.ph,
    Temp: w.temperature,
    DO: w.dissolvedOxygen
  })).reverse();

  // Status warnings count
  const warningWaterPools = waterRecords.filter(w => w.status !== 'Normal');

  return (
    <div id="dashboard-view" className="space-y-6">
      {/* Welcome Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-blue-700 via-blue-800 to-indigo-900 p-6 text-white shadow-lg dark:from-slate-900 dark:via-blue-950 dark:to-slate-950 dark:shadow-none">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="rounded-full bg-blue-500/20 px-3 py-1 text-xs font-semibold text-blue-200 border border-blue-400/20">
              Sistem Manajemen Terpadu
            </span>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">
              Selamat Datang, {currentUser.name}!
            </h2>
            <p className="mt-1 text-sm text-blue-100/80">
              Anda masuk sebagai <strong className="text-white font-semibold">{currentUser.role}</strong>. Kendali penuh operasional balai benih dan pemantauan kesehatan ikan di ujung jari Anda.
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <span className="flex h-3 w-3 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
            </span>
            <div className="text-right">
              <div className="text-xs text-blue-200 font-mono">Status Sistem</div>
              <div className="text-sm font-bold">Online &amp; Aktif</div>
            </div>
          </div>
        </div>
      </div>

      {/* Firebase Cloud Firestore Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 rounded-xl border border-orange-200/90 bg-gradient-to-r from-orange-50/80 via-amber-50/50 to-orange-50/60 p-4 shadow-xs dark:border-orange-950/50 dark:bg-slate-900/80">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-500/10 text-orange-600 dark:bg-orange-500/20 dark:text-orange-400">
            <Database className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">
                Penyimpanan Data Google Cloud Firestore Aktif
              </h4>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100/80 px-2 py-0.5 text-[10px] font-bold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Live Sync
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
              Seluruh data benih, pesanan, pakan, kualitas air, dan pembukuan tersinkronisasi secara persisten ke Firebase Cloud.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto justify-end">
          <button
            onClick={() => setShowFirebaseModal(true)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-2xs hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            Info Database
          </button>
          <button
            onClick={async () => {
              setIsSyncing(true);
              try {
                await syncAllToFirebase();
              } finally {
                setIsSyncing(false);
              }
            }}
            disabled={isSyncing}
            className="flex items-center gap-1.5 rounded-lg bg-orange-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-orange-700 disabled:opacity-50 transition-colors"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
            <span>{isSyncing ? 'Menyinkronkan...' : 'Sinkronkan Sekarang'}</span>
          </button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className={`grid gap-4 sm:grid-cols-2 ${currentUser.role === 'Publik' ? 'lg:grid-cols-3' : 'lg:grid-cols-4'}`}>
        {/* KPI 1: Stocks */}
        <div className="rounded-xl border border-slate-100 bg-white p-5 shadow-xs transition-transform hover:scale-[1.01] dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">Total Stok Benih</span>
            <div className="rounded-lg bg-blue-50 p-2 text-blue-600 dark:bg-blue-950/40 dark:text-blue-400">
              <ShoppingBag className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-2xl font-extrabold text-slate-800 dark:text-slate-100 font-mono">
              {totalStock.toLocaleString('id-ID')}
            </h3>
            <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
              <span className="font-semibold text-emerald-600">Unggul</span> ekor benih siap tebar
            </p>
          </div>
        </div>

        {/* KPI 2: Active Orders */}
        <div className="rounded-xl border border-slate-100 bg-white p-5 shadow-xs transition-transform hover:scale-[1.01] dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">Pemesanan Aktif</span>
            <div className="rounded-lg bg-emerald-50 p-2 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400">
              <TrendingUp className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-2xl font-extrabold text-slate-800 dark:text-slate-100 font-mono">
              {pendingOrders}
            </h3>
            <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
              <span className="font-semibold text-blue-600">{orders.length}</span> transaksi terdaftar
            </p>
          </div>
        </div>

        {/* KPI 3: Consultations */}
        <div className="rounded-xl border border-slate-100 bg-white p-5 shadow-xs transition-transform hover:scale-[1.01] dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">Pending Konsultasi</span>
            <div className="rounded-lg bg-indigo-50 p-2 text-indigo-600 dark:bg-indigo-950/40 dark:text-indigo-400">
              <HeartPulse className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-2xl font-extrabold text-slate-800 dark:text-slate-100 font-mono">
              {pendingConsults}
            </h3>
            <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
              Butuh perhatian dokter/teknisi ikan
            </p>
          </div>
        </div>

        {/* KPI 4: Financial Accounting */}
        {currentUser.role !== 'Publik' && (
          <div className="rounded-xl border border-slate-100 bg-white p-5 shadow-xs transition-transform hover:scale-[1.01] dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">Arus Kas Bersih</span>
              <div className={`rounded-lg p-2 ${netCashFlow >= 0 ? 'bg-teal-50 text-teal-600 dark:bg-teal-950/40 dark:text-teal-400' : 'bg-red-50 text-red-600 dark:bg-red-950/40'}`}>
                <Coins className="h-5 w-5" />
              </div>
            </div>
            <div className="mt-4">
              <h3 className={`text-xl font-extrabold font-mono ${netCashFlow >= 0 ? 'text-teal-600 dark:text-teal-400' : 'text-red-500'}`}>
                Rp {netCashFlow.toLocaleString('id-ID')}
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Bulan berjalan (Juni 2026)
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Main Charts & Analytics Grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Chart A: Production volume (Bar Chart) - 2 cols on desktop */}
        {currentUser.role !== 'Publik' && (
          <div className="rounded-xl border border-slate-100 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 lg:col-span-2">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                  Data Produksi Benih per Komoditas (Ekor)
                </h3>
                <p className="text-xs text-slate-400">Perbandingan Target Penyebaran &amp; Hasil Panen</p>
              </div>
              <span className="rounded-md bg-blue-50 px-2.5 py-1 text-[10px] font-bold text-blue-600 dark:bg-blue-950/40 dark:text-blue-400">
                Pokja UPTD
              </span>
            </div>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={productionData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" className="dark:stroke-slate-800" />
                  <XAxis dataKey="name" stroke="#94A3B8" fontSize={11} tickLine={false} />
                  <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#1E293B',
                      borderRadius: '8px',
                      color: '#FFF',
                      fontSize: '12px',
                      border: 'none',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                  <Bar dataKey="Target" fill="#0891b2" radius={[4, 4, 0, 0]} name="Target Tebar" />
                  <Bar dataKey="Realisasi" fill="#0d9488" radius={[4, 4, 0, 0]} name="Realisasi Panen" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* Chart B: Distribution Species Share (Donut Chart) */}
        <div className={`rounded-xl border border-slate-100 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 ${currentUser.role === 'Publik' ? 'lg:col-span-3' : ''}`}>
          <div className="mb-4">
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">
              Proporsi Pemesanan Benih
            </h3>
            <p className="text-xs text-slate-400">Distribusi benih terlaris minggu ini</p>
          </div>
          <div className="relative flex h-56 items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={speciesData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {speciesData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            {/* Center Absolute Label */}
            <div className="absolute flex flex-col items-center">
              <span className="text-xs font-semibold text-slate-400">Spesies</span>
              <span className="text-lg font-extrabold text-slate-800 dark:text-slate-100 font-mono">
                {seeds.length} Jenis
              </span>
            </div>
          </div>
          {/* Legend indicators */}
          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-50 dark:border-slate-800 text-[11px]">
            {speciesData.map((d, idx) => (
              <div key={d.id} className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }} />
                <span className="truncate font-medium text-slate-600 dark:text-slate-400">{d.name}</span>
                <span className="font-bold font-mono text-slate-400">({Math.round((d.value / (speciesData.reduce((s, e) => s + e.value, 0) || 1)) * 100)}%)</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Water Monitoring & Action Area */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {/* Left Widget: Water quality warning list */}
        <div className="rounded-xl border border-slate-100 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                Pemantauan Kualitas Air Kolam (Sistem Terpadu)
              </h3>
              <p className="text-xs text-slate-400">Real-time sensor &amp; entri harian Teknisi</p>
            </div>
            {warningWaterPools.length > 0 ? (
              <span className="flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[10px] font-bold text-amber-700 dark:bg-amber-950/40 dark:text-amber-400 border border-amber-100 dark:border-amber-900 animate-pulse">
                <AlertTriangle className="h-3.5 w-3.5" />
                <span>{warningWaterPools.length} Kolam Peringatan</span>
              </span>
            ) : (
              <span className="flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900">
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>Semua Kolam Aman</span>
              </span>
            )}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:border-slate-800">
                  <th className="py-2.5">Nama Kolam / Bak</th>
                  <th className="py-2.5">pH Air</th>
                  <th className="py-2.5">Suhu (°C)</th>
                  <th className="py-2.5">Oksigen Terlarut (DO)</th>
                  <th className="py-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 dark:divide-slate-800/50">
                {waterRecords.slice(0, 3).map((w) => (
                  <tr key={w.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/40">
                    <td className="py-3 font-semibold text-slate-700 dark:text-slate-300">{w.poolName}</td>
                    <td className="py-3 font-mono font-bold text-slate-800 dark:text-slate-200">{w.ph}</td>
                    <td className="py-3 font-mono">{w.temperature}°C</td>
                    <td className="py-3 font-mono">{w.dissolvedOxygen} mg/L</td>
                    <td className="py-3">
                      <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[9px] font-bold border ${
                        w.status === 'Normal'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-100 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-900'
                          : w.status === 'Peringatan'
                          ? 'bg-amber-50 text-amber-700 border-amber-100 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-900'
                          : 'bg-red-50 text-red-700 border-red-100 dark:bg-red-950/40 dark:text-red-400 dark:border-red-900'
                      }`}>
                        <span className={`h-1 w-1 rounded-full ${w.status === 'Normal' ? 'bg-emerald-500' : w.status === 'Peringatan' ? 'bg-amber-500' : 'bg-red-500'}`} />
                        {w.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-50 dark:border-slate-800 flex justify-end">
            <button
              id="view-water-details-btn"
              className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:underline dark:text-blue-400"
              onClick={() => setActiveTab('health')}
            >
              <span>Kelola &amp; Catat Kualitas Air</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Right Widget: Role customized quick operations */}
        <div className="rounded-xl border border-slate-100 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-4">
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">
              Operasional Cepat ({currentUser.role})
            </h3>
            <p className="text-xs text-slate-400">Pintasan menu berdasarkan peran aktif</p>
          </div>

          <div className="space-y-2.5">
            {currentUser.role === 'Publik' && (
              <>
                <button
                  id="pub-btn-order"
                  onClick={() => setActiveTab('seeds')}
                  className="flex w-full items-center gap-3 rounded-lg border border-slate-100 bg-slate-50/50 p-3 text-left transition-colors hover:bg-blue-50/50 dark:border-slate-800 dark:bg-slate-900/50 dark:hover:bg-slate-800"
                >
                  <PlusCircle className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                  <div>
                    <h4 className="text-xs font-bold text-slate-700 dark:text-slate-200">Pemesanan Benih Baru</h4>
                    <p className="text-[10px] text-slate-400">Order online benih bersertifikat</p>
                  </div>
                </button>
                <button
                  id="pub-btn-consult"
                  onClick={() => setActiveTab('health')}
                  className="flex w-full items-center gap-3 rounded-lg border border-slate-100 bg-slate-50/50 p-3 text-left transition-colors hover:bg-emerald-50/50 dark:border-slate-800 dark:bg-slate-900/50 dark:hover:bg-slate-800"
                >
                  <HeartPulse className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                  <div>
                    <h4 className="text-xs font-bold text-slate-700 dark:text-slate-200">Konsultasi Kesehatan Ikan</h4>
                    <p className="text-[10px] text-slate-400">Ajukan keluhan penyakit ikan Anda</p>
                  </div>
                </button>
              </>
            )}

            {currentUser.role === 'Bendahara' && (
              <>
                <button
                  id="ben-btn-trans"
                  onClick={() => setActiveTab('finance')}
                  className="flex w-full items-center gap-3 rounded-lg border border-slate-100 bg-slate-50/50 p-3 text-left transition-colors hover:bg-teal-50/50 dark:border-slate-800 dark:bg-slate-900/50 dark:hover:bg-slate-800"
                >
                  <PlusCircle className="h-5 w-5 text-teal-600 dark:text-teal-400" />
                  <div>
                    <h4 className="text-xs font-bold text-slate-700 dark:text-slate-200">Catat Transaksi Kas</h4>
                    <p className="text-[10px] text-slate-400">Pemasukan &amp; Pengeluaran UPTD</p>
                  </div>
                </button>
                <button
                  id="ben-btn-orders"
                  onClick={() => setActiveTab('seeds')}
                  className="flex w-full items-center gap-3 rounded-lg border border-slate-100 bg-slate-50/50 p-3 text-left transition-colors hover:bg-blue-50/50 dark:border-slate-800 dark:bg-slate-900/50 dark:hover:bg-slate-800"
                >
                  <ShoppingBag className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                  <div>
                    <h4 className="text-xs font-bold text-slate-700 dark:text-slate-200">Verifikasi Pembayaran</h4>
                    <p className="text-[10px] text-slate-400">Proses pemesanan benih online</p>
                  </div>
                </button>
              </>
            )}

            {currentUser.role === 'Teknisi' && (
              <>
                <button
                  id="tek-btn-water"
                  onClick={() => setActiveTab('health')}
                  className="flex w-full items-center gap-3 rounded-lg border border-slate-100 bg-slate-50/50 p-3 text-left transition-colors hover:bg-indigo-50/50 dark:border-slate-800 dark:bg-slate-900/50 dark:hover:bg-slate-800"
                >
                  <Waves className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                  <div>
                    <h4 className="text-xs font-bold text-slate-700 dark:text-slate-200">Input Kualitas Air</h4>
                    <p className="text-[10px] text-slate-400">Catat pH, Suhu &amp; DO kolam</p>
                  </div>
                </button>
                <button
                  id="tek-btn-logs"
                  onClick={() => setActiveTab('internal')}
                  className="flex w-full items-center gap-3 rounded-lg border border-slate-100 bg-slate-50/50 p-3 text-left transition-colors hover:bg-blue-50/50 dark:border-slate-800 dark:bg-slate-900/50 dark:hover:bg-slate-800"
                >
                  <FileCheck className="h-5 w-5 text-blue-600" />
                  <div>
                    <h4 className="text-xs font-bold text-slate-700 dark:text-slate-200">Input Kinerja Harian</h4>
                    <p className="text-[10px] text-slate-400">Klaim tugas &amp; pelaporan TU</p>
                  </div>
                </button>
              </>
            )}

            {currentUser.role === 'Kepala UPTD' && (
              <>
                <button
                  id="kep-btn-finance"
                  onClick={() => setActiveTab('finance')}
                  className="flex w-full items-center gap-3 rounded-lg border border-slate-100 bg-slate-50/50 p-3 text-left transition-colors hover:bg-emerald-50/50 dark:border-slate-800 dark:bg-slate-900/50 dark:hover:bg-slate-800"
                >
                  <Coins className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                  <div>
                    <h4 className="text-xs font-bold text-slate-700 dark:text-slate-200">Pantau Anggaran &amp; Keuangan</h4>
                    <p className="text-[10px] text-slate-400">Laporan realisasi &amp; ekspor bulanan</p>
                  </div>
                </button>
                <button
                  id="kep-btn-logs"
                  onClick={() => setActiveTab('internal')}
                  className="flex w-full items-center gap-3 rounded-lg border border-slate-100 bg-slate-50/50 p-3 text-left transition-colors hover:bg-indigo-50/50 dark:border-slate-800 dark:bg-slate-900/50 dark:hover:bg-slate-800"
                >
                  <Award className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                  <div>
                    <h4 className="text-xs font-bold text-slate-700 dark:text-slate-200">Validasi Kinerja Karyawan</h4>
                    <p className="text-[10px] text-slate-400">Review log tugas staf &amp; teknisi</p>
                  </div>
                </button>
                <button
                  id="kep-btn-input-kinerja"
                  onClick={() => setActiveTab('internal')}
                  className="flex w-full items-center gap-3 rounded-lg border border-slate-100 bg-slate-50/50 p-3 text-left transition-colors hover:bg-blue-50/50 dark:border-slate-800 dark:bg-slate-900/50 dark:hover:bg-slate-800"
                >
                  <FileCheck className="h-5 w-5 text-blue-600" />
                  <div>
                    <h4 className="text-xs font-bold text-slate-700 dark:text-slate-200">Input Kinerja Harian</h4>
                    <p className="text-[10px] text-slate-400">Catat tugas &amp; aktivitas harian Anda</p>
                  </div>
                </button>
              </>
            )}

            {/* Default generic operations for any role not mapped above */}
            {['Kasubbag TU', 'Staf', 'Ketua Tim Pokja'].includes(currentUser.role) && (
              <>
                <button
                  id="gen-btn-seeds"
                  onClick={() => setActiveTab('seeds')}
                  className="flex w-full items-center gap-3 rounded-lg border border-slate-100 bg-slate-50/50 p-3 text-left transition-colors hover:bg-blue-50/50 dark:border-slate-800 dark:bg-slate-900/50 dark:hover:bg-slate-800"
                >
                  <ShoppingBag className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                  <div>
                    <h4 className="text-xs font-bold text-slate-700 dark:text-slate-200">Kelola Katalog Benih &amp; Pakan</h4>
                    <p className="text-[10px] text-slate-400">Pembaruan stok &amp; harga balai</p>
                  </div>
                </button>
                <button
                  id="gen-btn-internal"
                  onClick={() => setActiveTab('internal')}
                  className="flex w-full items-center gap-3 rounded-lg border border-slate-100 bg-slate-50/50 p-3 text-left transition-colors hover:bg-indigo-50/50 dark:border-slate-800 dark:bg-slate-900/50 dark:hover:bg-slate-800"
                >
                  <FileCheck className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                  <div>
                    <h4 className="text-xs font-bold text-slate-700 dark:text-slate-200">Log Aktivitas &amp; Produksi</h4>
                    <p className="text-[10px] text-slate-400">Review kelayakan target pokja kolam</p>
                  </div>
                </button>
                {currentUser.role === 'Kasubbag TU' && (
                  <button
                    id="tu-btn-input-kinerja"
                    onClick={() => setActiveTab('internal')}
                    className="flex w-full items-center gap-3 rounded-lg border border-slate-100 bg-slate-50/50 p-3 text-left transition-colors hover:bg-blue-50/50 dark:border-slate-800 dark:bg-slate-900/50 dark:hover:bg-slate-800"
                  >
                    <FileCheck className="h-5 w-5 text-blue-600" />
                    <div>
                      <h4 className="text-xs font-bold text-slate-700 dark:text-slate-200">Input Kinerja Harian</h4>
                      <p className="text-[10px] text-slate-400">Catat tugas &amp; aktivitas harian Anda</p>
                    </div>
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Firebase Database Status Modal */}
      <FirebaseStatusModal
        isOpen={showFirebaseModal}
        onClose={() => setShowFirebaseModal(false)}
      />
    </div>
  );
};
