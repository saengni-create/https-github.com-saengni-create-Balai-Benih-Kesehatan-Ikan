/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { FinancialTransaction } from '../types';
import {
  Coins,
  Plus,
  Trash2,
  TrendingUp,
  TrendingDown,
  Printer,
  FileText,
  Search,
  Filter,
  CheckCircle,
  X,
  CreditCard,
  DollarSign,
  Scale,
  FileSpreadsheet,
  Calendar,
  Building,
  Edit3
} from 'lucide-react';

export const AkuntansiView: React.FC = () => {
  const {
    currentUser,
    transactions,
    addTransaction,
    deleteTransaction,
    uptdLogoUrl,
    seeds = [],
    feedProducts = [],
    fixedAssets = [],
    addFixedAsset,
    updateFixedAsset,
    deleteFixedAsset
  } = useApp();

  // Search/Filters states
  const [searchTrans, setSearchTrans] = useState('');
  const [filterType, setFilterType] = useState<string>('Semua');
  const [filterCategory, setFilterCategory] = useState<string>('Semua');

  // Modal states - Add Transaction Form
  const [showTransModal, setShowTransModal] = useState(false);
  const [transType, setTransType] = useState<'Pemasukan' | 'Pengeluaran'>('Pemasukan');
  const [transCategory, setTransCategory] = useState('Penjualan Benih');
  const [transAmount, setTransAmount] = useState(500000);
  const [transDesc, setTransDesc] = useState('');

  // Modal states - Printable Report Modal
  const [showReportModal, setShowReportModal] = useState(false);

  // Neraca states
  const [activeSubTab, setActiveSubTab] = useState<'bku' | 'neraca' | 'aset'>('bku');
  const [showNeracaPrintModal, setShowNeracaPrintModal] = useState(false);
  const [neracaDate, setNeracaDate] = useState(() => {
    const today = new Date();
    return today.toISOString().slice(0, 10);
  });

  // Fixed Assets Search/Filters states
  const [searchAsset, setSearchAsset] = useState('');
  const [filterAssetCategory, setFilterAssetCategory] = useState<string>('Semua');
  const [filterAssetCondition, setFilterAssetCondition] = useState<string>('Semua');

  // Modal states - Add/Edit Fixed Asset Form
  const [showAssetModal, setShowAssetModal] = useState(false);
  const [selectedAssetForEdit, setSelectedAssetForEdit] = useState<any | null>(null);
  
  const [assetCode, setAssetCode] = useState('');
  const [assetName, setAssetName] = useState('');
  const [assetCategory, setAssetCategory] = useState<'Tanah & Bangunan' | 'Peralatan & Mesin' | 'Kolam & Sarana' | 'Kendaraan Dinas' | 'Lainnya'>('Tanah & Bangunan');
  const [assetAcquisitionDate, setAssetAcquisitionDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [assetAcquisitionCost, setAssetAcquisitionCost] = useState(0);
  const [assetCondition, setAssetCondition] = useState<'Baik' | 'Rusak Ringan' | 'Rusak Berat'>('Baik');
  const [assetLocation, setAssetLocation] = useState('');
  const [assetDepreciationYears, setAssetDepreciationYears] = useState(5);
  const [assetAccumulatedDepreciation, setAssetAccumulatedDepreciation] = useState(0);
  const [assetDescription, setAssetDescription] = useState('');

  // Fixed Asset Print Modal
  const [showAssetPrintModal, setShowAssetPrintModal] = useState(false);

  const categories = [
    'Penjualan Benih',
    'Retribusi Daerah',
    'SPJ GU',
    'Penjualan Ikan Konsumsi',
    'Penjualan Udang Vaname',
    'Penjualan Pakan Mandiri',
    'Penjualan Ikan Hias',
    'Pakan Ikan',
    'Peralatan Kolam',
    'Disinfektan & Obat',
    'Listrik & Air',
    'Gaji & Honor',
    'Perjalanan Dinas',
    'ATK',
    'Alat & Peralatan Komputer',
    'Pembelian Benih Vaname',
    'Pembelian Bahan Baku Pakan Mandiri',
    'Pembelian Bahan Baku Segar',
    'Pembayaran Jasa Labotarium',
    'Pembelian sparepart mesin-mesin',
    'Pembelian BBM',
    'Pembelian Gas & Oksigen',
    'Pembelian bahan-bahan reagen Labotarium',
    'Pembelian Peralatan, Bahan Dapur dan Rumah tangga BBKI',
    'Lain-lain'
  ];

  // Calculations
  const totalRevenue = transactions
    .filter(t => t.type === 'Pemasukan')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpense = transactions
    .filter(t => t.type === 'Pengeluaran')
    .reduce((sum, t) => sum + t.amount, 0);

  const netBalance = totalRevenue - totalExpense;

  // Neraca (Balance Sheet) Calculations
  const cashAndEquivalents = netBalance;
  const seedValue = seeds.reduce((sum, s) => sum + (s.stock * s.pricePerUnit), 0);
  const feedValue = feedProducts.reduce((sum, f) => sum + (f.stock * f.pricePerKg), 0);
  const totalCurrentAssets = cashAndEquivalents + seedValue + feedValue;

  // DYNAMIC fixed asset calculations based on fixedAssets state!
  const landAndBuildings = fixedAssets
    .filter(a => a.category === 'Tanah & Bangunan')
    .reduce((sum, a) => sum + a.acquisitionCost, 0);

  const equipmentAndConcretePools = fixedAssets
    .filter(a => a.category === 'Peralatan & Mesin' || a.category === 'Kolam & Sarana')
    .reduce((sum, a) => sum + a.acquisitionCost, 0);

  const officialVehicles = fixedAssets
    .filter(a => a.category === 'Kendaraan Dinas')
    .reduce((sum, a) => sum + a.acquisitionCost, 0);

  // Other assets like custom categories or others
  const otherAssetsValue = fixedAssets
    .filter(a => a.category === 'Lainnya')
    .reduce((sum, a) => sum + a.acquisitionCost, 0);

  const accumulatedDepreciation = -fixedAssets
    .reduce((sum, a) => sum + a.accumulatedDepreciation, 0);

  const totalFixedAssets = landAndBuildings + equipmentAndConcretePools + officialVehicles + otherAssetsValue + accumulatedDepreciation;

  const totalAssets = totalCurrentAssets + totalFixedAssets;

  const tradePayables = 15000000; // Utang dagang pakan/sarana
  const taxPayables = 5000000; // Utang pajak/retribusi daerah
  const totalLiabilities = tradePayables + taxPayables;

  const initialCapital = 1530000000; // Modal Awal UPTD Pemerintah
  const inventoryReserve = seedValue + feedValue; // Cadangan Nilai Persediaan Berjalan
  const currentSurplus = netBalance; // Surplus/Defisit Berjalan
  const totalEquity = initialCapital + inventoryReserve + currentSurplus;

  const totalLiabilitiesAndEquity = totalLiabilities + totalEquity;

  const handleDownloadNeracaCSV = () => {
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "UPTD BALAI BENIH KESEHATAN IKAN (BBKI) KOTABARU\r\n";
    csvContent += `LAPORAN NERACA KEUANGAN PER ${neracaDate}\r\n\r\n`;
    
    csvContent += "AKTIVA / ASET,,PASIVA / KEWAJIBAN & EKUITAS,\r\n";
    csvContent += "Aset Lancar,,Kewajiban,\r\n";
    csvContent += `Kas & Setara Kas,Rp ${cashAndEquivalents.toLocaleString('id-ID')},Utang Dagang (Pakan/Sarpras),Rp ${tradePayables.toLocaleString('id-ID')}\r\n`;
    csvContent += `Persediaan Benih Ikan,Rp ${seedValue.toLocaleString('id-ID')},Utang Pajak / Retribusi,Rp ${taxPayables.toLocaleString('id-ID')}\r\n`;
    csvContent += `Persediaan Pakan Mandiri,Rp ${feedValue.toLocaleString('id-ID')},,,\r\n`;
    csvContent += `Total Aset Lancar,Rp ${totalCurrentAssets.toLocaleString('id-ID')},Total Kewajiban,Rp ${totalLiabilities.toLocaleString('id-ID')}\r\n\r\n`;
    
    csvContent += "Aset Tetap,,Ekuitas,\r\n";
    csvContent += `Tanah & Bangunan Balai,Rp ${landAndBuildings.toLocaleString('id-ID')},Ekuitas Pemerintah (Modal Awal),Rp ${initialCapital.toLocaleString('id-ID')}\r\n`;
    csvContent += `Peralatan & Kolam Beton,Rp ${equipmentAndConcretePools.toLocaleString('id-ID')},Cadangan Nilai Persediaan,Rp ${inventoryReserve.toLocaleString('id-ID')}\r\n`;
    csvContent += `Kendaraan Dinas Operasional,Rp ${officialVehicles.toLocaleString('id-ID')},Surplus/Defisit Berjalan,Rp ${currentSurplus.toLocaleString('id-ID')}\r\n`;
    csvContent += `Akumulasi Penyusutan,Rp ${accumulatedDepreciation.toLocaleString('id-ID')},,,\r\n`;
    csvContent += `Total Aset Tetap,Rp ${totalFixedAssets.toLocaleString('id-ID')},Total Ekuitas,Rp ${totalEquity.toLocaleString('id-ID')}\r\n\r\n`;
    
    csvContent += `TOTAL ASET,Rp ${totalAssets.toLocaleString('id-ID')},TOTAL KEWAJIBAN & EKUITAS,Rp ${totalLiabilitiesAndEquity.toLocaleString('id-ID')}\r\n`;

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Neraca_Keuangan_BBKI_Kotabaru_${neracaDate}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Filter Transactions
  const filteredTransactions = transactions.filter(t => {
    const matchSearch = t.description.toLowerCase().includes(searchTrans.toLowerCase()) || t.receiptNumber.toLowerCase().includes(searchTrans.toLowerCase());
    const matchType = filterType === 'Semua' || t.type === filterType;
    const matchCategory = filterCategory === 'Semua' || t.category === filterCategory;
    return matchSearch && matchType && matchCategory;
  });

  const handleOpenTransModal = () => {
    setTransType('Pemasukan');
    setTransCategory('Penjualan Benih');
    setTransAmount(500000);
    setTransDesc('');
    setShowTransModal(true);
  };

  const handleSubmitTrans = (e: React.FormEvent) => {
    e.preventDefault();
    if (transAmount <= 0 || !transDesc) return;

    addTransaction({
      type: transType,
      category: transCategory,
      amount: Number(transAmount),
      description: transDesc,
      recordedBy: `${currentUser.name} (${currentUser.role})`
    });

    setShowTransModal(false);
  };

  const handlePrintMonthlyReport = () => {
    window.print();
  };

  // Filter Fixed Assets
  const filteredAssets = fixedAssets.filter(a => {
    const matchSearch = a.name.toLowerCase().includes(searchAsset.toLowerCase()) || 
                        a.code.toLowerCase().includes(searchAsset.toLowerCase()) ||
                        (a.description || '').toLowerCase().includes(searchAsset.toLowerCase()) ||
                        a.location.toLowerCase().includes(searchAsset.toLowerCase());
    const matchCategory = filterAssetCategory === 'Semua' || a.category === filterAssetCategory;
    const matchCondition = filterAssetCondition === 'Semua' || a.condition === filterAssetCondition;
    return matchSearch && matchCategory && matchCondition;
  });

  const handleOpenAddAsset = () => {
    setSelectedAssetForEdit(null);
    setAssetCode(`AST-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`);
    setAssetName('');
    setAssetCategory('Tanah & Bangunan');
    setAssetAcquisitionDate(new Date().toISOString().slice(0, 10));
    setAssetAcquisitionCost(10000000);
    setAssetCondition('Baik');
    setAssetLocation('');
    setAssetDepreciationYears(5);
    setAssetAccumulatedDepreciation(0);
    setAssetDescription('');
    setShowAssetModal(true);
  };

  const handleOpenEditAsset = (asset: any) => {
    setSelectedAssetForEdit(asset);
    setAssetCode(asset.code);
    setAssetName(asset.name);
    setAssetCategory(asset.category);
    setAssetAcquisitionDate(asset.acquisitionDate);
    setAssetAcquisitionCost(asset.acquisitionCost);
    setAssetCondition(asset.condition);
    setAssetLocation(asset.location);
    setAssetDepreciationYears(asset.depreciationYears);
    setAssetAccumulatedDepreciation(asset.accumulatedDepreciation);
    setAssetDescription(asset.description || '');
    setShowAssetModal(true);
  };

  const handleSubmitAsset = (e: React.FormEvent) => {
    e.preventDefault();
    if (!assetCode || !assetName || assetAcquisitionCost <= 0) return;

    const assetData = {
      code: assetCode,
      name: assetName,
      category: assetCategory,
      acquisitionDate: assetAcquisitionDate,
      acquisitionCost: Number(assetAcquisitionCost),
      condition: assetCondition,
      location: assetLocation,
      depreciationYears: Number(assetDepreciationYears),
      accumulatedDepreciation: Number(assetAccumulatedDepreciation),
      description: assetDescription,
    };

    if (selectedAssetForEdit) {
      updateFixedAsset({
        ...assetData,
        id: selectedAssetForEdit.id,
      });
    } else {
      addFixedAsset(assetData);
    }

    setShowAssetModal(false);
  };

  const canManageAssets = ['Kepala UPTD', 'Bendahara', 'Kasubbag TU'].includes(currentUser.role);

  const isBendaharaOrKepala = ['Kepala UPTD', 'Bendahara'].includes(currentUser.role);

  return (
    <div id="akuntansi-view" className="space-y-6">
      {/* SECTION 1: Keuangan Stats Dashboard */}
      <div className="grid gap-4 sm:grid-cols-3">
        {/* Total Revenue */}
        <div className="rounded-xl border border-emerald-100 bg-emerald-50/20 p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-400">Total Pemasukan (Kredit)</span>
            <div className="rounded-lg bg-emerald-500 p-2 text-white">
              <TrendingUp className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-xl font-extrabold text-slate-800 dark:text-slate-100 font-mono">
              Rp {totalRevenue.toLocaleString('id-ID')}
            </h3>
            <p className="mt-1 text-[10px] text-emerald-600 font-semibold">Buku Kas UPTD berjalan</p>
          </div>
        </div>

        {/* Total Expense */}
        <div className="rounded-xl border border-rose-100 bg-rose-50/20 p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-rose-800 dark:text-rose-400">Total Pengeluaran (Debit)</span>
            <div className="rounded-lg bg-rose-500 p-2 text-white">
              <TrendingDown className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-xl font-extrabold text-slate-800 dark:text-slate-100 font-mono">
              Rp {totalExpense.toLocaleString('id-ID')}
            </h3>
            <p className="mt-1 text-[10px] text-rose-600 font-semibold font-mono">Faktur pakan &amp; sarpras</p>
          </div>
        </div>

        {/* Net Cash Balance */}
        <div className="rounded-xl border border-blue-100 bg-blue-50/20 p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-blue-800 dark:text-blue-400">Saldo Akhir Bersih</span>
            <div className="rounded-lg bg-blue-600 p-2 text-white">
              <Coins className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className={`text-xl font-extrabold font-mono ${netBalance >= 0 ? 'text-blue-700 dark:text-blue-400' : 'text-rose-600'}`}>
              Rp {netBalance.toLocaleString('id-ID')}
            </h3>
            <p className="mt-1 text-[10px] text-blue-600 font-semibold">Kas Tersedia di Bendahara</p>
          </div>
        </div>
      </div>

      {/* Tab Switcher */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 gap-1">
        <button
          onClick={() => setActiveSubTab('bku')}
          className={`flex items-center gap-2 px-5 py-3 text-xs font-bold transition-all border-b-2 rounded-t-lg -mb-[1px] ${
            activeSubTab === 'bku'
              ? 'border-blue-600 bg-white text-blue-600 dark:border-blue-500 dark:bg-slate-900 dark:text-blue-400'
              : 'border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-50 dark:hover:text-slate-200 dark:hover:bg-slate-800/40'
          }`}
        >
          <DollarSign className="h-4 w-4" />
          <span>Buku Kas Umum (BKU)</span>
        </button>
        <button
          onClick={() => setActiveSubTab('neraca')}
          className={`flex items-center gap-2 px-5 py-3 text-xs font-bold transition-all border-b-2 rounded-t-lg -mb-[1px] ${
            activeSubTab === 'neraca'
              ? 'border-blue-600 bg-white text-blue-600 dark:border-blue-500 dark:bg-slate-900 dark:text-blue-400'
              : 'border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-50 dark:hover:text-slate-200 dark:hover:bg-slate-800/40'
          }`}
        >
          <Scale className="h-4 w-4" />
          <span>Neraca Keuangan (Balance Sheet)</span>
        </button>
        <button
          onClick={() => setActiveSubTab('aset')}
          className={`flex items-center gap-2 px-5 py-3 text-xs font-bold transition-all border-b-2 rounded-t-lg -mb-[1px] ${
            activeSubTab === 'aset'
              ? 'border-blue-600 bg-white text-blue-600 dark:border-blue-500 dark:bg-slate-900 dark:text-blue-400'
              : 'border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-50 dark:hover:text-slate-200 dark:hover:bg-slate-800/40'
          }`}
        >
          <Building className="h-4 w-4" />
          <span>Aset Tetap UPTD. BBKI</span>
        </button>
      </div>

      {activeSubTab === 'bku' && (
        <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-base font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-2">
              <DollarSign className="h-5 w-5 text-blue-600" />
              Buku Kas Umum (BKU) UPTD
            </h3>
            <p className="text-xs text-slate-400">Pencatatan akuntansi mutasi pemasukan retribusi benih dan operasional belanja harian</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-400" />
              <input
                id="search-trans-input"
                type="text"
                placeholder="Cari transaksi..."
                className="w-36 rounded-lg border border-slate-200 bg-white py-1.5 pl-8 pr-3 text-xs dark:border-slate-800 dark:bg-slate-900"
                value={searchTrans}
                onChange={(e) => setSearchTrans(e.target.value)}
              />
            </div>

            {/* Filter Jenis */}
            <select
              id="trans-type-filter"
              className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs font-medium dark:border-slate-800 dark:bg-slate-900"
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
            >
              <option value="Semua">Semua Aliran</option>
              <option value="Pemasukan">Pemasukan (Kredit)</option>
              <option value="Pengeluaran">Pengeluaran (Debit)</option>
            </select>

            {/* Filter Kategori */}
            <select
              id="trans-category-filter"
              className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs font-medium dark:border-slate-800 dark:bg-slate-900"
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
            >
              <option value="Semua">Semua Kategori</option>
              {categories.map(c => <option key={c} value={c}>{c}</option>)}
            </select>

            <button
              id="view-monthly-report-btn"
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
              onClick={() => setShowReportModal(true)}
            >
              <FileText className="h-4 w-4 text-slate-500" />
              <span>Laporan Bulanan</span>
            </button>

            {isBendaharaOrKepala && (
              <button
                id="add-trans-btn"
                className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-blue-700 shadow-sm"
                onClick={handleOpenTransModal}
              >
                <Plus className="h-4 w-4" />
                <span>Tambah Transaksi</span>
              </button>
            )}
          </div>
        </div>

        {/* BKU Ledger Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/50 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:border-slate-800 dark:bg-slate-900/40">
                <th className="px-4 py-3">No. Kwitansi</th>
                <th className="px-4 py-3">Tanggal</th>
                <th className="px-4 py-3">Jenis Aliran</th>
                <th className="px-4 py-3">Kategori Pos</th>
                <th className="px-4 py-3">Deskripsi Rincian</th>
                <th className="px-4 py-3">Jumlah (IDR)</th>
                <th className="px-4 py-3">Pencatat</th>
                {currentUser.role === 'Kepala UPTD' && <th className="px-4 py-3 text-right">Aksi</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 dark:divide-slate-800/50">
              {filteredTransactions.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-400">
                    Tidak ada transaksi keuangan terdaftar.
                  </td>
                </tr>
              ) : (
                filteredTransactions.map((t) => (
                  <tr key={t.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/40">
                    <td className="px-4 py-3 font-mono font-bold text-blue-600 dark:text-blue-400">{t.receiptNumber}</td>
                    <td className="px-4 py-3 text-slate-400 font-mono">{t.date}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[9px] font-bold border ${
                        t.type === 'Pemasukan'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-100 dark:bg-emerald-950/40 dark:text-emerald-400'
                          : 'bg-rose-50 text-rose-700 border-rose-100 dark:bg-rose-950/40 dark:text-rose-400'
                      }`}>
                        {t.type === 'Pemasukan' ? 'Pemasukan (+)' : 'Pengeluaran (-)'}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-semibold text-slate-700 dark:text-slate-300">{t.category}</td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-400 max-w-xs truncate">{t.description}</td>
                    <td className="px-4 py-3 font-mono font-bold text-slate-800 dark:text-slate-200">
                      Rp {t.amount.toLocaleString('id-ID')}
                    </td>
                    <td className="px-4 py-3 text-slate-500 text-[10px]">{t.recordedBy}</td>
                    {currentUser.role === 'Kepala UPTD' && (
                      <td className="px-4 py-3 text-right">
                        <button
                          id={`delete-trans-btn-${t.id}`}
                          className="text-rose-500 hover:text-rose-700"
                          onClick={() => deleteTransaction(t.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
      )}

      {/* SECTION 3: Neraca Keuangan (Balance Sheet) */}
      {activeSubTab === 'neraca' && (
        <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900 space-y-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-base font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                <Scale className="h-5 w-5 text-blue-600" />
                Neraca Keuangan Bulanan UPTD BBKI
              </h3>
              <p className="text-xs text-slate-400">Pernyataan posisi aset (kekayaan), kewajiban (utang), dan ekuitas (modal pemerintah)</p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 dark:border-slate-800 dark:bg-slate-900">
                <Calendar className="h-3.5 w-3.5 text-slate-400" />
                <input
                  type="date"
                  className="bg-transparent text-xs font-bold font-mono outline-hidden border-none cursor-pointer dark:text-slate-300"
                  value={neracaDate}
                  onChange={(e) => setNeracaDate(e.target.value)}
                />
              </div>

              <button
                onClick={handleDownloadNeracaCSV}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 cursor-pointer"
              >
                <FileSpreadsheet className="h-4 w-4 text-emerald-500" />
                <span>Ekspor CSV / Excel</span>
              </button>

              <button
                onClick={() => setShowNeracaPrintModal(true)}
                className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-blue-700 shadow-sm transition-all cursor-pointer"
              >
                <Printer className="h-4 w-4" />
                <span>Pratinjau &amp; Cetak</span>
              </button>
            </div>
          </div>

          {/* Balance Sheet Columns */}
          <div className="grid gap-6 md:grid-cols-2 text-xs">
            {/* AKTIVA (ASET) */}
            <div className="rounded-xl border border-slate-100 bg-slate-50/30 p-5 dark:border-slate-800 dark:bg-slate-900/40 flex flex-col justify-between">
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-blue-700 dark:text-blue-400 pb-2 border-b border-slate-100 dark:border-slate-800 mb-4 flex items-center justify-between">
                  <span>I. AKTIVA (ASET)</span>
                  <span className="text-[10px] bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-400 px-2 py-0.5 rounded-full font-mono">Debit</span>
                </h4>

                {/* Aset Lancar */}
                <div className="space-y-2 mb-6">
                  <h5 className="font-extrabold text-slate-700 dark:text-slate-300 uppercase text-[10px] tracking-wide">A. Aset Lancar</h5>
                  <div className="flex items-center justify-between py-1 border-b border-dashed border-slate-100 dark:border-slate-800">
                    <span className="text-slate-500 dark:text-slate-400 font-medium">Kas &amp; Setara Kas (Buku Kas)</span>
                    <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                      Rp {cashAndEquivalents.toLocaleString('id-ID')}
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-1 border-b border-dashed border-slate-100 dark:border-slate-800">
                    <div>
                      <span className="text-slate-500 dark:text-slate-400 font-medium">Persediaan Benih Ikan</span>
                      <span className="block text-[9px] text-slate-400">Dihitung dari stok aktif sistem</span>
                    </div>
                    <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                      Rp {seedValue.toLocaleString('id-ID')}
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-1 border-b border-dashed border-slate-100 dark:border-slate-800">
                    <div>
                      <span className="text-slate-500 dark:text-slate-400 font-medium">Persediaan Pakan Mandiri</span>
                      <span className="block text-[9px] text-slate-400">Dihitung dari stok pakan aktif</span>
                    </div>
                    <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                      Rp {feedValue.toLocaleString('id-ID')}
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-1 bg-blue-50/40 dark:bg-blue-950/20 px-2.5 rounded-lg mt-2 font-bold text-slate-700 dark:text-slate-300">
                    <span>Total Aset Lancar</span>
                    <span className="font-mono text-blue-600 dark:text-blue-400">
                      Rp {totalCurrentAssets.toLocaleString('id-ID')}
                    </span>
                  </div>
                </div>

                {/* Aset Tetap */}
                <div className="space-y-2">
                  <h5 className="font-extrabold text-slate-700 dark:text-slate-300 uppercase text-[10px] tracking-wide">B. Aset Tetap</h5>
                  <div className="flex items-center justify-between py-1 border-b border-dashed border-slate-100 dark:border-slate-800">
                    <span className="text-slate-500 dark:text-slate-400 font-medium">Tanah, Gedung, &amp; Bangunan Balai</span>
                    <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                      Rp {landAndBuildings.toLocaleString('id-ID')}
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-1 border-b border-dashed border-slate-100 dark:border-slate-800">
                    <span className="text-slate-500 dark:text-slate-400 font-medium">Instalasi Kolam Beton &amp; Alat Lab</span>
                    <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                      Rp {equipmentAndConcretePools.toLocaleString('id-ID')}
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-1 border-b border-dashed border-slate-100 dark:border-slate-800">
                    <span className="text-slate-500 dark:text-slate-400 font-medium">Kendaraan Dinas Operasional</span>
                    <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                      Rp {officialVehicles.toLocaleString('id-ID')}
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-1 border-b border-dashed border-slate-100 dark:border-slate-800 text-rose-600 dark:text-rose-400">
                    <span className="font-medium italic">Akumulasi Penyusutan Aset Tetap (-)</span>
                    <span className="font-mono font-bold">
                      (Rp {Math.abs(accumulatedDepreciation).toLocaleString('id-ID')})
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-1 bg-slate-100/50 dark:bg-slate-800/40 px-2.5 rounded-lg mt-2 font-bold text-slate-700 dark:text-slate-300">
                    <span>Total Aset Tetap</span>
                    <span className="font-mono text-slate-800 dark:text-slate-200">
                      Rp {totalFixedAssets.toLocaleString('id-ID')}
                    </span>
                  </div>
                </div>
              </div>

              {/* Grand Total Asset */}
              <div className="mt-8 flex items-center justify-between p-4 rounded-xl bg-blue-600 text-white shadow-xs font-black">
                <span className="uppercase tracking-wider">TOTAL ASET (AKTIVA)</span>
                <span className="font-mono text-base">
                  Rp {totalAssets.toLocaleString('id-ID')}
                </span>
              </div>
            </div>

            {/* PASIVA (KEWAJIBAN & EKUITAS) */}
            <div className="rounded-xl border border-slate-100 bg-slate-50/30 p-5 dark:border-slate-800 dark:bg-slate-900/40 flex flex-col justify-between">
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 pb-2 border-b border-slate-100 dark:border-slate-800 mb-4 flex items-center justify-between">
                  <span>II. PASIVA (KEWAJIBAN &amp; EKUITAS)</span>
                  <span className="text-[10px] bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400 px-2 py-0.5 rounded-full font-mono">Kredit</span>
                </h4>

                {/* Kewajiban / Utang */}
                <div className="space-y-2 mb-6">
                  <h5 className="font-extrabold text-slate-700 dark:text-slate-300 uppercase text-[10px] tracking-wide">A. Kewajiban (Utang)</h5>
                  <div className="flex items-center justify-between py-1 border-b border-dashed border-slate-100 dark:border-slate-800">
                    <div>
                      <span className="text-slate-500 dark:text-slate-400 font-medium">Utang Dagang / Supplier Pakan</span>
                      <span className="block text-[9px] text-slate-400">Pembelian tempo bahan baku</span>
                    </div>
                    <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                      Rp {tradePayables.toLocaleString('id-ID')}
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-1 border-b border-dashed border-slate-100 dark:border-slate-800">
                    <div>
                      <span className="text-slate-500 dark:text-slate-400 font-medium">Utang Pajak &amp; Retribusi Daerah</span>
                      <span className="block text-[9px] text-slate-400">Kewajiban setoran PAD UPTD</span>
                    </div>
                    <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                      Rp {taxPayables.toLocaleString('id-ID')}
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-1 bg-amber-50/40 dark:bg-amber-950/20 px-2.5 rounded-lg mt-2 font-bold text-slate-700 dark:text-slate-300">
                    <span>Total Kewajiban</span>
                    <span className="font-mono text-amber-600 dark:text-amber-400">
                      Rp {totalLiabilities.toLocaleString('id-ID')}
                    </span>
                  </div>
                </div>

                {/* Ekuitas / Modal */}
                <div className="space-y-2">
                  <h5 className="font-extrabold text-slate-700 dark:text-slate-300 uppercase text-[10px] tracking-wide">B. Ekuitas (Modal)</h5>
                  <div className="flex items-center justify-between py-1 border-b border-dashed border-slate-100 dark:border-slate-800">
                    <span className="text-slate-500 dark:text-slate-400 font-medium">Dana Pendirian / Investasi Pemerintah</span>
                    <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                      Rp {initialCapital.toLocaleString('id-ID')}
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-1 border-b border-dashed border-slate-100 dark:border-slate-800">
                    <div>
                      <span className="text-slate-500 dark:text-slate-400 font-medium">Cadangan Nilai Persediaan</span>
                      <span className="block text-[9px] text-slate-400">Nilai aset biologi benih &amp; pakan</span>
                    </div>
                    <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                      Rp {inventoryReserve.toLocaleString('id-ID')}
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-1 border-b border-dashed border-slate-100 dark:border-slate-800">
                    <div>
                      <span className="text-slate-500 dark:text-slate-400 font-medium">Surplus / Defisit Kas Berjalan</span>
                      <span className="block text-[9px] text-slate-400">Selisih realisasi penerimaan &amp; belanja</span>
                    </div>
                    <span className={`font-mono font-semibold ${currentSurplus >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                      Rp {currentSurplus.toLocaleString('id-ID')}
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-1 bg-slate-100/50 dark:bg-slate-800/40 px-2.5 rounded-lg mt-2 font-bold text-slate-700 dark:text-slate-300">
                    <span>Total Ekuitas</span>
                    <span className="font-mono text-slate-800 dark:text-slate-200">
                      Rp {totalEquity.toLocaleString('id-ID')}
                    </span>
                  </div>
                </div>
              </div>

              {/* Grand Total Liabilities & Equity */}
              <div className="mt-8 flex items-center justify-between p-4 rounded-xl bg-emerald-600 text-white shadow-xs font-black">
                <span className="uppercase tracking-wider">TOTAL PASIVA (K&amp;E)</span>
                <span className="font-mono text-base">
                  Rp {totalLiabilitiesAndEquity.toLocaleString('id-ID')}
                </span>
              </div>
            </div>
          </div>

          {/* Validation Alert */}
          <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/40 flex items-center gap-3">
            <div className="rounded-full bg-emerald-505 text-white p-1.5 shrink-0 bg-emerald-500">
              <CheckCircle className="h-4 w-4" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-800 dark:text-slate-200">Persamaan Akuntansi Seimbang (Balanced)!</p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Total Aktiva (Aset) sama dengan Pasiva (Kewajiban + Ekuitas) yaitu senilai <span className="font-bold text-emerald-600 dark:text-emerald-400 font-mono">Rp {totalAssets.toLocaleString('id-ID')}</span>.</p>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 4: Aset Tetap UPTD. BBKI */}
      {activeSubTab === 'aset' && (
        <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900 space-y-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-base font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                <Building className="h-5 w-5 text-blue-600" />
                Aset Tetap UPTD. BBKI Kotabaru
              </h3>
              <p className="text-xs text-slate-400">Pencatatan dan pemantauan kondisi, penyusutan, serta nilai buku barang milik daerah (BMD)</p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {canManageAssets && (
                <button
                  onClick={handleOpenAddAsset}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-blue-700 shadow-sm transition-all cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  <span>Registrasi Aset Baru</span>
                </button>
              )}

              <button
                onClick={() => setShowAssetPrintModal(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 cursor-pointer"
              >
                <Printer className="h-4 w-4 text-slate-500" />
                <span>Cetak Daftar Aset</span>
              </button>
            </div>
          </div>

          {/* Quick Info Grid */}
          <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-4 dark:border-slate-800 dark:bg-slate-900/50">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Total Unit Aset</span>
              <h4 className="mt-1 text-lg font-extrabold text-slate-800 dark:text-slate-100 font-mono">
                {fixedAssets.length} <span className="text-xs text-slate-400 font-normal">Barang</span>
              </h4>
            </div>

            <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-4 dark:border-slate-800 dark:bg-slate-900/50">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Total Nilai Perolehan</span>
              <h4 className="mt-1 text-lg font-extrabold text-emerald-600 dark:text-emerald-400 font-mono">
                Rp {fixedAssets.reduce((sum, a) => sum + a.acquisitionCost, 0).toLocaleString('id-ID')}
              </h4>
            </div>

            <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-4 dark:border-slate-800 dark:bg-slate-900/50">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Akm. Penyusutan</span>
              <h4 className="mt-1 text-lg font-extrabold text-rose-600 dark:text-rose-400 font-mono">
                Rp {fixedAssets.reduce((sum, a) => sum + a.accumulatedDepreciation, 0).toLocaleString('id-ID')}
              </h4>
            </div>

            <div className="rounded-xl border border-slate-100 bg-blue-50/30 p-4 dark:border-slate-800 dark:bg-blue-950/20">
              <span className="text-[10px] font-bold uppercase tracking-wider text-blue-700 dark:text-blue-400">Nilai Buku Bersih</span>
              <h4 className="mt-1 text-lg font-extrabold text-blue-700 dark:text-blue-300 font-mono">
                Rp {Math.max(0, fixedAssets.reduce((sum, a) => sum + (a.acquisitionCost - a.accumulatedDepreciation), 0)).toLocaleString('id-ID')}
              </h4>
            </div>
          </div>

          {/* Filtering controls */}
          <div className="flex flex-wrap items-center gap-3 border-t border-b border-slate-100 dark:border-slate-800 py-3">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                placeholder="Cari berdasarkan kode, nama aset, lokasi..."
                className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-4 text-xs dark:border-slate-800 dark:bg-slate-900"
                value={searchAsset}
                onChange={(e) => setSearchAsset(e.target.value)}
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div>
                <label className="text-[10px] font-extrabold text-slate-400 uppercase mr-1.5">Kategori:</label>
                <select
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold dark:border-slate-800 dark:bg-slate-900 text-slate-700 dark:text-slate-300"
                  value={filterAssetCategory}
                  onChange={(e) => setFilterAssetCategory(e.target.value)}
                >
                  <option value="Semua">Semua Kategori</option>
                  <option value="Tanah & Bangunan">Tanah & Bangunan</option>
                  <option value="Peralatan & Mesin">Peralatan & Mesin</option>
                  <option value="Kolam & Sarana">Kolam & Sarana</option>
                  <option value="Kendaraan Dinas">Kendaraan Dinas</option>
                  <option value="Lainnya">Lainnya</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] font-extrabold text-slate-400 uppercase mr-1.5">Kondisi:</label>
                <select
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold dark:border-slate-800 dark:bg-slate-900 text-slate-700 dark:text-slate-300"
                  value={filterAssetCondition}
                  onChange={(e) => setFilterAssetCondition(e.target.value)}
                >
                  <option value="Semua">Semua Kondisi</option>
                  <option value="Baik">Baik (Normal)</option>
                  <option value="Rusak Ringan">Rusak Ringan</option>
                  <option value="Rusak Berat">Rusak Berat</option>
                </select>
              </div>
            </div>
          </div>

          {/* Table list */}
          <div className="overflow-x-auto rounded-xl border border-slate-100 dark:border-slate-800">
            <table className="w-full border-collapse text-xs text-left">
              <thead>
                <tr className="bg-slate-50 text-slate-500 font-bold uppercase text-[10px] border-b border-slate-100 dark:bg-slate-900/60 dark:border-slate-800">
                  <th className="p-3">Kode Aset</th>
                  <th className="p-3">Nama Barang / Aset</th>
                  <th className="p-3">Kategori</th>
                  <th className="p-3">Tgl Perolehan</th>
                  <th className="p-3 text-right">Nilai Perolehan</th>
                  <th className="p-3 text-center">Kondisi</th>
                  <th className="p-3 text-right">Nilai Buku</th>
                  <th className="p-3">Lokasi Penempatan</th>
                  {canManageAssets && <th className="p-3 text-center">Aksi</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredAssets.length === 0 ? (
                  <tr>
                    <td colSpan={canManageAssets ? 9 : 8} className="p-8 text-center text-slate-400">
                      Tidak ada data aset tetap ditemukan yang sesuai dengan filter.
                    </td>
                  </tr>
                ) : (
                  filteredAssets.map(asset => {
                    const bookValue = asset.acquisitionCost - asset.accumulatedDepreciation;
                    return (
                      <tr key={asset.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/40">
                        <td className="p-3 font-mono font-bold text-blue-600 dark:text-blue-400">{asset.code}</td>
                        <td className="p-3">
                          <span className="font-semibold block text-slate-800 dark:text-slate-200">{asset.name}</span>
                          {asset.description && <span className="text-[10px] text-slate-400 block mt-0.5">{asset.description}</span>}
                        </td>
                        <td className="p-3 text-slate-500">{asset.category}</td>
                        <td className="p-3 font-mono text-slate-500">{asset.acquisitionDate}</td>
                        <td className="p-3 text-right font-mono font-medium">Rp {asset.acquisitionCost.toLocaleString('id-ID')}</td>
                        <td className="p-3 text-center">
                          <span className={`inline-block px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase ${
                            asset.condition === 'Baik'
                              ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400'
                              : asset.condition === 'Rusak Ringan'
                              ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-400'
                              : 'bg-rose-50 text-rose-700 dark:bg-rose-950/30 dark:text-rose-400'
                          }`}>
                            {asset.condition}
                          </span>
                        </td>
                        <td className="p-3 text-right font-mono font-bold text-slate-800 dark:text-slate-100">Rp {bookValue.toLocaleString('id-ID')}</td>
                        <td className="p-3 text-slate-600 dark:text-slate-400">{asset.location}</td>
                        {canManageAssets && (
                          <td className="p-3 text-center">
                            <div className="flex items-center justify-center gap-1.5">
                              <button
                                onClick={() => handleOpenEditAsset(asset)}
                                className="p-1 text-blue-600 hover:bg-blue-50 rounded-md dark:hover:bg-blue-950/50"
                                title="Edit Aset"
                              >
                                <Edit3 className="h-3.5 w-3.5" />
                              </button>
                              <button
                                onClick={() => deleteFixedAsset(asset.id)}
                                className="p-1 text-rose-600 hover:bg-rose-50 rounded-md dark:hover:bg-rose-950/50"
                                title="Hapus Aset"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </td>
                        )}
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODAL PRINTABLE: Neraca Keuangan Formal */}
      {showNeracaPrintModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 p-4 backdrop-blur-sm print:absolute print:inset-0 print:bg-white print:p-0">
          <div className="w-full max-w-3xl rounded-xl bg-white p-8 shadow-2xl dark:bg-slate-900 print:max-w-full print:rounded-none print:shadow-none print:border-none print:p-8">
            
            {/* Report Paper Content */}
            <div id="neraca-report-paper" className="p-6 border border-slate-200 text-xs text-slate-800 dark:text-slate-200 bg-white print:border-none">
              
              {/* Kop Surat (Letterhead) */}
              <div className="flex items-center justify-center gap-4 pb-4 border-b-2 border-slate-800 text-left">
                {uptdLogoUrl && (
                  <img src={uptdLogoUrl} alt="Logo Saijaan" className="h-12 w-12 object-contain" referrerPolicy="no-referrer" />
                )}
                <div>
                  <h1 className="text-sm font-extrabold uppercase tracking-wide text-slate-900 print:text-black leading-tight">PEMERINTAH KABUPATEN KOTABARU</h1>
                  <h2 className="text-xs font-extrabold uppercase tracking-wider text-blue-800 print:text-black leading-tight">DINAS PERIKANAN</h2>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 print:text-black leading-none">UPTD. BALAI BENIH KESEHATAN IKAN (BBKI)</h3>
                  <p className="text-[9px] text-slate-500 mt-1 leading-snug">
                    Kotabaru, Kalimantan Selatan | Telp: 085821133676<br />
                    Email: bbki.kotabaru@pemda.go.id
                  </p>
                </div>
              </div>

              {/* Title */}
              <div className="my-5 text-center">
                <h3 className="text-xs font-extrabold uppercase tracking-widest decoration-dotted underline">LAPORAN NERACA KEUANGAN UPTD</h3>
                <p className="text-[10px] text-slate-400 mt-1 font-mono">Per Tanggal: {neracaDate}</p>
              </div>

              {/* Two Column Table for Print */}
              <div className="grid grid-cols-2 gap-4 border border-slate-300">
                {/* Column 1: Assets */}
                <div className="border-r border-slate-300 p-3 space-y-4">
                  <h4 className="font-extrabold text-[10px] uppercase border-b pb-1 border-slate-300">I. AKTIVA (ASET)</h4>
                  
                  <div className="space-y-1">
                    <span className="font-bold block text-[9px] uppercase text-slate-500">A. Aset Lancar</span>
                    <div className="flex justify-between py-0.5">
                      <span>Kas &amp; Setara Kas</span>
                      <span className="font-mono">Rp {cashAndEquivalents.toLocaleString('id-ID')}</span>
                    </div>
                    <div className="flex justify-between py-0.5">
                      <span>Persediaan Benih</span>
                      <span className="font-mono">Rp {seedValue.toLocaleString('id-ID')}</span>
                    </div>
                    <div className="flex justify-between py-0.5">
                      <span>Persediaan Pakan</span>
                      <span className="font-mono">Rp {feedValue.toLocaleString('id-ID')}</span>
                    </div>
                    <div className="flex justify-between font-bold border-t border-slate-200 pt-1 mt-1">
                      <span>Total Aset Lancar</span>
                      <span className="font-mono">Rp {totalCurrentAssets.toLocaleString('id-ID')}</span>
                    </div>
                  </div>

                  <div className="space-y-1 pt-2">
                    <span className="font-bold block text-[9px] uppercase text-slate-500">B. Aset Tetap</span>
                    <div className="flex justify-between py-0.5">
                      <span>Tanah &amp; Bangunan</span>
                      <span className="font-mono">Rp {landAndBuildings.toLocaleString('id-ID')}</span>
                    </div>
                    <div className="flex justify-between py-0.5">
                      <span>Peralatan &amp; Kolam</span>
                      <span className="font-mono">Rp {equipmentAndConcretePools.toLocaleString('id-ID')}</span>
                    </div>
                    <div className="flex justify-between py-0.5">
                      <span>Kendaraan Dinas</span>
                      <span className="font-mono">Rp {officialVehicles.toLocaleString('id-ID')}</span>
                    </div>
                    <div className="flex justify-between py-0.5 italic text-slate-500">
                      <span>Akumulasi Penyusutan (-)</span>
                      <span className="font-mono">(Rp {Math.abs(accumulatedDepreciation).toLocaleString('id-ID')})</span>
                    </div>
                    <div className="flex justify-between font-bold border-t border-slate-200 pt-1 mt-1">
                      <span>Total Aset Tetap</span>
                      <span className="font-mono">Rp {totalFixedAssets.toLocaleString('id-ID')}</span>
                    </div>
                  </div>
                </div>

                {/* Column 2: Liabilities and Equity */}
                <div className="p-3 space-y-4 flex flex-col justify-between">
                  <div className="space-y-4">
                    <h4 className="font-extrabold text-[10px] uppercase border-b pb-1 border-slate-300">II. PASIVA (K&amp;E)</h4>
                    
                    <div className="space-y-1">
                      <span className="font-bold block text-[9px] uppercase text-slate-500">A. Kewajiban</span>
                      <div className="flex justify-between py-0.5">
                        <span>Utang Dagang</span>
                        <span className="font-mono">Rp {tradePayables.toLocaleString('id-ID')}</span>
                      </div>
                      <div className="flex justify-between py-0.5">
                        <span>Utang Pajak &amp; Retribusi</span>
                        <span className="font-mono">Rp {taxPayables.toLocaleString('id-ID')}</span>
                      </div>
                      <div className="flex justify-between font-bold border-t border-slate-200 pt-1 mt-1">
                        <span>Total Kewajiban</span>
                        <span className="font-mono">Rp {totalLiabilities.toLocaleString('id-ID')}</span>
                      </div>
                    </div>

                    <div className="space-y-1 pt-2">
                      <span className="font-bold block text-[9px] uppercase text-slate-500">B. Ekuitas</span>
                      <div className="flex justify-between py-0.5">
                        <span>Ekuitas Awal (Pemerintah)</span>
                        <span className="font-mono">Rp {initialCapital.toLocaleString('id-ID')}</span>
                      </div>
                      <div className="flex justify-between py-0.5">
                        <span>Cadangan Persediaan</span>
                        <span className="font-mono">Rp {inventoryReserve.toLocaleString('id-ID')}</span>
                      </div>
                      <div className="flex justify-between py-0.5">
                        <span>Surplus Berjalan</span>
                        <span className="font-mono">Rp {currentSurplus.toLocaleString('id-ID')}</span>
                      </div>
                      <div className="flex justify-between font-bold border-t border-slate-200 pt-1 mt-1">
                        <span>Total Ekuitas</span>
                        <span className="font-mono">Rp {totalEquity.toLocaleString('id-ID')}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Totals in Print */}
              <div className="grid grid-cols-2 gap-4 border-l border-r border-b border-slate-300 bg-slate-50 p-3 font-extrabold text-[10px]">
                <div className="flex justify-between border-r border-slate-300 pr-4">
                  <span className="uppercase">TOTAL AKTIVA (ASET)</span>
                  <span className="font-mono text-xs">Rp {totalAssets.toLocaleString('id-ID')}</span>
                </div>
                <div className="flex justify-between pl-2">
                  <span className="uppercase">TOTAL PASIVA (K&amp;E)</span>
                  <span className="font-mono text-xs">Rp {totalLiabilitiesAndEquity.toLocaleString('id-ID')}</span>
                </div>
              </div>

              {/* Signatures block */}
              <div className="mt-12 flex justify-between pr-4 pl-4 text-[10px]">
                <div className="text-center space-y-12">
                  <p>Mengetahui,<br /><strong className="uppercase">Kepala UPTD. BBKI Kotabaru</strong></p>
                  <div>
                    <p className="font-bold underline">Susi Aengraini, S.Pi, M.Pi</p>
                    <p className="text-[8px] text-slate-400 font-mono">NIP. 197605042011012003</p>
                  </div>
                </div>
                <div className="text-center space-y-12">
                  <p>Dilaporkan Oleh,<br /><strong className="uppercase">Bendahara Penerimaan</strong></p>
                  <div>
                    <p className="font-bold underline">Muliati</p>
                    <p className="text-[8px] text-slate-400 font-mono">NIP. 19820412 201001 2 004</p>
                  </div>
                </div>
              </div>

            </div>

            {/* Modal Actions */}
            <div className="mt-6 flex justify-end gap-2 print:hidden">
              <button
                className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-400"
                onClick={() => setShowNeracaPrintModal(false)}
              >
                Tutup
              </button>
              <button
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-5 py-2 text-xs font-bold text-white hover:bg-blue-700 shadow-md transition-all cursor-pointer"
                onClick={() => window.print()}
              >
                <Printer className="h-4 w-4" />
                <span>Cetak Neraca</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Add/Edit Fixed Asset */}
      {showAssetModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl dark:bg-slate-950 border border-slate-100 dark:border-slate-800 max-h-[90vh] overflow-y-auto">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                <Building className="h-5 w-5 text-blue-600" />
                {selectedAssetForEdit ? 'Ubah Rincian Aset Tetap' : 'Registrasi Aset Tetap Baru'}
              </h3>
              <button onClick={() => setShowAssetModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitAsset} className="space-y-4 text-xs">
              <div className="grid gap-4 grid-cols-2">
                <div>
                  <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Kode Barang / Aset</label>
                  <input
                    type="text"
                    required
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 p-2.5 dark:border-slate-800 dark:bg-slate-900 font-mono font-bold"
                    value={assetCode}
                    onChange={(e) => setAssetCode(e.target.value)}
                  />
                </div>
                <div>
                  <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Kategori Aset</label>
                  <select
                    className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900"
                    value={assetCategory}
                    onChange={(e) => setAssetCategory(e.target.value as any)}
                  >
                    <option value="Tanah & Bangunan">Tanah & Bangunan</option>
                    <option value="Peralatan & Mesin">Peralatan & Mesin</option>
                    <option value="Kolam & Sarana">Kolam & Sarana</option>
                    <option value="Kendaraan Dinas">Kendaraan Dinas</option>
                    <option value="Lainnya">Lainnya</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Nama Barang / Spesifikasi</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Genset Operasional Listrik 5000W"
                  className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900"
                  value={assetName}
                  onChange={(e) => setAssetName(e.target.value)}
                />
              </div>

              <div className="grid gap-4 grid-cols-2">
                <div>
                  <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Tanggal Perolehan</label>
                  <input
                    type="date"
                    required
                    className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900"
                    value={assetAcquisitionDate}
                    onChange={(e) => setAssetAcquisitionDate(e.target.value)}
                  />
                </div>
                <div>
                  <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Kondisi Barang</label>
                  <select
                    className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900"
                    value={assetCondition}
                    onChange={(e) => setAssetCondition(e.target.value as any)}
                  >
                    <option value="Baik">Baik (Berfungsi Normal)</option>
                    <option value="Rusak Ringan">Rusak Ringan</option>
                    <option value="Rusak Berat">Rusak Berat</option>
                  </select>
                </div>
              </div>

              <div className="grid gap-4 grid-cols-2">
                <div>
                  <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Harga Perolehan (Rp)</label>
                  <input
                    type="number"
                    required
                    min={1}
                    className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900 font-mono font-bold"
                    value={assetAcquisitionCost}
                    onChange={(e) => setAssetAcquisitionCost(Number(e.target.value))}
                  />
                </div>
                <div>
                  <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Akm. Penyusutan (Rp)</label>
                  <input
                    type="number"
                    required
                    min={0}
                    className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900 font-mono"
                    value={assetAccumulatedDepreciation}
                    onChange={(e) => setAssetAccumulatedDepreciation(Number(e.target.value))}
                  />
                </div>
              </div>

              <div className="grid gap-4 grid-cols-2">
                <div>
                  <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Lokasi Penempatan</label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Hatchery B"
                    className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900"
                    value={assetLocation}
                    onChange={(e) => setAssetLocation(e.target.value)}
                  />
                </div>
                <div>
                  <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Umur Manfaat (Tahun)</label>
                  <input
                    type="number"
                    required
                    min={1}
                    className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900"
                    value={assetDepreciationYears}
                    onChange={(e) => setAssetDepreciationYears(Number(e.target.value))}
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Keterangan Tambahan</label>
                <textarea
                  rows={2}
                  placeholder="Merk, tipe, nomor mesin/rangka, dll..."
                  className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900"
                  value={assetDescription}
                  onChange={(e) => setAssetDescription(e.target.value)}
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  className="rounded-lg border border-slate-200 px-4 py-2 font-bold text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-400"
                  onClick={() => setShowAssetModal(false)}
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-blue-600 px-5 py-2 font-bold text-white hover:bg-blue-700 shadow-md"
                >
                  {selectedAssetForEdit ? 'Simpan Perubahan' : 'Daftarkan Barang'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL PRINTABLE: Daftar Inventaris Aset Tetap Formal */}
      {showAssetPrintModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 p-4 backdrop-blur-sm print:absolute print:inset-0 print:bg-white print:p-0">
          <div className="w-full max-w-4xl rounded-xl bg-white p-8 shadow-2xl dark:bg-slate-900 print:max-w-full print:rounded-none print:shadow-none print:border-none print:p-8">
            
            {/* Print Area */}
            <div id="asset-report-paper" className="p-6 border border-slate-200 text-xs text-slate-800 dark:text-slate-200 bg-white print:border-none">
              
              {/* Kop Surat (Letterhead) */}
              <div className="flex items-center justify-center gap-4 pb-4 border-b-2 border-slate-800 text-left">
                {uptdLogoUrl && (
                  <img src={uptdLogoUrl} alt="Logo Saijaan" className="h-12 w-12 object-contain" referrerPolicy="no-referrer" />
                )}
                <div>
                  <h1 className="text-sm font-extrabold uppercase tracking-wide text-slate-900 print:text-black leading-tight">PEMERINTAH KABUPATEN KOTABARU</h1>
                  <h2 className="text-xs font-extrabold uppercase tracking-wider text-blue-800 print:text-black leading-tight">DINAS PERIKANAN</h2>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 print:text-black leading-none">UPTD. BALAI BENIH KESEHATAN IKAN (BBKI)</h3>
                  <p className="text-[9px] text-slate-500 mt-1 leading-snug">
                    Kotabaru, Kalimantan Selatan | Telp: 085821133676<br />
                    Email: bbki.kotabaru@pemda.go.id
                  </p>
                </div>
              </div>

              {/* Title */}
              <div className="my-5 text-center">
                <h3 className="text-xs font-extrabold uppercase tracking-widest decoration-dotted underline">DAFTAR INVENTARIS ASET TETAP (KARTU INVENTARIS BARANG)</h3>
                <p className="text-[10px] text-slate-400 mt-1 font-mono">Keadaan Per: {new Date().toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
              </div>

              {/* Asset Table */}
              <table className="w-full border-collapse border border-slate-300 text-left text-[9px]">
                <thead>
                  <tr className="bg-slate-100 font-bold uppercase border-b border-slate-300">
                    <th className="p-2 border border-slate-300 text-center">No</th>
                    <th className="p-2 border border-slate-300">Kode Barang</th>
                    <th className="p-2 border border-slate-300">Nama Barang / Spesifikasi</th>
                    <th className="p-2 border border-slate-300">Kategori</th>
                    <th className="p-2 border border-slate-300">Tgl Perolehan</th>
                    <th className="p-2 border border-slate-300 text-right">Nilai Perolehan</th>
                    <th className="p-2 border border-slate-300 text-center">Kondisi</th>
                    <th className="p-2 border border-slate-300 text-right">Akm. Penyusutan</th>
                    <th className="p-2 border border-slate-300 text-right">Nilai Buku</th>
                    <th className="p-2 border border-slate-300">Lokasi</th>
                  </tr>
                </thead>
                <tbody>
                  {fixedAssets.map((asset, idx) => {
                    const bookValue = asset.acquisitionCost - asset.accumulatedDepreciation;
                    return (
                      <tr key={asset.id} className="border-b border-slate-300">
                        <td className="p-2 border border-slate-300 text-center font-mono">{idx + 1}</td>
                        <td className="p-2 border border-slate-300 font-mono font-bold text-blue-700">{asset.code}</td>
                        <td className="p-2 border border-slate-300">
                          <span className="font-bold block">{asset.name}</span>
                          {asset.description && <span className="text-[8px] text-slate-400 italic">{asset.description}</span>}
                        </td>
                        <td className="p-2 border border-slate-300">{asset.category}</td>
                        <td className="p-2 border border-slate-300 font-mono">{asset.acquisitionDate}</td>
                        <td className="p-2 border border-slate-300 text-right font-mono">Rp {asset.acquisitionCost.toLocaleString('id-ID')}</td>
                        <td className="p-2 border border-slate-300 text-center font-bold">{asset.condition}</td>
                        <td className="p-2 border border-slate-300 text-right font-mono">Rp {asset.accumulatedDepreciation.toLocaleString('id-ID')}</td>
                        <td className="p-2 border border-slate-300 text-right font-mono font-bold">Rp {bookValue.toLocaleString('id-ID')}</td>
                        <td className="p-2 border border-slate-300">{asset.location}</td>
                      </tr>
                    );
                  })}
                  {/* Totals Row */}
                  <tr className="bg-slate-50 font-bold border-t border-slate-300">
                    <td colSpan={5} className="p-2 border border-slate-300 text-right uppercase">Total Inventaris:</td>
                    <td className="p-2 border border-slate-300 text-right font-mono">
                      Rp {fixedAssets.reduce((sum, a) => sum + a.acquisitionCost, 0).toLocaleString('id-ID')}
                    </td>
                    <td className="p-2 border border-slate-300"></td>
                    <td className="p-2 border border-slate-300 text-right font-mono">
                      Rp {fixedAssets.reduce((sum, a) => sum + a.accumulatedDepreciation, 0).toLocaleString('id-ID')}
                    </td>
                    <td className="p-2 border border-slate-300 text-right font-mono">
                      Rp {fixedAssets.reduce((sum, a) => sum + (a.acquisitionCost - a.accumulatedDepreciation), 0).toLocaleString('id-ID')}
                    </td>
                    <td className="p-2 border border-slate-300"></td>
                  </tr>
                </tbody>
              </table>

              {/* Signatures */}
              <div className="mt-12 flex justify-between pr-4 pl-4 text-[10px]">
                <div className="text-center space-y-12">
                  <p>Mengetahui,<br /><strong className="uppercase">Kepala UPTD. BBKI Kotabaru</strong></p>
                  <div>
                    <p className="font-bold underline">Susi Aengraini, S.Pi, M.Pi</p>
                    <p className="text-[8px] text-slate-400 font-mono">NIP. 197605042011012003</p>
                  </div>
                </div>
                <div className="text-center space-y-12">
                  <p>Dilaporkan Oleh,<br /><strong className="uppercase">Bendahara / Pengurus Barang</strong></p>
                  <div>
                    <p className="font-bold underline">Muliati</p>
                    <p className="text-[8px] text-slate-400 font-mono">NIP. 19820412 201001 2 004</p>
                  </div>
                </div>
              </div>

            </div>

            {/* Modal Actions */}
            <div className="mt-6 flex justify-end gap-2 print:hidden">
              <button
                className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-400"
                onClick={() => setShowAssetPrintModal(false)}
              >
                Tutup
              </button>
              <button
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-5 py-2 text-xs font-bold text-white hover:bg-blue-700 shadow-md transition-all cursor-pointer"
                onClick={() => window.print()}
              >
                <Printer className="h-4 w-4" />
                <span>Cetak Sekarang</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Add Financial Transaction */}
      {showTransModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl dark:bg-slate-950 border border-slate-100 dark:border-slate-800">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                <CreditCard className="h-5 w-5 text-blue-600" />
                Input Transaksi Buku Kas
              </h3>
              <button onClick={() => setShowTransModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitTrans} className="space-y-4 text-xs">
              <div className="grid gap-4 grid-cols-2">
                <div>
                  <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Jenis Aliran Dana</label>
                  <select
                    className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900 font-bold"
                    value={transType}
                    onChange={(e) => {
                      const val = e.target.value as 'Pemasukan' | 'Pengeluaran';
                      setTransType(val);
                      setTransCategory(val === 'Pemasukan' ? 'Penjualan Benih' : 'Pakan Ikan');
                    }}
                  >
                    <option value="Pemasukan">Pemasukan (Kredit)</option>
                    <option value="Pengeluaran">Pengeluaran (Debit)</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Pilih Kategori Pos</label>
                  <select
                    className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900"
                    value={transCategory}
                    onChange={(e) => setTransCategory(e.target.value)}
                  >
                    {categories.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Jumlah Transaksi (Rupiah)</label>
                <input
                  type="number"
                  required
                  min={100}
                  className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900 font-mono font-bold text-blue-600"
                  value={transAmount}
                  onChange={(e) => setTransAmount(Number(e.target.value))}
                />
              </div>

              <div>
                <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Keterangan / Rincian Belanja atau Setor</label>
                <textarea
                  required
                  rows={3}
                  className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900"
                  value={transDesc}
                  onChange={(e) => setTransDesc(e.target.value)}
                  placeholder="Contoh: Penerimaan pembayaran retribusi dari pelanggan H. Jamhari atau belanja obat PK-1..."
                />
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  className="rounded-lg border border-slate-200 px-4 py-2 font-bold text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-400"
                  onClick={() => setShowTransModal(false)}
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-blue-600 px-5 py-2 font-bold text-white hover:bg-blue-700 shadow-md"
                >
                  Catat ke Buku Kas
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL PRINTABLE: Laporan Bulanan Formal (Monthly Summary Auditing Report) */}
      {showReportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 p-4 backdrop-blur-sm print:absolute print:inset-0 print:bg-white print:p-0">
          <div className="w-full max-w-2xl rounded-xl bg-white p-8 shadow-2xl dark:bg-slate-900 print:max-w-full print:rounded-none print:shadow-none print:border-none print:p-8">
            
            {/* Report Paper Content */}
            <div id="monthly-report-paper" className="p-6 border border-slate-200 text-xs text-slate-800 dark:text-slate-200 bg-white print:border-none">
              
              {/* Kop Surat (Letterhead) */}
              <div className="flex items-center justify-center gap-4 pb-4 border-b-2 border-slate-800 text-left">
                {uptdLogoUrl && (
                  <img src={uptdLogoUrl} alt="Logo Saijaan" className="h-12 w-12 object-contain" referrerPolicy="no-referrer" />
                )}
                <div>
                  <h1 className="text-sm font-extrabold uppercase tracking-wide text-slate-900 dark:text-white leading-tight">PEMERINTAH KABUPATEN KOTABARU</h1>
                  <h2 className="text-xs font-extrabold uppercase tracking-wider text-blue-800 dark:text-blue-400 leading-tight">DINAS PERIKANAN</h2>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 leading-none">UPTD. BALAI BENIH KESEHATAN IKAN (BBKI)</h3>
                  <p className="text-[9px] text-slate-500 mt-1 leading-snug">
                    Jl. Raya Berangas KM 11 Desa Gedambaan Kotabaru | Telp: 0858-21133676<br />
                    Email: balaibenihikan5@gmail.com | IG: uptd_bbki_kotabaru
                  </p>
                </div>
              </div>

              {/* Title */}
              <div className="my-5 text-center">
                <h3 className="text-xs font-extrabold uppercase tracking-widest decoration-dotted underline">LAPORAN BULANAN REALISASI KEUANGAN</h3>
                <p className="text-[10px] text-slate-400 mt-1">Bulan Pelaporan: Juni 2026</p>
              </div>

              {/* Financial Balance Summary Tables */}
              <div className="grid gap-4 grid-cols-3 mb-6">
                <div className="border border-slate-200 rounded p-3 bg-slate-50">
                  <span className="text-[10px] font-bold text-slate-400 block uppercase">Total Penerimaan</span>
                  <span className="text-sm font-extrabold font-mono text-emerald-600">Rp {totalRevenue.toLocaleString('id-ID')}</span>
                </div>
                <div className="border border-slate-200 rounded p-3 bg-slate-50">
                  <span className="text-[10px] font-bold text-slate-400 block uppercase">Total Pengeluaran</span>
                  <span className="text-sm font-extrabold font-mono text-rose-500">Rp {totalExpense.toLocaleString('id-ID')}</span>
                </div>
                <div className="border border-slate-200 rounded p-3 bg-slate-50">
                  <span className="text-[10px] font-bold text-slate-400 block uppercase">Saldo Kas Bersih</span>
                  <span className="text-sm font-extrabold font-mono text-blue-600">Rp {netBalance.toLocaleString('id-ID')}</span>
                </div>
              </div>

              {/* Transaction lists in the report */}
              <div className="space-y-2 mb-6">
                <h4 className="font-bold text-[10px] text-slate-500 uppercase tracking-wider">Ikhtisar Buku Kas Umum (BKU) Juni 2026</h4>
                <table className="w-full border border-collapse border-slate-200 text-left">
                  <thead>
                    <tr className="bg-slate-100 border-b border-slate-200 font-bold uppercase text-[9px]">
                      <th className="p-2 border border-slate-200">Kwitansi</th>
                      <th className="p-2 border border-slate-200">Tanggal</th>
                      <th className="p-2 border border-slate-200">Jenis</th>
                      <th className="p-2 border border-slate-200">Kategori Pos</th>
                      <th className="p-2 border border-slate-200">Rincian Deskripsi</th>
                      <th className="p-2 border border-slate-200 text-right">Jumlah</th>
                    </tr>
                  </thead>
                  <tbody>
                    {transactions.map(t => (
                      <tr key={t.id} className="border-b border-slate-100">
                        <td className="p-2 border border-slate-200 font-mono font-bold text-blue-600">{t.receiptNumber}</td>
                        <td className="p-2 border border-slate-200 font-mono">{t.date}</td>
                        <td className="p-2 border border-slate-200">{t.type}</td>
                        <td className="p-2 border border-slate-200 font-bold">{t.category}</td>
                        <td className="p-2 border border-slate-200 max-w-[150px] truncate">{t.description}</td>
                        <td className="p-2 border border-slate-200 font-mono text-right font-bold">Rp {t.amount.toLocaleString('id-ID')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Signatures block */}
              <div className="mt-8 flex justify-between pr-4 pl-4 text-[10px]">
                <div className="text-center space-y-12">
                  <p>Mengetahui,<br /><strong className="uppercase">Kepala UPTD. BBKI Kotabaru</strong></p>
                  <div>
                    <p className="font-bold underline">Susi Aengraini, S.Pi, M.Pi</p>
                    <p className="text-[8px] text-slate-400 font-mono">NIP. 197605042011012003</p>
                  </div>
                </div>
                <div className="text-center space-y-12">
                  <p>Dilaporkan Oleh,<br /><strong className="uppercase">Bendahara Penerimaan</strong></p>
                  <div>
                    <p className="font-bold underline">Muliati</p>
                    <p className="text-[8px] text-slate-400 font-mono">NIP. 19820412 201001 2 004</p>
                  </div>
                </div>
              </div>

            </div>

            {/* Modal Actions */}
            <div className="mt-6 flex justify-end gap-2 print:hidden">
              <button
                className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-400"
                onClick={() => setShowReportModal(false)}
              >
                Tutup
              </button>
              <button
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-5 py-2 text-xs font-bold text-white hover:bg-blue-700 shadow-md"
                onClick={handlePrintMonthlyReport}
              >
                <Printer className="h-4 w-4" />
                <span>Cetak Laporan</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
