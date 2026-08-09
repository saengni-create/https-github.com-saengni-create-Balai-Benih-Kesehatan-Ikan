/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { GroupWaterRecord } from '../types';
import {
  Waves,
  Droplet,
  Thermometer,
  Activity,
  Plus,
  Trash,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  MessageSquare,
  Sparkles,
  RefreshCw,
  TrendingUp,
  UserCheck,
  MapPin,
  Calendar,
  AlertCircle,
  Camera,
  Image as ImageIcon,
  Map,
  Upload,
  Compass,
  Printer,
  Download,
  FileText
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from 'recharts';

export const MonitoringAirKelompokView: React.FC = () => {
  const {
    currentUser,
    groupWaterRecords,
    addGroupWaterRecord,
    updateGroupWaterRecord,
    deleteGroupWaterRecord,
    addNotification
  } = useApp();

  // Selected Group for detailed analytics
  const [selectedGroup, setSelectedGroup] = useState<string>('all');

  // Modal / Form state for recording new parameter
  const [showForm, setShowForm] = useState(false);
  const [groupName, setGroupName] = useState(() => currentUser.role === 'Publik' ? currentUser.name : '');
  const [location, setLocation] = useState('');
  const [commodity, setCommodity] = useState('Nila Merah');
  const [ph, setPh] = useState<number>(7.0);
  const [temperature, setTemperature] = useState<number>(28.0);
  const [dissolvedOxygen, setDissolvedOxygen] = useState<number>(5.0);
  const [salinity, setSalinity] = useState<number>(0);
  const [ammonia, setAmmonia] = useState<number>(0.005);
  const [nitrite, setNitrite] = useState<number>(0.01);
  const [nitrate, setNitrate] = useState<number>(5.0);
  const [waterColor, setWaterColor] = useState('Hijau Muda');
  const [notes, setNotes] = useState('');
  const [checkedBy, setCheckedBy] = useState(() => currentUser.name);
  const [coordinates, setCoordinates] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');
  const [isGettingLocation, setIsGettingLocation] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [zoomPhotoUrl, setZoomPhotoUrl] = useState<string | null>(null);

  // Recommendation Form State
  const [selectedRecordForAdvice, setSelectedRecordForAdvice] = useState<GroupWaterRecord | null>(null);
  const [adviceText, setAdviceText] = useState('');

  // Filtering records
  const uniqueGroups = Array.from(new Set(groupWaterRecords.map(r => r.groupName)));

  const filteredRecords = groupWaterRecords.filter(r => {
    if (selectedGroup === 'all') return true;
    return r.groupName === selectedGroup;
  });

  const handleDownloadCSV = () => {
    if (filteredRecords.length === 0) {
      addNotification('Tidak ada data untuk diunduh.', 'info');
      return;
    }

    const headers = [
      'ID Laporan',
      'Kelompok Budidaya',
      'Lokasi',
      'Koordinat',
      'Komoditas',
      'Tanggal Pengukuran',
      'pH Air',
      'Suhu (C)',
      'DO (mg/L)',
      'Salinitas (ppt)',
      'Amoniak (mg/L)',
      'Nitrit (mg/L)',
      'Nitrat (mg/L)',
      'Warna Air',
      'Pemeriksa',
      'Status',
      'Catatan',
      'Rekomendasi Balai'
    ];

    const csvRows = [
      headers.join(','),
      ...filteredRecords.map(r => {
        const row = [
          r.id,
          `"${(r.groupName || '').replace(/"/g, '""')}"`,
          `"${(r.location || '').replace(/"/g, '""')}"`,
          `"${(r.coordinates || '').replace(/"/g, '""')}"`,
          `"${(r.commodity || '').replace(/"/g, '""')}"`,
          `"${new Date(r.createdAt).toLocaleString('id-ID')}"`,
          r.ph,
          r.temperature,
          r.dissolvedOxygen,
          r.salinity,
          r.ammonia !== undefined ? r.ammonia : '',
          r.nitrite !== undefined ? r.nitrite : '',
          r.nitrate !== undefined ? r.nitrate : '',
          `"${(r.waterColor || '').replace(/"/g, '""')}"`,
          `"${(r.checkedBy || '').replace(/"/g, '""')}"`,
          r.status,
          `"${(r.notes || '').replace(/"/g, '""')}"`,
          `"${(r.recommendation ? r.recommendation.advice : '').replace(/"/g, '""')}"`
        ];
        return row.join(',');
      })
    ];

    const csvString = '\uFEFF' + csvRows.join('\r\n');
    const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const filename = `Laporan_Monitoring_Air_Kelompok_${selectedGroup === 'all' ? 'Semua' : selectedGroup.replace(/\s+/g, '_')}_${new Date().toISOString().slice(0, 10)}.csv`;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    addNotification('Laporan berhasil diunduh sebagai file CSV!', 'success');
  };

  const handlePrintAll = () => {
    if (filteredRecords.length === 0) {
      addNotification('Tidak ada data untuk dicetak.', 'info');
      return;
    }

    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      addNotification('Gagal membuka jendela cetak. Pastikan pop-up diizinkan.', 'error');
      return;
    }

    const filterText = selectedGroup === 'all' ? 'Semua Kelompok Budidaya' : selectedGroup;

    printWindow.document.write(`
      <html>
        <head>
          <title>Laporan Rekapitulasi Kualitas Air - ${filterText}</title>
          <link href="https://cdn.jsdelivr.net/npm/tailwindcss@2.2.19/dist/tailwind.min.css" rel="stylesheet">
          <style>
            @media print {
              body { font-family: 'Inter', sans-serif; padding: 20px; color: #000; background-color: #fff; }
              .no-print { display: none; }
              tr { page-break-inside: avoid; }
            }
            body { font-family: 'Inter', sans-serif; background-color: #f8fafc; }
          </style>
        </head>
        <body class="p-8">
          <div class="max-w-5xl mx-auto bg-white p-8 rounded-lg shadow-md border border-slate-200">
            <!-- Kop Surat Dinas -->
            <div class="flex items-center justify-between border-b-4 border-double border-slate-800 pb-4 mb-6 gap-4">
              <img 
                src="https://upload.wikimedia.org/wikipedia/commons/0/06/Lambang_Kabupaten_Kotabaru.png" 
                alt="Logo Saijaan Kotabaru" 
                class="w-16 h-18 object-contain shrink-0"
                referrerpolicy="no-referrer"
              />
              <div class="text-center flex-1 px-4">
                <h1 class="text-sm font-bold uppercase tracking-wider text-slate-800">Pemerintah Kabupaten Kotabaru</h1>
                <h2 class="text-base sm:text-lg font-black uppercase tracking-wider text-blue-800">Dinas Perikanan</h2>
                <h3 class="text-xs font-bold uppercase text-slate-900">UPTD Balai Benih Kesehatan Ikan (BBKI)</h3>
                <p class="text-[10px] text-slate-500 italic">Jl. Raya Berangas KM 11 Desa Gedambaan Kotabaru | Telp: 0858-21133676 | Email: balaibenihikan5@gmail.com | IG: uptd_bbki_kotabaru</p>
              </div>
              <div class="w-16 h-16 flex items-center justify-center bg-blue-50 border border-blue-100 rounded-full font-bold text-blue-700 text-xs shrink-0">
                BBKI
              </div>
            </div>

            <!-- Judul Laporan -->
            <div class="text-center mb-6">
              <h2 class="text-sm font-black tracking-wide uppercase">Laporan Rekapitulasi Pemantauan Kualitas Air Kolam</h2>
              <p class="text-[11px] text-slate-500 mt-1">Periode Cetak: ${new Date().toLocaleString('id-ID')}</p>
              <p class="text-xs text-slate-700 font-bold mt-1">Kelompok: ${filterText}</p>
            </div>

            <!-- Tabel Data -->
            <div class="overflow-x-auto">
              <table class="w-full text-[10px] border-collapse border border-slate-300">
                <thead>
                  <tr class="bg-slate-100 text-slate-700 font-bold">
                    <th class="border border-slate-300 p-1.5 text-center">No</th>
                    <th class="border border-slate-300 p-1.5 text-left">Kelompok & Komoditas</th>
                    <th class="border border-slate-300 p-1.5 text-left">Lokasi & GPS</th>
                    <th class="border border-slate-300 p-1.5 text-center">Tanggal</th>
                    <th class="border border-slate-300 p-1.5 text-center">pH</th>
                    <th class="border border-slate-300 p-1.5 text-center">Suhu (°C)</th>
                    <th class="border border-slate-300 p-1.5 text-center">DO (mg/L)</th>
                    <th class="border border-slate-300 p-1.5 text-center">Sal (ppt)</th>
                    <th class="border border-slate-300 p-1.5 text-center">Amoniak</th>
                    <th class="border border-slate-300 p-1.5 text-center">Nitrit/Nitrat</th>
                    <th class="border border-slate-300 p-1.5 text-center">Status</th>
                  </tr>
                </thead>
                <tbody>
                  ${filteredRecords.map((r, index) => `
                    <tr class="hover:bg-slate-50 text-slate-800">
                      <td class="border border-slate-300 p-1.5 text-center">${index + 1}</td>
                      <td class="border border-slate-300 p-1.5">
                        <div class="font-bold">${r.groupName}</div>
                        <div class="text-slate-500 text-[9px] font-medium">${r.commodity}</div>
                      </td>
                      <td class="border border-slate-300 p-1.5">
                        <div>${r.location}</div>
                        ${r.coordinates ? `<div class="font-mono text-slate-400 text-[8px]">${r.coordinates}</div>` : ''}
                      </td>
                      <td class="border border-slate-300 p-1.5 text-center">${new Date(r.createdAt).toLocaleDateString('id-ID')}</td>
                      <td class="border border-slate-300 p-1.5 text-center font-bold">${r.ph}</td>
                      <td class="border border-slate-300 p-1.5 text-center">${r.temperature}</td>
                      <td class="border border-slate-300 p-1.5 text-center">${r.dissolvedOxygen}</td>
                      <td class="border border-slate-300 p-1.5 text-center">${r.salinity}</td>
                      <td class="border border-slate-300 p-1.5 text-center">${r.ammonia !== undefined ? r.ammonia : '-'}</td>
                      <td class="border border-slate-300 p-1.5 text-center">
                        <div>NO2: ${r.nitrite !== undefined ? r.nitrite : '-'}</div>
                        <div>NO3: ${r.nitrate !== undefined ? r.nitrate : '-'}</div>
                      </td>
                      <td class="border border-slate-300 p-1.5 text-center font-bold ${
                        r.status === 'Bahaya' ? 'text-rose-600' : r.status === 'Peringatan' ? 'text-amber-600' : 'text-emerald-600'
                      }">${r.status}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>

            <!-- Ringkasan Statistik -->
            <div class="mt-6 bg-slate-50 p-4 rounded-lg border border-slate-200">
              <h4 class="text-xs font-bold text-slate-700 uppercase mb-2">Ringkasan Evaluasi Kelompok</h4>
              <div class="grid grid-cols-3 gap-4 text-xs">
                <div>
                  <span class="text-slate-500">Total Pengujian:</span>
                  <strong class="block text-slate-800 text-sm">${filteredRecords.length} Catatan</strong>
                </div>
                <div>
                  <span class="text-slate-500">Kondisi Bahaya/Peringatan:</span>
                  <strong class="block text-rose-600 text-sm">
                    ${filteredRecords.filter(r => r.status === 'Bahaya').length} Bahaya, 
                    ${filteredRecords.filter(r => r.status === 'Peringatan').length} Peringatan
                  </strong>
                </div>
                <div>
                  <span class="text-slate-500">Rasio Aman:</span>
                  <strong class="block text-emerald-600 text-sm">
                    ${((filteredRecords.filter(r => r.status === 'Normal').length / filteredRecords.length) * 100).toFixed(1)}% Normal
                  </strong>
                </div>
              </div>
            </div>

            <!-- Tanda Tangan Formal -->
            <div class="mt-12 flex justify-between text-xs">
              <div class="text-center w-1/3">
                <p>Mengetahui,</p>
                <p class="font-bold mt-1">Perwakilan Kelompok Budidaya</p>
                <div class="h-16"></div>
                <p class="underline font-bold">_________________________</p>
                <p class="text-slate-500">Pokdakan Pembudidaya</p>
              </div>
              <div class="text-center w-1/3">
                <p>Kotabaru, ${new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                <p class="font-bold mt-1">Kepala UPTD BBKI Kotabaru</p>
                <div class="h-16"></div>
                <p class="underline font-bold">Susi Aengraini, S.Pi, M.Pi.</p>
                <p class="text-slate-500">NIP. 19760504 201101 2 003</p>
              </div>
            </div>

            <!-- Floating Print Button (Only visible in browser preview) -->
            <div class="no-print mt-8 text-center">
              <button onclick="window.print()" class="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-6 rounded-lg text-sm shadow-md transition-all">
                Cetak Dokumen Sekarang (Print / Simpan PDF)
              </button>
            </div>
          </div>
          <script>
            window.onload = function() {
              setTimeout(function() {
                window.print();
              }, 500);
            }
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
    addNotification('Laporan rekapitulasi siap cetak!', 'success');
  };

  const handlePrintSingle = (r: GroupWaterRecord) => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      addNotification('Gagal membuka jendela cetak. Pastikan pop-up diizinkan.', 'error');
      return;
    }

    printWindow.document.write(`
      <html>
        <head>
          <title>Hasil Uji Air - ${r.groupName}</title>
          <link href="https://cdn.jsdelivr.net/npm/tailwindcss@2.2.19/dist/tailwind.min.css" rel="stylesheet">
          <style>
            @media print {
              body { font-family: 'Inter', sans-serif; padding: 20px; color: #000; background-color: #fff; }
              .no-print { display: none; }
            }
            body { font-family: 'Inter', sans-serif; background-color: #f8fafc; }
          </style>
        </head>
        <body class="p-8">
          <div class="max-w-3xl mx-auto bg-white p-8 rounded-lg shadow-md border border-slate-200 relative">
            
            <!-- Kop Surat Formal -->
            <div class="flex items-center justify-between border-b-4 border-double border-slate-800 pb-4 mb-6 gap-4">
              <img 
                src="https://upload.wikimedia.org/wikipedia/commons/0/06/Lambang_Kabupaten_Kotabaru.png" 
                alt="Logo Saijaan Kotabaru" 
                class="w-16 h-18 object-contain shrink-0"
                referrerpolicy="no-referrer"
              />
              <div class="text-center flex-1 px-4">
                <h1 class="text-base font-bold uppercase tracking-wider text-slate-800">Pemerintah Kabupaten Kotabaru</h1>
                <h2 class="text-lg font-black uppercase tracking-wider text-blue-800">Dinas Perikanan</h2>
                <h3 class="text-xs font-bold uppercase text-slate-900">UPTD Balai Benih Kesehatan Ikan (BBKI)</h3>
                <p class="text-[10px] text-slate-500 italic">Jl. Raya Berangas KM 11 Desa Gedambaan Kotabaru | Telp: 0858-21133676 | Email: balaibenihikan5@gmail.com | IG: uptd_bbki_kotabaru</p>
              </div>
              <div class="w-16 h-16 flex items-center justify-center bg-blue-50 border border-blue-100 rounded-full font-bold text-blue-700 text-xs shrink-0">
                BBKI
              </div>
            </div>

            <!-- Judul Surat -->
            <div class="text-center mb-6">
              <h2 class="text-sm font-black tracking-widest uppercase underline">SURAT KETERANGAN UJI KUALITAS AIR</h2>
              <p class="text-xs text-slate-600 font-mono mt-1">Nomor: BBKI/LKA/${new Date(r.createdAt).getFullYear()}/${r.id.slice(0,8).toUpperCase()}</p>
            </div>

            <!-- Informasi Pemilik / Pengirim -->
            <div class="mb-6 text-xs text-slate-700">
              <p class="mb-2">UPTD Balai Benih Kesehatan Ikan (BBKI) Kotabaru menerangkan dengan sebenarnya bahwa hasil uji kualitas air secara mandiri yang diajukan oleh kelompok budidaya berikut:</p>
              <table class="w-full mt-2 border-none">
                <tr class="align-top">
                  <td class="w-1/3 py-1 font-bold text-slate-600">Nama Kelompok Budidaya</td>
                  <td class="w-2 py-1">:</td>
                  <td class="py-1 font-extrabold text-blue-900">${r.groupName}</td>
                </tr>
                <tr class="align-top">
                  <td class="py-1 font-bold text-slate-600">Lokasi Kolam / Desa</td>
                  <td class="py-1">:</td>
                  <td class="py-1">${r.location}</td>
                </tr>
                ${r.coordinates ? `
                <tr class="align-top">
                  <td class="py-1 font-bold text-slate-600">Titik Koordinat GPS</td>
                  <td class="py-1">:</td>
                  <td class="py-1 font-mono text-slate-600">${r.coordinates}</td>
                </tr>` : ''}
                <tr class="align-top">
                  <td class="py-1 font-bold text-slate-600">Komoditas Budidaya</td>
                  <td class="py-1">:</td>
                  <td class="py-1">${r.commodity}</td>
                </tr>
                <tr class="align-top">
                  <td class="py-1 font-bold text-slate-600">Tanggal Pengujian</td>
                  <td class="py-1">:</td>
                  <td class="py-1">${new Date(r.createdAt).toLocaleString('id-ID')}</td>
                </tr>
                <tr class="align-top">
                  <td class="py-1 font-bold text-slate-600">Pencatat Parameter</td>
                  <td class="py-1">:</td>
                  <td class="py-1 font-bold text-slate-800">${r.checkedBy || '-'}</td>
                </tr>
              </table>
            </div>

            <!-- Tabel Parameter Hasil Uji -->
            <div class="mb-6">
              <h3 class="text-xs font-bold text-slate-800 uppercase mb-2 border-b pb-1">I. Hasil Analisis Parameter Air</h3>
              <table class="w-full text-xs border-collapse border border-slate-300">
                <thead>
                  <tr class="bg-slate-100 text-slate-700">
                    <th class="border border-slate-300 p-2 text-center w-12">No</th>
                    <th class="border border-slate-300 p-2 text-left">Parameter Kualitas Air</th>
                    <th class="border border-slate-300 p-2 text-center w-24">Rentang Normal</th>
                    <th class="border border-slate-300 p-2 text-center w-28">Kadar Terukur</th>
                    <th class="border border-slate-300 p-2 text-center w-28">Kesimpulan</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td class="border border-slate-300 p-2 text-center">1</td>
                    <td class="border border-slate-300 p-2 font-bold">pH Air (Derajat Keasaman)</td>
                    <td class="border border-slate-300 p-2 text-center">6.5 - 8.5</td>
                    <td class="border border-slate-300 p-2 text-center font-bold font-mono">${r.ph}</td>
                    <td class="border border-slate-300 p-2 text-center font-bold ${r.ph >= 6.5 && r.ph <= 8.5 ? 'text-emerald-600' : 'text-rose-600'}">
                      ${r.ph >= 6.5 && r.ph <= 8.5 ? 'Aman' : 'Abnormal'}
                    </td>
                  </tr>
                  <tr>
                    <td class="border border-slate-300 p-2 text-center">2</td>
                    <td class="border border-slate-300 p-2 font-bold">Suhu Air (°C)</td>
                    <td class="border border-slate-300 p-2 text-center">26 - 31</td>
                    <td class="border border-slate-300 p-2 text-center font-bold font-mono">${r.temperature} °C</td>
                    <td class="border border-slate-300 p-2 text-center font-bold ${r.temperature >= 26 && r.temperature <= 31 ? 'text-emerald-600' : 'text-rose-600'}">
                      ${r.temperature >= 26 && r.temperature <= 31 ? 'Aman' : 'Abnormal'}
                    </td>
                  </tr>
                  <tr>
                    <td class="border border-slate-300 p-2 text-center">3</td>
                    <td class="border border-slate-300 p-2 font-bold">Dissolved Oxygen (DO)</td>
                    <td class="border border-slate-300 p-2 text-center">&gt; 4.0 mg/L</td>
                    <td class="border border-slate-300 p-2 text-center font-bold font-mono">${r.dissolvedOxygen} mg/L</td>
                    <td class="border border-slate-300 p-2 text-center font-bold ${r.dissolvedOxygen >= 4.0 ? 'text-emerald-600' : 'text-rose-600'}">
                      ${r.dissolvedOxygen >= 4.0 ? 'Aman' : 'Kurang'}
                    </td>
                  </tr>
                  <tr>
                    <td class="border border-slate-300 p-2 text-center">4</td>
                    <td class="border border-slate-300 p-2 font-bold">Salinitas Air (ppt)</td>
                    <td class="border border-slate-300 p-2 text-center">0 - 30 ppt</td>
                    <td class="border border-slate-300 p-2 text-center font-bold font-mono">${r.salinity} ppt</td>
                    <td class="border border-slate-300 p-2 text-center font-bold text-emerald-600">Terpantau</td>
                  </tr>
                  <tr>
                    <td class="border border-slate-300 p-2 text-center">5</td>
                    <td class="border border-slate-300 p-2 font-bold">Kadar Amoniak (NH3)</td>
                    <td class="border border-slate-300 p-2 text-center">&lt; 0.02 mg/L</td>
                    <td class="border border-slate-300 p-2 text-center font-bold font-mono">${r.ammonia !== undefined ? r.ammonia : '-'} mg/L</td>
                    <td class="border border-slate-300 p-2 text-center font-bold ${r.ammonia === undefined || r.ammonia <= 0.02 ? 'text-emerald-600' : 'text-rose-600'}">
                      ${r.ammonia === undefined || r.ammonia <= 0.02 ? 'Aman' : 'Tinggi'}
                    </td>
                  </tr>
                  <tr>
                    <td class="border border-slate-300 p-2 text-center">6</td>
                    <td class="border border-slate-300 p-2 font-bold">Kadar Nitrit (NO2)</td>
                    <td class="border border-slate-300 p-2 text-center">&lt; 0.05 mg/L</td>
                    <td class="border border-slate-300 p-2 text-center font-bold font-mono">${r.nitrite !== undefined ? r.nitrite : '-'} mg/L</td>
                    <td class="border border-slate-300 p-2 text-center font-bold ${r.nitrite === undefined || r.nitrite <= 0.05 ? 'text-emerald-600' : 'text-rose-600'}">
                      ${r.nitrite === undefined || r.nitrite <= 0.05 ? 'Aman' : 'Tinggi'}
                    </td>
                  </tr>
                  <tr>
                    <td class="border border-slate-300 p-2 text-center">7</td>
                    <td class="border border-slate-300 p-2 font-bold">Kadar Nitrat (NO3)</td>
                    <td class="border border-slate-300 p-2 text-center">&lt; 10 mg/L</td>
                    <td class="border border-slate-300 p-2 text-center font-bold font-mono">${r.nitrate !== undefined ? r.nitrate : '-'} mg/L</td>
                    <td class="border border-slate-300 p-2 text-center font-bold ${r.nitrate === undefined || r.nitrate <= 10 ? 'text-emerald-600' : 'text-rose-600'}">
                      ${r.nitrate === undefined || r.nitrate <= 10 ? 'Aman' : 'Tinggi'}
                    </td>
                  </tr>
                </tbody>
              </table>
              <div class="mt-2 text-[10px] text-slate-500 flex justify-between">
                <span>Kondisi Warna Air: <strong class="text-slate-700">${r.waterColor || '-'}</strong></span>
                <span>Status Kelayakan Keseluruhan: <strong class="uppercase ${
                  r.status === 'Bahaya' ? 'text-rose-600' : r.status === 'Peringatan' ? 'text-amber-500' : 'text-emerald-600'
                }">${r.status}</strong></span>
              </div>
            </div>

            <!-- Rekomendasi Balai -->
            <div class="mb-6 bg-slate-50 p-4 rounded-lg border border-slate-200">
              <h3 class="text-xs font-black text-slate-800 uppercase mb-1 flex items-center gap-1">
                II. Rekomendasi & Arahan Teknis Balai Benih
              </h3>
              <p class="text-xs text-slate-600 italic leading-relaxed">
                ${r.recommendation ? `&ldquo;${r.recommendation.advice}&rdquo;` : 'Belum ada rekomendasi tertulis dari BBI Kotabaru untuk catatan ini.'}
              </p>
              ${r.recommendation ? `<p class="text-[9px] text-slate-400 mt-2 text-right font-medium">Diberikan oleh ${r.recommendation.advisorName} pada: ${new Date(r.recommendation.date).toLocaleString('id-ID')}</p>` : ''}
            </div>

            <!-- Foto Kondisi Kolam / Air (if any) -->
            ${r.photoUrl ? `
            <div class="mb-6">
              <h3 class="text-xs font-bold text-slate-800 uppercase mb-2 border-b pb-1">III. Dokumentasi Kondisi Fisik Air Kolam</h3>
              <div class="w-48 h-32 rounded-lg overflow-hidden border border-slate-200 mx-auto">
                <img src="${r.photoUrl}" alt="Dokumentasi Kolam" class="w-full h-full object-cover" />
              </div>
            </div>` : ''}

            <!-- Penutup & Tanda Tangan -->
            <div class="mt-12 flex justify-between text-xs">
              <div class="text-center w-1/3">
                <p>Mengetahui,</p>
                <p class="font-bold mt-1">Ketua Kelompok Budidaya</p>
                <div class="h-16"></div>
                <p class="underline font-bold">${r.groupName}</p>
                <p class="text-slate-500">Pokdakan Pembudidaya</p>
              </div>
              <div class="text-center w-1/3">
                <p>Kotabaru, ${new Date(r.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                <p class="font-bold mt-1">Kepala UPTD BBKI Kotabaru</p>
                <div class="h-16"></div>
                <p class="underline font-bold">Susi Aengraini, S.Pi, M.Pi.</p>
                <p class="text-slate-500">NIP. 19760504 201101 2 003</p>
              </div>
            </div>

            <!-- Print Trigger Button -->
            <div class="no-print mt-8 text-center">
              <button onclick="window.print()" class="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-6 rounded-lg text-sm shadow-md transition-all">
                Cetak Dokumen (Print / PDF)
              </button>
            </div>
          </div>
          <script>
            window.onload = function() {
              setTimeout(function() {
                window.print();
              }, 500);
            }
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
    addNotification('Dokumen Hasil Uji siap cetak!', 'success');
  };

  const getStatusBadge = (status: 'Normal' | 'Peringatan' | 'Bahaya') => {
    switch (status) {
      case 'Normal':
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400">
            <CheckCircle2 className="h-3 w-3" />
            Normal
          </span>
        );
      case 'Peringatan':
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-700 dark:bg-amber-950/40 dark:text-amber-400">
            <AlertTriangle className="h-3 w-3" />
            Peringatan
          </span>
        );
      case 'Bahaya':
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-1 text-xs font-bold text-rose-700 dark:bg-rose-950/40 dark:text-rose-400">
            <XCircle className="h-3 w-3" />
            Bahaya
          </span>
        );
    }
  };

  const handleGPSFetch = () => {
    setIsGettingLocation(true);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const lat = position.coords.latitude.toFixed(6);
          const lng = position.coords.longitude.toFixed(6);
          setCoordinates(`${lat}, ${lng}`);
          addNotification('Koordinat GPS berhasil diperoleh dari perangkat!');
          setIsGettingLocation(false);
        },
        (error) => {
          console.error(error);
          // Fallback to random Kotabaru coordinates
          const randomLat = (-3.2 + Math.random() * -0.3).toFixed(6);
          const randomLng = (116.1 + Math.random() * 0.3).toFixed(6);
          setCoordinates(`${randomLat}, ${randomLng}`);
          addNotification('Gagal menggunakan GPS, menggunakan koordinat simulasi Kotabaru.');
          setIsGettingLocation(false);
        },
        { enableHighAccuracy: true, timeout: 5000 }
      );
    } else {
      // Browser doesn't support geolocation
      const randomLat = (-3.2 + Math.random() * -0.3).toFixed(6);
      const randomLng = (116.1 + Math.random() * 0.3).toFixed(6);
      setCoordinates(`${randomLat}, ${randomLng}`);
      addNotification('Fitur GPS tidak didukung browser, menggunakan koordinat simulasi.');
      setIsGettingLocation(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files[0]) {
      processFile(files[0]);
    }
  };

  const processFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      alert('File harus berupa gambar (JPEG, PNG, dll)');
      return;
    }
    
    // Check file size limit (max 2MB for base64 storage)
    if (file.size > 2 * 1024 * 1024) {
      alert('Ukuran foto terlalu besar. Maksimal 2MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        setPhotoUrl(event.target.result as string);
        addNotification('Foto berhasil diunggah!');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleRecordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!groupName.trim()) {
      alert('Nama kelompok tidak boleh kosong.');
      return;
    }
    if (!location.trim()) {
      alert('Lokasi kolam tidak boleh kosong.');
      return;
    }

    addGroupWaterRecord({
      groupName: groupName.trim(),
      location: location.trim(),
      coordinates: coordinates.trim() || undefined,
      photoUrl: photoUrl || undefined,
      commodity,
      ph: Number(ph),
      temperature: Number(temperature),
      dissolvedOxygen: Number(dissolvedOxygen),
      salinity: Number(salinity),
      ammonia: Number(ammonia),
      nitrite: Number(nitrite),
      nitrate: Number(nitrate),
      waterColor,
      notes: notes.trim(),
      checkedBy: checkedBy.trim()
    });

    // Reset Form
    setNotes('');
    setCoordinates('');
    setPhotoUrl('');
    setShowForm(false);
  };

  const handleAdviceSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRecordForAdvice || !adviceText.trim()) return;

    const updated: GroupWaterRecord = {
      ...selectedRecordForAdvice,
      recommendation: {
        advisorName: `${currentUser.name} (${currentUser.role})`,
        advice: adviceText.trim(),
        date: new Date().toISOString()
      }
    };

    updateGroupWaterRecord(updated);
    setSelectedRecordForAdvice(null);
    setAdviceText('');
    addNotification(`Rekomendasi teknis diberikan untuk ${updated.groupName}`);
  };

  // Chart data preparation
  const chartData = [...filteredRecords]
    .reverse() // chronological order for line chart
    .map(r => ({
      date: new Date(r.createdAt).toLocaleDateString('id-ID', { day: '2-digit', month: 'short' }),
      pH: r.ph,
      Suhu: r.temperature,
      DO: r.dissolvedOxygen,
      Salinitas: r.salinity,
      Nitrit: r.nitrite || 0,
      Nitrat: r.nitrate || 0,
      group: r.groupName
    }));

  const isUPTDStaff = ['Kepala UPTD', 'Kasubbag TU', 'Staf', 'Ketua Tim Pokja', 'Teknisi'].includes(currentUser.role);

  return (
    <div id="monitoring-air-kelompok-view" className="space-y-6">
      {/* HEADER CARD */}
      <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-xs dark:border-slate-800/80 dark:bg-slate-950">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-4">
            <div className="rounded-xl bg-blue-100 p-3 text-blue-700 dark:bg-blue-950/50 dark:text-blue-400">
              <Waves className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold text-slate-900 dark:text-white sm:text-2xl">
                Monitoring Kualitas Air Kelompok Budidaya
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 sm:text-sm">
                Akses mandiri kelompok budidaya se-Kabupaten Kotabaru untuk memantau keselamatan air, berkonsultasi secara digital, dan menerima rekomendasi teknis balai benih.
              </p>
            </div>
          </div>
          <button
            id="btn-tambah-log-air"
            onClick={() => setShowForm(true)}
            className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600"
          >
            <Plus className="h-4 w-4" />
            Catat Parameter Air Baru
          </button>
        </div>
      </div>

      {/* PARAMETER SAFETY LIMITS EDUCATION SECTION */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-5">
        <div className="rounded-xl border border-slate-100 bg-white p-4 shadow-xs dark:border-slate-800/60 dark:bg-slate-950">
          <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 mb-2">
            <Activity className="h-4 w-4 text-emerald-500" />
            <span className="text-[11px] font-bold uppercase tracking-wider">pH Air</span>
          </div>
          <span className="text-lg font-extrabold text-slate-800 dark:text-slate-100 font-mono">6.5 - 8.5</span>
          <p className="text-[10px] text-slate-400 mt-1">Rentang ideal pertumbuhan tawar/payau</p>
        </div>
        <div className="rounded-xl border border-slate-100 bg-white p-4 shadow-xs dark:border-slate-800/60 dark:bg-slate-950">
          <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 mb-2">
            <Thermometer className="h-4 w-4 text-orange-500" />
            <span className="text-[11px] font-bold uppercase tracking-wider">Suhu</span>
          </div>
          <span className="text-lg font-extrabold text-slate-800 dark:text-slate-100 font-mono">26°C - 31°C</span>
          <p className="text-[10px] text-slate-400 mt-1">Laju metabolisme optimal ikan</p>
        </div>
        <div className="rounded-xl border border-slate-100 bg-white p-4 shadow-xs dark:border-slate-800/60 dark:bg-slate-950">
          <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 mb-2">
            <Droplet className="h-4 w-4 text-blue-500" />
            <span className="text-lg font-bold text-slate-500 dark:text-slate-400 font-mono">DO (Oksigen)</span>
          </div>
          <span className="text-lg font-extrabold text-slate-800 dark:text-slate-100 font-mono">&gt; 4.0 mg/L</span>
          <p className="text-[10px] text-slate-400 mt-1">Minimal kadar oksigen terlarut</p>
        </div>
        <div className="rounded-xl border border-slate-100 bg-white p-4 shadow-xs dark:border-slate-800/60 dark:bg-slate-950">
          <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 mb-2">
            <Waves className="h-4 w-4 text-cyan-500" />
            <span className="text-[11px] font-bold uppercase tracking-wider">Salinitas</span>
          </div>
          <span className="text-lg font-extrabold text-slate-800 dark:text-slate-100 font-mono">0 - 30 ppt</span>
          <p className="text-[10px] text-slate-400 mt-1">Disesuaikan payau / tawar</p>
        </div>
        <div className="col-span-2 rounded-xl border border-emerald-100 bg-emerald-50/20 p-4 shadow-xs dark:border-emerald-950/55 dark:bg-emerald-950/20 sm:col-span-4 lg:col-span-1">
          <div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-400 mb-1">
            <Sparkles className="h-4 w-4 text-emerald-600" />
            <span className="text-[11px] font-extrabold uppercase tracking-wider">Deteksi Cerdas</span>
          </div>
          <p className="text-[11px] leading-relaxed text-slate-600 dark:text-slate-400">
            Sistem otomatis menghitung status keselamatan parameter air Anda secara instan dan melaporkannya ke tim teknis balai benih.
          </p>
        </div>
      </div>

      {/* VIEW LAYOUT GRID */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* LEFT COLUMN: FILTER & LINE CHART */}
        <div className="space-y-6 lg:col-span-2">
          {/* CHART CARD */}
          <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-xs dark:border-slate-800/80 dark:bg-slate-950">
            <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h3 className="text-base font-bold text-slate-800 dark:text-white flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-blue-500" />
                  Grafik Parameter Kualitas Air Kelompok
                </h3>
                <p className="text-xs text-slate-400">Visualisasi tren pH, Suhu, dan Oksigen Terlarut</p>
              </div>

              {/* Group filter dropdown */}
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-400">Filter Kelompok:</span>
                <select
                  id="group-water-filter"
                  value={selectedGroup}
                  onChange={(e) => setSelectedGroup(e.target.value)}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-2xs focus:border-blue-500 focus:ring-1 focus:ring-blue-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
                >
                  <option value="all">Semua Kelompok</option>
                  {uniqueGroups.map((g, idx) => (
                    <option key={idx} value={g}>{g}</option>
                  ))}
                </select>
              </div>
            </div>

            {chartData.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-center text-slate-400">
                <Waves className="h-12 w-12 text-slate-200 dark:text-slate-800 mb-2 animate-pulse" />
                <p className="text-xs">Belum ada data pencatatan air untuk filter ini.</p>
              </div>
            ) : (
              <div className="h-72 w-full text-xs">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" className="dark:hidden" />
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" className="hidden dark:block" />
                    <XAxis dataKey="date" stroke="#94a3b8" />
                    <YAxis domain={[0, 35]} stroke="#94a3b8" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0f172a',
                        border: 'none',
                        borderRadius: '8px',
                        color: '#f8fafc'
                      }}
                    />
                    <Legend verticalAlign="top" height={36} />
                    <Line type="monotone" dataKey="pH" stroke="#10b981" strokeWidth={2.5} name="pH Air" activeDot={{ r: 6 }} />
                    <Line type="monotone" dataKey="Suhu" stroke="#f97316" strokeWidth={2} name="Suhu (°C)" />
                    <Line type="monotone" dataKey="DO" stroke="#3b82f6" strokeWidth={2} name="DO (mg/L)" />
                    <Line type="monotone" dataKey="Salinitas" stroke="#06b6d4" strokeWidth={1.5} name="Salinitas (ppt)" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          {/* HISTORICAL LOGS TIMELINE / LIST */}
          <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-xs dark:border-slate-800/80 dark:bg-slate-950">
            <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center border-b border-slate-100 dark:border-slate-800 pb-4">
              <div>
                <h3 className="text-base font-bold text-slate-800 dark:text-white flex items-center gap-2">
                  <Waves className="h-4 w-4 text-blue-500" />
                  Log Riwayat Pemantauan Air Kelompok Budidaya
                </h3>
                <p className="text-xs text-slate-400">Menampilkan {filteredRecords.length} catatan parameter air</p>
              </div>
              
              {/* Report Export & Print Action Buttons */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={handleDownloadCSV}
                  disabled={filteredRecords.length === 0}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-600 shadow-2xs hover:bg-slate-50 hover:text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white transition-all disabled:opacity-50"
                  title="Unduh format Microsoft Excel / CSV"
                >
                  <Download className="h-3.5 w-3.5 text-emerald-600" />
                  Unduh CSV
                </button>
                <button
                  onClick={handlePrintAll}
                  disabled={filteredRecords.length === 0}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-600 shadow-2xs hover:bg-slate-50 hover:text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white transition-all disabled:opacity-50"
                  title="Cetak Laporan Rekapitulasi Pokdakan"
                >
                  <Printer className="h-3.5 w-3.5 text-blue-500" />
                  Cetak Rekap
                </button>
              </div>
            </div>

            {filteredRecords.length === 0 ? (
              <div className="py-12 text-center text-xs text-slate-400">
                Belum ada pengajuan pemantauan air dari kelompok budidaya.
              </div>
            ) : (
              <div className="space-y-4">
                {filteredRecords.map((record) => (
                  <div
                    key={record.id}
                    className="group relative rounded-xl border border-slate-100 bg-slate-50/30 p-5 transition-all hover:border-blue-100 hover:bg-slate-50 dark:border-slate-800/60 dark:bg-slate-900/20 dark:hover:border-slate-700/60 dark:hover:bg-slate-900/40"
                  >
                    {/* Upper Line: Group metadata and Status */}
                    <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-start">
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-bold text-slate-800 dark:text-slate-100">
                            {record.groupName}
                          </h4>
                          <span className="text-[10px] rounded-md bg-blue-50 px-2 py-0.5 font-bold text-blue-600 dark:bg-blue-950/40 dark:text-blue-400">
                            {record.commodity}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 mt-1 text-[11px] text-slate-400">
                          <span className="flex items-center gap-1">
                            <MapPin className="h-3 w-3 shrink-0 text-slate-400" />
                            {record.location}
                          </span>
                          {record.coordinates && (
                            <a
                              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(record.coordinates)}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 rounded bg-blue-50/80 px-1.5 py-0.5 text-[10px] font-mono font-bold text-blue-600 hover:bg-blue-100 dark:bg-blue-950/40 dark:text-blue-400 transition-colors"
                              title="Lihat Peta Google"
                            >
                              <Compass className="h-2.5 w-2.5 text-blue-500 animate-spin-slow" />
                              {record.coordinates}
                            </a>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {getStatusBadge(record.status)}
                        <button
                          onClick={() => handlePrintSingle(record)}
                          className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-blue-600 dark:hover:bg-slate-800 transition-colors"
                          title="Cetak Surat Keterangan Hasil Uji Air"
                        >
                          <Printer className="h-4 w-4" />
                        </button>
                        {isUPTDStaff && (
                          <button
                            onClick={() => deleteGroupWaterRecord(record.id)}
                            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-rose-500 dark:hover:bg-slate-800"
                            title="Hapus Rekaman Air"
                          >
                            <Trash className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="mt-4 flex flex-col md:flex-row gap-4">
                      <div className="flex-1 min-w-0">
                        {/* Water Parameters Grid */}
                        <div className="grid grid-cols-2 gap-3 rounded-lg bg-white p-3 border border-slate-50 dark:bg-slate-950 dark:border-slate-800/40 sm:grid-cols-5 text-center">
                          <div className="p-1">
                            <span className="block text-[9px] font-bold text-slate-400 uppercase">pH AIR</span>
                            <span className="text-sm font-extrabold text-slate-700 dark:text-slate-200 font-mono">{record.ph}</span>
                          </div>
                          <div className="p-1 border-l border-slate-50 dark:border-slate-800/40">
                            <span className="block text-[9px] font-bold text-slate-400 uppercase">SUHU</span>
                            <span className="text-sm font-extrabold text-slate-700 dark:text-slate-200 font-mono">{record.temperature}°C</span>
                          </div>
                          <div className="p-1 border-l border-slate-50 dark:border-slate-800/40">
                            <span className="block text-[9px] font-bold text-slate-400 uppercase">DO (OKSIGEN)</span>
                            <span className="text-sm font-extrabold text-slate-700 dark:text-slate-200 font-mono">{record.dissolvedOxygen} mg/L</span>
                          </div>
                          <div className="p-1 border-l border-slate-50 dark:border-slate-800/40 font-mono">
                            <span className="block text-[9px] font-bold text-slate-400 uppercase">SALINITAS</span>
                            <span className="text-sm font-extrabold text-slate-700 dark:text-slate-200">{record.salinity} ppt</span>
                          </div>
                          <div className="col-span-2 sm:col-span-1 p-1 border-l border-slate-50 dark:border-slate-800/40">
                            <span className="block text-[9px] font-bold text-slate-400 uppercase">WARNA AIR</span>
                            <span className="text-xs font-bold text-slate-600 dark:text-slate-300 truncate block">{record.waterColor || '-'}</span>
                          </div>
                        </div>

                        {/* Ammonia, Nitrite, Nitrate and Notes line */}
                        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-slate-500 dark:text-slate-400">
                          {record.ammonia !== undefined && (
                            <div>
                              Amoniak: <strong className="text-slate-700 dark:text-slate-200 font-mono">{record.ammonia} mg/L</strong>
                            </div>
                          )}
                          {record.nitrite !== undefined && (
                            <div>
                              Nitrit: <strong className="text-slate-700 dark:text-slate-200 font-mono">{record.nitrite} mg/L</strong>
                            </div>
                          )}
                          {record.nitrate !== undefined && (
                            <div>
                              Nitrat: <strong className="text-slate-700 dark:text-slate-200 font-mono">{record.nitrate} mg/L</strong>
                            </div>
                          )}
                          {record.notes && (
                            <div className="italic text-slate-400 truncate max-w-full">
                              &ldquo;{record.notes}&rdquo;
                            </div>
                          )}
                        </div>
                      </div>

                      {record.photoUrl && (
                        <div 
                          className="w-full md:w-32 h-24 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 shrink-0 self-center cursor-zoom-in group-hover:border-blue-400 transition-all shadow-2xs relative"
                          onClick={() => setZoomPhotoUrl(record.photoUrl || null)}
                        >
                          <img src={record.photoUrl} alt="Foto Kolam" className="w-full h-full object-cover" />
                          <div className="absolute inset-0 bg-black/20 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center">
                            <span className="rounded bg-black/60 px-1.5 py-0.5 text-[9px] text-white font-bold tracking-wide">PERBESAR</span>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* REKOMENDASI TEKNIS BALAI (IF EXISTS) */}
                    {record.recommendation ? (
                      <div className="mt-4 rounded-xl border border-emerald-100 bg-emerald-50/30 p-4 dark:border-emerald-950/40 dark:bg-emerald-950/20">
                        <div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-400 mb-1.5">
                          <UserCheck className="h-4 w-4 shrink-0" />
                          <span className="text-xs font-bold">Rekomendasi Teknisi UPTD:</span>
                          <span className="text-[10px] text-slate-400 ml-auto">
                            {new Date(record.recommendation.date).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })}
                          </span>
                        </div>
                        <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300 font-medium">
                          {record.recommendation.advice}
                        </p>
                        <div className="mt-2 text-[10px] font-bold text-emerald-700 dark:text-emerald-400">
                          Oleh: {record.recommendation.advisorName}
                        </div>
                      </div>
                    ) : (
                      /* Staff action to add advice if missing */
                      isUPTDStaff && (
                        <div className="mt-3 flex justify-end">
                          <button
                            onClick={() => {
                              setSelectedRecordForAdvice(record);
                              setAdviceText('');
                            }}
                            className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-white px-3 py-1.5 text-xs font-bold text-blue-600 shadow-3xs hover:bg-blue-50 dark:border-slate-800 dark:bg-slate-950 dark:text-blue-400"
                          >
                            <MessageSquare className="h-3.5 w-3.5" />
                            Berikan Analisis &amp; Rekomendasi
                          </button>
                        </div>
                      )
                    )}

                    {/* Footer Checkedby and CreatedAt */}
                    <div className="mt-4 border-t border-slate-100 pt-2 flex flex-wrap justify-between items-center text-[10px] text-slate-400 dark:border-slate-800/40">
                      <span>Pemeriksa: <strong className="text-slate-500 dark:text-slate-300">{record.checkedBy}</strong></span>
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {new Date(record.createdAt).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: REVIEWS & INFORMATION SIDEBAR */}
        <div className="space-y-6">
          {/* USER CONTEXT / INFO CARD */}
          <div className="rounded-2xl border border-blue-100 bg-blue-50/10 p-5 dark:border-slate-800 dark:bg-slate-950/20">
            <h4 className="font-bold text-blue-800 dark:text-blue-400 text-xs uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <AlertCircle className="h-4 w-4" />
              Sesi Anda Saat Ini
            </h4>
            <div className="text-xs text-slate-600 dark:text-slate-300 space-y-1">
              <p>Nama Pengguna: <strong className="text-slate-800 dark:text-slate-100">{currentUser.name}</strong></p>
              <p>Peran Akses: <strong className="text-slate-800 dark:text-slate-100">{currentUser.role}</strong></p>
              {currentUser.role === 'Publik' ? (
                <p className="text-[11px] text-blue-600 dark:text-blue-400 mt-2 font-medium">
                  Sebagai kelompok pembudidaya, Anda bisa mencatat parameter kualitas air kolam secara mandiri dan menerima panduan teknis langsung dari para ahli UPTD.
                </p>
              ) : (
                <p className="text-[11px] text-teal-600 dark:text-teal-400 mt-2 font-medium">
                  Sebagai personil UPTD BBKI, Anda dapat meninjau kiriman kelompok, memverifikasi parameter, dan menerbitkan rekomendasi pengolahan air kolam secara instan.
                </p>
              )}
            </div>
          </div>

          {/* PARAMETER SAFETY THRESHOLD SUMMARY CARD */}
          <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-xs dark:border-slate-800/80 dark:bg-slate-950">
            <h3 className="text-sm font-bold text-slate-800 dark:text-white mb-3">Panduan Standar Air Sehat</h3>
            <div className="space-y-3.5 text-xs text-slate-600 dark:text-slate-300">
              <div className="flex items-start gap-2.5">
                <span className="h-2 w-2 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                <div>
                  <h5 className="font-bold text-slate-700 dark:text-slate-200">Normal (Hijau)</h5>
                  <p className="text-[11px] text-slate-400">Seluruh parameter berada di ambang aman budidaya air tawar/payau.</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <span className="h-2 w-2 rounded-full bg-amber-500 mt-1.5 shrink-0" />
                <div>
                  <h5 className="font-bold text-slate-700 dark:text-slate-200">Peringatan (Kuning)</h5>
                  <p className="text-[11px] text-slate-400">Parameter mendekati batas toleransi (misalnya pH &lt; 6.5 atau DO &lt; 4.0 mg/L). Disarankan tindakan preventif.</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <span className="h-2 w-2 rounded-full bg-rose-500 mt-1.5 shrink-0" />
                <div>
                  <h5 className="font-bold text-slate-700 dark:text-slate-200">Bahaya (Merah)</h5>
                  <p className="text-[11px] text-slate-400">Parameter melewati batas kritis (pH &lt; 5.5, DO &lt; 3.0, Amoniak &gt; 0.05, Nitrit &gt; 0.25 mg/L, Nitrat &gt; 50 mg/L) beresiko tinggi.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* FORM MODAL: RECORD NEW WATER PARAMETER */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="relative w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl dark:bg-slate-950 border border-slate-100 dark:border-slate-800">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
              <h3 className="text-base font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                <Waves className="h-5 w-5 text-blue-500" />
                Catat Parameter Kualitas Air Kelompok
              </h3>
              <button
                onClick={() => setShowForm(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
              >
                <XCircle className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleRecordSubmit} className="mt-4 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-400">Nama Kelompok Budidaya *</label>
                  <input
                    type="text"
                    required
                    value={groupName}
                    disabled={currentUser.role === 'Publik'}
                    onChange={(e) => setGroupName(e.target.value)}
                    placeholder="Contoh: Kelompok Mina Sejahtera"
                    className="w-full rounded-lg border border-slate-200 bg-white p-2 text-xs font-semibold text-slate-700 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-400">Komoditas Budidaya *</label>
                  <select
                    value={commodity}
                    onChange={(e) => setCommodity(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 bg-white p-2 text-xs font-semibold text-slate-700 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
                  >
                    <option value="Nila Merah">Nila Merah</option>
                    <option value="Nila Hitam">Nila Hitam</option>
                    <option value="Gurame">Gurame</option>
                    <option value="Patin">Patin</option>
                    <option value="Lele">Lele</option>
                    <option value="Mas">Mas</option>
                    <option value="Udang Vaname">Udang Vaname</option>
                    <option value="Udang Windu">Udang Windu</option>
                    <option value="Bandeng">Bandeng</option>
                    <option value="Kepiting Bakau">Kepiting Bakau</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-400">Lokasi Tambak/Kolam (Desa &amp; Kec) *</label>
                <input
                  type="text"
                  required
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Contoh: Desa Sarang Tiung, Kec. Pulau Laut Sigam"
                  className="w-full rounded-lg border border-slate-200 bg-white p-2 text-xs font-semibold text-slate-700 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-400 flex items-center justify-between">
                  <span>Titik Koordinat GPS (Opsional)</span>
                  <button
                    type="button"
                    onClick={handleGPSFetch}
                    disabled={isGettingLocation}
                    className="inline-flex items-center gap-1 text-[10px] text-blue-600 hover:text-blue-700 font-bold dark:text-blue-400 dark:hover:text-blue-300 disabled:opacity-50"
                  >
                    <Compass className={`h-3.5 w-3.5 ${isGettingLocation ? 'animate-spin' : ''}`} />
                    {isGettingLocation ? 'Mendapatkan GPS...' : 'Gunakan GPS Saat Ini'}
                  </button>
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={coordinates}
                    onChange={(e) => setCoordinates(e.target.value)}
                    placeholder="Contoh: -3.250123, 116.273045 (Latitude, Longitude)"
                    className="w-full rounded-lg border border-slate-200 bg-white p-2 pl-8 text-xs font-semibold text-slate-700 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 font-mono"
                  />
                  <MapPin className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
                </div>
              </div>

              {/* Parameters Slider / Number field grid */}
              <div className="grid grid-cols-2 gap-4 rounded-xl bg-slate-50 p-3.5 dark:bg-slate-900/60">
                <div>
                  <label className="mb-1 block text-[10px] font-bold text-slate-500 dark:text-slate-400">Suhu Air (°C)</label>
                  <input
                    type="number"
                    step="0.1"
                    min="15"
                    max="45"
                    value={temperature}
                    onChange={(e) => setTemperature(Number(e.target.value))}
                    className="w-full rounded-lg border border-slate-200 bg-white p-2 text-xs font-bold text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100 font-mono"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[10px] font-bold text-slate-500 dark:text-slate-400">pH Air (Keasaman)</label>
                  <input
                    type="number"
                    step="0.1"
                    min="1"
                    max="14"
                    value={ph}
                    onChange={(e) => setPh(Number(e.target.value))}
                    className="w-full rounded-lg border border-slate-200 bg-white p-2 text-xs font-bold text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100 font-mono"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[10px] font-bold text-slate-500 dark:text-slate-400">Oksigen Terlarut / DO (mg/L)</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="20"
                    value={dissolvedOxygen}
                    onChange={(e) => setDissolvedOxygen(Number(e.target.value))}
                    className="w-full rounded-lg border border-slate-200 bg-white p-2 text-xs font-bold text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100 font-mono"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[10px] font-bold text-slate-500 dark:text-slate-400">Salinitas (ppt)</label>
                  <input
                    type="number"
                    step="1"
                    min="0"
                    max="50"
                    value={salinity}
                    onChange={(e) => setSalinity(Number(e.target.value))}
                    className="w-full rounded-lg border border-slate-200 bg-white p-2 text-xs font-bold text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100 font-mono"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[10px] font-bold text-slate-500 dark:text-slate-400">Amoniak NH3 (mg/L)</label>
                  <input
                    type="number"
                    step="0.001"
                    min="0"
                    max="5"
                    value={ammonia}
                    onChange={(e) => setAmmonia(Number(e.target.value))}
                    className="w-full rounded-lg border border-slate-200 bg-white p-2 text-xs font-bold text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100 font-mono"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[10px] font-bold text-slate-500 dark:text-slate-400">Nitrit NO2 (mg/L)</label>
                  <input
                    type="number"
                    step="0.001"
                    min="0"
                    max="5"
                    value={nitrite}
                    onChange={(e) => setNitrite(Number(e.target.value))}
                    className="w-full rounded-lg border border-slate-200 bg-white p-2 text-xs font-bold text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100 font-mono"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[10px] font-bold text-slate-500 dark:text-slate-400">Nitrat NO3 (mg/L)</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="200"
                    value={nitrate}
                    onChange={(e) => setNitrate(Number(e.target.value))}
                    className="w-full rounded-lg border border-slate-200 bg-white p-2 text-xs font-bold text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100 font-mono"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[10px] font-bold text-slate-500 dark:text-slate-400">Kondisi Warna Air</label>
                  <select
                    value={waterColor}
                    onChange={(e) => setWaterColor(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 bg-white p-2 text-xs font-semibold text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
                  >
                    <option value="Hijau Muda">Hijau Muda (Baik)</option>
                    <option value="Hijau Kecoklatan">Hijau Kecoklatan (Bagus)</option>
                    <option value="Bening">Bening (Sangat Sedikit Plankton)</option>
                    <option value="Hijau Tua Pekat">Hijau Tua Pekat (Terlalu Kepadatan)</option>
                    <option value="Coklat Keruh">Coklat Keruh / Berlumpur</option>
                    <option value="Kemerahan">Kemerahan (Bakteri / Alga Merah)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-400">Catatan Kondisi / Gejala Lain (Opsional)</label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Contoh: Nafsu makan ikan agak menurun pasca mendung seharian..."
                  rows={2}
                  className="w-full rounded-lg border border-slate-200 bg-white p-2.5 text-xs font-medium text-slate-700 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-400">Foto Kondisi Kolam / Air (Opsional)</label>
                
                {photoUrl ? (
                  <div className="relative rounded-xl border border-slate-200 bg-slate-50 p-2 dark:border-slate-800 dark:bg-slate-900">
                    <div className="relative h-32 w-full overflow-hidden rounded-lg bg-slate-100">
                      <img src={photoUrl} alt="Preview Kolam" className="h-full w-full object-cover" />
                      <button
                        type="button"
                        onClick={() => setPhotoUrl('')}
                        className="absolute right-2 top-2 rounded-full bg-slate-900/80 p-1 text-white hover:bg-slate-900 shadow-sm"
                      >
                        <XCircle className="h-4 w-4" />
                      </button>
                    </div>
                    <p className="mt-1.5 text-center text-[10px] font-bold text-emerald-600 dark:text-emerald-400">✓ Foto siap disimpan bersama laporan</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {/* Drag and Drop Zone */}
                    <div
                      onDragEnter={handleDrag}
                      onDragOver={handleDrag}
                      onDragLeave={handleDrag}
                      onDrop={handleDrop}
                      className={`relative flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-4 transition-all text-center cursor-pointer ${
                        dragActive
                          ? 'border-blue-500 bg-blue-50/10'
                          : 'border-slate-200 bg-slate-50 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900/40'
                      }`}
                    >
                      <input
                        type="file"
                        id="photo-upload"
                        accept="image/*"
                        className="hidden"
                        onChange={handleFileChange}
                      />
                      <label htmlFor="photo-upload" className="cursor-pointer w-full h-full">
                        <Upload className="mx-auto h-6 w-6 text-slate-400 mb-1" />
                        <p className="text-[11px] font-bold text-slate-700 dark:text-slate-300">
                          Tarik foto ke sini, atau <span className="text-blue-500 underline">pilih file</span>
                        </p>
                        <p className="text-[9px] text-slate-400 mt-0.5">Mendukung JPEG, PNG hingga 2MB</p>
                      </label>
                    </div>

                    {/* Preset Photos Selector */}
                    <div>
                      <p className="text-[9px] font-bold text-slate-400 mb-1">Atau gunakan foto simulasi cepat:</p>
                      <div className="flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          onClick={() => setPhotoUrl('https://images.unsplash.com/photo-1541675154750-0444c7d51e8e?auto=format&fit=crop&w=400&q=80')}
                          className="inline-flex items-center gap-1 rounded bg-slate-100 px-2 py-1 text-[10px] font-bold text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 transition-colors"
                        >
                          <ImageIcon className="h-3 w-3 text-emerald-500" />
                          Air Hijau
                        </button>
                        <button
                          type="button"
                          onClick={() => setPhotoUrl('https://images.unsplash.com/photo-1508873696983-2df519f0397e?auto=format&fit=crop&w=400&q=80')}
                          className="inline-flex items-center gap-1 rounded bg-slate-100 px-2 py-1 text-[10px] font-bold text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 transition-colors"
                        >
                          <ImageIcon className="h-3 w-3 text-amber-600" />
                          Air Coklat
                        </button>
                        <button
                          type="button"
                          onClick={() => setPhotoUrl('https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=400&q=80')}
                          className="inline-flex items-center gap-1 rounded bg-slate-100 px-2 py-1 text-[10px] font-bold text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 transition-colors"
                        >
                          <ImageIcon className="h-3 w-3 text-cyan-500" />
                          Hatchery Jernih
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-400">Nama Petugas Pemeriksa</label>
                  <input
                    type="text"
                    required
                    value={checkedBy}
                    onChange={(e) => setCheckedBy(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 bg-white p-2 text-xs font-semibold text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
                  />
                </div>
                <div className="flex items-end">
                  <button
                    type="submit"
                    className="w-full rounded-lg bg-blue-600 p-2.5 text-xs font-bold text-white hover:bg-blue-700 shadow-sm transition-colors"
                  >
                    Simpan Hasil Catatan
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ADVICE FORM MODAL (FOR UPTD TECHNICAL STAFF/TEKNISI) */}
      {selectedRecordForAdvice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl dark:bg-slate-950 border border-slate-100 dark:border-slate-800">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
              <h3 className="text-base font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                <MessageSquare className="h-5 w-5 text-teal-500" />
                Rekomendasi Ahli UPTD BBKI
              </h3>
              <button
                onClick={() => setSelectedRecordForAdvice(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
              >
                <XCircle className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-3 text-xs bg-slate-50 p-3 rounded-lg dark:bg-slate-900/50">
              <p className="text-slate-500">Kelompok: <strong className="text-slate-800 dark:text-slate-200">{selectedRecordForAdvice.groupName}</strong></p>
              <p className="text-slate-500 mt-1">Status Parameter Air: {getStatusBadge(selectedRecordForAdvice.status)}</p>
              <div className="mt-2 grid grid-cols-3 gap-2 text-[11px] font-mono bg-white p-2 rounded-md dark:bg-slate-950 text-slate-600 dark:text-slate-300">
                <div>pH: {selectedRecordForAdvice.ph}</div>
                <div>Suhu: {selectedRecordForAdvice.temperature}°C</div>
                <div>DO: {selectedRecordForAdvice.dissolvedOxygen} mg/L</div>
                <div>Sal: {selectedRecordForAdvice.salinity} ppt</div>
                <div>Amoniak: {selectedRecordForAdvice.ammonia || '-'} mg/L</div>
                <div>Nitrit: {selectedRecordForAdvice.nitrite || '-'} mg/L</div>
                <div>Nitrat: {selectedRecordForAdvice.nitrate || '-'} mg/L</div>
              </div>
            </div>

            <form onSubmit={handleAdviceSubmit} className="mt-4 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-400">Analisis Kualitas &amp; Rekomendasi Solusi Budidaya *</label>
                <textarea
                  required
                  value={adviceText}
                  onChange={(e) => setAdviceText(e.target.value)}
                  placeholder="Contoh: Disarankan untuk segera melakukan pengapuran menggunakan Dolomit sebanyak 15 kg per kolam pada sore hari untuk mendongkrak pH yang drop, dan pasang kincir..."
                  rows={4}
                  className="w-full rounded-lg border border-slate-200 bg-white p-2.5 text-xs font-medium text-slate-700 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
                />
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedRecordForAdvice(null)}
                  className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700 shadow-sm"
                >
                  Kirim Panduan Teknis
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* IMAGE LIGHTBOX MODAL */}
      {zoomPhotoUrl && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md cursor-zoom-out"
          onClick={() => setZoomPhotoUrl(null)}
        >
          <div className="relative max-w-3xl max-h-[85vh] overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <img 
              src={zoomPhotoUrl} 
              alt="Foto Kolam Diperbesar" 
              className="max-h-[75vh] w-auto max-w-full object-contain"
            />
            <button
              onClick={() => setZoomPhotoUrl(null)}
              className="absolute top-3 right-3 rounded-full bg-slate-950/80 p-1.5 text-white hover:bg-slate-950 shadow-lg"
              title="Tutup"
            >
              <XCircle className="h-5 w-5" />
            </button>
            <div className="bg-slate-950/90 p-3 text-center text-xs text-slate-300 font-bold">
              Foto Kolam Kelompok Budidaya • Klik di luar foto untuk kembali
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
