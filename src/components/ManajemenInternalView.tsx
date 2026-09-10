/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { DailyWorkLog, ProductionRecord, Employee, UserRole, BudidayaCycle, BudidayaTransaction, BudidayaItemType, SecretariatDocType, SecretariatRecord, PakanAlamiRecord, PakanBuatanRecord, SpjSubKegiatanRecord, SopRecord, SopCategory } from '../types';
import {
  FolderLock,
  Plus,
  Trash2,
  CheckCircle,
  XCircle,
  FileText,
  User,
  Calendar,
  Layers,
  Sparkles,
  X,
  RefreshCw,
  BarChart,
  Percent,
  CheckCircle2,
  Users,
  Mail,
  Phone,
  Shield,
  Tag,
  Briefcase,
  Camera,
  UploadCloud,
  Edit,
  Printer,
  Download,
  FileSpreadsheet,
  Filter,
  DollarSign,
  TrendingUp,
  TrendingDown,
  Activity,
  PlusCircle,
  FolderOpen,
  AlertCircle,
  Leaf,
  Package,
  Clock,
  FileCheck,
  Receipt,
  Building,
  PieChart,
  Search,
  Lock,
  ShieldAlert,
  ClipboardList,
  BookOpen
} from 'lucide-react';

export const generateDefaultUsername = (name: string): string => {
  let clean = name.replace(/(Ir\.|H\.|Hj\.|S\.Pi|M\.Si|S\.T|S\.Kom|M\.P|S\.Pd|A\.Md|Dr\.)/gi, '');
  clean = clean.split(',')[0];
  clean = clean.trim().toLowerCase().replace(/[^a-z0-9]/gi, '');
  return clean || 'karyawan';
};

export const getIndonesianDayName = (dateStr: string): string => {
  if (!dateStr) return '-';
  const days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  const parts = dateStr.split('-');
  if (parts.length === 3) {
    const year = parseInt(parts[0], 10);
    const month = parseInt(parts[1], 10) - 1;
    const day = parseInt(parts[2], 10);
    const d = new Date(year, month, day);
    if (!isNaN(d.getTime())) {
      return days[d.getDay()];
    }
  }
  const d = new Date(dateStr);
  if (!isNaN(d.getTime())) {
    return days[d.getDay()];
  }
  return '-';
};

export const ManajemenInternalView: React.FC = () => {
  const {
    currentUser,
    workLogs,
    addWorkLog,
    updateWorkLog,
    deleteWorkLog,
    productionRecords,
    addProductionRecord,
    updateProductionRecord,
    deleteProductionRecord,
    employees,
    addEmployee,
    updateEmployee,
    deleteEmployee,
    uptdLogoUrl,
    setUptdLogoUrl,
    addNotification,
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
    deleteSopRecord
  } = useApp();

  const canAccessRestrictedReports = (user: { name?: string; role?: string } | null): boolean => {
    if (!user) return false;
    const role = (user.role || '').toLowerCase();
    const name = (user.name || '').toLowerCase();

    // Explicitly exclude Norsinah, Musahayu, Teknisi, and Ketua Pokja
    if (name.includes('norsinah') || name.includes('musahayu')) {
      return false;
    }
    if (role.includes('teknisi') || role.includes('pokja') || role.includes('ketua pokja')) {
      return false;
    }

    // Allowed users / roles:
    // 1. Kepala UPTD
    if (role.includes('kepala uptd') || (role.includes('kepala') && !role.includes('pokja')) || name.includes('kepala uptd') || name.includes('susi aengraini')) {
      return true;
    }
    // 2. Kasubbag TU
    if (role.includes('kasubbag tu') || role.includes('kasubbag') || name.includes('kasubbag') || name.includes('marzuki')) {
      return true;
    }
    // 3. Radiatul Adawiah
    if (name.includes('radiatul adawiah') || name.includes('radiatul') || name.includes('adawiah')) {
      return true;
    }
    // 4. Muhammad Erwin
    if (name.includes('muhammad erwin') || name.includes('erwin')) {
      return true;
    }
    // 5. Muhammad Rafsan Jani
    if (name.includes('muhammad rafsan jani') || name.includes('rafsan jani') || name.includes('rafsan')) {
      return true;
    }

    return false;
  };

  const isRestrictedAuthorized = canAccessRestrictedReports(currentUser);

  const uniqueProductionPools = Array.from(new Set(productionRecords.map((r) => r.poolId)));
  const uniqueProductionFish = Array.from(new Set(productionRecords.map((r) => r.fishName)));

  const [activeSubTab, setActiveSubTab] = useState<'worklogs' | 'production' | 'employees' | 'budidaya' | 'secretariat' | 'spj'>('worklogs');

  // Modal states - Employee Form
  const [showEmployeeModal, setShowEmployeeModal] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [empNip, setEmpNip] = useState('');
  const [empName, setEmpName] = useState('');
  const [empRole, setEmpRole] = useState<UserRole>('Staf');
  const [empPosition, setEmpPosition] = useState('');
  const [empEmail, setEmpEmail] = useState('');
  const [empPhone, setEmpPhone] = useState('');
  const [empStatus, setEmpStatus] = useState<'Aktif' | 'Cuti' | 'Nonaktif'>('Aktif');
  const [empPokja, setEmpPokja] = useState('');
  const [empDivision, setEmpDivision] = useState('');
  const [empAvatar, setEmpAvatar] = useState('');
  const [empUsername, setEmpUsername] = useState('');
  const [empPassword, setEmpPassword] = useState('');
  const [isDragging, setIsDragging] = useState(false);

  // Modal states - Worklog Form
  const [showLogModal, setShowLogModal] = useState(false);
  const [editingLogId, setEditingLogId] = useState<string | null>(null);
  const [logDate, setLogDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [logShiftType, setLogShiftType] = useState('Shift Reguler');
  const [logShiftStart, setLogShiftStart] = useState('08:00');
  const [logShiftEnd, setLogShiftEnd] = useState('16:00');
  const [logActivity, setLogActivity] = useState('');
  const [logHours, setLogHours] = useState(8);
  const [logImageUrl, setLogImageUrl] = useState('');
  const [isDragOver, setIsDragOver] = useState(false);

  // Modal states - Review Worklog (Kepala / TU)
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [selectedLogForReview, setSelectedLogForReview] = useState<DailyWorkLog | null>(null);
  const [reviewStatus, setReviewStatus] = useState<'Disetujui' | 'Revisi'>('Disetujui');
  const [reviewFeedback, setReviewFeedback] = useState('');

  // --- Budidaya Operasional local states
  const [budidayaActiveSegment, setBudidayaActiveSegment] = useState<'data_utama' | 'siklus' | 'analisis' | 'akumulasi' | 'pakan_alami' | 'pakan_buatan' | 'catatan_sop'>('data_utama');

  // Cycle Form State
  const [showCycleModal, setShowCycleModal] = useState(false);
  const [selectedCycleForEdit, setSelectedCycleForEdit] = useState<BudidayaCycle | null>(null);
  const [cycleName, setCycleName] = useState('');
  const [cycleCommodity, setCycleCommodity] = useState('Nila Merah');
  const [cycleStartDate, setCycleStartDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [cycleEndDate, setCycleEndDate] = useState('');
  const [cycleStatus, setCycleStatus] = useState<'Aktif' | 'Selesai'>('Aktif');
  const [cycleNotes, setCycleNotes] = useState('');

  // Transaction (Data Utama) Form State
  const [showBudidayaTransModal, setShowBudidayaTransModal] = useState(false);
  const [selectedBudidayaTransForEdit, setSelectedBudidayaTransForEdit] = useState<BudidayaTransaction | null>(null);
  const [btCycleId, setBtCycleId] = useState('');
  const [btDate, setBtDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [btItemType, setBtItemType] = useState<BudidayaItemType>('benih');
  const [btItemName, setBtItemName] = useState('');
  const [btVolume, setBtVolume] = useState(1);
  const [btUnit, setBtUnit] = useState('kg');
  const [btUnitPrice, setBtUnitPrice] = useState(0);
  const [btNotes, setBtNotes] = useState('');
  const [btTechnicianName, setBtTechnicianName] = useState('');
  const [btPokjaStatus, setBtPokjaStatus] = useState<'Pending' | 'Terverifikasi' | 'Ditolak'>('Pending');
  const [btVerifiedByPokja, setBtVerifiedByPokja] = useState('');
  const [btKasubbagStatus, setBtKasubbagStatus] = useState<'Pending' | 'Diketahui' | 'Ditolak'>('Pending');
  const [btAcknowledgedByKasubbag, setBtAcknowledgedByKasubbag] = useState('');
  const [btKepalaStatus, setBtKepalaStatus] = useState<'Pending' | 'Disetujui' | 'Ditolak'>('Pending');
  const [btApprovedByKepalaUPTD, setBtApprovedByKepalaUPTD] = useState('');

  // Filter States for Transactions
  const [filterBtCycleId, setFilterBtCycleId] = useState('Semua');
  const [filterBtItemType, setFilterBtItemType] = useState('Semua');
  const [searchBtText, setSearchBtText] = useState('');

  // Print State
  const [showBudidayaPrintModal, setShowBudidayaPrintModal] = useState(false);
  const [printCycleId, setPrintCycleId] = useState('Semua');

  // --- Pakan Alami Form and Modal State
  const [showPakanAlamiModal, setShowPakanAlamiModal] = useState(false);
  const [selectedPakanAlamiForEdit, setSelectedPakanAlamiForEdit] = useState<PakanAlamiRecord | null>(null);
  const [paJenisPakan, setPaJenisPakan] = useState('Skeletonema');
  const [paCustomJenisPakan, setPaCustomJenisPakan] = useState('');
  const [paJadwalPemberian, setPaJadwalPemberian] = useState('');
  const [paTakaranPerLiter, setPaTakaranPerLiter] = useState('');
  const [paBahanUtama, setPaBahanUtama] = useState('');
  const [paKulturMasal, setPaKulturMasal] = useState('');
  const [paTanggalPencatatan, setPaTanggalPencatatan] = useState(() => new Date().toISOString().slice(0, 10));
  const [paCatatan, setPaCatatan] = useState('');

  // Pakan Alami Filters
  const [filterPaJenis, setFilterPaJenis] = useState('Semua');
  const [searchPaText, setSearchPaText] = useState('');

  const handleOpenPakanAlamiModal = (record: PakanAlamiRecord | null = null) => {
    if (record) {
      setSelectedPakanAlamiForEdit(record);
      const standardKinds = ['Skeletonema', 'cacing sutera', 'chlorela', 'rotifera', 'artemia'];
      const foundStandard = standardKinds.find(k => k.toLowerCase() === record.jenisPakan.toLowerCase());
      if (foundStandard) {
        setPaJenisPakan(foundStandard.charAt(0).toUpperCase() + foundStandard.slice(1));
        setPaCustomJenisPakan('');
      } else {
        setPaJenisPakan('Lain-lain');
        setPaCustomJenisPakan(record.jenisPakan);
      }
      setPaJadwalPemberian(record.jadwalPemberian);
      setPaTakaranPerLiter(record.takaranPerLiter);
      setPaBahanUtama(record.bahanUtama);
      setPaKulturMasal(record.kulturMasal);
      setPaTanggalPencatatan(record.tanggalPencatatan);
      setPaCatatan(record.catatan || '');
    } else {
      setSelectedPakanAlamiForEdit(null);
      setPaJenisPakan('Skeletonema');
      setPaCustomJenisPakan('');
      setPaJadwalPemberian('08:00, 16:00');
      setPaTakaranPerLiter('5 sel/ml');
      setPaBahanUtama('Pupuk Urea, TSP, Air Laut steril');
      setPaKulturMasal('Kultur toples kaca diteruskan ke bak beton');
      setPaTanggalPencatatan(new Date().toISOString().slice(0, 10));
      setPaCatatan('');
    }
    setShowPakanAlamiModal(true);
  };

  const handleSubmitPakanAlami = (e: React.FormEvent) => {
    e.preventDefault();
    const finalJenisPakan = paJenisPakan === 'Lain-lain' ? paCustomJenisPakan : paJenisPakan;
    
    const recordData = {
      jenisPakan: finalJenisPakan || 'Skeletonema',
      jadwalPemberian: paJadwalPemberian,
      takaranPerLiter: paTakaranPerLiter,
      bahanUtama: paBahanUtama,
      kulturMasal: paKulturMasal,
      tanggalPencatatan: paTanggalPencatatan,
      catatan: paCatatan || undefined,
    };

    if (selectedPakanAlamiForEdit) {
      updatePakanAlamiRecord({
        ...selectedPakanAlamiForEdit,
        ...recordData,
      });
    } else {
      addPakanAlamiRecord(recordData);
    }
    setShowPakanAlamiModal(false);
  };

  // --- Pakan Buatan Form and Modal State
  const [showPakanBuatanModal, setShowPakanBuatanModal] = useState(false);
  const [selectedPakanBuatanForEdit, setSelectedPakanBuatanForEdit] = useState<PakanBuatanRecord | null>(null);
  const [pbJenisPakan, setPbJenisPakan] = useState('Udang Vaname');
  const [pbCustomJenisPakan, setPbCustomJenisPakan] = useState('');
  const [pbJadwalPemberian, setPbJadwalPemberian] = useState('');
  const [pbTakaranValue, setPbTakaranValue] = useState('2');
  const [pbTakaranUnit, setPbTakaranUnit] = useState('kg');
  const [pbBahanUtama, setPbBahanUtama] = useState('');
  const [pbTanggalPencatatan, setPbTanggalPencatatan] = useState(() => new Date().toISOString().slice(0, 10));
  const [pbCatatan, setPbCatatan] = useState('');

  // Pakan Buatan Filters
  const [filterPbJenis, setFilterPbJenis] = useState('Semua');
  const [searchPbText, setSearchPbText] = useState('');

  const handleOpenPakanBuatanModal = (record: PakanBuatanRecord | null = null) => {
    if (record) {
      setSelectedPakanBuatanForEdit(record);
      const standardKinds = ['Udang Vaname', 'Udang Windu', 'Bandeng', 'Ikan tawar'];
      const foundStandard = standardKinds.find(k => k.toLowerCase() === record.jenisPakan.toLowerCase());
      if (foundStandard) {
        setPbJenisPakan(foundStandard);
        setPbCustomJenisPakan('');
      } else {
        setPbJenisPakan('Lain-lain');
        setPbCustomJenisPakan(record.jenisPakan);
      }
      setPbJadwalPemberian(record.jadwalPemberian);
      
      // Parse takaran e.g. "2.5 kg" or "500 gr"
      const match = record.takaranPakan.match(/^([\d.]+)\s*(mg|gr|kg)$/i);
      if (match) {
        setPbTakaranValue(match[1]);
        setPbTakaranUnit(match[2].toLowerCase());
      } else {
        setPbTakaranValue(record.takaranPakan);
        setPbTakaranUnit('kg');
      }

      setPbBahanUtama(record.bahanUtama);
      setPbTanggalPencatatan(record.tanggalPencatatan);
      setPbCatatan(record.catatan || '');
    } else {
      setSelectedPakanBuatanForEdit(null);
      setPbJenisPakan('Udang Vaname');
      setPbCustomJenisPakan('');
      setPbJadwalPemberian('07:00, 11:00, 15:00, 19:00, 23:00');
      setPbTakaranValue('2');
      setPbTakaranUnit('kg');
      setPbBahanUtama('Tepung Ikan, Tepung Kedelai, Minyak Ikan, Vitamin Premix');
      setPbTanggalPencatatan(new Date().toISOString().slice(0, 10));
      setPbCatatan('');
    }
    setShowPakanBuatanModal(true);
  };

  const handleSubmitPakanBuatan = (e: React.FormEvent) => {
    e.preventDefault();
    const finalJenisPakan = pbJenisPakan === 'Lain-lain' ? pbCustomJenisPakan : pbJenisPakan;
    const finalTakaran = `${pbTakaranValue} ${pbTakaranUnit}`;
    
    const recordData = {
      jenisPakan: finalJenisPakan || 'Udang Vaname',
      jadwalPemberian: pbJadwalPemberian,
      takaranPakan: finalTakaran,
      bahanUtama: pbBahanUtama,
      tanggalPencatatan: pbTanggalPencatatan,
      catatan: pbCatatan || undefined,
    };

    if (selectedPakanBuatanForEdit) {
      updatePakanBuatanRecord({
        ...selectedPakanBuatanForEdit,
        ...recordData,
      });
    } else {
      addPakanBuatanRecord(recordData);
    }
    setShowPakanBuatanModal(false);
  };

  // --- Catatan SOP (Pembenihan, Pembesaran, Pembuatan Pakan Mandiri) State and Handlers
  const [showSopModal, setShowSopModal] = useState(false);
  const [selectedSopForEdit, setSelectedSopForEdit] = useState<SopRecord | null>(null);
  const [sopCategory, setSopCategory] = useState<SopCategory>('Pembenihan');
  const [sopTitle, setSopTitle] = useState('');
  const [sopCommodityOrType, setSopCommodityOrType] = useState('');
  const [sopTargetStage, setSopTargetStage] = useState('');
  const [sopStandardProcedure, setSopStandardProcedure] = useState('');
  const [sopParameterStandards, setSopParameterStandards] = useState('');
  const [sopSafetyNotes, setSopSafetyNotes] = useState('');
  const [sopRevisedDate, setSopRevisedDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [sopPreparedBy, setSopPreparedBy] = useState('');
  const [sopApprovedBy, setSopApprovedBy] = useState('');

  // SOP Filters
  const [filterSopCategory, setFilterSopCategory] = useState<string>('Semua');
  const [searchSopText, setSearchSopText] = useState<string>('');

  // SOP Print States
  const [showSopPrintModal, setShowSopPrintModal] = useState(false);
  const [selectedSopForPrint, setSelectedSopForPrint] = useState<SopRecord | null>(null);
  const [sopPrintCategoryFilter, setSopPrintCategoryFilter] = useState<string>('Semua');

  // Pakan Alami & Buatan Print States
  const [showPakanAlamiPrintModal, setShowPakanAlamiPrintModal] = useState(false);
  const [selectedPakanAlamiForPrint, setSelectedPakanAlamiForPrint] = useState<PakanAlamiRecord | null>(null);
  const [showPakanBuatanPrintModal, setShowPakanBuatanPrintModal] = useState(false);
  const [selectedPakanBuatanForPrint, setSelectedPakanBuatanForPrint] = useState<PakanBuatanRecord | null>(null);

  const handleOpenSopModal = (record: SopRecord | null = null, defaultCat: SopCategory = 'Pembenihan') => {
    if (record) {
      setSelectedSopForEdit(record);
      setSopCategory(record.category);
      setSopTitle(record.title);
      setSopCommodityOrType(record.commodityOrType || '');
      setSopTargetStage(record.targetStage || '');
      setSopStandardProcedure(record.standardProcedure);
      setSopParameterStandards(record.parameterStandards || '');
      setSopSafetyNotes(record.safetyNotes || '');
      setSopRevisedDate(record.revisedDate || new Date().toISOString().slice(0, 10));
      setSopPreparedBy(record.preparedBy || '');
      setSopApprovedBy(record.approvedBy || '');
    } else {
      setSelectedSopForEdit(null);
      setSopCategory(defaultCat);
      setSopTitle('');
      setSopCommodityOrType('');
      setSopTargetStage('');
      setSopStandardProcedure('');
      setSopParameterStandards('');
      setSopSafetyNotes('');
      setSopRevisedDate(new Date().toISOString().slice(0, 10));
      setSopPreparedBy(currentUser?.name || '');
      setSopApprovedBy('Susi Aengraini, S.Pi, M.Pi (Kepala UPTD)');
    }
    setShowSopModal(true);
  };

  const handleSubmitSop = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sopTitle.trim() || !sopStandardProcedure.trim()) {
      alert('Judul SOP dan Prosedur Standar Wajib Diisi!');
      return;
    }

    const recordData = {
      category: sopCategory,
      title: sopTitle.trim(),
      commodityOrType: sopCommodityOrType.trim() || undefined,
      targetStage: sopTargetStage.trim() || undefined,
      standardProcedure: sopStandardProcedure.trim(),
      parameterStandards: sopParameterStandards.trim() || undefined,
      safetyNotes: sopSafetyNotes.trim() || undefined,
      revisedDate: sopRevisedDate,
      preparedBy: sopPreparedBy.trim() || currentUser.name,
      approvedBy: sopApprovedBy.trim() || undefined,
    };

    if (selectedSopForEdit) {
      updateSopRecord({
        ...selectedSopForEdit,
        ...recordData,
      });
    } else {
      addSopRecord(recordData);
    }
    setShowSopModal(false);
  };

  // --- PRINT HANDLERS: Pakan Alami, Pakan Buatan, and SOP ---
  const handlePrintPakanAlami = (recordsToPrint: PakanAlamiRecord[]) => {
    if (!recordsToPrint || recordsToPrint.length === 0) {
      alert('Tidak ada data catatan pakan alami untuk dicetak.');
      return;
    }

    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert('Pop-up terblokir. Harap izinkan pop-up browser untuk mencetak dokumen.');
      return;
    }

    const todayStr = new Date().toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });

    const rowsHtml = recordsToPrint.map((rec, idx) => `
      <tr>
        <td style="text-align: center; padding: 6px;">${idx + 1}</td>
        <td style="padding: 6px; font-weight: bold;">${rec.tanggalPencatatan}</td>
        <td style="padding: 6px; font-weight: bold; color: #047857;">${rec.jenisPakan}</td>
        <td style="padding: 6px;">${rec.jadwalPemberian || '-'}</td>
        <td style="padding: 6px; font-weight: bold; text-align: center;">${rec.takaranPerLiter || '-'}</td>
        <td style="padding: 6px;">${rec.bahanUtama || '-'}</td>
        <td style="padding: 6px;">${rec.kulturMasal || '-'}</td>
        <td style="padding: 6px;">${rec.catatan || '-'}</td>
      </tr>
    `).join('');

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Cetak Catatan Pakan Alami - UPTD BBKI Kotabaru</title>
        <style>
          body { font-family: Arial, sans-serif; font-size: 11px; margin: 20px; color: #1e293b; }
          .kop { text-align: center; border-bottom: 3px double #000; padding-bottom: 8px; margin-bottom: 15px; }
          .kop h2 { margin: 0; text-transform: uppercase; font-size: 14px; font-weight: bold; }
          .kop h3 { margin: 2px 0; text-transform: uppercase; font-size: 12px; font-weight: bold; }
          .kop p { margin: 2px 0; font-size: 10px; color: #475569; }
          .doc-title { text-align: center; font-weight: bold; text-transform: uppercase; font-size: 13px; margin: 15px 0 10px 0; }
          .meta-info { margin-bottom: 12px; font-size: 10px; }
          .main-table { width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 10px; }
          .main-table th { border: 1px solid #64748b; background-color: #f1f5f9; padding: 6px; font-weight: bold; text-align: center; }
          .main-table td { border: 1px solid #cbd5e1; vertical-align: top; }
          .sig-table { width: 100%; margin-top: 40px; border: none; font-size: 11px; }
          .sig-table td { text-align: center; vertical-align: top; width: 50%; }
          @media print {
            @page { size: A4 landscape; margin: 12mm; }
          }
        </style>
      </head>
      <body>
        <div class="kop">
          <h2>Pemerintah Kabupaten Kotabaru</h2>
          <h2>Dinas Perikanan</h2>
          <h3>UPTD. Balai Benih Kesehatan Ikan</h3>
          <p>Alamat: Jl. Raya Berangas KM 11 Desa Gedambaan Kotabaru Kalsel</p>
        </div>

        <div class="doc-title">LAPORAN PENCATATAN KULTUR &amp; PEMBERIAN PAKAN ALAMI</div>
        
        <div class="meta-info">
          <table style="width: 100%;">
            <tr>
              <td><strong>Unit Operasional:</strong> Hatchery &amp; Kultur Pakan Alami</td>
              <td style="text-align: right;"><strong>Tanggal Cetak:</strong> ${todayStr}</td>
            </tr>
            <tr>
              <td><strong>Jumlah Records:</strong> ${recordsToPrint.length} Dokumen Catatan</td>
              <td style="text-align: right;"><strong>Pencetak:</strong> ${currentUser?.name || 'Administrator'}</td>
            </tr>
          </table>
        </div>

        <table class="main-table">
          <thead>
            <tr>
              <th style="width: 4%;">No</th>
              <th style="width: 10%;">Tanggal</th>
              <th style="width: 14%;">Jenis Pakan Alami</th>
              <th style="width: 12%;">Jadwal Pemberian</th>
              <th style="width: 12%;">Takaran (/Liter)</th>
              <th style="width: 18%;">Bahan Utama / Nutrisi</th>
              <th style="width: 15%;">Wadah &amp; Kultur Masal</th>
              <th style="width: 15%;">Catatan Tambahan</th>
            </tr>
          </thead>
          <tbody>
            ${rowsHtml}
          </tbody>
        </table>

        <table class="sig-table">
          <tr>
            <td>
              Mengetahui,<br/>
              <strong>Kepala UPTD. BBKI Kotabaru</strong>
              <br/><br/><br/><br/>
              <u><strong>Susi Aengraini, S.Pi, M.Pi</strong></u>
            </td>
            <td>
              Kotabaru, ${todayStr}<br/>
              <strong>Petugas / Teknisi Pakan Alami</strong>
              <br/><br/><br/><br/>
              <u><strong>${currentUser?.name || 'Petugas UPTD'}</strong></u>
            </td>
          </tr>
        </table>

        <script>
          window.onload = function() {
            window.print();
          };
        </script>
      </body>
      </html>
    `);
    printWindow.document.close();
  };

  const handlePrintPakanBuatan = (recordsToPrint: PakanBuatanRecord[]) => {
    if (!recordsToPrint || recordsToPrint.length === 0) {
      alert('Tidak ada data catatan pakan buatan untuk dicetak.');
      return;
    }

    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert('Pop-up terblokir. Harap izinkan pop-up browser untuk mencetak dokumen.');
      return;
    }

    const todayStr = new Date().toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });

    const rowsHtml = recordsToPrint.map((rec, idx) => `
      <tr>
        <td style="text-align: center; padding: 6px;">${idx + 1}</td>
        <td style="padding: 6px; font-weight: bold;">${rec.tanggalPencatatan}</td>
        <td style="padding: 6px; font-weight: bold; color: #1e40af;">${rec.jenisPakan}</td>
        <td style="padding: 6px;">${rec.jadwalPemberian || '-'}</td>
        <td style="padding: 6px; font-weight: bold; text-align: center;">${rec.takaranPakan || '-'}</td>
        <td style="padding: 6px;">${rec.bahanUtama || '-'}</td>
        <td style="padding: 6px;">${rec.catatan || '-'}</td>
      </tr>
    `).join('');

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Cetak Catatan Pakan Buatan - UPTD BBKI Kotabaru</title>
        <style>
          body { font-family: Arial, sans-serif; font-size: 11px; margin: 20px; color: #1e293b; }
          .kop { text-align: center; border-bottom: 3px double #000; padding-bottom: 8px; margin-bottom: 15px; }
          .kop h2 { margin: 0; text-transform: uppercase; font-size: 14px; font-weight: bold; }
          .kop h3 { margin: 2px 0; text-transform: uppercase; font-size: 12px; font-weight: bold; }
          .kop p { margin: 2px 0; font-size: 10px; color: #475569; }
          .doc-title { text-align: center; font-weight: bold; text-transform: uppercase; font-size: 13px; margin: 15px 0 10px 0; }
          .meta-info { margin-bottom: 12px; font-size: 10px; }
          .main-table { width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 10px; }
          .main-table th { border: 1px solid #64748b; background-color: #f1f5f9; padding: 6px; font-weight: bold; text-align: center; }
          .main-table td { border: 1px solid #cbd5e1; vertical-align: top; }
          .sig-table { width: 100%; margin-top: 40px; border: none; font-size: 11px; }
          .sig-table td { text-align: center; vertical-align: top; width: 50%; }
          @media print {
            @page { size: A4 landscape; margin: 12mm; }
          }
        </style>
      </head>
      <body>
        <div class="kop">
          <h2>Pemerintah Kabupaten Kotabaru</h2>
          <h2>Dinas Perikanan</h2>
          <h3>UPTD. Balai Benih Kesehatan Ikan</h3>
          <p>Alamat: Jl. Raya Berangas KM 11 Desa Gedambaan Kotabaru Kalsel</p>
        </div>

        <div class="doc-title">LAPORAN PENCATATAN FORMULASI &amp; PEMBERIAN PAKAN BUATAN</div>
        
        <div class="meta-info">
          <table style="width: 100%;">
            <tr>
              <td><strong>Unit Operasional:</strong> Pembuatan &amp; Aplikasi Pakan Buatan / Mandiri</td>
              <td style="text-align: right;"><strong>Tanggal Cetak:</strong> ${todayStr}</td>
            </tr>
            <tr>
              <td><strong>Jumlah Records:</strong> ${recordsToPrint.length} Dokumen Catatan</td>
              <td style="text-align: right;"><strong>Pencetak:</strong> ${currentUser?.name || 'Administrator'}</td>
            </tr>
          </table>
        </div>

        <table class="main-table">
          <thead>
            <tr>
              <th style="width: 4%;">No</th>
              <th style="width: 11%;">Tanggal</th>
              <th style="width: 18%;">Komoditas / Peruntukan Pakan</th>
              <th style="width: 15%;">Jadwal Pemberian</th>
              <th style="width: 14%;">Takaran / Dosis (kg/hari)</th>
              <th style="width: 20%;">Bahan Baku / Komposisi Formulasi</th>
              <th style="width: 18%;">Catatan &amp; Parameter Mutu</th>
            </tr>
          </thead>
          <tbody>
            ${rowsHtml}
          </tbody>
        </table>

        <table class="sig-table">
          <tr>
            <td>
              Mengetahui,<br/>
              <strong>Kepala UPTD. BBKI Kotabaru</strong>
              <br/><br/><br/><br/>
              <u><strong>Susi Aengraini, S.Pi, M.Pi</strong></u>
            </td>
            <td>
              Kotabaru, ${todayStr}<br/>
              <strong>Petugas / Pembuat Pakan</strong>
              <br/><br/><br/><br/>
              <u><strong>${currentUser?.name || 'Petugas UPTD'}</strong></u>
            </td>
          </tr>
        </table>

        <script>
          window.onload = function() {
            window.print();
          };
        </script>
      </body>
      </html>
    `);
    printWindow.document.close();
  };

  const handlePrintSop = (singleRecord?: SopRecord, categoryFilter: string = 'Semua') => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert('Pop-up terblokir. Harap izinkan pop-up browser untuk mencetak dokumen.');
      return;
    }

    const todayStr = new Date().toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });

    if (singleRecord) {
      printWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>Dokumen SOP - ${singleRecord.title}</title>
          <style>
            body { font-family: Arial, sans-serif; font-size: 11px; margin: 25px; color: #0f172a; line-height: 1.5; }
            .kop { text-align: center; border-bottom: 3px double #000; padding-bottom: 8px; margin-bottom: 15px; }
            .kop h2 { margin: 0; text-transform: uppercase; font-size: 14px; font-weight: bold; }
            .kop h3 { margin: 2px 0; text-transform: uppercase; font-size: 12px; font-weight: bold; }
            .kop p { margin: 2px 0; font-size: 10px; color: #475569; }
            
            .sop-header-box { border: 2px solid #0f172a; margin-bottom: 20px; }
            .sop-header-table { width: 100%; border-collapse: collapse; font-size: 11px; }
            .sop-header-table td { border: 1px solid #0f172a; padding: 6px 10px; vertical-align: top; }
            
            .section-title { font-weight: bold; text-transform: uppercase; font-size: 12px; background-color: #f1f5f9; padding: 6px 10px; border: 1px solid #0f172a; margin-top: 15px; margin-bottom: 8px; }
            .procedure-content { border: 1px solid #cbd5e1; padding: 12px; background-color: #f8fafc; font-family: 'Courier New', Courier, monospace; font-size: 11px; white-space: pre-line; line-height: 1.6; }
            .param-box { border: 1px solid #10b981; background-color: #ecfdf5; padding: 10px; font-weight: bold; color: #065f46; margin-bottom: 10px; }
            .safety-box { border: 1px solid #f59e0b; background-color: #fffbeb; padding: 10px; color: #92400e; font-style: italic; margin-bottom: 10px; }
            
            .sig-table { width: 100%; margin-top: 40px; border: none; font-size: 11px; }
            .sig-table td { text-align: center; vertical-align: top; width: 50%; }
            @media print {
              @page { size: A4 portrait; margin: 15mm; }
            }
          </style>
        </head>
        <body>
          <div class="kop">
            <h2>Pemerintah Kabupaten Kotabaru</h2>
            <h2>Dinas Perikanan</h2>
            <h3>UPTD. Balai Benih Kesehatan Ikan</h3>
            <p>Alamat: Jl. Raya Berangas KM 11 Desa Gedambaan Kotabaru Kalsel</p>
          </div>

          <div class="sop-header-box">
            <table class="sop-header-table">
              <tr>
                <td style="width: 25%; font-weight: bold; background-color: #f8fafc;">STANDAR OPERASIONAL PROSEDUR</td>
                <td style="width: 50%; font-weight: bold; font-size: 13px; text-align: center; text-transform: uppercase;">${singleRecord.title}</td>
                <td style="width: 25%;">
                  <strong>Nomor Dok:</strong> SOP/UPTD-BBKI/2026<br/>
                  <strong>Tanggal Efektif:</strong> ${singleRecord.revisedDate || todayStr}
                </td>
              </tr>
              <tr>
                <td style="font-weight: bold; background-color: #f8fafc;">KATEGORI &amp; LOKASI</td>
                <td>
                  <strong>Kategori:</strong> ${singleRecord.category}<br/>
                  <strong>Unit / Lokasi:</strong> ${singleRecord.targetStage || '-'}
                </td>
                <td>
                  <strong>Komoditas:</strong> ${singleRecord.commodityOrType || '-'}
                </td>
              </tr>
            </table>
          </div>

          <div class="section-title">I. PROSEDUR OPERASIONAL STANDAR (URUTAN KERJA)</div>
          <div class="procedure-content">
${singleRecord.standardProcedure}
          </div>

          ${singleRecord.parameterStandards ? `
            <div class="section-title">II. STANDAR KRITERIA &amp; PARAMETER KUNCI</div>
            <div class="param-box">
              ${singleRecord.parameterStandards}
            </div>
          ` : ''}

          ${singleRecord.safetyNotes ? `
            <div class="section-title">III. CATATAN KESELAMATAN &amp; KESEHATAN KERJA (K3) / SANITASI</div>
            <div class="safety-box">
              ⚠️ ${singleRecord.safetyNotes}
            </div>
          ` : ''}

          <table class="sig-table">
            <tr>
              <td>
                Disusun Oleh,<br/>
                <strong>Penyusun / Teknisi Operational</strong>
                <br/><br/><br/><br/>
                <u><strong>${singleRecord.preparedBy || currentUser?.name || 'Teknisi UPTD'}</strong></u>
              </td>
              <td>
                Kotabaru, ${singleRecord.revisedDate || todayStr}<br/>
                Disetujui Oleh,<br/>
                <strong>Kepala UPTD. BBKI Kotabaru</strong>
                <br/><br/><br/><br/>
                <u><strong>${singleRecord.approvedBy || 'Susi Aengraini, S.Pi, M.Pi'}</strong></u>
              </td>
            </tr>
          </table>

          <script>
            window.onload = function() {
              window.print();
            };
          </script>
        </body>
        </html>
      `);
    } else {
      const filteredSops = sopRecords.filter(rec => {
        if (categoryFilter === 'Semua') return true;
        return rec.category === categoryFilter;
      });

      if (filteredSops.length === 0) {
        alert('Tidak ada dokumen SOP untuk dicetak.');
        printWindow.close();
        return;
      }

      const rowsHtml = filteredSops.map((rec, idx) => `
        <tr>
          <td style="text-align: center; padding: 6px;">${idx + 1}</td>
          <td style="padding: 6px; font-weight: bold; color: #047857;">${rec.category}</td>
          <td style="padding: 6px; font-weight: bold;">${rec.title}</td>
          <td style="padding: 6px;">${rec.commodityOrType || '-'} / ${rec.targetStage || '-'}</td>
          <td style="padding: 6px; white-space: pre-line;">${rec.standardProcedure.length > 200 ? rec.standardProcedure.substring(0, 200) + '...' : rec.standardProcedure}</td>
          <td style="padding: 6px;">${rec.parameterStandards || '-'}</td>
          <td style="padding: 6px; text-align: center;">${rec.revisedDate}</td>
        </tr>
      `).join('');

      printWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>Katalog SOP Budidaya &amp; Pakan - UPTD BBKI Kotabaru</title>
          <style>
            body { font-family: Arial, sans-serif; font-size: 11px; margin: 20px; color: #1e293b; }
            .kop { text-align: center; border-bottom: 3px double #000; padding-bottom: 8px; margin-bottom: 15px; }
            .kop h2 { margin: 0; text-transform: uppercase; font-size: 14px; font-weight: bold; }
            .kop h3 { margin: 2px 0; text-transform: uppercase; font-size: 12px; font-weight: bold; }
            .kop p { margin: 2px 0; font-size: 10px; color: #475569; }
            .doc-title { text-align: center; font-weight: bold; text-transform: uppercase; font-size: 13px; margin: 15px 0 10px 0; }
            .meta-info { margin-bottom: 12px; font-size: 10px; }
            .main-table { width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 10px; }
            .main-table th { border: 1px solid #64748b; background-color: #f1f5f9; padding: 6px; font-weight: bold; text-align: center; }
            .main-table td { border: 1px solid #cbd5e1; vertical-align: top; }
            .sig-table { width: 100%; margin-top: 40px; border: none; font-size: 11px; }
            .sig-table td { text-align: center; vertical-align: top; width: 50%; }
            @media print {
              @page { size: A4 landscape; margin: 12mm; }
            }
          </style>
        </head>
        <body>
          <div class="kop">
            <h2>Pemerintah Kabupaten Kotabaru</h2>
            <h2>Dinas Perikanan</h2>
            <h3>UPTD. Balai Benih Kesehatan Ikan</h3>
            <p>Alamat: Jl. Raya Berangas KM 11 Desa Gedambaan Kotabaru Kalsel</p>
          </div>

          <div class="doc-title">KATALOG STANDAR OPERASIONAL PROSEDUR (SOP) OPERASIONAL</div>
          
          <div class="meta-info">
            <table style="width: 100%;">
              <tr>
                <td><strong>Kategori SOP:</strong> ${categoryFilter}</td>
                <td style="text-align: right;"><strong>Tanggal Cetak:</strong> ${todayStr}</td>
              </tr>
              <tr>
                <td><strong>Total Dokumen SOP:</strong> ${filteredSops.length} Dokumen</td>
                <td style="text-align: right;"><strong>Pencetak:</strong> ${currentUser?.name || 'Administrator'}</td>
              </tr>
            </table>
          </div>

          <table class="main-table">
            <thead>
              <tr>
                <th style="width: 4%;">No</th>
                <th style="width: 14%;">Kategori</th>
                <th style="width: 22%;">Judul SOP</th>
                <th style="width: 16%;">Komoditas &amp; Unit</th>
                <th style="width: 26%;">Ringkasan Prosedur</th>
                <th style="width: 10%;">Parameter</th>
                <th style="width: 8%;">Tanggal Efektif</th>
              </tr>
            </thead>
            <tbody>
              ${rowsHtml}
            </tbody>
          </table>

          <table class="sig-table">
            <tr>
              <td>
                Mengetahui,<br/>
                <strong>Kepala UPTD. BBKI Kotabaru</strong>
                <br/><br/><br/><br/>
                <u><strong>Susi Aengraini, S.Pi, M.Pi</strong></u>
              </td>
              <td>
                Kotabaru, ${todayStr}<br/>
                <strong>Tim Penyusun SOP UPTD</strong>
                <br/><br/><br/><br/>
                <u><strong>${currentUser?.name || 'Petugas UPTD'}</strong></u>
              </td>
            </tr>
          </table>

          <script>
            window.onload = function() {
              window.print();
            };
          </script>
        </body>
        </html>
      `);
    }
    printWindow.document.close();
  };

  // --- Laporan Administrasi Kesekretariatan local states
  const [showSecretariatModal, setShowSecretariatModal] = useState(false);
  const [selectedSecretariatForEdit, setSelectedSecretariatForEdit] = useState<SecretariatRecord | null>(null);
  const [secDocType, setSecDocType] = useState<SecretariatDocType>('Surat Masuk');
  const [secDocNumber, setSecDocNumber] = useState('');
  const [secDocDate, setSecDocDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [secSenderOrRecipient, setSecSenderOrRecipient] = useState('');
  const [secSubject, setSecSubject] = useState('');
  const [secRecapMonth, setSecRecapMonth] = useState(() => {
    const today = new Date();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    return `${today.getFullYear()}-${mm}`;
  });
  const [secAttachmentName, setSecAttachmentName] = useState('');
  const [secAttachmentSize, setSecAttachmentSize] = useState('');
  const [secAttachmentDataUrl, setSecAttachmentDataUrl] = useState('');

  // Secretariat filters
  const [filterSecDocType, setFilterSecDocType] = useState<string>('Semua');
  const [filterSecMonth, setFilterSecMonth] = useState<string>('Semua');
  const [searchSecText, setSearchSecText] = useState('');

  // Secretariat helper functions
  const handleOpenSecretariatModal = (record: SecretariatRecord | null = null) => {
    if (record) {
      setSelectedSecretariatForEdit(record);
      setSecDocType(record.docType);
      setSecDocNumber(record.docNumber);
      setSecDocDate(record.docDate);
      setSecSenderOrRecipient(record.senderOrRecipient);
      setSecSubject(record.subject);
      setSecRecapMonth(record.recapMonth);
      setSecAttachmentName(record.attachmentName || '');
      setSecAttachmentSize(record.attachmentSize || '');
      setSecAttachmentDataUrl(record.attachmentDataUrl || '');
    } else {
      setSelectedSecretariatForEdit(null);
      setSecDocType('Surat Masuk');
      setSecDocNumber('');
      setSecDocDate(new Date().toISOString().slice(0, 10));
      setSecSenderOrRecipient('');
      setSecSubject('');
      const today = new Date();
      const mm = String(today.getMonth() + 1).padStart(2, '0');
      setSecRecapMonth(`${today.getFullYear()}-${mm}`);
      setSecAttachmentName('');
      setSecAttachmentSize('');
      setSecAttachmentDataUrl('');
    }
    setShowSecretariatModal(true);
  };

  const handleSubmitSecretariat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!secDocNumber || !secSenderOrRecipient || !secSubject) return;

    const recordData = {
      docType: secDocType,
      docNumber: secDocNumber,
      docDate: secDocDate,
      senderOrRecipient: secSenderOrRecipient,
      subject: secSubject,
      recapMonth: secRecapMonth,
      attachmentName: secAttachmentName || undefined,
      attachmentSize: secAttachmentSize || undefined,
      attachmentDataUrl: secAttachmentDataUrl || undefined,
    };

    if (selectedSecretariatForEdit) {
      updateSecretariatRecord({
        ...recordData,
        id: selectedSecretariatForEdit.id,
        createdAt: selectedSecretariatForEdit.createdAt,
      });
    } else {
      addSecretariatRecord(recordData);
    }
    setShowSecretariatModal(false);
  };

  // Word/Text Import States & Helper Functions
  const [showWordImportModal, setShowWordImportModal] = useState(false);
  const [importFileName, setImportFileName] = useState('');
  const [importFileContent, setImportFileContent] = useState('');
  const [parsedDocType, setParsedDocType] = useState<SecretariatDocType>('Surat Masuk');
  const [parsedDocNumber, setParsedDocNumber] = useState('');
  const [parsedDocDate, setParsedDocDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [parsedSenderOrRecipient, setParsedSenderOrRecipient] = useState('');
  const [parsedSubject, setParsedSubject] = useState('');

  const parseImportedText = (text: string) => {
    setImportFileContent(text);
    
    // Determine Doc Type based on content keywords
    let docType: SecretariatDocType = 'Surat Masuk';
    const lowerText = text.toLowerCase();
    if (lowerText.includes('nota dinas')) {
      docType = 'Nota Dinas';
    } else if (lowerText.includes('pesan') || lowerText.includes('pesanan') || lowerText.includes('pemesanan')) {
      docType = 'Surat Pesanan';
    } else if (lowerText.includes('ijin') || lowerText.includes('izin') || lowerText.includes('perizinan')) {
      docType = 'Surat Ijin';
    } else {
      if (lowerText.includes('surat tugas') || lowerText.includes('memerintahkan') || lowerText.includes('ditugaskan')) {
        docType = 'Surat Tugas';
      } else {
        if (lowerText.includes('undangan') || lowerText.includes('mengharap kehadiran') || lowerText.includes('acara')) {
          docType = 'Surat Undangan';
        } else {
          if (lowerText.includes('kepada yth') || lowerText.includes('tujuan') || lowerText.includes('dikirim ke')) {
            docType = 'Surat Keluar';
          }
        }
      }
    }
    setParsedDocType(docType);

    // Extract Document Number (Nomor / No. / No:)
    const numRegex = /(?:nomor|no)\s*[:.]\s*([A-Za-z0-9\/\-\.]+)/i;
    const numMatch = text.match(numRegex);
    if (numMatch && numMatch[1]) {
      setParsedDocNumber(numMatch[1].trim());
    } else {
      setParsedDocNumber('UPTD/SEC/' + Math.floor(100 + Math.random() * 900) + '/2026');
    }

    // Extract Date
    const dateRegex = /(?:tanggal|tgl|kotabaru,)\s*[:.]?\s*(\d{4}-\d{2}-\d{2})/i;
    const dateMatch = text.match(dateRegex);
    if (dateMatch && dateMatch[1]) {
      setParsedDocDate(dateMatch[1].trim());
    } else {
      setParsedDocDate(new Date().toISOString().slice(0, 10));
    }

    // Extract Sender / Recipient
    const senderRegex = /(?:dari|kepada|pengirim|penerima|yth)\s*[:.]?\s*([^\n\r]+)/i;
    const senderMatch = text.match(senderRegex);
    if (senderMatch && senderMatch[1]) {
      setParsedSenderOrRecipient(senderMatch[1].trim());
    } else {
      setParsedSenderOrRecipient('Instansi Kelautan / Staf UPTD');
    }

    // Extract Subject (Perihal / Hal)
    const subjectRegex = /(?:perihal|hal|tentang)\s*[:.]?\s*([^\n\r]+)/i;
    const subjectMatch = text.match(subjectRegex);
    if (subjectMatch && subjectMatch[1]) {
      setParsedSubject(subjectMatch[1].trim());
    } else {
      setParsedSubject('Pelaksanaan Kegiatan Dinas Kesekretariatan');
    }
  };

  const handleConfirmImport = () => {
    addSecretariatRecord({
      docType: parsedDocType,
      docNumber: parsedDocNumber,
      docDate: parsedDocDate,
      senderOrRecipient: parsedSenderOrRecipient,
      subject: parsedSubject,
      recapMonth: parsedDocDate.slice(0, 7),
      attachmentName: importFileName || 'imported_word_doc.docx',
      attachmentSize: `${Math.round(importFileContent.length / 1024)} KB`,
      attachmentDataUrl: 'data:text/plain;base64,' + btoa(importFileContent),
    });
    setShowWordImportModal(false);
  };

  // State for monthly recap uploads
  const [showRecapUploadModal, setShowRecapUploadModal] = useState(false);
  const [recapUploadMonth, setRecapUploadMonth] = useState(() => {
    const today = new Date();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    return `${today.getFullYear()}-${mm}`;
  });
  const [recapUploadFileName, setRecapUploadFileName] = useState('');
  const [recapUploadFileSize, setRecapUploadFileSize] = useState('');
  const [recapUploadFileDataUrl, setRecapUploadFileDataUrl] = useState('');
  const [recapUploadNotes, setRecapUploadNotes] = useState('');

  const handleUploadRecapSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!recapUploadFileName) return;

    addSecretariatRecap({
      month: recapUploadMonth,
      fileName: recapUploadFileName,
      fileSize: recapUploadFileSize || 'Unknown Size',
      notes: recapUploadNotes,
      fileDataUrl: recapUploadFileDataUrl || undefined,
    });
    
    // Reset state
    setRecapUploadFileName('');
    setRecapUploadFileSize('');
    setRecapUploadFileDataUrl('');
    setRecapUploadNotes('');
    setShowRecapUploadModal(false);
  };

  // --- Laporan SPJ Sub Kegiatan local states
  const [showSpjModal, setShowSpjModal] = useState(false);
  const [editingSpj, setEditingSpj] = useState<SpjSubKegiatanRecord | null>(null);
  const [spjKodeSubKegiatan, setSpjKodeSubKegiatan] = useState('1.02.02.2.01.0003');
  const [spjNamaSubKegiatan, setSpjNamaSubKegiatan] = useState('Penyediaan Benih dan Induk Ikan Air Tawar/Payau/Laut');
  const [spjKodeRekening, setSpjKodeRekening] = useState('5.1.02.01.01.0024');
  const [spjNamaRekening, setSpjNamaRekening] = useState('Belanja Bahan-Bahan Pakan Ikan & Suplemen');
  const [spjNomorSpj, setSpjNomorSpj] = useState('');
  const [spjTanggalSpj, setSpjTanggalSpj] = useState(() => new Date().toISOString().slice(0, 10));
  const [spjPptkName, setSpjPptkName] = useState('Irwan Saputra, S.Pi (PPTK Sub Kegiatan)');
  const [spjBendaharaName, setSpjBendaharaName] = useState('Siti Rahmah, A.Md (Bendahara Pembantu)');
  const [spjPenerimaName, setSpjPenerimaName] = useState('');
  const [spjUraianBelanja, setSpjUraianBelanja] = useState('');
  const [spjNominalRp, setSpjNominalRp] = useState<number>(0);
  const [spjPaguSubKegiatan, setSpjPaguSubKegiatan] = useState<number>(75000000);
  const [spjBulan, setSpjBulan] = useState(() => new Date().toISOString().slice(0, 7));
  const [spjStatusSpj, setSpjStatusSpj] = useState<'Verifikasi PPTK' | 'Lengkap' | 'Belum Lengkap' | 'Disetujui PA'>('Lengkap');
  const [spjBuktiUrl, setSpjBuktiUrl] = useState('');
  const [spjCatatan, setSpjCatatan] = useState('');

  // SPJ Filters
  const [filterSpjSubKegiatan, setFilterSpjSubKegiatan] = useState('Semua');
  const [filterSpjBulan, setFilterSpjBulan] = useState('Semua');
  const [filterSpjStatus, setFilterSpjStatus] = useState('Semua');
  const [searchSpjText, setSearchSpjText] = useState('');

  // SPJ Print Modal
  const [showSpjPrintModal, setShowSpjPrintModal] = useState(false);
  const [selectedSpjForPrint, setSelectedSpjForPrint] = useState<SpjSubKegiatanRecord | null>(null);

  const handleOpenSpjModal = (record: SpjSubKegiatanRecord | null = null) => {
    if (record) {
      setEditingSpj(record);
      setSpjKodeSubKegiatan(record.kodeSubKegiatan);
      setSpjNamaSubKegiatan(record.namaSubKegiatan);
      setSpjKodeRekening(record.kodeRekening);
      setSpjNamaRekening(record.namaRekening);
      setSpjNomorSpj(record.nomorSpj);
      setSpjTanggalSpj(record.tanggalSpj);
      setSpjPptkName(record.pptkName);
      setSpjBendaharaName(record.bendaharaName);
      setSpjPenerimaName(record.penerimaName);
      setSpjUraianBelanja(record.uraianBelanja);
      setSpjNominalRp(record.nominalRp);
      setSpjPaguSubKegiatan(record.paguSubKegiatan);
      setSpjBulan(record.bulan);
      setSpjStatusSpj(record.statusSpj);
      setSpjBuktiUrl(record.buktiUrl || '');
      setSpjCatatan(record.catatan || '');
    } else {
      setEditingSpj(null);
      setSpjKodeSubKegiatan('1.02.02.2.01.0003');
      setSpjNamaSubKegiatan('Penyediaan Benih dan Induk Ikan Air Tawar/Payau/Laut');
      setSpjKodeRekening('5.1.02.01.01.0024');
      setSpjNamaRekening('Belanja Bahan-Bahan Pakan Ikan & Suplemen');
      setSpjNomorSpj(`SPJ/${String(spjSubKegiatanRecords.length + 1).padStart(3, '0')}/BBKI/2026`);
      setSpjTanggalSpj(new Date().toISOString().slice(0, 10));
      setSpjPptkName('Irwan Saputra, S.Pi (PPTK Sub Kegiatan)');
      setSpjBendaharaName('Siti Rahmah, A.Md (Bendahara Pembantu)');
      setSpjPenerimaName('');
      setSpjUraianBelanja('');
      setSpjNominalRp(0);
      setSpjPaguSubKegiatan(75000000);
      setSpjBulan(new Date().toISOString().slice(0, 7));
      setSpjStatusSpj('Lengkap');
      setSpjBuktiUrl('');
      setSpjCatatan('');
    }
    setShowSpjModal(true);
  };

  const handleSaveSpjSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingSpj) {
      updateSpjSubKegiatanRecord({
        ...editingSpj,
        kodeSubKegiatan: spjKodeSubKegiatan,
        namaSubKegiatan: spjNamaSubKegiatan,
        kodeRekening: spjKodeRekening,
        namaRekening: spjNamaRekening,
        nomorSpj: spjNomorSpj,
        tanggalSpj: spjTanggalSpj,
        pptkName: spjPptkName,
        bendaharaName: spjBendaharaName,
        penerimaName: spjPenerimaName,
        uraianBelanja: spjUraianBelanja,
        nominalRp: Number(spjNominalRp),
        paguSubKegiatan: Number(spjPaguSubKegiatan),
        bulan: spjBulan,
        statusSpj: spjStatusSpj,
        buktiUrl: spjBuktiUrl || undefined,
        catatan: spjCatatan || undefined,
      });
    } else {
      addSpjSubKegiatanRecord({
        kodeSubKegiatan: spjKodeSubKegiatan,
        namaSubKegiatan: spjNamaSubKegiatan,
        kodeRekening: spjKodeRekening,
        namaRekening: spjNamaRekening,
        nomorSpj: spjNomorSpj,
        tanggalSpj: spjTanggalSpj,
        pptkName: spjPptkName,
        bendaharaName: spjBendaharaName,
        penerimaName: spjPenerimaName,
        uraianBelanja: spjUraianBelanja,
        nominalRp: Number(spjNominalRp),
        paguSubKegiatan: Number(spjPaguSubKegiatan),
        bulan: spjBulan,
        statusSpj: spjStatusSpj,
        buktiUrl: spjBuktiUrl || undefined,
        catatan: spjCatatan || undefined,
      });
    }
    setShowSpjModal(false);
  };

  const getFilteredSpjRecords = () => {
    return spjSubKegiatanRecords.filter(rec => {
      const matchSub = filterSpjSubKegiatan === 'Semua' || rec.namaSubKegiatan === filterSpjSubKegiatan || rec.kodeSubKegiatan === filterSpjSubKegiatan;
      const matchBulan = filterSpjBulan === 'Semua' || rec.bulan === filterSpjBulan;
      const matchStatus = filterSpjStatus === 'Semua' || rec.statusSpj === filterSpjStatus;
      const search = searchSpjText.toLowerCase();
      const matchSearch = !search ||
        rec.nomorSpj.toLowerCase().includes(search) ||
        rec.uraianBelanja.toLowerCase().includes(search) ||
        rec.penerimaName.toLowerCase().includes(search) ||
        rec.kodeRekening.toLowerCase().includes(search) ||
        rec.namaRekening.toLowerCase().includes(search);

      return matchSub && matchBulan && matchStatus && matchSearch;
    });
  };

  const handlePrintSpjDocument = (singleRecord?: SpjSubKegiatanRecord) => {
    const listToPrint = singleRecord ? [singleRecord] : getFilteredSpjRecords();
    const todayStr = new Date().toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });

    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const subKegiatanName = singleRecord ? singleRecord.namaSubKegiatan : (filterSpjSubKegiatan !== 'Semua' ? filterSpjSubKegiatan : 'Seluruh Sub-Kegiatan UPTD BBKI Kotabaru');
    const pptkName = singleRecord ? singleRecord.pptkName : 'Irwan Saputra, S.Pi (PPTK Sub Kegiatan)';
    const bendaharaName = singleRecord ? singleRecord.bendaharaName : 'Siti Rahmah, A.Md (Bendahara Pembantu)';
    const kepalaName = currentUser.name || 'Susi Aengraini, S.Pi, M.Pi';

    const totalNominal = listToPrint.reduce((acc, r) => acc + r.nominalRp, 0);
    const paguTotal = listToPrint.length > 0 ? listToPrint[0].paguSubKegiatan : 75000000;
    const sisaPagu = paguTotal - totalNominal;

    const rowsHtml = listToPrint.map((rec, idx) => `
      <tr>
        <td style="border: 1px solid #cbd5e1; padding: 6px; text-align: center; font-size: 10px;">${idx + 1}</td>
        <td style="border: 1px solid #cbd5e1; padding: 6px; font-family: monospace; font-size: 10px; font-weight: bold;">${rec.nomorSpj}<br/><span style="font-weight: normal; color: #64748b;">${getIndonesianDayName(rec.tanggalSpj)}, ${rec.tanggalSpj}</span></td>
        <td style="border: 1px solid #cbd5e1; padding: 6px; font-size: 10px;"><strong>${rec.kodeRekening}</strong><br/>${rec.namaRekening}</td>
        <td style="border: 1px solid #cbd5e1; padding: 6px; font-size: 10px;">${rec.uraianBelanja}<br/><em style="color: #475569;">Penerima: ${rec.penerimaName}</em></td>
        <td style="border: 1px solid #cbd5e1; padding: 6px; font-size: 10px; text-align: right; font-weight: bold;">Rp ${rec.nominalRp.toLocaleString('id-ID')}</td>
        <td style="border: 1px solid #cbd5e1; padding: 6px; font-size: 10px; text-align: center;">${rec.statusSpj}</td>
      </tr>
    `).join('');

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Laporan SPJ Sub Kegiatan - UPTD BBKI Kotabaru</title>
        <style>
          body { font-family: 'Arial', sans-serif; margin: 20px; color: #0f172a; }
          .kop { text-align: center; border-bottom: 3px double #000; padding-bottom: 10px; margin-bottom: 15px; }
          .kop h2 { margin: 0; text-transform: uppercase; font-size: 15px; }
          .kop h3 { margin: 2px 0; text-transform: uppercase; font-size: 13px; font-weight: bold; }
          .kop p { margin: 2px 0; font-size: 10px; color: #475569; }
          .title { text-align: center; font-weight: bold; text-transform: uppercase; font-size: 13px; margin-bottom: 15px; }
          .meta-table { width: 100%; margin-bottom: 15px; font-size: 11px; border-collapse: collapse; }
          .meta-table td { padding: 3px 6px; vertical-align: top; }
          .main-table { width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 10px; }
          .main-table th { border: 1px solid #94a3b8; background-color: #f1f5f9; padding: 8px; font-weight: bold; text-align: center; }
          .main-table td { border: 1px solid #cbd5e1; }
          .summary-box { margin-top: 15px; padding: 10px; border: 1px solid #cbd5e1; background-color: #f8fafc; font-size: 11px; }
          .sig-table { width: 100%; margin-top: 35px; border: none; font-size: 11px; }
          .sig-table td { text-align: center; vertical-align: top; width: 33.3%; }
        </style>
      </head>
      <body>
        <div class="kop">
          <h2>Pemerintah Kabupaten Kotabaru</h2>
          <h2>Dinas Perikanan</h2>
          <h3>UPTD. Balai Benih Kesehatan Ikan</h3>
          <p>Alamat: Jl. Raya Berangas KM 11 Desa Gedambaan Kotabaru Kalsel</p>
        </div>

        <div class="title">LAPORAN PERTANGGUNGJAWABAN (SPJ) SUB KEGIATAN</div>

        <table class="meta-table">
          <tr>
            <td style="width: 22%; font-weight: bold;">Sub Kegiatan</td>
            <td style="width: 2%;">:</td>
            <td>${subKegiatanName}</td>
          </tr>
          <tr>
            <td style="font-weight: bold;">Tahun Anggaran</td>
            <td>:</td>
            <td>TA 2026</td>
          </tr>
          <tr>
            <td style="font-weight: bold;">PPTK Sub Kegiatan</td>
            <td>:</td>
            <td>${pptkName}</td>
          </tr>
          <tr>
            <td style="font-weight: bold;">Bendahara Pembantu</td>
            <td>:</td>
            <td>${bendaharaName}</td>
          </tr>
        </table>

        <table class="main-table">
          <thead>
            <tr>
              <th style="width: 4%;">No</th>
              <th style="width: 18%;">No. SPJ / Tanggal</th>
              <th style="width: 22%;">Kode &amp; Nama Rekening</th>
              <th style="width: 32%;">Uraian Belanja &amp; Penerima</th>
              <th style="width: 14%;">Nominal (Rp)</th>
              <th style="width: 10%;">Status</th>
            </tr>
          </thead>
          <tbody>
            ${rowsHtml}
          </tbody>
        </table>

        <div class="summary-box">
          <table style="width: 100%; border: none;">
            <tr>
              <td><strong>Total Pagu Anggaran Sub Kegiatan:</strong> Rp ${paguTotal.toLocaleString('id-ID')}</td>
              <td><strong>Total Realisasi SPJ:</strong> Rp ${totalNominal.toLocaleString('id-ID')}</td>
              <td><strong>Sisa Pagu Anggaran:</strong> <span style="color: ${sisaPagu >= 0 ? '#16a34a' : '#dc2626'}; font-weight: bold;">Rp ${sisaPagu.toLocaleString('id-ID')}</span></td>
            </tr>
          </table>
        </div>

        <table class="sig-table">
          <tr>
            <td>
              Mengetahui,<br/><strong>PPTK Sub Kegiatan</strong>
              <br/><br/><br/><br/>
              <u><strong>${pptkName}</strong></u>
            </td>
            <td>
              <strong>Bendahara Pengeluaran Pembantu</strong>
              <br/><br/><br/><br/>
              <u><strong>${bendaharaName}</strong></u>
            </td>
            <td>
              Kotabaru, ${todayStr}<br/>Menyetujui,<br/><strong>Kepala UPTD. BBKI Kotabaru</strong>
              <br/><br/><br/><br/>
              <u><strong>${kepalaName}</strong></u>
            </td>
          </tr>
        </table>

        <script>
          window.onload = function() {
            window.print();
          };
        </script>
      </body>
      </html>
    `);
    printWindow.document.close();
  };

  // Modal states - Production Form
  const [showProdModal, setShowProdModal] = useState(false);
  const [editingProd, setEditingProd] = useState<ProductionRecord | null>(null);
  const [prodPoolId, setProdPoolId] = useState('');
  const [prodFishName, setProdFishName] = useState('Nila Merah Prima');
  const [prodQtyPlanted, setProdQtyPlanted] = useState(10000);
  const [prodQtyHarvested, setProdQtyHarvested] = useState(9000);
  const [prodStartDate, setProdStartDate] = useState('');
  const [prodHarvestDate, setProdHarvestDate] = useState('');
  const [prodLeader, setProdLeader] = useState('');
  const [prodRecordedBy, setProdRecordedBy] = useState('');
  const [prodNotes, setProdNotes] = useState('');
  
  // States & helper functions for Monthly Production Report
  const [prodReportMonth, setProdReportMonth] = useState<string>(() => {
    const today = new Date();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const yyyy = today.getFullYear();
    return `${yyyy}-${mm}`;
  });
  const [prodFilterPool, setProdFilterPool] = useState<string>('Semua');
  const [prodFilterFish, setProdFilterFish] = useState<string>('Semua');
  const [showProdPrintModal, setShowProdPrintModal] = useState(false);

  const getFilteredProduction = () => {
    return productionRecords.filter((rec) => {
      // Use harvestDate if available, otherwise startDate
      const dateToUse = rec.harvestDate || rec.startDate;
      if (!dateToUse) return false;
      const recDate = new Date(dateToUse);
      const recYear = recDate.getFullYear();
      const recMonth = String(recDate.getMonth() + 1).padStart(2, '0');
      const recYearMonth = `${recYear}-${recMonth}`;
      
      const matchMonth = recYearMonth === prodReportMonth;
      const matchPool = prodFilterPool === 'Semua' || rec.poolId === prodFilterPool;
      const matchFish = prodFilterFish === 'Semua' || rec.fishName === prodFilterFish;
      
      return matchMonth && matchPool && matchFish;
    });
  };

  const getIndonesianMonthName = (monthStr: string) => {
    if (!monthStr) return '';
    const [year, month] = monthStr.split('-');
    const months = [
      'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
      'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
    ];
    const monthIndex = parseInt(month, 10) - 1;
    return `${months[monthIndex] || month} ${year}`;
  };

  const handleDownloadProdCSV = () => {
    const filtered = getFilteredProduction();
    if (filtered.length === 0) {
      if (addNotification) {
        addNotification('Tidak ada data produksi untuk diunduh pada periode yang dipilih.');
      } else {
        alert('Tidak ada data produksi untuk diunduh pada periode yang dipilih.');
      }
      return;
    }

    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "No,ID Kolam,Komoditas Ikan,Bibit Tebar (Ekor),Hasil Panen (Ekor),Survival Rate (SR %),Tanggal Tebar,Tanggal Panen,Penanggung Jawab Pokja,Nama Teknisi,Catatan\n";

    filtered.forEach((rec, idx) => {
      const row = [
        idx + 1,
        `"${rec.poolId}"`,
        `"${rec.fishName}"`,
        rec.quantityPlanted,
        rec.quantityHarvested,
        `"${rec.survivalRate}%"`,
        `"${rec.startDate}"`,
        `"${rec.harvestDate || '-'}"`,
        `"${rec.pokjaLeader}"`,
        `"${rec.recordedBy || '-'}"`,
        `"${(rec.notes || '').replace(/"/g, '""')}"`
      ].join(",");
      csvContent += row + "\r\n";
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Laporan_Produksi_BBKI_Kotabaru_${prodReportMonth}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    if (addNotification) {
      addNotification('Laporan produksi CSV berhasil diunduh.');
    }
  };

  // Handlers - Daily Worklogs
  const calculateHoursFromTimes = (start: string, end: string): number => {
    if (!start || !end) return 8;
    const [startH, startM] = start.split(':').map(Number);
    const [endH, endM] = end.split(':').map(Number);
    if (isNaN(startH) || isNaN(endH)) return 8;
    let diffMinutes = (endH * 60 + (endM || 0)) - (startH * 60 + (startM || 0));
    if (diffMinutes <= 0) {
      // Overnight shift e.g. 22:00 to 06:00
      diffMinutes += 24 * 60;
    }
    const hours = Math.round((diffMinutes / 60) * 10) / 10;
    return hours > 0 ? hours : 8;
  };

  const handleShiftPresetChange = (preset: string) => {
    setLogShiftType(preset);
    let start = '08:00';
    let end = '16:00';
    let hours = 8;

    if (preset === 'Shift Pagi') {
      start = '07:00';
      end = '15:00';
      hours = 8;
    } else if (preset === 'Shift Siang / Sore') {
      start = '14:00';
      end = '22:00';
      hours = 8;
    } else if (preset === 'Shift Malam / Jaga Kolam') {
      start = '22:00';
      end = '06:00';
      hours = 8;
    } else if (preset === 'Piket Khusus') {
      start = '08:00';
      end = '14:00';
      hours = 6;
    } else if (preset === 'Shift Reguler') {
      start = '08:00';
      end = '16:00';
      hours = 8;
    }

    setLogShiftStart(start);
    setLogShiftEnd(end);
    setLogHours(hours);
  };

  const handleShiftTimeChange = (newStart: string, newEnd: string) => {
    setLogShiftStart(newStart);
    setLogShiftEnd(newEnd);
    const calculated = calculateHoursFromTimes(newStart, newEnd);
    setLogHours(calculated);
  };

  const handleOpenLogModal = (existingLog?: DailyWorkLog) => {
    if (existingLog) {
      setEditingLogId(existingLog.id);
      setLogDate(existingLog.date);
      setLogShiftType(existingLog.shiftType || 'Shift Reguler');
      setLogShiftStart(existingLog.shiftStartTime || '08:00');
      setLogShiftEnd(existingLog.shiftEndTime || '16:00');
      setLogActivity(existingLog.activity);
      setLogHours(existingLog.durationHours || 8);
      setLogImageUrl(existingLog.imageUrl || '');
    } else {
      setEditingLogId(null);
      setLogDate(new Date().toISOString().slice(0, 10));
      setLogShiftType('Shift Reguler');
      setLogShiftStart('08:00');
      setLogShiftEnd('16:00');
      setLogActivity('');
      setLogHours(8);
      setLogImageUrl('');
    }
    setShowLogModal(true);
  };

  const handleLogFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogImageUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleLogDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleLogDragLeave = () => {
    setIsDragOver(false);
  };

  const handleLogDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogImageUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmitLog = (e: React.FormEvent) => {
    e.preventDefault();
    if (!logActivity || logHours <= 0) return;

    const formattedShiftHours = `${logShiftStart} - ${logShiftEnd}`;

    if (editingLogId) {
      const existing = workLogs.find(l => l.id === editingLogId);
      if (existing) {
        updateWorkLog({
          ...existing,
          date: logDate,
          shiftType: logShiftType,
          shiftStartTime: logShiftStart,
          shiftEndTime: logShiftEnd,
          shiftHours: formattedShiftHours,
          activity: logActivity,
          durationHours: Number(logHours),
          imageUrl: logImageUrl || undefined,
        });
      }
    } else {
      addWorkLog({
        employeeName: currentUser.name,
        role: currentUser.role,
        date: logDate,
        shiftType: logShiftType,
        shiftStartTime: logShiftStart,
        shiftEndTime: logShiftEnd,
        shiftHours: formattedShiftHours,
        activity: logActivity,
        durationHours: Number(logHours),
        status: 'Diajukan', // Submitted for review
        imageUrl: logImageUrl || undefined,
      });
    }

    setShowLogModal(false);
  };

  // Handlers - Review Worklogs
  const handleOpenReviewModal = (log: DailyWorkLog) => {
    setSelectedLogForReview(log);
    setReviewStatus('Disetujui');
    setReviewFeedback('');
    setShowReviewModal(true);
  };

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLogForReview) return;

    updateWorkLog({
      ...selectedLogForReview,
      status: reviewStatus,
      feedback: reviewFeedback,
      approvedBy: `${currentUser.name} (${currentUser.role})`
    });

    setShowReviewModal(false);
  };

  // Handlers - Production Records
  const handleOpenProdModal = (record: ProductionRecord | null = null) => {
    if (record) {
      setEditingProd(record);
      setProdPoolId(record.poolId);
      setProdFishName(record.fishName);
      setProdQtyPlanted(record.quantityPlanted);
      setProdQtyHarvested(record.quantityHarvested);
      setProdStartDate(record.startDate);
      setProdHarvestDate(record.harvestDate);
      setProdLeader(record.pokjaLeader);
      setProdRecordedBy(record.recordedBy || '');
      setProdNotes(record.notes || '');
    } else {
      setEditingProd(null);
      setProdPoolId('');
      setProdFishName('Nila Merah Prima');
      setProdQtyPlanted(20000);
      setProdQtyHarvested(18000);
      setProdStartDate(new Date().toISOString().slice(0, 10));
      setProdHarvestDate(new Date().toISOString().slice(0, 10));
      setProdLeader(currentUser.name);
      setProdRecordedBy(currentUser.name);
      setProdNotes('');
    }
    setShowProdModal(true);
  };

  const handleSubmitProd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prodPoolId || !prodFishName || prodQtyPlanted <= 0 || prodQtyHarvested < 0) return;

    // Calculate survival rate percentage
    const sr = Number(((prodQtyHarvested / prodQtyPlanted) * 100).toFixed(1));

    const prodData = {
      poolId: prodPoolId,
      fishName: prodFishName,
      quantityPlanted: Number(prodQtyPlanted),
      quantityHarvested: Number(prodQtyHarvested),
      survivalRate: sr,
      startDate: prodStartDate,
      harvestDate: prodHarvestDate,
      pokjaLeader: prodLeader || currentUser.name,
      recordedBy: prodRecordedBy || currentUser.name,
      notes: prodNotes,
    };

    if (editingProd) {
      updateProductionRecord({
        ...prodData,
        id: editingProd.id,
      });
    } else {
      addProductionRecord(prodData);
    }

    setShowProdModal(false);
  };

  // Handlers - Budidaya Cycles
  const handleOpenCycleModal = (cycle: BudidayaCycle | null = null) => {
    if (cycle) {
      setSelectedCycleForEdit(cycle);
      setCycleName(cycle.name);
      setCycleCommodity(cycle.commodity);
      setCycleStartDate(cycle.startDate);
      setCycleEndDate(cycle.endDate || '');
      setCycleStatus(cycle.status);
      setCycleNotes(cycle.notes || '');
    } else {
      setSelectedCycleForEdit(null);
      setCycleName('');
      setCycleCommodity('Nila Merah');
      setCycleStartDate(new Date().toISOString().slice(0, 10));
      setCycleEndDate('');
      setCycleStatus('Aktif');
      setCycleNotes('');
    }
    setShowCycleModal(true);
  };

  const handleSubmitCycle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cycleName || !cycleCommodity) return;

    const cycleData = {
      name: cycleName,
      commodity: cycleCommodity,
      startDate: cycleStartDate,
      endDate: cycleEndDate || undefined,
      status: cycleStatus,
      notes: cycleNotes || undefined
    };

    if (selectedCycleForEdit) {
      updateBudidayaCycle({
        ...cycleData,
        id: selectedCycleForEdit.id
      });
    } else {
      addBudidayaCycle(cycleData);
    }
    setShowCycleModal(false);
  };

  // Handlers - Budidaya Transactions (Data Utama)
  const handleVerifyPokja = (trans: BudidayaTransaction) => {
    updateBudidayaTransaction({
      ...trans,
      pokjaStatus: 'Terverifikasi',
      verifiedByPokja: `${currentUser.name} (Ketua Tim Pokja)`
    });
  };

  const handleAcknowledgeKasubbag = (trans: BudidayaTransaction) => {
    updateBudidayaTransaction({
      ...trans,
      kasubbagStatus: 'Diketahui',
      acknowledgedByKasubbag: `${currentUser.name} (Kasubbag TU)`
    });
  };

  const handleApproveKepala = (trans: BudidayaTransaction) => {
    updateBudidayaTransaction({
      ...trans,
      kepalaStatus: 'Disetujui',
      approvedByKepalaUPTD: `${currentUser.name} (Kepala UPTD)`
    });
  };

  const handleOpenBudidayaTransModal = (trans: BudidayaTransaction | null = null) => {
    if (trans) {
      setSelectedBudidayaTransForEdit(trans);
      const cycle = budidayaCycles.find(c => c.id === trans.cycleId);
      setBtCycleId(cycle ? cycle.name : trans.cycleId);
      setBtDate(trans.date);
      setBtItemType(trans.itemType);
      setBtItemName(trans.itemName);
      setBtVolume(trans.volume);
      setBtUnit(trans.unit);
      setBtUnitPrice(trans.unitPrice);
      setBtNotes(trans.notes || '');
      setBtTechnicianName(trans.technicianName || currentUser.name);
      setBtPokjaStatus(trans.pokjaStatus || 'Pending');
      setBtVerifiedByPokja(trans.verifiedByPokja || '');
      setBtKasubbagStatus(trans.kasubbagStatus || 'Pending');
      setBtAcknowledgedByKasubbag(trans.acknowledgedByKasubbag || '');
      setBtKepalaStatus(trans.kepalaStatus || 'Pending');
      setBtApprovedByKepalaUPTD(trans.approvedByKepalaUPTD || '');
    } else {
      setSelectedBudidayaTransForEdit(null);
      // Default to first active cycle's name, if any
      const firstActiveCycle = budidayaCycles.find(c => c.status === 'Aktif') || budidayaCycles[0];
      setBtCycleId(firstActiveCycle ? firstActiveCycle.name : '');
      setBtDate(new Date().toISOString().slice(0, 10));
      setBtItemType('benih');
      setBtItemName('');
      setBtVolume(1);
      setBtUnit('kg');
      setBtUnitPrice(0);
      setBtNotes('');
      setBtTechnicianName(currentUser.role === 'Teknisi' || currentUser.role === 'Staf' ? `${currentUser.name} (Teknisi)` : 'Bambang Haryanto, S.St (Teknisi)');
      setBtPokjaStatus('Pending');
      setBtVerifiedByPokja('');
      setBtKasubbagStatus('Pending');
      setBtAcknowledgedByKasubbag('');
      setBtKepalaStatus('Pending');
      setBtApprovedByKepalaUPTD('');
    }
    setShowBudidayaTransModal(true);
  };

  const handleSubmitBudidayaTrans = (e: React.FormEvent) => {
    e.preventDefault();
    if (!btCycleId || !btItemName || btVolume <= 0 || btUnitPrice < 0) return;

    // Resolve or create cycle automatically
    const trimmedCycleName = btCycleId.trim();
    const existingCycle = budidayaCycles.find(c => c.name.trim().toLowerCase() === trimmedCycleName.toLowerCase());

    let targetCycleId = '';
    if (existingCycle) {
      targetCycleId = existingCycle.id;
    } else {
      // Create new cycle with the typed name
      const newCycleId = `cycle-${Date.now()}`;
      addBudidayaCycle({
        id: newCycleId,
        name: trimmedCycleName,
        commodity: 'Air Payau/Laut',
        startDate: btDate,
        status: 'Aktif',
        notes: 'Dibuat otomatis dari input transaksi.'
      });
      targetCycleId = newCycleId;
    }

    const transData = {
      cycleId: targetCycleId,
      date: btDate,
      itemType: btItemType,
      itemName: btItemName,
      volume: Number(btVolume),
      unit: btUnit,
      unitPrice: Number(btUnitPrice),
      totalPrice: Number(btVolume) * Number(btUnitPrice),
      notes: btNotes || undefined,
      technicianName: btTechnicianName || `${currentUser.name} (Teknisi)`,
      pokjaStatus: btPokjaStatus,
      verifiedByPokja: btVerifiedByPokja || (btPokjaStatus === 'Terverifikasi' ? 'Irwan Saputra (Ketua Tim Pokja)' : undefined),
      kasubbagStatus: btKasubbagStatus,
      acknowledgedByKasubbag: btAcknowledgedByKasubbag || (btKasubbagStatus === 'Diketahui' ? 'H. Marzuki, S.Pi (Kasubbag TU)' : undefined),
      kepalaStatus: btKepalaStatus,
      approvedByKepalaUPTD: btApprovedByKepalaUPTD || (btKepalaStatus === 'Disetujui' ? 'Dr. Ir. H. Ahmad, M.Si (Kepala UPTD)' : undefined)
    };

    if (selectedBudidayaTransForEdit) {
      updateBudidayaTransaction({
        ...transData,
        id: selectedBudidayaTransForEdit.id
      });
    } else {
      addBudidayaTransaction(transData);
    }
    setShowBudidayaTransModal(false);
  };

  // Handlers - Employees
  const handleOpenEmployeeModal = (emp: Employee | null = null) => {
    if (emp) {
      setEditingEmployee(emp);
      setEmpNip(emp.nip);
      setEmpName(emp.name);
      setEmpRole(emp.role);
      setEmpPosition(emp.position);
      setEmpEmail(emp.email);
      setEmpPhone(emp.phone);
      setEmpStatus(emp.status);
      setEmpPokja(emp.pokja || '');
      setEmpDivision(emp.division || '');
      setEmpAvatar(emp.avatar || '');
      setEmpUsername(emp.username || '');
      setEmpPassword(emp.password || '12345');
    } else {
      setEditingEmployee(null);
      setEmpNip('');
      setEmpName('');
      setEmpRole('Staf');
      setEmpPosition('');
      setEmpEmail('');
      setEmpPhone('');
      setEmpStatus('Aktif');
      setEmpPokja('');
      setEmpDivision('');
      setEmpAvatar('');
      setEmpUsername('');
      setEmpPassword('');
    }
    setShowEmployeeModal(true);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          setEmpAvatar(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          setEmpAvatar(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmitEmployee = (e: React.FormEvent) => {
    e.preventDefault();
    if (!empName || !empPosition) return;

    const finalUsername = empUsername.trim().toLowerCase() || generateDefaultUsername(empName);
    const finalPassword = empPassword.trim() || '12345';

    const empData = {
      nip: empNip || '-',
      name: empName,
      role: empRole,
      position: empPosition,
      email: empEmail || '-',
      phone: empPhone || '-',
      status: empStatus,
      pokja: empPokja || undefined,
      division: empDivision || undefined,
      avatar: empAvatar || `https://images.unsplash.com/photo-${1500000000000 + Math.floor(Math.random() * 999999)}?w=150&auto=format&fit=crop&q=60`,
      username: finalUsername,
      password: finalPassword,
    };

    if (editingEmployee) {
      updateEmployee({
        ...empData,
        id: editingEmployee.id,
      });
    } else {
      addEmployee(empData);
    }

    setShowEmployeeModal(false);
  };

  const isValidator = ['Kepala UPTD', 'Kasubbag TU'].includes(currentUser.role);
  const isPokjaOrHigher = ['Kepala UPTD', 'Kasubbag TU', 'Ketua Tim Pokja'].includes(currentUser.role);
  const isEmployee = currentUser.role !== 'Publik';
  const [selectedMonth, setSelectedMonth] = useState(() => new Date().toISOString().slice(0, 7));
  const [selectedEmployeeName, setSelectedEmployeeName] = useState(() => isValidator ? 'all' : currentUser.name);
  const [selectedShiftFilter, setSelectedShiftFilter] = useState('all');
  const [showPrintModal, setShowPrintModal] = useState(false);

  const uniqueEmployeeNames = Array.from(new Set([
    ...employees.map(emp => emp.name),
    ...workLogs.map(log => log.employeeName)
  ])).sort();

  const filteredWorkLogs = workLogs.filter((log) => {
    const matchesMonth = log.date.startsWith(selectedMonth);
    const matchesEmployee = selectedEmployeeName === 'all' || log.employeeName === selectedEmployeeName;
    const matchesShift = selectedShiftFilter === 'all' || (log.shiftType || 'Shift Reguler') === selectedShiftFilter;
    return matchesMonth && matchesEmployee && matchesShift;
  });

  const formatMonthYearStr = (monthStr: string) => {
    if (!monthStr) return '';
    const [year, month] = monthStr.split('-');
    const monthNames = [
      'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
      'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
    ];
    const monthIndex = parseInt(month, 10) - 1;
    return `${monthNames[monthIndex] || month} ${year}`;
  };

  const handleDownloadWord = () => {
    const title = `Laporan_Kinerja_${selectedEmployeeName === 'all' ? 'Semua_Karyawan' : selectedEmployeeName.replace(/\s+/g, '_')}_${selectedMonth}`;
    
    const employeePosition = selectedEmployeeName === 'all'
      ? 'Seluruh Staf & Teknisi'
      : (() => {
          const empObj = employees?.find((e) => e.name === selectedEmployeeName);
          if (empObj) return empObj.position || empObj.role;
          const logObj = workLogs.find((l) => l.employeeName === selectedEmployeeName);
          return logObj ? logObj.role : 'Pegawai';
        })();

    const employeeDivision = selectedEmployeeName === 'all'
      ? '-'
      : (() => {
          const empObj = employees?.find((e) => e.name === selectedEmployeeName);
          return empObj?.division || '-';
        })();

    const totalLogs = filteredWorkLogs.length;
    const totalHours = filteredWorkLogs.reduce((acc, curr) => acc + curr.durationHours, 0);

    const tableRows = filteredWorkLogs
      .sort((a, b) => a.date.localeCompare(b.date))
      .map((log, index) => {
        let imgHtml = '<span style="color: #94a3b8; font-style: italic; font-size: 9px;">Tidak ada foto</span>';
        if (log.imageUrl) {
          imgHtml = `<img src="${log.imageUrl}" width="140" height="100" style="border: 1px solid #e2e8f0; border-radius: 4px; object-fit: cover;" alt="Foto Kegiatan" />`;
        }

        return `
          <tr style="page-break-inside: avoid;">
            <td style="border: 1px solid #cbd5e1; padding: 8px; text-align: center; font-size: 10px;">${index + 1}</td>
            <td style="border: 1px solid #cbd5e1; padding: 8px; text-align: center; font-weight: bold; color: #1d4ed8; font-size: 10px;">${getIndonesianDayName(log.date)}</td>
            <td style="border: 1px solid #cbd5e1; padding: 8px; font-family: 'Courier New', monospace; font-size: 10px; text-align: center;">${log.date}</td>
            ${selectedEmployeeName === 'all' ? `<td style="border: 1px solid #cbd5e1; padding: 8px; font-weight: bold; font-size: 10px;">${log.employeeName}<br/><span style="font-size: 8px; font-weight: normal; color: #64748b;">(${log.role})</span></td>` : ''}
            <td style="border: 1px solid #cbd5e1; padding: 8px; text-align: center; font-size: 10px;">
              <div style="font-weight: bold; color: #1d4ed8;">${log.shiftType || 'Shift Reguler'}</div>
              <div style="font-family: 'Courier New', monospace; font-size: 9px; color: #475569;">${log.shiftHours || '-'}</div>
            </td>
            <td style="border: 1px solid #cbd5e1; padding: 8px; font-style: italic; font-size: 10px; line-height: 1.4;">
              "${log.activity}"
              ${log.feedback ? `<div style="margin-top: 4px; font-size: 8px; color: #64748b; font-style: normal; border-top: 1px dashed #e2e8f0; padding-top: 2px;">Catatan: ${log.feedback}</div>` : ''}
            </td>
            <td style="border: 1px solid #cbd5e1; padding: 8px; text-align: center; font-weight: bold; font-size: 10px;">${log.durationHours} Jam</td>
            <td style="border: 1px solid #cbd5e1; padding: 8px; text-align: center; font-size: 10px;">${imgHtml}</td>
            <td style="border: 1px solid #cbd5e1; padding: 8px; text-align: center; font-weight: bold; font-size: 10px;">
              <span style="color: ${log.status === 'Disetujui' ? '#047857' : '#b45309'}; padding: 2px 6px; border-radius: 9999px;">
                ${log.status}
              </span>
              ${log.approvedBy ? `<div style="font-size: 8px; font-weight: normal; color: #64748b; margin-top: 4px;">Oleh: ${log.approvedBy.split(' ')[0]}</div>` : ''}
            </td>
          </tr>
        `;
      }).join('');

    const todayStr = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });

    // Generate Lampiran HTML for Word
    const logsWithImages = filteredWorkLogs.filter(log => log.imageUrl);
    let lampiranHtml = '';
    if (logsWithImages.length > 0) {
      const lampiranRows = logsWithImages
        .sort((a, b) => a.date.localeCompare(b.date))
        .map((log) => {
          const empObj = employees?.find((e) => e.name === log.employeeName);
          const position = empObj?.position || log.role || 'Pegawai';
          const division = empObj?.division || '-';

          return `
            <div style="border: 1px solid #cbd5e1; padding: 12px; margin-bottom: 15px; background-color: #f8fafc; page-break-inside: avoid; border-radius: 6px;">
              <table style="width: 100%; border-collapse: collapse; margin-bottom: 8px; border: none;">
                <tr>
                  <td style="font-family: monospace; font-weight: bold; color: #2563eb; font-size: 10px; border: none; padding: 0;">Hari &amp; Tanggal: ${getIndonesianDayName(log.date)}, ${log.date}</td>
                  <td style="text-align: right; color: #64748b; font-size: 10px; border: none; padding: 0;">${log.shiftType || 'Shift Reguler'} (${log.shiftHours || `${log.durationHours} Jam`})</td>
                </tr>
              </table>
              <div style="text-align: center; margin-bottom: 8px;">
                <img src="${log.imageUrl}" width="240" height="180" style="border: 1px solid #cbd5e1; border-radius: 4px; object-fit: cover;" alt="Foto Kegiatan" />
              </div>
              <div style="font-size: 10px; line-height: 1.4;">
                <span style="color: #64748b;">Pegawai:</span> <strong>${log.employeeName}</strong><br/>
                <span style="color: #64748b;">Jabatan:</span> <strong>${position}</strong><br/>
                <span style="color: #64748b;">Divisi:</span> <strong>${division}</strong><br/>
                <span style="color: #64748b;">Shift &amp; Jam:</span> <strong style="color: #1d4ed8;">${log.shiftType || 'Shift Reguler'} (${log.shiftHours || `${log.durationHours} Jam`})</strong><br/>
                <span style="color: #64748b;">Aktivitas:</span> <em style="color: #334155;">"${log.activity}"</em>
              </div>
            </div>
          `;
        }).join('');

      lampiranHtml = `
        <div style="page-break-before: always; margin-top: 30px;">
          <h4 style="text-align: center; text-transform: uppercase; font-size: 11px; font-weight: bold; margin-bottom: 15px;">
            LAMPIRAN: DOKUMENTASI FOTO KEGIATAN KINERJA HARIAN PEGAWAI
          </h4>
          <p style="text-align: center; font-size: 10px; color: #64748b; margin-bottom: 20px; font-style: italic;">
            Dokumentasi foto kegiatan harian pegawai sesuai nama, jabatan dan divisi pada periode ${formatMonthYearStr(selectedMonth)}
          </p>
          <div style="width: 100%;">
            ${lampiranRows}
          </div>
        </div>
      `;
    }

    const htmlContent = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">
      <head>
        <meta charset="utf-8">
        <title>${title}</title>
        <style>
          @page {
            size: A4;
            margin: 1.5cm 1.5cm 1.5cm 1.5cm;
          }
          body {
            font-family: Arial, sans-serif;
            color: #1e293b;
            line-height: 1.5;
          }
          .header {
            text-align: center;
            border-bottom: 3px double #1e293b;
            padding-bottom: 10px;
            margin-bottom: 20px;
          }
          .header h4 {
            margin: 0;
            font-size: 11px;
            text-transform: uppercase;
            letter-spacing: 1px;
            color: #475569;
          }
          .header h3 {
            margin: 3px 0 0 0;
            font-size: 13px;
            text-transform: uppercase;
            letter-spacing: 2px;
            color: #0f172a;
          }
          .header h2 {
            margin: 3px 0 0 0;
            font-size: 14px;
            text-transform: uppercase;
            color: #2563eb;
          }
          .header p {
            margin: 5px 0 0 0;
            font-size: 9px;
            font-style: italic;
            color: #64748b;
          }
          .title {
            text-align: center;
            margin-bottom: 20px;
          }
          .title h3 {
            margin: 0;
            font-size: 13px;
            text-decoration: underline;
            text-transform: uppercase;
            color: #0f172a;
          }
          .title p {
            margin: 5px 0 0 0;
            font-size: 10px;
            color: #64748b;
          }
          .metadata-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 20px;
            background-color: #f8fafc;
            border: 1px solid #e2e8f0;
          }
          .metadata-table td {
            padding: 8px 12px;
            font-size: 10px;
          }
          .main-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 30px;
          }
          .main-table th {
            background-color: #f1f5f9;
            border: 1px solid #cbd5e1;
            padding: 8px;
            font-weight: bold;
            font-size: 10px;
            text-align: left;
          }
          .signatures-grid {
            width: 100%;
            margin-top: 30px;
            border: none;
          }
          .signatures-grid td {
            border: none;
            font-size: 10px;
            width: 50%;
          }
        </style>
      </head>
      <body>
        <div class="header">
          <h4>Pemerintah Kabupaten Kotabaru</h4>
          <h3>Dinas Perikanan</h3>
          <h2>UPTD. Balai Benih Kesehatan Ikan</h2>
          <p>Alamat: Jl. raya Berangas Km 11 Desa Gedambaan Kec.Pulaulaut Sigam.</p>
        </div>

        <div class="title">
          <h3>LAPORAN BULANAN KINERJA HARIAN PEGAWAI</h3>
          <p>Periode Bulan: <strong>${formatMonthYearStr(selectedMonth)}</strong></p>
        </div>

        <table class="metadata-table">
          <tr>
            <td style="width: 50%; vertical-align: middle;">
              <span style="color: #64748b;">Nama Pegawai:</span> <strong>${selectedEmployeeName === 'all' ? 'Semua Pegawai UPTD' : selectedEmployeeName}</strong><br/>
              <span style="color: #64748b;">Jabatan/Peran:</span> <strong>${employeePosition}</strong><br/>
              <span style="color: #64748b;">Divisi:</span> <strong>${employeeDivision}</strong>
            </td>
            <td style="width: 50%; text-align: right; vertical-align: middle;">
              <span style="color: #64748b;">Total Laporan:</span> <strong>${totalLogs} Hari Kerja</strong><br/>
              <span style="color: #64748b;">Total Durasi Jam:</span> <strong style="color: #059669;">${totalHours} Jam Kerja</strong>
            </td>
          </tr>
        </table>

        <table class="main-table">
          <thead>
            <tr>
              <th style="text-align: center; width: 4%; border: 1px solid #cbd5e1; padding: 8px; font-weight: bold; font-size: 10px; background-color: #f1f5f9;">No</th>
              <th style="width: 9%; border: 1px solid #cbd5e1; padding: 8px; font-weight: bold; font-size: 10px; background-color: #f1f5f9; text-align: center;">Hari</th>
              <th style="width: 10%; border: 1px solid #cbd5e1; padding: 8px; font-weight: bold; font-size: 10px; background-color: #f1f5f9; text-align: center;">Tanggal</th>
              ${selectedEmployeeName === 'all' ? '<th style="width: 14%; border: 1px solid #cbd5e1; padding: 8px; font-weight: bold; font-size: 10px; background-color: #f1f5f9;">Pegawai (Peran)</th>' : ''}
              <th style="text-align: center; width: 14%; border: 1px solid #cbd5e1; padding: 8px; font-weight: bold; font-size: 10px; background-color: #f1f5f9;">Shift &amp; Jam</th>
              <th style="width: 25%; border: 1px solid #cbd5e1; padding: 8px; font-weight: bold; font-size: 10px; background-color: #f1f5f9;">Aktivitas &amp; Kegiatan Kerja</th>
              <th style="text-align: center; width: 7%; border: 1px solid #cbd5e1; padding: 8px; font-weight: bold; font-size: 10px; background-color: #f1f5f9;">Durasi</th>
              <th style="text-align: center; width: 12%; border: 1px solid #cbd5e1; padding: 8px; font-weight: bold; font-size: 10px; background-color: #f1f5f9;">Foto Kegiatan</th>
              <th style="text-align: center; width: 9%; border: 1px solid #cbd5e1; padding: 8px; font-weight: bold; font-size: 10px; background-color: #f1f5f9;">Status</th>
            </tr>
          </thead>
          <tbody>
            ${tableRows}
          </tbody>
        </table>

        <table class="signatures-grid">
          <tr>
            <td style="text-align: left; vertical-align: top;">
              <p style="margin: 0 0 50px 0; color: #475569;">Disetujui Oleh,</p>
              <p style="margin: 0; font-weight: bold;">Kepala UPTD. BBKI</p>
              <div style="height: 40px;"></div>
              <p style="margin: 0; font-weight: bold; text-decoration: underline;">Susi Aengraini, S.Pi, M.Pi.</p>
              <p style="margin: 0; color: #64748b; font-family: monospace; font-size: 9px;">NIP. 197605042011012003</p>
            </td>
            <td style="text-align: right; vertical-align: top;">
              <p style="margin: 0 0 50px 0; color: #475569;">Kotabaru, ${todayStr}</p>
              <p style="margin: 0; font-weight: bold;">Pegawai,</p>
              <div style="height: 40px;"></div>
              <p style="margin: 0; font-weight: bold; text-decoration: underline;">${selectedEmployeeName === 'all' ? currentUser.name : selectedEmployeeName}</p>
              <p style="margin: 0; color: #64748b; font-size: 9px;">
                ${selectedEmployeeName === 'all'
                  ? 'Pegawai UPTD'
                  : (() => {
                      const empObj = employees?.find((e) => e.name === selectedEmployeeName);
                      return empObj ? empObj.position : 'Pegawai UPTD BBKI';
                    })()}
              </p>
            </td>
          </tr>
        </table>

        ${lampiranHtml}
      </body>
      </html>
    `;

    const blob = new Blob(['\ufeff' + htmlContent], { type: 'application/msword;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `${title}.doc`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div id="manajemen-internal-view" className="space-y-6">
      {/* Sub-Tab Navigation Header */}
      <div className="flex border-b border-slate-100 dark:border-slate-800 flex-wrap">
        <button
          id="tab-internal-worklogs"
          className={`px-5 py-3 text-xs font-bold transition-all border-b-2 flex items-center gap-2 ${
            activeSubTab === 'worklogs'
              ? 'border-blue-600 text-blue-600 dark:border-blue-400 dark:text-blue-400'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
          onClick={() => setActiveSubTab('worklogs')}
        >
          <User className="h-4.5 w-4.5" />
          <span>Laporan Kinerja Harian Karyawan</span>
        </button>
        <button
          id="tab-internal-production"
          className={`px-5 py-3 text-xs font-bold transition-all border-b-2 flex items-center gap-2 ${
            activeSubTab === 'production'
              ? 'border-blue-600 text-blue-600 dark:border-blue-400 dark:text-blue-400'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
          onClick={() => setActiveSubTab('production')}
        >
          <Layers className="h-4.5 w-4.5" />
          <span>Manajemen Kolam &amp; Produksi Panen</span>
        </button>
        <button
          id="tab-internal-employees"
          className={`px-5 py-3 text-xs font-bold transition-all border-b-2 flex items-center gap-2 ${
            activeSubTab === 'employees'
              ? 'border-blue-600 text-blue-600 dark:border-blue-400 dark:text-blue-400'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
          onClick={() => setActiveSubTab('employees')}
        >
          <Users className="h-4.5 w-4.5" />
          <span>Data Karyawan UPTD</span>
        </button>
        <button
          id="tab-internal-budidaya"
          className={`px-5 py-3 text-xs font-bold transition-all border-b-2 flex items-center gap-2 ${
            activeSubTab === 'budidaya'
              ? 'border-blue-600 text-blue-600 dark:border-blue-400 dark:text-blue-400'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
          onClick={() => setActiveSubTab('budidaya')}
        >
          <Activity className="h-4.5 w-4.5 text-emerald-600 dark:text-emerald-400" />
          <span>Input Data Operasional Budidaya</span>
        </button>
        {isRestrictedAuthorized && (
          <button
            id="tab-internal-secretariat"
            className={`px-5 py-3 text-xs font-bold transition-all border-b-2 flex items-center gap-2 ${
              activeSubTab === 'secretariat'
                ? 'border-blue-600 text-blue-600 dark:border-blue-400 dark:text-blue-400'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
            onClick={() => setActiveSubTab('secretariat')}
          >
            <FileText className="h-4.5 w-4.5 text-amber-600 dark:text-amber-400" />
            <span>Laporan Administrasi Kesekretariatan</span>
          </button>
        )}
        {isRestrictedAuthorized && (
          <button
            id="tab-internal-spj"
            className={`px-5 py-3 text-xs font-bold transition-all border-b-2 flex items-center gap-2 ${
              activeSubTab === 'spj'
                ? 'border-blue-600 text-blue-600 dark:border-blue-400 dark:text-blue-400'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
            onClick={() => setActiveSubTab('spj')}
          >
            <Receipt className="h-4.5 w-4.5 text-indigo-600 dark:text-indigo-400" />
            <span>Laporan SPJ Sub Kegiatan</span>
          </button>
        )}
      </div>

      {/* MODULE 1: Daily Performance Logs */}
      {activeSubTab === 'worklogs' && (
        <div className="space-y-4 animate-fade-in">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-base font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                <FolderLock className="h-5 w-5 text-blue-600" />
                Sistem Input Kinerja Harian
              </h3>
              <p className="text-xs text-slate-400">
                Pencatatan tugas dan aktivitas harian staf/teknisi. Menghitung durasi jam kerja harian balai benih.
              </p>
            </div>
            {isEmployee && (
              <button
                id="add-worklog-btn"
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-blue-700 shadow-sm"
                onClick={handleOpenLogModal}
              >
                <Plus className="h-4 w-4" />
                <span>Input Kinerja Hari Ini</span>
              </button>
            )}
          </div>

          {/* Export & Print Control Panel */}
          <div className="bg-slate-50 dark:bg-slate-900/40 p-4 rounded-xl border border-slate-100 dark:border-slate-800/80 space-y-3">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <span className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <FileText className="h-4 w-4 text-blue-500" />
                Filter &amp; Cetak Laporan Kinerja Bulanan
              </span>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setShowPrintModal(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 shadow-xs cursor-pointer transition-colors"
                >
                  <Printer className="h-3.5 w-3.5" />
                  <span>Pratinjau &amp; Cetak PDF</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadWord}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-blue-700 shadow-xs cursor-pointer transition-colors"
                  disabled={filteredWorkLogs.length === 0}
                  title={filteredWorkLogs.length === 0 ? "Tidak ada data untuk bulan ini" : "Unduh laporan berformat Word lengkap dengan foto"}
                >
                  <FileText className="h-3.5 w-3.5" />
                  <span>Download Word (.doc)</span>
                </button>
              </div>
            </div>

            <div className="grid gap-3 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label className="mb-1 block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Pilih Bulan</label>
                <input
                  type="month"
                  className="w-full rounded-lg border border-slate-200 bg-white p-2 text-xs font-bold dark:border-slate-800 dark:bg-slate-900 focus:ring-1 focus:ring-blue-500 outline-hidden"
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(e.target.value)}
                />
              </div>

              <div>
                <label className="mb-1 block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Pilih Pegawai / Karyawan</label>
                {isValidator ? (
                  <select
                    className="w-full rounded-lg border border-slate-200 bg-white p-2 text-xs font-bold dark:border-slate-800 dark:bg-slate-900 focus:ring-1 focus:ring-blue-500 outline-hidden"
                    value={selectedEmployeeName}
                    onChange={(e) => setSelectedEmployeeName(e.target.value)}
                  >
                    <option value="all">Semua Pegawai ({uniqueEmployeeNames.length})</option>
                    {uniqueEmployeeNames.map((name) => (
                      <option key={name} value={name}>
                        {name}
                      </option>
                    ))}
                  </select>
                ) : (
                  <div className="w-full rounded-lg border border-slate-200 bg-slate-100 p-2 text-xs font-bold dark:border-slate-800 dark:bg-slate-950 text-slate-500 cursor-not-allowed">
                    {currentUser.name} (Hanya Anda)
                  </div>
                )}
              </div>

              <div>
                <label className="mb-1 block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Filter Shift Kerja</label>
                <select
                  className="w-full rounded-lg border border-slate-200 bg-white p-2 text-xs font-bold dark:border-slate-800 dark:bg-slate-900 focus:ring-1 focus:ring-blue-500 outline-hidden"
                  value={selectedShiftFilter}
                  onChange={(e) => setSelectedShiftFilter(e.target.value)}
                >
                  <option value="all">Semua Shift</option>
                  <option value="Shift Reguler">Shift Reguler</option>
                  <option value="Shift Pagi">Shift Pagi</option>
                  <option value="Shift Siang / Sore">Shift Siang / Sore</option>
                  <option value="Shift Malam / Jaga Kolam">Shift Malam / Jaga Kolam</option>
                  <option value="Piket Khusus">Piket Khusus</option>
                  <option value="Kustom / Jam Fleksibel">Kustom / Jam Fleksibel</option>
                </select>
              </div>

              <div className="flex items-end pb-0.5">
                <span className="text-[11px] text-slate-500">
                  Ditemukan: <strong className="text-slate-800 dark:text-slate-200">{filteredWorkLogs.length}</strong> laporan kinerja pada periode ini.
                </span>
              </div>
            </div>
          </div>

          {/* List of worklogs */}
          <div className="grid gap-4 sm:grid-cols-2">
            {filteredWorkLogs.length === 0 ? (
              <div className="col-span-2 py-10 text-center text-slate-400">
                Belum ada pengajuan kinerja harian terdaftar untuk periode / filter ini.
              </div>
            ) : (
              filteredWorkLogs.map((log) => {
                const isOwnLog = log.employeeName === currentUser.name;
                
                // Rules: untuk staf di setujui Kasubbag TU. untuk teknisi di setujui kepala UPTD. BBKI
                const showReviewButton = (() => {
                  if (log.status !== 'Diajukan') return false;
                  if (log.role === 'Staf') {
                    return currentUser.role === 'Kasubbag TU';
                  }
                  if (log.role === 'Teknisi') {
                    return currentUser.role === 'Kepala UPTD';
                  }
                  return isValidator; // fallback
                })();

                const reviewButtonLabel = (() => {
                  if (log.role === 'Staf') return 'Verifikasi Kasubbag TU';
                  if (log.role === 'Teknisi') return 'Verifikasi Kepala UPTD';
                  return 'Verifikasi Kinerja';
                })();

                return (
                  <div
                    key={log.id}
                    className="rounded-xl border border-slate-100 bg-white p-5 shadow-xs flex flex-col justify-between dark:border-slate-800 dark:bg-slate-900"
                  >
                    <div>
                      {/* Header: Employee meta */}
                      <div className="flex items-start justify-between">
                        <div>
                          <h4 className="font-bold text-slate-800 dark:text-slate-200">{log.employeeName}</h4>
                          <p className="text-[10px] text-slate-400">Peran: {log.role} | Durasi: <span className="font-bold text-slate-600 dark:text-slate-300">{log.durationHours} Jam</span></p>
                          
                          {/* Shift and hours tag */}
                          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                            <span className="inline-flex items-center gap-1 rounded-md bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-blue-700 dark:bg-blue-950/40 dark:text-blue-300 border border-blue-100 dark:border-blue-900/40">
                              <Clock className="h-3 w-3 text-blue-500" />
                              <span>{log.shiftType || 'Shift Reguler'}</span>
                              {log.shiftHours && (
                                <span className="font-mono text-[9px] font-semibold text-blue-900 dark:text-blue-200">
                                  ({log.shiftHours})
                                </span>
                              )}
                            </span>
                          </div>

                          {/* Approval Target Badge */}
                          {log.status === 'Diajukan' && (
                            <div className="text-[9px] font-semibold text-amber-600 dark:text-amber-400 mt-1 flex items-center gap-1 bg-amber-500/5 dark:bg-amber-500/10 px-1.5 py-0.5 rounded border border-amber-500/10 w-fit">
                              <Shield className="h-2.5 w-2.5 shrink-0" />
                              <span>
                                Persetujuan: {log.role === 'Staf' ? 'Kasubbag TU' : log.role === 'Teknisi' ? 'Kepala UPTD' : 'Kasubbag TU / Kepala UPTD'}
                              </span>
                            </div>
                          )}
                        </div>
                        <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[9px] font-bold border ${
                          log.status === 'Disetujui'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-100 dark:bg-emerald-950/40 dark:text-emerald-400'
                            : log.status === 'Diajukan'
                            ? 'bg-blue-50 text-blue-700 border-blue-100 dark:bg-blue-950/40 dark:text-blue-400'
                            : 'bg-amber-50 text-amber-700 border-amber-100 dark:bg-amber-950/40 dark:text-amber-400'
                        }`}>
                          {log.status}
                        </span>
                      </div>

                      <div className="border-t border-slate-50 dark:border-slate-800/60 my-3 pt-3" />

                      {/* Log text description */}
                      <div className="space-y-1 text-xs">
                        <strong className="block text-slate-400 text-[10px] font-bold uppercase tracking-wider">Aktivitas Dilaporkan:</strong>
                        <p className="text-slate-600 dark:text-slate-300 leading-relaxed italic">"{log.activity}"</p>
                      </div>

                      {/* Activity Image */}
                      {log.imageUrl && (
                        <div className="mt-3 relative rounded-xl border border-slate-100 dark:border-slate-800 overflow-hidden bg-slate-50 dark:bg-slate-950">
                          <img
                            src={log.imageUrl}
                            alt="Foto Kegiatan"
                            className="w-full h-40 object-cover hover:scale-[1.03] transition-all duration-300"
                            referrerPolicy="no-referrer"
                          />
                          <div className="absolute top-2 left-2 bg-slate-900/65 backdrop-blur-xs text-[9px] font-bold text-white px-2 py-0.5 rounded-md flex items-center gap-1">
                            <Camera className="h-3 w-3 text-blue-400" />
                            <span>Foto Kegiatan</span>
                          </div>
                        </div>
                      )}

                      {/* Validator response */}
                      {log.feedback && (
                        <div className="mt-3 space-y-1 rounded-lg bg-slate-50 p-2.5 dark:bg-slate-900 text-xs text-slate-500">
                          <strong className="block text-slate-600 dark:text-slate-400 text-[10px] font-bold">Catatan Verifikator ({log.approvedBy?.split(' ')[0]}):</strong>
                          <p className="leading-normal">"{log.feedback}"</p>
                        </div>
                      )}
                    </div>

                    {/* Action footer */}
                    <div className="mt-4 pt-3 border-t border-slate-50 dark:border-slate-800 flex items-center justify-between">
                      <span className="font-mono text-[10px] text-slate-500 font-semibold flex items-center gap-1.5 flex-wrap">
                        <Calendar className="h-3.5 w-3.5 text-blue-500" />
                        <span>Hari: <strong className="text-blue-700 dark:text-blue-400 font-bold">{getIndonesianDayName(log.date)}</strong></span>
                        <span className="text-slate-300 dark:text-slate-700">|</span>
                        <span>Tanggal: <strong className="text-slate-700 dark:text-slate-300 font-bold">{log.date}</strong></span>
                        {log.shiftHours && (
                          <>
                            <span className="text-slate-300 dark:text-slate-700">|</span>
                            <span className="flex items-center gap-1 text-slate-600 dark:text-slate-300">
                              <Clock className="h-3 w-3 text-amber-500" />
                              <span>Jam: <strong>{log.shiftHours}</strong></span>
                            </span>
                          </>
                        )}
                      </span>
                      <div className="flex items-center gap-1.5">
                        {showReviewButton && (
                          <button
                            id={`review-log-btn-${log.id}`}
                            className="rounded bg-blue-600 px-3 py-1 text-[10px] font-bold text-white hover:bg-blue-700 flex items-center gap-1 cursor-pointer transition-all"
                            onClick={() => handleOpenReviewModal(log)}
                          >
                            <CheckCircle2 className="h-3 w-3" />
                            <span>{reviewButtonLabel}</span>
                          </button>
                        )}
                        {(isValidator || isOwnLog) && (
                          <div className="flex items-center gap-1">
                            {isOwnLog && log.status !== 'Disetujui' && (
                              <button
                                id={`edit-log-btn-${log.id}`}
                                className="text-blue-600 hover:text-blue-800 p-1 rounded hover:bg-blue-50 dark:hover:bg-blue-950/20 transition-colors"
                                title="Ubah Laporan & Jam Shift"
                                onClick={() => handleOpenLogModal(log)}
                              >
                                <Edit className="h-4 w-4" />
                              </button>
                            )}
                            <button
                              id={`delete-log-btn-${log.id}`}
                              className="text-rose-500 hover:text-rose-700 p-1 rounded hover:bg-rose-50 dark:hover:bg-rose-950/20 transition-colors"
                              title="Hapus Laporan"
                              onClick={() => deleteWorkLog(log.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* MODULE 2: Production Records / Monitor Kolam */}
      {activeSubTab === 'production' && (
        <div className="space-y-4 animate-fade-in">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-base font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                <Layers className="h-5 w-5 text-blue-600" />
                Catatan Produksi &amp; Pembenihan Kolam
              </h3>
              <p className="text-xs text-slate-400">
                Pencatatan bibit tebar dan realisasi hasil panen ikan per kolam budidaya kelompok kerja (Pokja).
              </p>
            </div>
            {isEmployee && (
              <button
                id="add-prod-btn"
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-blue-700 shadow-sm"
                onClick={() => handleOpenProdModal(null)}
              >
                <Plus className="h-4 w-4" />
                <span>Tambah Data Produksi</span>
              </button>
            )}
          </div>

          {/* Table display of production */}
          <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            {/* Control Bar: Month Selector, Pool Filter, Commodity Filter, Download, Print Preview */}
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between border-b border-slate-100 pb-4 mb-4 dark:border-slate-800">
              <div className="flex flex-wrap items-center gap-4">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-slate-400" />
                  <span className="text-xs font-bold text-slate-600 dark:text-slate-300">Pilih Bulan:</span>
                  <input
                    type="month"
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 outline-hidden focus:border-blue-500 focus:ring-1 focus:ring-blue-500 dark:border-slate-700 dark:bg-slate-850 dark:text-slate-200"
                    value={prodReportMonth}
                    onChange={(e) => setProdReportMonth(e.target.value)}
                  />
                </div>

                <div className="flex items-center gap-2">
                  <Filter className="h-4 w-4 text-slate-400" />
                  <span className="text-xs font-bold text-slate-600 dark:text-slate-300">Kolam:</span>
                  <select
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 outline-hidden focus:border-blue-500 focus:ring-1 focus:ring-blue-500 dark:border-slate-700 dark:bg-slate-850 dark:text-slate-200"
                    value={prodFilterPool}
                    onChange={(e) => setProdFilterPool(e.target.value)}
                  >
                    <option value="Semua">Semua Kolam</option>
                    {uniqueProductionPools.map((pool) => (
                      <option key={pool} value={pool}>
                        {pool}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-2">
                  <Filter className="h-4 w-4 text-slate-400" />
                  <span className="text-xs font-bold text-slate-600 dark:text-slate-300">Komoditas:</span>
                  <select
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 outline-hidden focus:border-blue-500 focus:ring-1 focus:ring-blue-500 dark:border-slate-700 dark:bg-slate-850 dark:text-slate-200"
                    value={prodFilterFish}
                    onChange={(e) => setProdFilterFish(e.target.value)}
                  >
                    <option value="Semua">Semua Komoditas</option>
                    {uniqueProductionFish.map((fish) => (
                      <option key={fish} value={fish}>
                        {fish}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 shadow-xs hover:bg-slate-50 transition-all dark:border-slate-700 dark:bg-slate-850 dark:text-slate-200 dark:hover:bg-slate-800"
                  onClick={handleDownloadProdCSV}
                >
                  <FileSpreadsheet className="h-4 w-4 text-emerald-600" />
                  <span>Unduh CSV (Excel)</span>
                </button>

                <button
                  type="button"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white shadow-xs hover:bg-emerald-700 transition-all"
                  onClick={() => setShowProdPrintModal(true)}
                >
                  <Printer className="h-4 w-4" />
                  <span>Pratinjau & Cetak Laporan</span>
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/50 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:border-slate-800 dark:bg-slate-900/40">
                    <th className="px-4 py-3">ID Kolam</th>
                    <th className="px-4 py-3">Komoditas Ikan</th>
                    <th className="px-4 py-3">Bibit Tebar (Ekor)</th>
                    <th className="px-4 py-3">Hasil Panen (Ekor)</th>
                    <th className="px-4 py-3">Survival Rate (SR)</th>
                    <th className="px-4 py-3">Tgl Tebar / Panen</th>
                    <th className="px-4 py-3">Penanggungjawab Pokja</th>
                    <th className="px-4 py-3">Nama Teknisi</th>
                    <th className="px-4 py-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 dark:divide-slate-800/50">
                  {getFilteredProduction().length === 0 ? (
                    <tr>
                      <td colSpan={9} className="py-8 text-center text-slate-400">
                        Tidak ada catatan produksi terdaftar untuk filter periode atau komoditas ini.
                      </td>
                    </tr>
                  ) : (
                    getFilteredProduction().map((p) => {
                      // Color code Survival Rate
                      let srColor = 'text-red-500';
                      if (p.survivalRate >= 80) srColor = 'text-emerald-600 dark:text-emerald-400 font-extrabold';
                      else if (p.survivalRate >= 70) srColor = 'text-blue-600 dark:text-blue-400 font-bold';
                      else if (p.survivalRate >= 60) srColor = 'text-amber-500 font-bold';

                      return (
                        <tr key={p.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/40">
                          <td className="px-4 py-3.5 font-bold text-slate-700 dark:text-slate-300">{p.poolId}</td>
                          <td className="px-4 py-3.5 font-semibold text-blue-600 dark:text-blue-400">{p.fishName}</td>
                          <td className="px-4 py-3.5 font-mono">{p.quantityPlanted.toLocaleString('id-ID')}</td>
                          <td className="px-4 py-3.5 font-mono">{p.quantityHarvested.toLocaleString('id-ID')}</td>
                          <td className={`px-4 py-3.5 font-mono ${srColor}`}>
                            <span className="flex items-center gap-1">
                              <Percent className="h-3.5 w-3.5 shrink-0" />
                              {p.survivalRate}%
                            </span>
                          </td>
                          <td className="px-4 py-3.5 text-slate-400 text-[10px]">
                            {p.startDate} s.d {p.harvestDate}
                          </td>
                          <td className="px-4 py-3.5 text-slate-500">{p.pokjaLeader}</td>
                          <td className="px-4 py-3.5 text-slate-500 font-semibold">{p.recordedBy || '-'}</td>
                          <td className="px-4 py-3.5 text-right space-x-1 whitespace-nowrap">
                            {isEmployee && (
                              <button
                                id={`edit-prod-btn-${p.id}`}
                                className="rounded bg-slate-100 p-1.5 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-400"
                                onClick={() => handleOpenProdModal(p)}
                              >
                                Edit
                              </button>
                            )}
                            {isValidator && (
                              <button
                                id={`delete-prod-btn-${p.id}`}
                                className="text-rose-500 hover:text-rose-700 p-1.5"
                                onClick={() => deleteProductionRecord(p.id)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* MODULE 3: Employee Records */}
      {activeSubTab === 'employees' && (
        <div className="space-y-4 animate-fade-in">
          {/* UPTD Identity & Logo Configuration Card */}
          <div className="rounded-xl border border-blue-100 bg-gradient-to-r from-blue-50/40 to-emerald-50/20 p-5 dark:border-slate-800 dark:from-slate-900/40 dark:to-slate-950/20">
            <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                {/* Logo Preview Container */}
                <div className="relative flex h-24 w-24 shrink-0 items-center justify-center rounded-xl bg-white p-2 shadow-md border border-slate-100 dark:bg-slate-900 dark:border-slate-800">
                  {uptdLogoUrl ? (
                    <img
                      src={uptdLogoUrl}
                      alt="Logo UPTD BBKI"
                      className="h-full w-full object-contain rounded-lg"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center text-slate-400">
                      <FolderLock className="h-10 w-10 text-blue-500 animate-pulse" />
                      <span className="text-[9px] font-semibold mt-1">Logo Default</span>
                    </div>
                  )}
                  {uptdLogoUrl && (
                    <button
                      type="button"
                      onClick={() => {
                        if (confirm('Apakah Anda yakin ingin menghapus logo kustom dan kembali ke logo default?')) {
                          setUptdLogoUrl('');
                          if (addNotification) addNotification('Logo UPTD dikembalikan ke default.');
                        }
                      }}
                      className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-rose-500 text-white shadow-xs hover:bg-rose-600 transition-colors cursor-pointer"
                      title="Hapus Logo"
                    >
                      <span className="text-[10px] font-bold">×</span>
                    </button>
                  )}
                </div>
                
                <div>
                  <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                    Logo Resmi UPTD BBKI
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-md leading-relaxed">
                    Unggah logo resmi balai benih dalam format PNG, JPG, atau SVG. Logo ini akan otomatis terintegrasi ke seluruh sidebar utama, topbar, dan kop cetak laporan internal.
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <label className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-blue-700 shadow-xs cursor-pointer transition-colors">
                      <UploadCloud className="h-4 w-4" />
                      <span>Unggah Foto Logo</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            if (!file.type.startsWith('image/')) {
                              alert('File harus berupa gambar.');
                              return;
                            }
                            if (file.size > 2 * 1024 * 1024) {
                              alert('Ukuran gambar maksimal adalah 2MB.');
                              return;
                            }
                            const reader = new FileReader();
                            reader.onload = (ev) => {
                              if (ev.target?.result) {
                                setUptdLogoUrl(ev.target.result as string);
                                if (addNotification) addNotification('Logo resmi UPTD BBKI berhasil diperbarui!');
                              }
                            };
                            reader.readAsDataURL(file);
                          }
                        }}
                      />
                    </label>
                    {uptdLogoUrl && (
                      <button
                        type="button"
                        onClick={() => {
                          setUptdLogoUrl('');
                          if (addNotification) addNotification('Logo resmi UPTD BBKI dikembalikan ke default.');
                        }}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 hover:dark:bg-slate-800 transition-colors cursor-pointer"
                      >
                        Reset ke Default
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-base font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                <Users className="h-5 w-5 text-blue-600 animate-pulse" />
                Data Karyawan UPTD. BBKI Kotabaru
              </h3>
              <p className="text-xs text-slate-400">
                Informasi detail aparatur sipil negara dan tenaga penunjang operasional di lingkungan Balai Benih Kotabaru.
              </p>
            </div>
            {isValidator && (
              <button
                id="add-employee-btn"
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-blue-700 shadow-sm"
                onClick={() => handleOpenEmployeeModal(null)}
              >
                <Plus className="h-4 w-4" />
                <span>Tambah Karyawan Baru</span>
              </button>
            )}
          </div>

          {/* Grid display of employees */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {employees && employees.length === 0 ? (
              <div className="col-span-full py-10 text-center text-slate-400">
                Tidak ada data karyawan terdaftar.
              </div>
            ) : (
              employees?.map((emp) => {
                // Color status
                let statusBadge = 'bg-emerald-50 text-emerald-700 border-emerald-100 dark:bg-emerald-950/40 dark:text-emerald-400';
                if (emp.status === 'Cuti') statusBadge = 'bg-amber-50 text-amber-700 border-amber-100 dark:bg-amber-950/40 dark:text-amber-400';
                if (emp.status === 'Nonaktif') statusBadge = 'bg-rose-50 text-rose-700 border-rose-100 dark:bg-rose-950/40 dark:text-rose-400';

                return (
                  <div
                    key={emp.id}
                    className="rounded-xl border border-slate-100 bg-white p-5 shadow-xs flex flex-col justify-between dark:border-slate-800 dark:bg-slate-900 hover:shadow-md transition-shadow"
                  >
                    <div>
                      {/* Top profile header */}
                      <div className="flex items-start gap-3">
                        <img
                          src={emp.avatar || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150'}
                          alt={emp.name}
                          className="h-12 w-12 rounded-full object-cover border-2 border-slate-100 dark:border-slate-700"
                          referrerPolicy="no-referrer"
                        />
                        <div className="flex-1 min-w-0">
                          <h4 className="font-extrabold text-sm text-slate-800 dark:text-slate-100 truncate">
                            {emp.name}
                          </h4>
                          <span className="inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[9px] font-bold border bg-blue-50 text-blue-700 border-blue-100 dark:bg-blue-950/40 dark:text-blue-400 mt-1">
                            <Shield className="h-2.5 w-2.5" />
                            {emp.role}
                          </span>
                        </div>
                      </div>

                      {/* Divider */}
                      <div className="border-t border-slate-50 dark:border-slate-800/60 my-3.5" />

                      {/* Employee details */}
                      <div className="space-y-2 text-xs">
                        <div className="flex items-center gap-2 text-slate-500">
                          <Tag className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                          <span className="font-mono text-[11px]">NIP: {emp.nip}</span>
                        </div>
                        <div className="flex items-start gap-2 text-slate-500">
                          <Briefcase className="h-3.5 w-3.5 text-slate-400 shrink-0 mt-0.5" />
                          <span className="text-slate-600 dark:text-slate-300 font-medium leading-relaxed font-bold">
                            {emp.position}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-slate-500">
                          <Mail className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                          <a href={`mailto:${emp.email}`} className="hover:underline text-blue-600 dark:text-blue-400 truncate">
                            {emp.email}
                          </a>
                        </div>
                        <div className="flex items-center gap-2 text-slate-500">
                          <Phone className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                          <a href={`tel:${emp.phone}`} className="hover:underline">
                            {emp.phone}
                          </a>
                        </div>
                        {emp.pokja && (
                          <div className="flex items-start gap-2 text-slate-500 pt-1 border-t border-slate-50/50 dark:border-slate-800/40">
                            <Users className="h-3.5 w-3.5 text-blue-500 shrink-0 mt-0.5" />
                            <div className="flex flex-col min-w-0">
                              <span className="text-[8px] text-slate-400 font-bold uppercase tracking-wider">Kelompok Kerja (POKJA)</span>
                              <span className="text-slate-700 dark:text-slate-300 font-extrabold text-[10px] leading-tight break-words">
                                {emp.pokja}
                              </span>
                            </div>
                          </div>
                        )}
                        {emp.division && (
                          <div className="flex items-start gap-2 text-slate-500 pt-1 border-t border-slate-50/50 dark:border-slate-800/40">
                            <Layers className="h-3.5 w-3.5 text-emerald-500 shrink-0 mt-0.5" />
                            <div className="flex flex-col min-w-0">
                              <span className="text-[8px] text-slate-400 font-bold uppercase tracking-wider">Divisi</span>
                              <span className="text-slate-700 dark:text-slate-300 font-extrabold text-[10px] leading-tight break-words">
                                {emp.division}
                              </span>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Username and Password details */}
                      <div className="mt-4 p-2.5 bg-slate-50 dark:bg-slate-950/50 rounded-xl border border-slate-100 dark:border-slate-800 text-[10px] space-y-1.5 font-sans">
                        {currentUser && (currentUser.id === emp.id || currentUser.email.toLowerCase() === emp.email.toLowerCase()) ? (
                          <>
                            <div className="flex items-center gap-1 text-slate-500 dark:text-slate-400 border-b border-slate-100 dark:border-slate-800 pb-1 mb-1">
                              <span className="inline-block h-1.5 w-1.5 rounded-full bg-blue-500 animate-pulse"></span>
                              <span className="font-extrabold text-[8px] uppercase tracking-wider text-blue-600 dark:text-blue-400">Kredensial Anda (Aktif)</span>
                            </div>
                            <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
                              <span className="font-bold uppercase tracking-wider text-[8px]">Username:</span>
                              <span className="font-mono font-extrabold text-blue-600 dark:text-blue-400 bg-blue-50/50 dark:bg-blue-950/30 px-1.5 py-0.5 rounded border border-blue-100/50 dark:border-blue-900/30">
                                {emp.username || generateDefaultUsername(emp.name)}
                              </span>
                            </div>
                            <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
                              <span className="font-bold uppercase tracking-wider text-[8px]">Sandi:</span>
                              <span className="font-mono font-extrabold text-emerald-600 dark:text-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/30 px-1.5 py-0.5 rounded border border-emerald-100/50 dark:border-emerald-900/30">
                                {emp.password || '12345'}
                              </span>
                            </div>
                          </>
                        ) : (
                          <>
                            <div className="flex items-center gap-1 text-slate-400 dark:text-slate-500 border-b border-slate-100/50 dark:border-slate-900/40 pb-1 mb-1">
                              <Shield className="h-3 w-3 text-slate-400 shrink-0" />
                              <span className="font-extrabold text-[8px] uppercase tracking-wider">Kredensial Terproteksi</span>
                            </div>
                            <div className="flex items-center justify-between text-slate-400 dark:text-slate-500">
                              <span className="font-bold uppercase tracking-wider text-[8px]">Username:</span>
                              <span className="font-mono text-slate-400 dark:text-slate-500 bg-slate-100/40 dark:bg-slate-900/60 px-1.5 py-0.5 rounded">
                                ••••••••
                              </span>
                            </div>
                            <div className="flex items-center justify-between text-slate-400 dark:text-slate-500">
                              <span className="font-bold uppercase tracking-wider text-[8px]">Sandi:</span>
                              <span className="font-mono text-slate-400 dark:text-slate-500 bg-slate-100/40 dark:bg-slate-900/60 px-1.5 py-0.5 rounded">
                                ••••••••
                              </span>
                            </div>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Footer Actions */}
                    <div className="mt-4 pt-3 border-t border-slate-50 dark:border-slate-800 flex items-center justify-between">
                      <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[9px] font-bold border ${statusBadge}`}>
                        {emp.status}
                      </span>
                      
                      <div className="flex gap-2 items-center">
                        {currentUser && (currentUser.id === emp.id || currentUser.email.toLowerCase() === emp.email.toLowerCase()) && (
                          <button
                            id={`edit-emp-btn-${emp.id}`}
                            className="inline-flex items-center gap-1 rounded bg-blue-50 px-2 py-1 text-[10px] font-bold text-blue-700 hover:bg-blue-100 dark:bg-blue-950/40 dark:text-blue-400 border border-blue-100/50 dark:border-blue-900/30 transition-all cursor-pointer"
                            onClick={() => handleOpenEmployeeModal(emp)}
                          >
                            <Edit className="h-3 w-3" />
                            <span>Edit</span>
                          </button>
                        )}
                        {isValidator && (
                          <button
                            id={`delete-emp-btn-${emp.id}`}
                            className="text-rose-500 hover:text-rose-700 p-1 rounded hover:bg-rose-50 dark:hover:bg-rose-950/20 transition-colors"
                            onClick={() => deleteEmployee(emp.id)}
                            title="Hapus Karyawan"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* MODULE 4: Input Data Operasional Budidaya */}
      {activeSubTab === 'budidaya' && (
        <div className="space-y-6 animate-fade-in text-xs text-slate-700 dark:text-slate-300">
          
          {/* Header Card */}
          <div className="rounded-xl border border-emerald-100 bg-gradient-to-r from-emerald-50/40 to-blue-50/20 p-5 dark:border-slate-800 dark:from-slate-900/40 dark:to-slate-950/20">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="text-base font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                  <Activity className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                  Sistem Input Data Operasional Budidaya
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Pencatatan data utama operasional budidaya, pengelolaan siklus benih/induk/pakan, analisis biaya per siklus, dan laporan akumulasi rugi laba terperinci.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => handleOpenCycleModal()}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 shadow-xs dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300 cursor-pointer"
                >
                  <PlusCircle className="h-4 w-4 text-blue-500" />
                  <span>Siklus Baru</span>
                </button>
                <button
                  onClick={() => handleOpenBudidayaTransModal()}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700 shadow-md cursor-pointer transition-all"
                >
                  <Plus className="h-4 w-4" />
                  <span>Input Data Utama</span>
                </button>
                <button
                  onClick={() => setShowBudidayaPrintModal(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800 px-3.5 py-2 text-xs font-bold text-white hover:bg-slate-900 dark:bg-slate-700 dark:hover:bg-slate-600 shadow-md cursor-pointer"
                >
                  <Printer className="h-4 w-4" />
                  <span>Cetak Laporan</span>
                </button>
              </div>
            </div>

            {/* Segment Switcher inside Budidaya Tab */}
            <div className="mt-5 flex border-t border-emerald-100/40 dark:border-slate-800 pt-4 gap-2 flex-wrap">
              <button
                className={`px-3.5 py-1.5 rounded-lg font-bold transition-all text-[11px] flex items-center gap-1.5 ${
                  budidayaActiveSegment === 'data_utama'
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800 hover:bg-slate-50'
                }`}
                onClick={() => setBudidayaActiveSegment('data_utama')}
              >
                <FileText className="h-3.5 w-3.5" />
                <span>1. Data Utama &amp; Transaksi</span>
              </button>
              <button
                className={`px-3.5 py-1.5 rounded-lg font-bold transition-all text-[11px] flex items-center gap-1.5 ${
                  budidayaActiveSegment === 'siklus'
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800 hover:bg-slate-50'
                }`}
                onClick={() => setBudidayaActiveSegment('siklus')}
              >
                <Layers className="h-3.5 w-3.5" />
                <span>2. Kelola Siklus</span>
              </button>
              <button
                className={`px-3.5 py-1.5 rounded-lg font-bold transition-all text-[11px] flex items-center gap-1.5 ${
                  budidayaActiveSegment === 'analisis'
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800 hover:bg-slate-50'
                }`}
                onClick={() => setBudidayaActiveSegment('analisis')}
              >
                <BarChart className="h-3.5 w-3.5" />
                <span>3. Analisis Tiap Siklus</span>
              </button>
              <button
                className={`px-3.5 py-1.5 rounded-lg font-bold transition-all text-[11px] flex items-center gap-1.5 ${
                  budidayaActiveSegment === 'akumulasi'
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800 hover:bg-slate-50'
                }`}
                onClick={() => setBudidayaActiveSegment('akumulasi')}
              >
                <DollarSign className="h-3.5 w-3.5" />
                <span>4. Akumulasi Rugi Laba</span>
              </button>
              <button
                id="btn-segment-pakan-alami"
                className={`px-3.5 py-1.5 rounded-lg font-bold transition-all text-[11px] flex items-center gap-1.5 ${
                  budidayaActiveSegment === 'pakan_alami'
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800 hover:bg-slate-50'
                }`}
                onClick={() => setBudidayaActiveSegment('pakan_alami')}
              >
                <Leaf className="h-3.5 w-3.5" />
                <span>5. Catatan Pakan Alami</span>
              </button>
              <button
                id="btn-segment-pakan-buatan"
                className={`px-3.5 py-1.5 rounded-lg font-bold transition-all text-[11px] flex items-center gap-1.5 ${
                  budidayaActiveSegment === 'pakan_buatan'
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800 hover:bg-slate-50'
                }`}
                onClick={() => setBudidayaActiveSegment('pakan_buatan')}
              >
                <Package className="h-3.5 w-3.5" />
                <span>6. Catatan Pakan Buatan</span>
              </button>
              <button
                id="btn-segment-catatan-sop"
                className={`px-3.5 py-1.5 rounded-lg font-bold transition-all text-[11px] flex items-center gap-1.5 ${
                  budidayaActiveSegment === 'catatan_sop'
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800 hover:bg-slate-50'
                }`}
                onClick={() => setBudidayaActiveSegment('catatan_sop')}
              >
                <ClipboardList className="h-3.5 w-3.5" />
                <span>7. Catatan SOP (Pembenihan, Pembesaran &amp; Pakan)</span>
              </button>
            </div>
          </div>

          {/* SECTION 1: DATA UTAMA & TRANSAKSI */}
          {budidayaActiveSegment === 'data_utama' && (
            <div className="space-y-4">
              {/* Filter and Search Bar */}
              <div className="rounded-xl border border-slate-100 bg-white p-4 dark:border-slate-800 dark:bg-slate-950 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-3">
                  <div>
                    <label className="block text-[10px] text-slate-400 mb-1 font-bold">Filter Siklus</label>
                    <select
                      className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs dark:border-slate-800 dark:bg-slate-900"
                      value={filterBtCycleId}
                      onChange={(e) => setFilterBtCycleId(e.target.value)}
                    >
                      <option value="Semua">Semua Siklus</option>
                      {budidayaCycles.map(c => (
                        <option key={c.id} value={c.id}>{c.name} ({c.commodity})</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-400 mb-1 font-bold">Filter Kategori</label>
                    <select
                      className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs dark:border-slate-800 dark:bg-slate-900"
                      value={filterBtItemType}
                      onChange={(e) => setFilterBtItemType(e.target.value)}
                    >
                      <option value="Semua">Semua Kategori</option>
                      <option value="benih">Benih</option>
                      <option value="induk">Induk</option>
                      <option value="pakan buatan">Pakan Buatan</option>
                      <option value="pakan alami">Pakan Alami</option>
                      <option value="pakan pabrikan">Pakan Pabrikan</option>
                      <option value="obat-obatan">Obat-obatan</option>
                      <option value="vitamin">Vitamin</option>
                      <option value="Jasa">Jasa</option>
                      <option value="harga jual">Harga Jual</option>
                      <option value="lain-lain">Lain-lain</option>
                    </select>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <div className="relative w-full md:w-64">
                    <input
                      type="text"
                      placeholder="Cari nama barang..."
                      className="w-full rounded-lg border border-slate-200 bg-white py-1.5 pl-3 pr-8 text-xs dark:border-slate-800 dark:bg-slate-900"
                      value={searchBtText}
                      onChange={(e) => setSearchBtText(e.target.value)}
                    />
                    <Filter className="absolute right-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
                  </div>
                  {(filterBtCycleId !== 'Semua' || filterBtItemType !== 'Semua' || searchBtText !== '') && (
                    <button
                      onClick={() => {
                        setFilterBtCycleId('Semua');
                        setFilterBtItemType('Semua');
                        setSearchBtText('');
                      }}
                      className="text-xs text-blue-600 dark:text-blue-400 hover:underline font-bold"
                    >
                      Reset
                    </button>
                  )}
                </div>
              </div>

              {/* Transactions Table Card */}
              <div className="rounded-xl border border-slate-100 bg-white shadow-xs dark:border-slate-800/80 dark:bg-slate-950 overflow-hidden">
                <div className="border-b border-slate-100 bg-slate-50/50 px-5 py-3 dark:border-slate-800 dark:bg-slate-900/40 flex items-center justify-between">
                  <h4 className="font-bold text-slate-800 dark:text-slate-100">Daftar Data Utama Operasional Budidaya</h4>
                  <span className="text-[10px] bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 font-bold px-2.5 py-0.5 rounded-full">
                    {budidayaTransactions.length} Baris Data
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-100 bg-slate-50/40 text-[10px] font-bold uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-900/20">
                        <th className="p-3">Tanggal</th>
                        <th className="p-3">Siklus Budidaya</th>
                        <th className="p-3">Teknisi Input</th>
                        <th className="p-3">Kategori</th>
                        <th className="p-3">Nama Barang / Deskripsi</th>
                        <th className="p-3 text-right">Volume</th>
                        <th className="p-3">Satuan</th>
                        <th className="p-3 text-right">Harga Satuan</th>
                        <th className="p-3 text-right">Total Harga</th>
                        <th className="p-3 text-center">Verifikasi Pokja</th>
                        <th className="p-3 text-center">Mengetahui TU</th>
                        <th className="p-3 text-center">Disetujui Kepala</th>
                        <th className="p-3 text-center">Aksi</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(() => {
                        const filtered = budidayaTransactions.filter(t => {
                          const matchesCycle = filterBtCycleId === 'Semua' || t.cycleId === filterBtCycleId;
                          const matchesType = filterBtItemType === 'Semua' || t.itemType === filterBtItemType;
                          const matchesSearch = searchBtText === '' || t.itemName.toLowerCase().includes(searchBtText.toLowerCase()) || (t.notes && t.notes.toLowerCase().includes(searchBtText.toLowerCase()));
                          return matchesCycle && matchesType && matchesSearch;
                        });

                        if (filtered.length === 0) {
                          return (
                            <tr>
                              <td colSpan={13} className="p-8 text-center text-slate-400">
                                Tidak ada data operasional yang ditemukan.
                              </td>
                            </tr>
                          );
                        }

                        return filtered.map(t => {
                          const cycle = budidayaCycles.find(c => c.id === t.cycleId);
                          const isIncome = t.itemType === 'harga jual';
                          return (
                            <tr key={t.id} className="border-b border-slate-100 hover:bg-slate-50/50 dark:border-slate-800 dark:hover:bg-slate-900/10 transition-colors">
                              <td className="p-3 font-mono font-bold whitespace-nowrap">{t.date}</td>
                              <td className="p-3">
                                <span className="font-bold block text-slate-800 dark:text-slate-200">{cycle ? cycle.name : 'Siklus Terhapus'}</span>
                                <span className="text-[10px] text-slate-400">{cycle?.commodity}</span>
                              </td>
                              <td className="p-3 whitespace-nowrap">
                                <span className="font-semibold text-xs block text-slate-700 dark:text-slate-300">
                                  {t.technicianName || 'Bambang Haryanto, S.St'}
                                </span>
                                <span className="text-[9px] text-slate-400">Teknisi Input</span>
                              </td>
                              <td className="p-3 whitespace-nowrap">
                                <span className={`inline-block px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider ${
                                  isIncome 
                                    ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400' 
                                    : t.itemType === 'benih' || t.itemType === 'induk'
                                      ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-400'
                                      : t.itemType.startsWith('pakan')
                                        ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400'
                                        : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                                }`}>
                                  {t.itemType}
                                </span>
                              </td>
                              <td className="p-3">
                                <span className="font-bold block text-slate-800 dark:text-slate-200">{t.itemName}</span>
                                {t.notes && <span className="text-[10px] text-slate-400 italic block mt-0.5">{t.notes}</span>}
                              </td>
                              <td className="p-3 text-right font-mono font-bold">{t.volume.toLocaleString('id-ID')}</td>
                              <td className="p-3 font-medium text-slate-500">{t.unit}</td>
                              <td className="p-3 text-right font-mono font-bold text-slate-600 dark:text-slate-400">Rp {t.unitPrice.toLocaleString('id-ID')}</td>
                              <td className={`p-3 text-right font-mono font-extrabold ${isIncome ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-500'}`}>
                                {isIncome ? '+' : '-'} Rp {t.totalPrice.toLocaleString('id-ID')}
                              </td>
                              {/* Verifikasi Ketua Pokja */}
                              <td className="p-3 whitespace-nowrap text-center">
                                {t.pokjaStatus === 'Terverifikasi' ? (
                                  <div className="space-y-0.5 inline-block text-left">
                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                                      <CheckCircle2 className="h-3 w-3" /> Terverifikasi
                                    </span>
                                    {t.verifiedByPokja && (
                                      <span className="block text-[9px] text-slate-500 font-medium truncate max-w-[130px]" title={t.verifiedByPokja}>
                                        {t.verifiedByPokja}
                                      </span>
                                    )}
                                  </div>
                                ) : t.pokjaStatus === 'Ditolak' ? (
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-bold bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300">
                                    <XCircle className="h-3 w-3" /> Ditolak
                                  </span>
                                ) : (
                                  <div className="space-y-1 inline-block text-center">
                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                                      <Clock className="h-3 w-3" /> Pending
                                    </span>
                                    {(currentUser.role === 'Ketua Tim Pokja' || currentUser.role === 'Kepala UPTD') && (
                                      <button
                                        onClick={() => handleVerifyPokja(t)}
                                        className="block w-full text-[9px] bg-teal-600 hover:bg-teal-700 text-white font-bold py-0.5 px-1.5 rounded transition-all shadow-xs cursor-pointer"
                                      >
                                        Verifikasi Pokja
                                      </button>
                                    )}
                                  </div>
                                )}
                              </td>
                              {/* Mengetahui Kasubbag TU */}
                              <td className="p-3 whitespace-nowrap text-center">
                                {t.kasubbagStatus === 'Diketahui' ? (
                                  <div className="space-y-0.5 inline-block text-left">
                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-bold bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300">
                                      <CheckCircle2 className="h-3 w-3" /> Diketahui
                                    </span>
                                    {t.acknowledgedByKasubbag && (
                                      <span className="block text-[9px] text-slate-500 font-medium truncate max-w-[130px]" title={t.acknowledgedByKasubbag}>
                                        {t.acknowledgedByKasubbag}
                                      </span>
                                    )}
                                  </div>
                                ) : t.kasubbagStatus === 'Ditolak' ? (
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-bold bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300">
                                    <XCircle className="h-3 w-3" /> Ditolak
                                  </span>
                                ) : (
                                  <div className="space-y-1 inline-block text-center">
                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                                      <Clock className="h-3 w-3" /> Pending
                                    </span>
                                    {(currentUser.role === 'Kasubbag TU' || currentUser.role === 'Kepala UPTD') && (
                                      <button
                                        onClick={() => handleAcknowledgeKasubbag(t)}
                                        className="block w-full text-[9px] bg-orange-600 hover:bg-orange-700 text-white font-bold py-0.5 px-1.5 rounded transition-all shadow-xs cursor-pointer"
                                      >
                                        Validasi TU
                                      </button>
                                    )}
                                  </div>
                                )}
                              </td>
                              {/* Disetujui Kepala UPTD */}
                              <td className="p-3 whitespace-nowrap text-center">
                                {t.kepalaStatus === 'Disetujui' ? (
                                  <div className="space-y-0.5 inline-block text-left">
                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-bold bg-indigo-100 text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300">
                                      <CheckCircle2 className="h-3 w-3" /> Disetujui
                                    </span>
                                    {t.approvedByKepalaUPTD && (
                                      <span className="block text-[9px] text-slate-500 font-medium truncate max-w-[130px]" title={t.approvedByKepalaUPTD}>
                                        {t.approvedByKepalaUPTD}
                                      </span>
                                    )}
                                  </div>
                                ) : t.kepalaStatus === 'Ditolak' ? (
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-bold bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300">
                                    <XCircle className="h-3 w-3" /> Ditolak
                                  </span>
                                ) : (
                                  <div className="space-y-1 inline-block text-center">
                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                                      <Clock className="h-3 w-3" /> Pending
                                    </span>
                                    {currentUser.role === 'Kepala UPTD' && (
                                      <button
                                        onClick={() => handleApproveKepala(t)}
                                        className="block w-full text-[9px] bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-0.5 px-1.5 rounded transition-all shadow-xs cursor-pointer"
                                      >
                                        Setujui
                                      </button>
                                    )}
                                  </div>
                                )}
                              </td>
                              <td className="p-3">
                                <div className="flex items-center justify-center gap-1.5">
                                  <button
                                    onClick={() => handleOpenBudidayaTransModal(t)}
                                    className="p-1.5 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-blue-600"
                                    title="Ubah"
                                  >
                                    <Edit className="h-3.5 w-3.5" />
                                  </button>
                                  <button
                                    onClick={() => deleteBudidayaTransaction(t.id)}
                                    className="p-1.5 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-rose-600"
                                    title="Hapus"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        });
                      })()}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* SECTION 2: KELOLA SIKLUS */}
          {budidayaActiveSegment === 'siklus' && (
            <div className="space-y-4">
              <div className="flex justify-between items-center bg-white p-4 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 rounded-xl">
                <div>
                  <h4 className="font-bold text-slate-800 dark:text-slate-100">Daftar Siklus Budidaya yang Terdaftar</h4>
                  <p className="text-[10px] text-slate-400">Siklus bertindak sebagai wadah pembukuan biaya operasional &amp; pendapatan panen.</p>
                </div>
                <button
                  onClick={() => handleOpenCycleModal()}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-blue-700 shadow-sm cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  <span>Daftarkan Siklus Baru</span>
                </button>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                {budidayaCycles.map(c => {
                  const cTrans = budidayaTransactions.filter(t => t.cycleId === c.id);
                  const income = cTrans.filter(t => t.itemType === 'harga jual').reduce((sum, t) => sum + t.totalPrice, 0);
                  const expense = cTrans.filter(t => t.itemType !== 'harga jual').reduce((sum, t) => sum + t.totalPrice, 0);
                  const netProfit = income - expense;

                  return (
                    <div key={c.id} className="rounded-xl border border-slate-100 bg-white p-5 dark:border-slate-800 dark:bg-slate-950 hover:shadow-md transition-all flex flex-col justify-between">
                      <div>
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <span className={`inline-block px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider mb-1 ${
                              c.status === 'Aktif'
                                ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400'
                                : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                            }`}>
                              {c.status}
                            </span>
                            <h5 className="text-sm font-extrabold text-slate-800 dark:text-slate-100 leading-tight">{c.name}</h5>
                            <p className="text-[10px] text-slate-400 mt-0.5 font-mono">Komoditas: {c.commodity}</p>
                          </div>
                          <div className="flex gap-1.5">
                            <button
                              onClick={() => handleOpenCycleModal(c)}
                              className="p-1.5 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-blue-600"
                              title="Ubah rincian"
                            >
                              <Edit className="h-3.5 w-3.5" />
                            </button>
                            <button
                              onClick={() => deleteBudidayaCycle(c.id)}
                              className="p-1.5 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-rose-600"
                              title="Hapus siklus"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>

                        {c.notes && (
                          <p className="text-[10px] text-slate-500 italic mt-2 border-l-2 border-slate-200 dark:border-slate-800 pl-2 bg-slate-50/50 dark:bg-slate-900/10 py-1 rounded-r-lg">
                            {c.notes}
                          </p>
                        )}

                        <div className="grid grid-cols-2 gap-4 mt-4 bg-slate-50/50 dark:bg-slate-900/20 p-3 rounded-lg border border-slate-100/50 dark:border-slate-800/50">
                          <div>
                            <span className="text-[10px] text-slate-400 block font-bold">Tanggal Mulai</span>
                            <span className="font-mono font-bold text-slate-700 dark:text-slate-300">{c.startDate}</span>
                          </div>
                          <div>
                            <span className="text-[10px] text-slate-400 block font-bold">Tanggal Selesai</span>
                            <span className="font-mono font-bold text-slate-700 dark:text-slate-300">{c.endDate || '-'}</span>
                          </div>
                        </div>
                      </div>

                      <div className="mt-5 border-t border-slate-100/60 dark:border-slate-800/80 pt-4">
                        <div className="flex justify-between text-[11px] mb-1 font-bold">
                          <span className="text-slate-400">Total Biaya Operasional:</span>
                          <span className="font-mono text-slate-700 dark:text-slate-300">Rp {expense.toLocaleString('id-ID')}</span>
                        </div>
                        <div className="flex justify-between text-[11px] mb-2 font-bold">
                          <span className="text-slate-400">Pendapatan Panen:</span>
                          <span className="font-mono text-emerald-600 dark:text-emerald-400">Rp {income.toLocaleString('id-ID')}</span>
                        </div>
                        <div className="flex justify-between text-xs font-extrabold border-t border-dotted border-slate-200 dark:border-slate-800 pt-2">
                          <span>Rugi / Laba Bersih:</span>
                          <span className={`font-mono ${netProfit >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-500'}`}>
                            Rp {netProfit.toLocaleString('id-ID')} {netProfit >= 0 ? '(Untung)' : '(Rugi)'}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* SECTION 3: ANALISIS TIAP SIKLUS */}
          {budidayaActiveSegment === 'analisis' && (
            <div className="space-y-6">
              {budidayaCycles.map(c => {
                const cTrans = budidayaTransactions.filter(t => t.cycleId === c.id);
                const income = cTrans.filter(t => t.itemType === 'harga jual').reduce((sum, t) => sum + t.totalPrice, 0);
                const expense = cTrans.filter(t => t.itemType !== 'harga jual').reduce((sum, t) => sum + t.totalPrice, 0);
                const netProfit = income - expense;

                // Group expense breakdown
                const breakdown = {
                  benih: cTrans.filter(t => t.itemType === 'benih').reduce((sum, t) => sum + t.totalPrice, 0),
                  induk: cTrans.filter(t => t.itemType === 'induk').reduce((sum, t) => sum + t.totalPrice, 0),
                  pakan: cTrans.filter(t => t.itemType === 'pakan buatan' || t.itemType === 'pakan alami' || t.itemType === 'pakan pabrikan').reduce((sum, t) => sum + t.totalPrice, 0),
                  obatVitamin: cTrans.filter(t => t.itemType === 'obat-obatan' || t.itemType === 'vitamin').reduce((sum, t) => sum + t.totalPrice, 0),
                  jasa: cTrans.filter(t => t.itemType === 'Jasa').reduce((sum, t) => sum + t.totalPrice, 0),
                  lainnya: cTrans.filter(t => t.itemType === 'lain-lain').reduce((sum, t) => sum + t.totalPrice, 0)
                };

                const totalExp = Object.values(breakdown).reduce((sum, v) => sum + v, 0) || 1;

                return (
                  <div key={c.id} className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-950 space-y-6">
                    {/* Title Header */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
                      <div>
                        <h4 className="text-base font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                          <FolderOpen className="h-5 w-5 text-emerald-500" />
                          {c.name}
                        </h4>
                        <p className="text-[11px] text-slate-400 mt-0.5">Komoditas: <span className="font-bold text-slate-500">{c.commodity}</span> | Periode: {c.startDate} s/d {c.endDate || 'Berjalan'}</p>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-[10px] font-extrabold uppercase mt-2 sm:mt-0 ${
                        c.status === 'Aktif'
                          ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400'
                          : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                      }`}>
                        Siklus {c.status}
                      </span>
                    </div>

                    {/* Breakdown grids */}
                    <div className="grid gap-6 md:grid-cols-3">
                      
                      {/* Financial Indicator Summary */}
                      <div className="space-y-4 md:col-span-1">
                        <h5 className="font-bold text-xs uppercase tracking-wider text-slate-400">Rangkuman Profitabilitas</h5>
                        
                        <div className="space-y-3">
                          <div className="bg-slate-50/80 p-3.5 rounded-xl dark:bg-slate-900/40 border border-slate-100/60 dark:border-slate-800">
                            <span className="text-[10px] text-slate-400 block font-bold">Total Hasil Penjualan (A)</span>
                            <span className="text-sm font-extrabold text-emerald-600 dark:text-emerald-400 font-mono">Rp {income.toLocaleString('id-ID')}</span>
                          </div>

                          <div className="bg-slate-50/80 p-3.5 rounded-xl dark:bg-slate-900/40 border border-slate-100/60 dark:border-slate-800">
                            <span className="text-[10px] text-slate-400 block font-bold">Total Biaya Operasional (B)</span>
                            <span className="text-sm font-extrabold text-slate-800 dark:text-slate-200 font-mono">Rp {expense.toLocaleString('id-ID')}</span>
                          </div>

                          <div className={`p-4 rounded-xl border ${
                            netProfit >= 0 
                              ? 'bg-emerald-500/5 border-emerald-500/20 text-emerald-800 dark:text-emerald-300' 
                              : 'bg-rose-500/5 border-rose-500/20 text-rose-800 dark:text-rose-300'
                          }`}>
                            <span className="text-[10px] block font-bold opacity-80">Rugi / Laba Bersih (A - B)</span>
                            <span className="text-lg font-black font-mono block">Rp {netProfit.toLocaleString('id-ID')}</span>
                            <span className="text-[10px] font-bold block mt-1">
                              {netProfit >= 0 ? '✓ Siklus ini menghasilkan Keuntungan' : '✗ Siklus ini mengalami Kerugian operasional'}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Expense Breakdown List */}
                      <div className="space-y-4 md:col-span-1">
                        <h5 className="font-bold text-xs uppercase tracking-wider text-slate-400">Analisis Biaya Operasional</h5>
                        
                        <div className="space-y-2.5">
                          <div>
                            <div className="flex justify-between text-[11px] mb-1 font-bold">
                              <span>Benih ({((breakdown.benih/totalExp)*100).toFixed(0)}%)</span>
                              <span className="font-mono">Rp {breakdown.benih.toLocaleString('id-ID')}</span>
                            </div>
                            <div className="w-full bg-slate-100 rounded-full h-1.5 dark:bg-slate-800">
                              <div className="bg-blue-500 h-1.5 rounded-full" style={{ width: `${(breakdown.benih/totalExp)*100}%` }}></div>
                            </div>
                          </div>

                          <div>
                            <div className="flex justify-between text-[11px] mb-1 font-bold">
                              <span>Induk ({((breakdown.induk/totalExp)*100).toFixed(0)}%)</span>
                              <span className="font-mono">Rp {breakdown.induk.toLocaleString('id-ID')}</span>
                            </div>
                            <div className="w-full bg-slate-100 rounded-full h-1.5 dark:bg-slate-800">
                              <div className="bg-indigo-500 h-1.5 rounded-full" style={{ width: `${(breakdown.induk/totalExp)*100}%` }}></div>
                            </div>
                          </div>

                          <div>
                            <div className="flex justify-between text-[11px] mb-1 font-bold">
                              <span>Pakan (Mandiri &amp; Pabrik) ({((breakdown.pakan/totalExp)*100).toFixed(0)}%)</span>
                              <span className="font-mono">Rp {breakdown.pakan.toLocaleString('id-ID')}</span>
                            </div>
                            <div className="w-full bg-slate-100 rounded-full h-1.5 dark:bg-slate-800">
                              <div className="bg-amber-500 h-1.5 rounded-full" style={{ width: `${(breakdown.pakan/totalExp)*100}%` }}></div>
                            </div>
                          </div>

                          <div>
                            <div className="flex justify-between text-[11px] mb-1 font-bold">
                              <span>Obat &amp; Vitamin ({((breakdown.obatVitamin/totalExp)*100).toFixed(0)}%)</span>
                              <span className="font-mono">Rp {breakdown.obatVitamin.toLocaleString('id-ID')}</span>
                            </div>
                            <div className="w-full bg-slate-100 rounded-full h-1.5 dark:bg-slate-800">
                              <div className="bg-rose-500 h-1.5 rounded-full" style={{ width: `${(breakdown.obatVitamin/totalExp)*100}%` }}></div>
                            </div>
                          </div>

                          <div>
                            <div className="flex justify-between text-[11px] mb-1 font-bold">
                              <span>Jasa Tenaga ({((breakdown.jasa/totalExp)*100).toFixed(0)}%)</span>
                              <span className="font-mono">Rp {breakdown.jasa.toLocaleString('id-ID')}</span>
                            </div>
                            <div className="w-full bg-slate-100 rounded-full h-1.5 dark:bg-slate-800">
                              <div className="bg-emerald-500 h-1.5 rounded-full" style={{ width: `${(breakdown.jasa/totalExp)*100}%` }}></div>
                            </div>
                          </div>

                          <div>
                            <div className="flex justify-between text-[11px] mb-1 font-bold">
                              <span>Lain-lain ({((breakdown.lainnya/totalExp)*100).toFixed(0)}%)</span>
                              <span className="font-mono">Rp {breakdown.lainnya.toLocaleString('id-ID')}</span>
                            </div>
                            <div className="w-full bg-slate-100 rounded-full h-1.5 dark:bg-slate-800">
                              <div className="bg-slate-400 h-1.5 rounded-full" style={{ width: `${(breakdown.lainnya/totalExp)*100}%` }}></div>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Efficiency Analysis */}
                      <div className="space-y-4 md:col-span-1 bg-gradient-to-br from-slate-50 to-slate-100/50 dark:from-slate-900/40 dark:to-slate-950/20 p-4.5 rounded-xl border border-slate-100/60 dark:border-slate-800/80">
                        <h5 className="font-bold text-xs uppercase tracking-wider text-slate-500">Evaluasi &amp; Rekomendasi</h5>
                        
                        <div className="space-y-3 text-[11px] leading-relaxed">
                          <p>
                            Berdasarkan rasio struktur biaya, biaya terbesar berada di kategori <strong className="text-slate-800 dark:text-slate-200">
                              {(() => {
                                const maxCat = Object.entries(breakdown).reduce((a, b) => a[1] > b[1] ? a : b);
                                const transMap: Record<string, string> = { benih: 'Benih', induk: 'Induk', pakan: 'Pakan', obatVitamin: 'Obat & Vitamin', jasa: 'Jasa', lainnya: 'Lainnya' };
                                return transMap[maxCat[0]];
                              })()}
                            </strong>.
                          </p>
                          
                          {breakdown.pakan > totalExp * 0.5 ? (
                            <p className="text-amber-750 dark:text-amber-400 font-medium">
                              ⚠️ Biaya pakan melebihi 50% dari total operasional. Sangat disarankan untuk terus memaksimalkan penggunaan pakan buatan/mandiri formulasi UPTD untuk memangkas pengeluaran pakan pabrikan yang tinggi.
                            </p>
                          ) : (
                            <p className="text-emerald-755 dark:text-emerald-400 font-medium">
                              ✓ Struktur biaya pakan terkontrol dengan baik di bawah batas kritis 50%. Efisiensi pemberian pakan (FCR) dinilai optimal.
                            </p>
                          )}

                          {netProfit > 0 ? (
                            <div className="bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 p-3 rounded-lg font-medium border border-emerald-500/15">
                              🎉 Margin keuntungan bersih siklus ini adalah <strong className="font-mono">{((netProfit/income)*100).toFixed(1)}%</strong>. Hasil panen dinilai sangat memuaskan dan layak untuk diduplikasi pada siklus berikutnya.
                            </div>
                          ) : (
                            <div className="bg-rose-500/10 text-rose-800 dark:text-rose-300 p-3 rounded-lg font-medium border border-rose-500/15">
                              ⚠️ Siklus ini belum mencatatkan keuntungan. Evaluasi tingkat kelangsungan hidup (Survival Rate) benih ikan, dan pertimbangkan untuk meninjau ulang harga jual panen agar selaras dengan biaya input yang telah dikeluarkan.
                            </div>
                          )}
                        </div>
                      </div>

                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* SECTION 4: AKUMULASI RUGI LABA */}
          {budidayaActiveSegment === 'akumulasi' && (
            <div className="space-y-6">
              {/* Overall Statistics Dashboard */}
              {(() => {
                const totalIncome = budidayaTransactions.filter(t => t.itemType === 'harga jual').reduce((sum, t) => sum + t.totalPrice, 0);
                const totalExpense = budidayaTransactions.filter(t => t.itemType !== 'harga jual').reduce((sum, t) => sum + t.totalPrice, 0);
                const totalNet = totalIncome - totalExpense;

                const benihExp = budidayaTransactions.filter(t => t.itemType === 'benih').reduce((sum, t) => sum + t.totalPrice, 0);
                const indukExp = budidayaTransactions.filter(t => t.itemType === 'induk').reduce((sum, t) => sum + t.totalPrice, 0);
                const pakanExp = budidayaTransactions.filter(t => t.itemType === 'pakan buatan' || t.itemType === 'pakan alami' || t.itemType === 'pakan pabrikan').reduce((sum, t) => sum + t.totalPrice, 0);
                const obatExp = budidayaTransactions.filter(t => t.itemType === 'obat-obatan' || t.itemType === 'vitamin').reduce((sum, t) => sum + t.totalPrice, 0);
                const jasaExp = budidayaTransactions.filter(t => t.itemType === 'Jasa').reduce((sum, t) => sum + t.totalPrice, 0);
                const lainExp = budidayaTransactions.filter(t => t.itemType === 'lain-lain').reduce((sum, t) => sum + t.totalPrice, 0);

                return (
                  <div className="space-y-6">
                    {/* Bento Box Stats Cards */}
                    <div className="grid gap-4 sm:grid-cols-3">
                      
                      {/* Income Card */}
                      <div className="rounded-2xl border border-emerald-100 bg-white p-5 dark:border-emerald-950 dark:bg-slate-950 relative overflow-hidden flex flex-col justify-between h-32 shadow-xs">
                        <div className="absolute right-2.5 top-2.5 bg-emerald-50 dark:bg-emerald-950 p-2 rounded-xl">
                          <TrendingUp className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-bold">Total Akumulasi Pendapatan</span>
                          <span className="text-xl font-extrabold text-emerald-600 dark:text-emerald-400 font-mono mt-1 block">Rp {totalIncome.toLocaleString('id-ID')}</span>
                        </div>
                        <p className="text-[9px] text-slate-400 mt-2 font-mono">Berasal dari seluruh harga jual hasil panen</p>
                      </div>

                      {/* Expense Card */}
                      <div className="rounded-2xl border border-slate-100 bg-white p-5 dark:border-slate-850 dark:bg-slate-950 relative overflow-hidden flex flex-col justify-between h-32 shadow-xs">
                        <div className="absolute right-2.5 top-2.5 bg-rose-50 dark:bg-rose-950/40 p-2 rounded-xl">
                          <TrendingDown className="h-5 w-5 text-rose-500" />
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-bold">Total Akumulasi Biaya Operasional</span>
                          <span className="text-xl font-extrabold text-slate-800 dark:text-slate-200 font-mono mt-1 block">Rp {totalExpense.toLocaleString('id-ID')}</span>
                        </div>
                        <p className="text-[9px] text-slate-400 mt-2 font-mono">Pembelian sarana benih, induk, pakan, obat &amp; jasa</p>
                      </div>

                      {/* Net Profit Card */}
                      <div className={`rounded-2xl border p-5 relative overflow-hidden flex flex-col justify-between h-32 shadow-sm ${
                        totalNet >= 0 
                          ? 'border-emerald-200 bg-emerald-50/20 dark:border-emerald-900/30 dark:bg-emerald-950/15' 
                          : 'border-rose-200 bg-rose-50/20 dark:border-rose-900/30 dark:bg-rose-950/15'
                      }`}>
                        <div className="absolute right-2.5 top-2.5 bg-white dark:bg-slate-900 p-2 rounded-xl border border-slate-100 dark:border-slate-800">
                          <DollarSign className={`h-5 w-5 ${totalNet >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-500'}`} />
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-bold">Akumulasi Rugi / Laba Bersih</span>
                          <span className={`text-xl font-black font-mono mt-1 block ${totalNet >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-500'}`}>
                            Rp {totalNet.toLocaleString('id-ID')}
                          </span>
                        </div>
                        <p className={`text-[10px] font-bold mt-2 ${totalNet >= 0 ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'}`}>
                          {totalNet >= 0 ? '✓ Pembukuan UPTD Surplus / Untung' : '✗ Pembukuan UPTD Defisit / Rugi'}
                        </p>
                      </div>

                    </div>

                    {/* Consolidated Financial Ledger Statement */}
                    <div className="rounded-2xl border border-slate-100 bg-white shadow-xs dark:border-slate-800/80 dark:bg-slate-950 overflow-hidden">
                      <div className="border-b border-slate-100 bg-slate-50/50 px-5 py-4 dark:border-slate-800 dark:bg-slate-900/40 flex justify-between items-center">
                        <div>
                          <h4 className="font-extrabold text-slate-800 dark:text-slate-100">Kertas Kerja Rincian Akumulasi Rugi Laba</h4>
                          <p className="text-[10px] text-slate-400">Konsolidasi seluruh transaksi operasional per kategori barang.</p>
                        </div>
                        <button
                          onClick={() => setShowBudidayaPrintModal(true)}
                          className="inline-flex items-center gap-1 text-[10px] bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 font-bold transition-all cursor-pointer"
                        >
                          <Printer className="h-3 w-3" />
                          Cetak Rincian Laba Rugi
                        </button>
                      </div>

                      <div className="p-6">
                        <table className="w-full text-left border-collapse text-xs">
                          <thead>
                            <tr className="border-b border-slate-200 text-[10px] font-bold uppercase text-slate-400 pb-2">
                              <th className="py-2">Kategori Akuntansi Operasional</th>
                              <th className="py-2 text-right">Volume Kumulatif</th>
                              <th className="py-2 text-right">Total Biaya (Debit)</th>
                              <th className="py-2 text-right">Total Pendapatan (Kredit)</th>
                              <th className="py-2 text-right">Persentase</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                            <tr>
                              <td className="py-3 font-bold text-slate-700 dark:text-slate-300">Biaya Pembelian Benih</td>
                              <td className="py-3 text-right font-mono text-slate-500">
                                {budidayaTransactions.filter(t => t.itemType === 'benih').reduce((sum, t) => sum + t.volume, 0).toLocaleString('id-ID')}
                              </td>
                              <td className="py-3 text-right font-mono font-bold text-rose-500">Rp {benihExp.toLocaleString('id-ID')}</td>
                              <td className="py-3 text-right font-mono text-slate-400">-</td>
                              <td className="py-3 text-right font-mono text-slate-400">{((benihExp/totalExpense)*100 || 0).toFixed(1)}%</td>
                            </tr>
                            <tr>
                              <td className="py-3 font-bold text-slate-700 dark:text-slate-300">Biaya Pembelian Induk</td>
                              <td className="py-3 text-right font-mono text-slate-500">
                                {budidayaTransactions.filter(t => t.itemType === 'induk').reduce((sum, t) => sum + t.volume, 0).toLocaleString('id-ID')}
                              </td>
                              <td className="py-3 text-right font-mono font-bold text-rose-500">Rp {indukExp.toLocaleString('id-ID')}</td>
                              <td className="py-3 text-right font-mono text-slate-400">-</td>
                              <td className="py-3 text-right font-mono text-slate-400">{((indukExp/totalExpense)*100 || 0).toFixed(1)}%</td>
                            </tr>
                            <tr>
                              <td className="py-3 font-bold text-slate-700 dark:text-slate-300">Biaya Pembelian/Pembuatan Pakan</td>
                              <td className="py-3 text-right font-mono text-slate-500">
                                {budidayaTransactions.filter(t => t.itemType.startsWith('pakan')).reduce((sum, t) => sum + t.volume, 0).toLocaleString('id-ID')}
                              </td>
                              <td className="py-3 text-right font-mono font-bold text-rose-500">Rp {pakanExp.toLocaleString('id-ID')}</td>
                              <td className="py-3 text-right font-mono text-slate-400">-</td>
                              <td className="py-3 text-right font-mono text-slate-400">{((pakanExp/totalExpense)*100 || 0).toFixed(1)}%</td>
                            </tr>
                            <tr>
                              <td className="py-3 font-bold text-slate-700 dark:text-slate-300">Biaya Obat-obatan &amp; Vitamin</td>
                              <td className="py-3 text-right font-mono text-slate-500">
                                {budidayaTransactions.filter(t => t.itemType === 'obat-obatan' || t.itemType === 'vitamin').reduce((sum, t) => sum + t.volume, 0).toLocaleString('id-ID')}
                              </td>
                              <td className="py-3 text-right font-mono font-bold text-rose-500">Rp {obatExp.toLocaleString('id-ID')}</td>
                              <td className="py-3 text-right font-mono text-slate-400">-</td>
                              <td className="py-3 text-right font-mono text-slate-400">{((obatExp/totalExpense)*100 || 0).toFixed(1)}%</td>
                            </tr>
                            <tr>
                              <td className="py-3 font-bold text-slate-700 dark:text-slate-300">Biaya Jasa Tenaga &amp; Ahli</td>
                              <td className="py-3 text-right font-mono text-slate-500">
                                {budidayaTransactions.filter(t => t.itemType === 'Jasa').reduce((sum, t) => sum + t.volume, 0).toLocaleString('id-ID')}
                              </td>
                              <td className="py-3 text-right font-mono font-bold text-rose-500">Rp {jasaExp.toLocaleString('id-ID')}</td>
                              <td className="py-3 text-right font-mono text-slate-400">-</td>
                              <td className="py-3 text-right font-mono text-slate-400">{((jasaExp/totalExpense)*100 || 0).toFixed(1)}%</td>
                            </tr>
                            <tr>
                              <td className="py-3 font-bold text-slate-700 dark:text-slate-300">Biaya Lain-lain</td>
                              <td className="py-3 text-right font-mono text-slate-500">
                                {budidayaTransactions.filter(t => t.itemType === 'lain-lain').reduce((sum, t) => sum + t.volume, 0).toLocaleString('id-ID')}
                              </td>
                              <td className="py-3 text-right font-mono font-bold text-rose-500">Rp {lainExp.toLocaleString('id-ID')}</td>
                              <td className="py-3 text-right font-mono text-slate-400">-</td>
                              <td className="py-3 text-right font-mono text-slate-400">{((lainExp/totalExpense)*100 || 0).toFixed(1)}%</td>
                            </tr>
                            <tr className="bg-slate-50/50 dark:bg-slate-900/30 font-bold">
                              <td className="py-3 text-slate-800 dark:text-white">Hasil Penjualan Panen (Pemasukan)</td>
                              <td className="py-3 text-right font-mono text-slate-500">
                                {budidayaTransactions.filter(t => t.itemType === 'harga jual').reduce((sum, t) => sum + t.volume, 0).toLocaleString('id-ID')}
                              </td>
                              <td className="py-3 text-right font-mono text-slate-400">-</td>
                              <td className="py-3 text-right font-mono text-emerald-600 dark:text-emerald-400">Rp {totalIncome.toLocaleString('id-ID')}</td>
                              <td className="py-3 text-right font-mono text-slate-400">100%</td>
                            </tr>
                            {/* Totals Row */}
                            <tr className="border-t-2 border-slate-300 font-extrabold text-slate-900 dark:text-white bg-slate-100/30 dark:bg-slate-900/50">
                              <td className="py-3 uppercase">Total Akumulasi Buku Besar</td>
                              <td className="py-3"></td>
                              <td className="py-3 text-right font-mono text-rose-500">Rp {totalExpense.toLocaleString('id-ID')}</td>
                              <td className="py-3 text-right font-mono text-emerald-600 dark:text-emerald-400">Rp {totalIncome.toLocaleString('id-ID')}</td>
                              <td className="py-3 text-right"></td>
                            </tr>
                            {/* Net Balance Row */}
                            <tr className="bg-emerald-500/5 font-extrabold text-slate-900 dark:text-white">
                              <td colSpan={2} className="py-3 uppercase text-slate-500">Akumulasi Rugi / Laba Bersih UPTD:</td>
                              <td colSpan={2} className="py-3 text-right font-mono text-sm font-black">
                                <span className={totalNet >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-500'}>
                                  Rp {totalNet.toLocaleString('id-ID')} {totalNet >= 0 ? '(Untung Bersih)' : '(Rugi Bersih)'}
                                </span>
                              </td>
                              <td className="py-3"></td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>
          )}

          {/* SECTION 5: CATATAN PAKAN ALAMI */}
          {budidayaActiveSegment === 'pakan_alami' && (
            <div className="space-y-4 animate-fade-in text-xs text-slate-700 dark:text-slate-300">
              
              {/* Filter and Actions Bar */}
              <div className="rounded-xl border border-slate-100 bg-white p-4 dark:border-slate-800 dark:bg-slate-950 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xs">
                <div className="flex flex-wrap items-center gap-3">
                  <div>
                    <label className="block text-[10px] text-slate-400 mb-1 font-bold">Filter Jenis Pakan Alami</label>
                    <select
                      id="filter-pa-jenis"
                      value={filterPaJenis}
                      onChange={(e) => setFilterPaJenis(e.target.value)}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 font-bold text-slate-700 focus:border-emerald-500 focus:outline-hidden dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
                    >
                      <option value="Semua">Semua Pakan Alami</option>
                      <option value="Skeletonema">Skeletonema</option>
                      <option value="Cacing sutera">Cacing sutera</option>
                      <option value="Chlorella">Chlorella</option>
                      <option value="Rotifera">Rotifera</option>
                      <option value="Artemia">Artemia</option>
                      <option value="Lain-lain">Lain-lain</option>
                    </select>
                  </div>
                  <div className="flex-1 min-w-[200px]">
                    <label className="block text-[10px] text-slate-400 mb-1 font-bold">Cari Catatan</label>
                    <input
                      id="search-pa-text"
                      type="text"
                      placeholder="Cari jenis, bahan, kultur, catatan..."
                      value={searchPaText}
                      onChange={(e) => setSearchPaText(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-700 placeholder-slate-400 focus:border-emerald-500 focus:outline-hidden dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end">
                  <button
                    id="btn-print-pakan-alami"
                    onClick={() => {
                      const filteredPakanAlami = pakanAlamiRecords.filter(rec => {
                        const matchesSearch = 
                          rec.jenisPakan.toLowerCase().includes(searchPaText.toLowerCase()) ||
                          rec.bahanUtama.toLowerCase().includes(searchPaText.toLowerCase()) ||
                          rec.kulturMasal.toLowerCase().includes(searchPaText.toLowerCase()) ||
                          (rec.catatan && rec.catatan.toLowerCase().includes(searchPaText.toLowerCase()));
                        
                        const matchesJenis = filterPaJenis === 'Semua' || rec.jenisPakan.toLowerCase() === filterPaJenis.toLowerCase();
                        
                        return matchesSearch && matchesJenis;
                      });
                      setSelectedPakanAlamiForPrint(null);
                      setShowPakanAlamiPrintModal(true);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 px-3.5 py-2 font-bold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 shadow-xs transition-all cursor-pointer"
                  >
                    <Printer className="h-4 w-4" />
                    <span>Cetak Laporan</span>
                  </button>
                  <button
                    id="btn-add-pakan-alami"
                    onClick={() => handleOpenPakanAlamiModal()}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 font-bold text-white hover:bg-emerald-700 shadow-md transition-all cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Tambah Catatan Pakan Alami</span>
                  </button>
                </div>
              </div>

              {/* Records Grid */}
              {(() => {
                const filteredPakanAlami = pakanAlamiRecords.filter(rec => {
                  const matchesSearch = 
                    rec.jenisPakan.toLowerCase().includes(searchPaText.toLowerCase()) ||
                    rec.bahanUtama.toLowerCase().includes(searchPaText.toLowerCase()) ||
                    rec.kulturMasal.toLowerCase().includes(searchPaText.toLowerCase()) ||
                    (rec.catatan && rec.catatan.toLowerCase().includes(searchPaText.toLowerCase()));
                  
                  const matchesJenis = filterPaJenis === 'Semua' || rec.jenisPakan.toLowerCase() === filterPaJenis.toLowerCase();
                  
                  return matchesSearch && matchesJenis;
                });

                if (filteredPakanAlami.length === 0) {
                  return (
                    <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/50 p-12 text-center dark:border-slate-800 dark:bg-slate-900/10">
                      <Leaf className="mx-auto h-8 w-8 text-slate-300 animate-bounce" />
                      <h4 className="mt-4 font-bold text-slate-700 dark:text-slate-300 text-sm">Belum Ada Catatan Pakan Alami</h4>
                      <p className="mt-1 text-slate-400 max-w-md mx-auto">
                        Catatan kultur dan jadwal pakan alami masih kosong. Silakan tambahkan pencatatan pakan alami seperti Skeletonema, Cacing Sutera, Artemia dll.
                      </p>
                      <button
                        onClick={() => handleOpenPakanAlamiModal()}
                        className="mt-4 rounded-lg bg-emerald-600 px-3.5 py-1.5 font-bold text-white hover:bg-emerald-700 cursor-pointer"
                      >
                        Mulai Mencatat
                      </button>
                    </div>
                  );
                }

                return (
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-2">
                    {filteredPakanAlami.map((rec) => (
                      <div
                        key={rec.id}
                        className="group relative rounded-xl border border-slate-100 bg-white p-5 dark:border-slate-800 dark:bg-slate-950 transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5"
                      >
                        {/* Card Header */}
                        <div className="flex items-start justify-between border-b border-slate-100 dark:border-slate-900 pb-3 mb-3">
                          <div className="flex items-center gap-2.5">
                            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400">
                              <Leaf className="h-4.5 w-4.5" />
                            </div>
                            <div>
                              <h4 className="font-extrabold text-slate-800 dark:text-slate-100 text-[13px]">
                                {rec.jenisPakan}
                              </h4>
                              <p className="text-[10px] text-slate-400">
                                Tanggal Input: {rec.tanggalPencatatan}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <button
                              onClick={() => {
                                setSelectedPakanAlamiForPrint(rec);
                                setShowPakanAlamiPrintModal(true);
                              }}
                              className="p-1 rounded-md text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 transition-all cursor-pointer"
                              title="Cetak Catatan Ini"
                            >
                              <Printer className="h-3.5 w-3.5" />
                            </button>
                            <button
                              onClick={() => handleOpenPakanAlamiModal(rec)}
                              className="p-1 rounded-md text-slate-400 hover:text-blue-500 hover:bg-slate-50 dark:hover:bg-slate-900 transition-all cursor-pointer"
                              title="Edit Catatan"
                            >
                              <Edit className="h-3.5 w-3.5" />
                            </button>
                            <button
                              onClick={() => {
                                if (confirm(`Hapus catatan pakan alami ${rec.jenisPakan}?`)) {
                                  deletePakanAlamiRecord(rec.id);
                                }
                              }}
                              className="p-1 rounded-md text-slate-400 hover:text-rose-500 hover:bg-slate-50 dark:hover:bg-slate-900 transition-all cursor-pointer"
                              title="Hapus Catatan"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>

                        {/* Detail Fields */}
                        <div className="space-y-2.5">
                          <div className="grid grid-cols-3 gap-1">
                            <span className="text-slate-400 font-medium">Jadwal Pemberian:</span>
                            <span className="col-span-2 font-semibold text-slate-800 dark:text-slate-200">
                              {rec.jadwalPemberian}
                            </span>
                          </div>
                          <div className="grid grid-cols-3 gap-1">
                            <span className="text-slate-400 font-medium">Takaran (per Liter):</span>
                            <span className="col-span-2 font-mono font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 dark:bg-emerald-500/5 px-2 py-0.5 rounded-md inline-block w-fit">
                              {rec.takaranPerLiter}
                            </span>
                          </div>
                          <div className="grid grid-cols-3 gap-1">
                            <span className="text-slate-400 font-medium">Bahan Utama Pembentuk:</span>
                            <span className="col-span-2 text-slate-600 dark:text-slate-300 leading-relaxed">
                              {rec.bahanUtama}
                            </span>
                          </div>
                          <div className="grid grid-cols-3 gap-1">
                            <span className="text-slate-400 font-medium">Kultur Masal:</span>
                            <span className="col-span-2 text-slate-600 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-slate-900/60 p-2 rounded-lg border border-slate-100 dark:border-slate-800">
                              {rec.kulturMasal}
                            </span>
                          </div>
                          {rec.catatan && (
                            <div className="border-t border-slate-50 dark:border-slate-900/40 pt-2.5 mt-2.5">
                              <span className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">Catatan Tambahan:</span>
                              <p className="text-slate-500 dark:text-slate-400 italic bg-amber-500/5 p-2 rounded-lg border border-amber-500/10 text-[11px] leading-relaxed">
                                "{rec.catatan}"
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                );
              })()}
            </div>
          )}

          {/* SECTION 6: CATATAN PAKAN BUATAN */}
          {budidayaActiveSegment === 'pakan_buatan' && (
            <div className="space-y-4 animate-fade-in text-xs text-slate-700 dark:text-slate-300">
              
              {/* Filter and Actions Bar */}
              <div className="rounded-xl border border-slate-100 bg-white p-4 dark:border-slate-800 dark:bg-slate-950 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xs">
                <div className="flex flex-wrap items-center gap-3">
                  <div>
                    <label className="block text-[10px] text-slate-400 mb-1 font-bold">Filter Jenis Pakan Buatan</label>
                    <select
                      id="filter-pb-jenis"
                      value={filterPbJenis}
                      onChange={(e) => setFilterPbJenis(e.target.value)}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 font-bold text-slate-700 focus:border-emerald-500 focus:outline-hidden dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
                    >
                      <option value="Semua">Semua Pakan Buatan</option>
                      <option value="Udang Vaname">Udang Vaname</option>
                      <option value="Udang Windu">Udang Windu</option>
                      <option value="Bandeng">Bandeng</option>
                      <option value="Ikan tawar">Ikan tawar</option>
                      <option value="Lain-lain">Lain-lain</option>
                    </select>
                  </div>
                  <div className="flex-1 min-w-[200px]">
                    <label className="block text-[10px] text-slate-400 mb-1 font-bold">Cari Catatan</label>
                    <input
                      id="search-pb-text"
                      type="text"
                      placeholder="Cari jenis, bahan, jadwal, catatan..."
                      value={searchPbText}
                      onChange={(e) => setSearchPbText(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-700 placeholder-slate-400 focus:border-emerald-500 focus:outline-hidden dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end">
                  <button
                    id="btn-print-pakan-buatan"
                    onClick={() => {
                      const filteredPakanBuatan = pakanBuatanRecords.filter(rec => {
                        const matchesSearch = 
                          rec.jenisPakan.toLowerCase().includes(searchPbText.toLowerCase()) ||
                          rec.bahanUtama.toLowerCase().includes(searchPbText.toLowerCase()) ||
                          rec.jadwalPemberian.toLowerCase().includes(searchPbText.toLowerCase()) ||
                          (rec.catatan && rec.catatan.toLowerCase().includes(searchPbText.toLowerCase()));
                        
                        const matchesJenis = filterPbJenis === 'Semua' || rec.jenisPakan.toLowerCase() === filterPbJenis.toLowerCase();
                        
                        return matchesSearch && matchesJenis;
                      });
                      setSelectedPakanBuatanForPrint(null);
                      setShowPakanBuatanPrintModal(true);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-600 bg-indigo-50 dark:bg-indigo-950/40 px-3.5 py-2 font-bold text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 shadow-xs transition-all cursor-pointer"
                  >
                    <Printer className="h-4 w-4" />
                    <span>Cetak Laporan</span>
                  </button>
                  <button
                    id="btn-add-pakan-buatan"
                    onClick={() => handleOpenPakanBuatanModal()}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 font-bold text-white hover:bg-emerald-700 shadow-md transition-all cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Tambah Catatan Pakan Buatan</span>
                  </button>
                </div>
              </div>

              {/* Records Grid */}
              {(() => {
                const filteredPakanBuatan = pakanBuatanRecords.filter(rec => {
                  const matchesSearch = 
                    rec.jenisPakan.toLowerCase().includes(searchPbText.toLowerCase()) ||
                    rec.bahanUtama.toLowerCase().includes(searchPbText.toLowerCase()) ||
                    rec.jadwalPemberian.toLowerCase().includes(searchPbText.toLowerCase()) ||
                    (rec.catatan && rec.catatan.toLowerCase().includes(searchPbText.toLowerCase()));
                  
                  const matchesJenis = filterPbJenis === 'Semua' || rec.jenisPakan.toLowerCase() === filterPbJenis.toLowerCase();
                  
                  return matchesSearch && matchesJenis;
                });

                if (filteredPakanBuatan.length === 0) {
                  return (
                    <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/50 p-12 text-center dark:border-slate-800 dark:bg-slate-900/10">
                      <Package className="mx-auto h-8 w-8 text-slate-300 animate-bounce" />
                      <h4 className="mt-4 font-bold text-slate-700 dark:text-slate-300 text-sm">Belum Ada Catatan Pakan Buatan</h4>
                      <p className="mt-1 text-slate-400 max-w-md mx-auto">
                        Catatan jadwal dan bahan pakan buatan masih kosong. Silakan tambahkan pencatatan pakan buatan seperti Udang Vaname, Udang Windu, Bandeng, Ikan tawar, dll.
                      </p>
                      <button
                        onClick={() => handleOpenPakanBuatanModal()}
                        className="mt-4 rounded-lg bg-emerald-600 px-3.5 py-1.5 font-bold text-white hover:bg-emerald-700 cursor-pointer"
                      >
                        Mulai Mencatat
                      </button>
                    </div>
                  );
                }

                return (
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-2">
                    {filteredPakanBuatan.map((rec) => (
                      <div
                        key={rec.id}
                        className="group relative rounded-xl border border-slate-100 bg-white p-5 dark:border-slate-800 dark:bg-slate-950 transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5"
                      >
                        {/* Card Header */}
                        <div className="flex items-start justify-between border-b border-slate-100 dark:border-slate-900 pb-3 mb-3">
                          <div className="flex items-center gap-2.5">
                            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-100 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400">
                              <Package className="h-4.5 w-4.5" />
                            </div>
                            <div>
                              <h4 className="font-extrabold text-slate-800 dark:text-slate-100 text-[13px]">
                                Pakan: {rec.jenisPakan}
                              </h4>
                              <p className="text-[10px] text-slate-400">
                                Tanggal Input: {rec.tanggalPencatatan}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <button
                              onClick={() => {
                                setSelectedPakanBuatanForPrint(rec);
                                setShowPakanBuatanPrintModal(true);
                              }}
                              className="p-1 rounded-md text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 transition-all cursor-pointer"
                              title="Cetak Catatan Ini"
                            >
                              <Printer className="h-3.5 w-3.5" />
                            </button>
                            <button
                              onClick={() => handleOpenPakanBuatanModal(rec)}
                              className="p-1 rounded-md text-slate-400 hover:text-blue-500 hover:bg-slate-50 dark:hover:bg-slate-900 transition-all cursor-pointer"
                              title="Edit Catatan"
                            >
                              <Edit className="h-3.5 w-3.5" />
                            </button>
                            <button
                              onClick={() => {
                                if (confirm(`Hapus catatan pakan buatan ${rec.jenisPakan}?`)) {
                                  deletePakanBuatanRecord(rec.id);
                                }
                              }}
                              className="p-1 rounded-md text-slate-400 hover:text-rose-500 hover:bg-slate-50 dark:hover:bg-slate-900 transition-all cursor-pointer"
                              title="Hapus Catatan"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>

                        {/* Detail Fields */}
                        <div className="space-y-2.5">
                          <div className="grid grid-cols-3 gap-1">
                            <span className="text-slate-400 font-medium">Jadwal Pemberian:</span>
                            <span className="col-span-2 font-semibold text-slate-800 dark:text-slate-200">
                              {rec.jadwalPemberian}
                            </span>
                          </div>
                          <div className="grid grid-cols-3 gap-1">
                            <span className="text-slate-400 font-medium">Takaran Pakan:</span>
                            <span className="col-span-2 font-mono font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-500/10 dark:bg-indigo-500/5 px-2 py-0.5 rounded-md inline-block w-fit">
                              {rec.takaranPakan}
                            </span>
                          </div>
                          <div className="grid grid-cols-3 gap-1">
                            <span className="text-slate-400 font-medium">Bahan Utama Pakan:</span>
                            <span className="col-span-2 text-slate-600 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-slate-900/60 p-2 rounded-lg border border-slate-100 dark:border-slate-800">
                              {rec.bahanUtama}
                            </span>
                          </div>
                          {rec.catatan && (
                            <div className="border-t border-slate-50 dark:border-slate-900/40 pt-2.5 mt-2.5">
                              <span className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">Catatan Tambahan:</span>
                              <p className="text-slate-500 dark:text-slate-400 italic bg-amber-500/5 p-2 rounded-lg border border-amber-500/10 text-[11px] leading-relaxed">
                                "{rec.catatan}"
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                );
              })()}
            </div>
          )}

          {/* SECTION 7: CATATAN SOP (PEMBENIHAN, PEMBESARAN & PEMBUATAN PAKAN MANDIRI) */}
          {budidayaActiveSegment === 'catatan_sop' && (
            <div className="space-y-4 animate-fade-in text-xs text-slate-700 dark:text-slate-300">
              
              {/* Header & Quick Category Stats */}
              <div className="rounded-xl border border-slate-100 bg-linear-to-r from-emerald-900 via-teal-900 to-slate-900 p-5 text-white shadow-lg">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="rounded-md bg-emerald-500/20 px-2 py-0.5 text-[10px] font-extrabold text-emerald-300 border border-emerald-400/30 uppercase tracking-wide">
                        Standar Operasional Prosedur
                      </span>
                      <span className="text-[10px] text-emerald-200/80">UPTD BBKI Kotabaru</span>
                    </div>
                    <h3 className="text-base font-black text-white flex items-center gap-2">
                      <ClipboardList className="h-5 w-5 text-emerald-400" />
                      Catatan SOP Budidaya &amp; Pakan Mandiri
                    </h3>
                    <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
                      Panduan baku Prosedur Operasional Standar mencakup tahapan Pembenihan (Hatchery), Pembesaran (Grow-out), serta Pembuatan Pakan Mandiri untuk menjamin mutu produksi dan keselamatan kerja.
                    </p>
                  </div>

                  <div className="flex items-center gap-2 self-start md:self-center">
                    <button
                      id="btn-add-sop"
                      onClick={() => handleOpenSopModal(null, 'Pembenihan')}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-600 px-3.5 py-2 font-bold text-white shadow-md transition-all cursor-pointer text-xs"
                    >
                      <Plus className="h-4 w-4" />
                      <span>Tambah SOP Baru</span>
                    </button>
                  </div>
                </div>

                {/* Sub-Category Summary Badges */}
                <div className="mt-4 pt-3 border-t border-white/10 grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div
                    onClick={() => setFilterSopCategory('Pembenihan')}
                    className={`cursor-pointer rounded-lg p-2.5 transition-all border ${
                      filterSopCategory === 'Pembenihan'
                        ? 'bg-emerald-800/80 border-emerald-400 shadow-sm'
                        : 'bg-white/5 border-white/10 hover:bg-white/10'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-emerald-200 flex items-center gap-1.5">
                        <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
                        1. SOP Pembenihan
                      </span>
                      <span className="font-mono text-xs font-black bg-emerald-500/30 px-2 py-0.5 rounded-md text-emerald-200">
                        {sopRecords.filter(s => s.category === 'Pembenihan').length} Dokumen
                      </span>
                    </div>
                  </div>

                  <div
                    onClick={() => setFilterSopCategory('Pembesaran')}
                    className={`cursor-pointer rounded-lg p-2.5 transition-all border ${
                      filterSopCategory === 'Pembesaran'
                        ? 'bg-sky-800/80 border-sky-400 shadow-sm'
                        : 'bg-white/5 border-white/10 hover:bg-white/10'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-sky-200 flex items-center gap-1.5">
                        <TrendingUp className="h-3.5 w-3.5 text-sky-400" />
                        2. SOP Pembesaran
                      </span>
                      <span className="font-mono text-xs font-black bg-sky-500/30 px-2 py-0.5 rounded-md text-sky-200">
                        {sopRecords.filter(s => s.category === 'Pembesaran').length} Dokumen
                      </span>
                    </div>
                  </div>

                  <div
                    onClick={() => setFilterSopCategory('Pembuatan Pakan Mandiri')}
                    className={`cursor-pointer rounded-lg p-2.5 transition-all border ${
                      filterSopCategory === 'Pembuatan Pakan Mandiri'
                        ? 'bg-amber-800/80 border-amber-400 shadow-sm'
                        : 'bg-white/5 border-white/10 hover:bg-white/10'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-amber-200 flex items-center gap-1.5">
                        <Package className="h-3.5 w-3.5 text-amber-400" />
                        3. SOP Pakan Mandiri
                      </span>
                      <span className="font-mono text-xs font-black bg-amber-500/30 px-2 py-0.5 rounded-md text-amber-200">
                        {sopRecords.filter(s => s.category === 'Pembuatan Pakan Mandiri').length} Dokumen
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Filter and Actions Bar */}
              <div className="rounded-xl border border-slate-100 bg-white p-4 dark:border-slate-800 dark:bg-slate-950 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-xs">
                <div className="flex flex-wrap items-center gap-3 flex-1">
                  <div>
                    <label className="block text-[10px] text-slate-400 mb-1 font-bold">Kategori SOP</label>
                    <select
                      id="filter-sop-category"
                      value={filterSopCategory}
                      onChange={(e) => setFilterSopCategory(e.target.value)}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 font-bold text-slate-700 focus:border-emerald-500 focus:outline-hidden dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
                    >
                      <option value="Semua">Semua Kategori (3 Modul)</option>
                      <option value="Pembenihan">SOP Pembenihan</option>
                      <option value="Pembesaran">SOP Pembesaran</option>
                      <option value="Pembuatan Pakan Mandiri">SOP Pembuatan Pakan Mandiri</option>
                    </select>
                  </div>
                  <div className="flex-1 min-w-[200px]">
                    <label className="block text-[10px] text-slate-400 mb-1 font-bold">Cari Dokumen SOP</label>
                    <div className="relative">
                      <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-400" />
                      <input
                        id="search-sop-text"
                        type="text"
                        placeholder="Cari judul, komoditas, lokasi, atau prosedur..."
                        value={searchSopText}
                        onChange={(e) => setSearchSopText(e.target.value)}
                        className="w-full rounded-lg border border-slate-200 bg-slate-50 pl-8 pr-3 py-1.5 text-xs text-slate-700 placeholder-slate-400 focus:border-emerald-500 focus:outline-hidden dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <div className="dropdown relative inline-block">
                    <button
                      id="btn-print-sop-menu"
                      onClick={() => {
                        setSelectedSopForPrint(null);
                        setSopPrintCategoryFilter(filterSopCategory);
                        setShowSopPrintModal(true);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 px-3 py-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 shadow-xs transition-all cursor-pointer"
                    >
                      <Printer className="h-4 w-4" />
                      <span>Cetak SOP ({filterSopCategory})</span>
                    </button>
                  </div>

                  <button
                    id="btn-add-sop-record"
                    onClick={() => handleOpenSopModal(null, filterSopCategory !== 'Semua' ? filterSopCategory as SopCategory : 'Pembenihan')}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 shadow-md transition-all cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Tambah SOP Baru</span>
                  </button>
                </div>
              </div>

              {/* Records Grid */}
              {(() => {
                const filteredSops = sopRecords.filter(rec => {
                  const matchesCategory = filterSopCategory === 'Semua' || rec.category === filterSopCategory;
                  const query = searchSopText.toLowerCase();
                  const matchesSearch = 
                    rec.title.toLowerCase().includes(query) ||
                    (rec.commodityOrType && rec.commodityOrType.toLowerCase().includes(query)) ||
                    (rec.targetStage && rec.targetStage.toLowerCase().includes(query)) ||
                    rec.standardProcedure.toLowerCase().includes(query) ||
                    (rec.parameterStandards && rec.parameterStandards.toLowerCase().includes(query)) ||
                    (rec.preparedBy && rec.preparedBy.toLowerCase().includes(query));

                  return matchesCategory && matchesSearch;
                });

                if (filteredSops.length === 0) {
                  return (
                    <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/50 p-12 text-center dark:border-slate-800 dark:bg-slate-900/10">
                      <FileCheck className="mx-auto h-8 w-8 text-slate-300 animate-bounce" />
                      <h4 className="mt-4 font-bold text-slate-700 dark:text-slate-300 text-sm">Tidak Ada Dokumen SOP Ditemukan</h4>
                      <p className="mt-1 text-slate-400 max-w-md mx-auto">
                        Belum ada catatan Standar Operasional Prosedur untuk kategori "{filterSopCategory}". Silakan tambahkan SOP baru.
                      </p>
                      <button
                        onClick={() => handleOpenSopModal(null, filterSopCategory === 'Semua' ? 'Pembenihan' : filterSopCategory as SopCategory)}
                        className="mt-4 rounded-lg bg-emerald-600 px-3.5 py-1.5 font-bold text-white hover:bg-emerald-700 cursor-pointer"
                      >
                        Tambah Catatan SOP
                      </button>
                    </div>
                  );
                }

                return (
                  <div className="grid gap-4 sm:grid-cols-1 lg:grid-cols-2">
                    {filteredSops.map((rec) => {
                      const categoryColors = {
                        'Pembenihan': {
                          badge: 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
                          icon: <Sparkles className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />,
                          accent: 'border-l-4 border-l-emerald-500'
                        },
                        'Pembesaran': {
                          badge: 'bg-sky-100 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 border-sky-200 dark:border-sky-800',
                          icon: <TrendingUp className="h-4 w-4 text-sky-600 dark:text-sky-400" />,
                          accent: 'border-l-4 border-l-sky-500'
                        },
                        'Pembuatan Pakan Mandiri': {
                          badge: 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800',
                          icon: <Package className="h-4 w-4 text-amber-600 dark:text-amber-400" />,
                          accent: 'border-l-4 border-l-amber-500'
                        }
                      }[rec.category] || {
                        badge: 'bg-slate-100 text-slate-700 border-slate-200',
                        icon: <FileText className="h-4 w-4 text-slate-600" />,
                        accent: 'border-l-4 border-l-slate-400'
                      };

                      return (
                        <div
                          key={rec.id}
                          className={`group relative rounded-xl border border-slate-100 bg-white p-5 dark:border-slate-800 dark:bg-slate-950 transition-all duration-300 hover:shadow-lg ${categoryColors.accent}`}
                        >
                          {/* Card Header */}
                          <div className="flex items-start justify-between border-b border-slate-100 dark:border-slate-900 pb-3 mb-3 gap-2">
                            <div className="space-y-1">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-extrabold ${categoryColors.badge}`}>
                                  {categoryColors.icon}
                                  {rec.category}
                                </span>
                                {rec.commodityOrType && (
                                  <span className="rounded-md bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-[10px] font-bold text-slate-600 dark:text-slate-300">
                                    {rec.commodityOrType}
                                  </span>
                                )}
                              </div>
                              <h4 className="font-black text-slate-800 dark:text-slate-100 text-sm mt-1 leading-snug">
                                {rec.title}
                              </h4>
                              {rec.targetStage && (
                                <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium flex items-center gap-1">
                                  <Building className="h-3 w-3 text-slate-400" />
                                  <span>Unit/Lokasi: {rec.targetStage}</span>
                                </p>
                              )}
                            </div>

                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                onClick={() => {
                                  setSelectedSopForPrint(rec);
                                  setShowSopPrintModal(true);
                                }}
                                className="p-1.5 rounded-md text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 transition-all cursor-pointer"
                                title="Cetak Lembar Dokumen SOP Ini"
                              >
                                <Printer className="h-3.5 w-3.5" />
                              </button>
                              <button
                                onClick={() => handleOpenSopModal(rec)}
                                className="p-1.5 rounded-md text-slate-400 hover:text-blue-600 hover:bg-slate-100 dark:hover:bg-slate-900 transition-all cursor-pointer"
                                title="Edit Dokumen SOP"
                              >
                                <Edit className="h-3.5 w-3.5" />
                              </button>
                              <button
                                onClick={() => {
                                  if (confirm(`Hapus catatan SOP "${rec.title}"?`)) {
                                    deleteSopRecord(rec.id);
                                  }
                                }}
                                className="p-1.5 rounded-md text-slate-400 hover:text-rose-600 hover:bg-slate-100 dark:hover:bg-slate-900 transition-all cursor-pointer"
                                title="Hapus Dokumen SOP"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>

                          {/* Procedure Steps */}
                          <div className="space-y-3">
                            <div>
                              <span className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1 flex items-center gap-1">
                                <CheckCircle2 className="h-3 w-3 text-emerald-500" />
                                Prosedur Operasional Standar:
                              </span>
                              <div className="rounded-lg bg-slate-50 dark:bg-slate-900/80 p-3 text-slate-700 dark:text-slate-300 text-[11px] leading-relaxed border border-slate-100 dark:border-slate-800 font-mono whitespace-pre-line">
                                {rec.standardProcedure}
                              </div>
                            </div>

                            {/* Key Parameters */}
                            {rec.parameterStandards && (
                              <div>
                                <span className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">
                                  Standar Kriteria &amp; Parameter Kunci:
                                </span>
                                <div className="rounded-lg bg-emerald-500/5 p-2.5 text-emerald-800 dark:text-emerald-300 text-[11px] border border-emerald-500/20 font-semibold">
                                  {rec.parameterStandards}
                                </div>
                              </div>
                            )}

                            {/* Safety & K3 */}
                            {rec.safetyNotes && (
                              <div>
                                <span className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">
                                  Catatan K3 &amp; Keselamatan Kerja:
                                </span>
                                <div className="rounded-lg bg-amber-500/5 p-2 text-amber-800 dark:text-amber-300 text-[11px] border border-amber-500/20 italic">
                                  ⚠️ {rec.safetyNotes}
                                </div>
                              </div>
                            )}

                            {/* Footer Signatures */}
                            <div className="pt-2 border-t border-slate-100 dark:border-slate-900 flex flex-wrap items-center justify-between gap-2 text-[10px] text-slate-400">
                              <div className="flex items-center gap-1.5">
                                <User className="h-3 w-3" />
                                <span>Penyusun: <strong className="text-slate-700 dark:text-slate-300">{rec.preparedBy}</strong></span>
                              </div>
                              {rec.approvedBy && (
                                <div className="flex items-center gap-1.5">
                                  <Shield className="h-3 w-3 text-emerald-500" />
                                  <span>Disetujui: <strong className="text-emerald-700 dark:text-emerald-400">{rec.approvedBy}</strong></span>
                                </div>
                              )}
                              <div className="flex items-center gap-1 text-slate-400 font-mono">
                                <Calendar className="h-3 w-3" />
                                <span>Efektif: {rec.revisedDate}</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                );
              })()}
            </div>
          )}

        </div>
      )}

      {/* MODAL: Input / Edit Catatan Pakan Alami */}
      {showPakanAlamiModal && (
        <div id="modal-pakan-alami" className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs overflow-y-auto">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl dark:bg-slate-950 border border-slate-100 dark:border-slate-800 my-8 animate-fade-in">
            <div className="mb-4 flex items-center justify-between border-b border-slate-100 dark:border-slate-900 pb-3">
              <h3 className="text-sm font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                <Leaf className="h-4.5 w-4.5 text-emerald-600 animate-pulse" />
                {selectedPakanAlamiForEdit ? 'Perbarui Catatan Pakan Alami' : 'Catatan Pakan Alami Baru'}
              </h3>
              <button
                onClick={() => setShowPakanAlamiModal(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer p-1 rounded-md"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitPakanAlami} className="space-y-4 text-xs">
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Jenis Pakan Alami</label>
                  <select
                    id="pa-form-jenis"
                    required
                    className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900 font-semibold"
                    value={paJenisPakan}
                    onChange={(e) => setPaJenisPakan(e.target.value)}
                  >
                    <option value="Skeletonema">Skeletonema</option>
                    <option value="Cacing sutera">Cacing sutera</option>
                    <option value="Chlorella">Chlorella</option>
                    <option value="Rotifera">Rotifera</option>
                    <option value="Artemia">Artemia</option>
                    <option value="Lain-lain">Lain-lain (Input Manual)</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Tanggal Pencatatan</label>
                  <input
                    id="pa-form-tanggal"
                    type="date"
                    required
                    className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900 font-mono"
                    value={paTanggalPencatatan}
                    onChange={(e) => setPaTanggalPencatatan(e.target.value)}
                  />
                </div>
              </div>

              {paJenisPakan === 'Lain-lain' && (
                <div className="animate-fade-in">
                  <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Masukkan Jenis Pakan Alami Kustom</label>
                  <input
                    id="pa-form-jenis-kustom"
                    type="text"
                    required
                    placeholder="Contoh: Dunaliella, Tetraselmis, Infusoria, Daphnia, dll"
                    className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900 font-semibold"
                    value={paCustomJenisPakan}
                    onChange={(e) => setPaCustomJenisPakan(e.target.value)}
                  />
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Jadwal Pemberian Pakan</label>
                  <input
                    id="pa-form-jadwal"
                    type="text"
                    required
                    placeholder="Contoh: Pagi 08:00, Sore 16:00"
                    className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900 font-semibold"
                    value={paJadwalPemberian}
                    onChange={(e) => setPaJadwalPemberian(e.target.value)}
                  />
                </div>

                <div>
                  <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Takaran Pakan Alami (per Liter)</label>
                  <input
                    id="pa-form-takaran"
                    type="text"
                    required
                    placeholder="Contoh: 5 sel/ml atau 10 ind/ml"
                    className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900 font-semibold"
                    value={paTakaranPerLiter}
                    onChange={(e) => setPaTakaranPerLiter(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Bahan Utama Pembentuk Pakan Alami</label>
                <textarea
                  id="pa-form-bahan-utama"
                  required
                  rows={2}
                  placeholder="Sebutkan media, pupuk, atau starter pembentuk. Contoh: Pupuk Conway, NaSiO3, air steril 30 ppt"
                  className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900 font-semibold"
                  value={paBahanUtama}
                  onChange={(e) => setPaBahanUtama(e.target.value)}
                />
              </div>

              <div>
                <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Kultur Masal Pakan Alami</label>
                <textarea
                  id="pa-form-kultur-masal"
                  required
                  rows={2}
                  placeholder="Detail metode kultur masal. Contoh: Bak beton kapasitas 10 ton di area outdoor terlindung dari hujan"
                  className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900 font-semibold"
                  value={paKulturMasal}
                  onChange={(e) => setPaKulturMasal(e.target.value)}
                />
              </div>

              <div>
                <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Catatan Tambahan (Opsional)</label>
                <textarea
                  id="pa-form-catatan"
                  rows={2}
                  placeholder="Informasi pelengkap lainnya..."
                  className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900"
                  value={paCatatan}
                  onChange={(e) => setPaCatatan(e.target.value)}
                />
              </div>

              <div className="flex justify-end gap-2 border-t border-slate-100 dark:border-slate-900 pt-3 mt-4">
                <button
                  type="button"
                  onClick={() => setShowPakanAlamiModal(false)}
                  className="rounded-lg border border-slate-200 bg-white px-4 py-2 font-bold text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-emerald-600 px-5 py-2 font-bold text-white hover:bg-emerald-700 shadow-md cursor-pointer transition-all"
                >
                  {selectedPakanAlamiForEdit ? 'Perbarui' : 'Simpan Catatan'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* MODAL: Input / Edit Catatan Pakan Buatan */}
      {showPakanBuatanModal && (
        <div id="modal-pakan-buatan" className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs overflow-y-auto">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl dark:bg-slate-950 border border-slate-100 dark:border-slate-800 my-8 animate-fade-in">
            <div className="mb-4 flex items-center justify-between border-b border-slate-100 dark:border-slate-900 pb-3">
              <h3 className="text-sm font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                <Package className="h-4.5 w-4.5 text-indigo-600 animate-pulse" />
                {selectedPakanBuatanForEdit ? 'Perbarui Catatan Pakan Buatan' : 'Catatan Pakan Buatan Baru'}
              </h3>
              <button
                onClick={() => setShowPakanBuatanModal(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer p-1 rounded-md"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitPakanBuatan} className="space-y-4 text-xs">
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Jenis Pakan Buatan Pembenihan</label>
                  <select
                    id="pb-form-jenis"
                    required
                    className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900 font-semibold"
                    value={pbJenisPakan}
                    onChange={(e) => setPbJenisPakan(e.target.value)}
                  >
                    <option value="Udang Vaname">Udang Vaname</option>
                    <option value="Udang Windu">Udang Windu</option>
                    <option value="Bandeng">Bandeng</option>
                    <option value="Ikan tawar">Ikan tawar</option>
                    <option value="Lain-lain">Lain-lain (Input Manual)</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Tanggal Pencatatan</label>
                  <input
                    id="pb-form-tanggal"
                    type="date"
                    required
                    className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900 font-mono"
                    value={pbTanggalPencatatan}
                    onChange={(e) => setPbTanggalPencatatan(e.target.value)}
                  />
                </div>
              </div>

              {pbJenisPakan === 'Lain-lain' && (
                <div className="animate-fade-in">
                  <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Masukkan Jenis Pakan Kustom</label>
                  <input
                    id="pb-form-jenis-kustom"
                    type="text"
                    required
                    placeholder="Contoh: Lobster Air Tawar, Ikan Nila, dll"
                    className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900 font-semibold"
                    value={pbCustomJenisPakan}
                    onChange={(e) => setPbCustomJenisPakan(e.target.value)}
                  />
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Jadwal Pemberian Pakan</label>
                  <input
                    id="pb-form-jadwal"
                    type="text"
                    required
                    placeholder="Contoh: 07:00, 11:00, 15:00, 19:00, 23:00"
                    className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900 font-semibold"
                    value={pbJadwalPemberian}
                    onChange={(e) => setPbJadwalPemberian(e.target.value)}
                  />
                </div>

                <div>
                  <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Takaran Pakan Buatan</label>
                  <div className="flex gap-2">
                    <input
                      id="pb-form-takaran-val"
                      type="number"
                      step="any"
                      required
                      placeholder="Jumlah"
                      className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900 font-semibold font-mono"
                      value={pbTakaranValue}
                      onChange={(e) => setPbTakaranValue(e.target.value)}
                    />
                    <select
                      id="pb-form-takaran-unit"
                      className="rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900 font-bold"
                      value={pbTakaranUnit}
                      onChange={(e) => setPbTakaranUnit(e.target.value)}
                    >
                      <option value="mg">mg</option>
                      <option value="gr">gr</option>
                      <option value="kg">kg</option>
                    </select>
                  </div>
                </div>
              </div>

              <div>
                <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Bahan Utama Pakan Buatan</label>
                <textarea
                  id="pb-form-bahan-utama"
                  required
                  rows={2}
                  placeholder="Detail bahan utama pakan. Contoh: Tepung Ikan kualitas tinggi, Tepung Rebon, Minyak Ikan, Vitamin Premix, Binder"
                  className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900 font-semibold"
                  value={pbBahanUtama}
                  onChange={(e) => setPbBahanUtama(e.target.value)}
                />
              </div>

              <div>
                <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Catatan Tambahan (Opsional)</label>
                <textarea
                  id="pb-form-catatan"
                  rows={2}
                  placeholder="Informasi pelengkap pakan buatan..."
                  className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900"
                  value={pbCatatan}
                  onChange={(e) => setPbCatatan(e.target.value)}
                />
              </div>

              <div className="flex justify-end gap-2 border-t border-slate-100 dark:border-slate-900 pt-3 mt-4">
                <button
                  type="button"
                  onClick={() => setShowPakanBuatanModal(false)}
                  className="rounded-lg border border-slate-200 bg-white px-4 py-2 font-bold text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-emerald-600 px-5 py-2 font-bold text-white hover:bg-emerald-700 shadow-md cursor-pointer transition-all"
                >
                  {selectedPakanBuatanForEdit ? 'Perbarui' : 'Simpan Catatan'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* MODAL: Input / Edit Catatan SOP */}
      {showSopModal && (
        <div id="modal-sop-record" className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs overflow-y-auto">
          <div className="w-full max-w-2xl rounded-2xl bg-white p-6 shadow-2xl dark:bg-slate-950 border border-slate-100 dark:border-slate-800 my-8 animate-fade-in">
            <div className="mb-4 flex items-center justify-between border-b border-slate-100 dark:border-slate-900 pb-3">
              <h3 className="text-sm font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                <ClipboardList className="h-5 w-5 text-emerald-600" />
                {selectedSopForEdit ? 'Perbarui Catatan SOP' : 'Tambah Catatan SOP Baru'}
              </h3>
              <button
                onClick={() => setShowSopModal(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer p-1 rounded-md"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitSop} className="space-y-4 text-xs">
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Kategori SOP *</label>
                  <select
                    id="sop-form-category"
                    required
                    className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900 font-bold"
                    value={sopCategory}
                    onChange={(e) => setSopCategory(e.target.value as SopCategory)}
                  >
                    <option value="Pembenihan">1. Pembenihan (Hatchery / Breeding)</option>
                    <option value="Pembesaran">2. Pembesaran (Grow-out / Enlistment)</option>
                    <option value="Pembuatan Pakan Mandiri">3. Pembuatan Pakan Mandiri (Feed Formulation)</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Tanggal Berlaku / Efektif</label>
                  <input
                    id="sop-form-date"
                    type="date"
                    required
                    className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900 font-mono"
                    value={sopRevisedDate}
                    onChange={(e) => setSopRevisedDate(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Judul Standar Operasional Prosedur (SOP) *</label>
                <input
                  id="sop-form-title"
                  type="text"
                  required
                  placeholder="Misal: SOP Seleksi Induk & Pemijahan Ikan Nila Merah"
                  className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900 font-semibold"
                  value={sopTitle}
                  onChange={(e) => setSopTitle(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Komoditas / Jenis Spesifik</label>
                  <input
                    id="sop-form-commodity"
                    type="text"
                    placeholder="Misal: Nila Merah / Udang Vaname / Pelet Apung 30%"
                    className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900"
                    value={sopCommodityOrType}
                    onChange={(e) => setSopCommodityOrType(e.target.value)}
                  />
                </div>

                <div>
                  <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Unit Kerja / Lokasi Operasional</label>
                  <input
                    id="sop-form-stage"
                    type="text"
                    placeholder="Misal: Hatchery Air Tawar / Tambak Petak 2 / Mesin Extruder"
                    className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900"
                    value={sopTargetStage}
                    onChange={(e) => setSopTargetStage(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Langkah-Langkah Prosedur Standar (Urutan Kerja) *</label>
                <textarea
                  id="sop-form-procedure"
                  required
                  rows={5}
                  placeholder="1. Langkah pertama...&#10;2. Langkah kedua...&#10;3. Langkah ketiga..."
                  className="w-full rounded-lg border border-slate-200 bg-white p-2.5 text-xs dark:border-slate-800 dark:bg-slate-900 font-mono leading-relaxed"
                  value={sopStandardProcedure}
                  onChange={(e) => setSopStandardProcedure(e.target.value)}
                />
              </div>

              <div>
                <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Standar Parameter Kunci / Kriteria Keberhasilan</label>
                <input
                  id="sop-form-parameters"
                  type="text"
                  placeholder="Misal: pH: 7.0 - 8.2, DO > 4.5 mg/L, Suhu: 28 - 30°C, Daya Apung > 95%"
                  className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900"
                  value={sopParameterStandards}
                  onChange={(e) => setSopParameterStandards(e.target.value)}
                />
              </div>

              <div>
                <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Catatan Keselamatan &amp; Kesehatan Kerja (K3) / Sanitasi</label>
                <input
                  id="sop-form-safety"
                  type="text"
                  placeholder="Misal: Gunakan APD masker N95, sarung tangan & boots karet saat sterilisasi"
                  className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900"
                  value={sopSafetyNotes}
                  onChange={(e) => setSopSafetyNotes(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Penanggung Jawab / Penyusun</label>
                  <input
                    id="sop-form-prepared"
                    type="text"
                    required
                    placeholder="Nama Teknisi / Penyusun"
                    className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900"
                    value={sopPreparedBy}
                    onChange={(e) => setSopPreparedBy(e.target.value)}
                  />
                </div>

                <div>
                  <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Disetujui Oleh (Pejabat / Kepala)</label>
                  <input
                    id="sop-form-approved"
                    type="text"
                    placeholder="Misal: Susi Aengraini, S.Pi, M.Pi (Kepala UPTD)"
                    className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900"
                    value={sopApprovedBy}
                    onChange={(e) => setSopApprovedBy(e.target.value)}
                  />
                </div>
              </div>

              <div className="mt-6 flex justify-end gap-2 border-t border-slate-100 dark:border-slate-900 pt-4">
                <button
                  type="button"
                  onClick={() => setShowSopModal(false)}
                  className="rounded-lg border border-slate-200 px-4 py-2 font-bold text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-900 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-emerald-600 px-5 py-2 font-bold text-white hover:bg-emerald-700 shadow-md cursor-pointer"
                >
                  {selectedSopForEdit ? 'Simpan Perubahan' : 'Tambah SOP'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Submit Daily work performance log */}
      {showLogModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs overflow-y-auto">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl dark:bg-slate-950 border border-slate-100 dark:border-slate-800 my-8 max-h-[90vh] overflow-y-auto">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-500/10 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400">
                  <Clock className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                    {editingLogId ? 'Ubah Laporan Kinerja Karyawan' : 'Pencatatan Laporan Kinerja Karyawan'}
                  </h3>
                  <p className="text-[10px] text-slate-400">Pencatatan aktivitas tugas, jam shift kerja & bukti kegiatan</p>
                </div>
              </div>
              <button onClick={() => setShowLogModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitLog} className="space-y-4 text-xs">
              <div className="rounded-lg bg-slate-50 p-2.5 dark:bg-slate-900 border border-slate-100 dark:border-slate-800">
                <p className="font-semibold text-slate-500">Nama Pelapor: <strong className="text-slate-800 dark:text-slate-200">{currentUser.name}</strong></p>
                <p className="font-semibold text-slate-500 mt-1">Jabatan Peran: <strong className="text-blue-600">{currentUser.role}</strong></p>
              </div>

              {/* Tanggal & Hari Input */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Tanggal Kerja *</label>
                  <input
                    type="date"
                    required
                    className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900 font-mono text-xs focus:ring-1 focus:ring-blue-500 outline-none"
                    value={logDate}
                    onChange={(e) => setLogDate(e.target.value)}
                  />
                </div>
                <div>
                  <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Hari (Otomatis)</label>
                  <div className="w-full rounded-lg border border-slate-200 bg-slate-100 p-2.5 dark:border-slate-800 dark:bg-slate-900/60 font-bold text-blue-600 dark:text-blue-400 text-xs flex items-center justify-center">
                    {getIndonesianDayName(logDate)}
                  </div>
                </div>
              </div>

              {/* Shift Kerja & Jam Shift */}
              <div className="rounded-xl border border-blue-100 bg-blue-50/40 p-3.5 dark:border-blue-900/30 dark:bg-blue-950/20 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 font-bold text-blue-900 dark:text-blue-200 text-xs">
                    <Clock className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                    <span>Pilihan Shift & Jam Kerja *</span>
                  </div>
                  <span className="text-[10px] font-mono font-semibold text-blue-600 dark:text-blue-400 bg-white dark:bg-slate-900 px-2 py-0.5 rounded border border-blue-200 dark:border-blue-900">
                    {logShiftStart} - {logShiftEnd}
                  </span>
                </div>

                <div>
                  <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400 text-[11px]">Jenis Shift</label>
                  <select
                    id="log-form-shift-type"
                    className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900 font-semibold text-xs focus:ring-1 focus:ring-blue-500 outline-none"
                    value={logShiftType}
                    onChange={(e) => handleShiftPresetChange(e.target.value)}
                  >
                    <option value="Shift Reguler">Shift Reguler (08:00 - 16:00)</option>
                    <option value="Shift Pagi">Shift Pagi (07:00 - 15:00)</option>
                    <option value="Shift Siang / Sore">Shift Siang / Sore (14:00 - 22:00)</option>
                    <option value="Shift Malam / Jaga Kolam">Shift Malam / Jaga Kolam (22:00 - 06:00)</option>
                    <option value="Piket Khusus">Piket Khusus (08:00 - 14:00)</option>
                    <option value="Kustom / Jam Fleksibel">Kustom / Jam Fleksibel</option>
                  </select>
                </div>

                {/* Jam Mulai & Jam Selesai Shift */}
                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div>
                    <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400 text-[11px]">
                      Jam Mulai Shift *
                    </label>
                    <input
                      id="log-form-shift-start"
                      type="time"
                      required
                      className="w-full rounded-lg border border-slate-200 bg-white p-2 dark:border-slate-800 dark:bg-slate-900 font-mono text-xs font-semibold focus:ring-1 focus:ring-blue-500 outline-none"
                      value={logShiftStart}
                      onChange={(e) => handleShiftTimeChange(e.target.value, logShiftEnd)}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400 text-[11px]">
                      Jam Selesai Shift *
                    </label>
                    <input
                      id="log-form-shift-end"
                      type="time"
                      required
                      className="w-full rounded-lg border border-slate-200 bg-white p-2 dark:border-slate-800 dark:bg-slate-900 font-mono text-xs font-semibold focus:ring-1 focus:ring-blue-500 outline-none"
                      value={logShiftEnd}
                      onChange={(e) => handleShiftTimeChange(logShiftStart, e.target.value)}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between text-[11px] pt-1 text-slate-500 border-t border-blue-100 dark:border-blue-900/30">
                  <span>Estimasi Jam Kerja Shift:</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">
                    {calculateHoursFromTimes(logShiftStart, logShiftEnd)} Jam
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 items-center">
                <div>
                  <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Durasi Jam Efektif *</label>
                  <div className="relative">
                    <input
                      id="log-form-hours"
                      type="number"
                      required
                      min={1}
                      max={24}
                      step="0.5"
                      className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900 font-mono text-xs font-bold"
                      value={logHours}
                      onChange={(e) => setLogHours(Number(e.target.value))}
                    />
                    <span className="absolute right-3 top-2.5 text-xs text-slate-400 font-medium pointer-events-none">
                      Jam
                    </span>
                  </div>
                </div>
                <div className="text-[11px] text-slate-400 pt-4">
                  Dihitung otomatis dari jam shift, dapat disesuaikan jika ada lembur / jeda istirahat.
                </div>
              </div>

              <div>
                <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Deskripsi Rincian Pekerjaan</label>
                <textarea
                  required
                  rows={4}
                  className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900"
                  value={logActivity}
                  onChange={(e) => setLogActivity(e.target.value)}
                  placeholder="Tuliskan detail pekerjaan: membersihkan kolam pendederan nila blok A1, pemberian pakan induk nila 10kg, pengiriman pesanan nener bandeng..."
                />
              </div>

              <div>
                <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Foto Kegiatan (Laporan Harian)</label>
                <div
                  onDragOver={handleLogDragOver}
                  onDragLeave={handleLogDragLeave}
                  onDrop={handleLogDrop}
                  className={`relative border-2 border-dashed rounded-xl p-4 text-center transition-all flex flex-col items-center justify-center min-h-[140px] ${
                    isDragOver
                      ? 'border-blue-500 bg-blue-50/50 dark:bg-blue-950/20'
                      : logImageUrl
                      ? 'border-emerald-400 bg-emerald-50/10 dark:bg-emerald-950/5'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/30'
                  }`}
                >
                  {logImageUrl ? (
                    <div className="relative w-full h-32 rounded-lg overflow-hidden group">
                      <img
                        src={logImageUrl}
                        alt="Foto Kegiatan"
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                      <button
                        type="button"
                        onClick={() => setLogImageUrl('')}
                        className="absolute top-2 right-2 bg-rose-500 hover:bg-rose-600 text-white rounded-full p-1.5 shadow-md transition-colors"
                        title="Hapus foto"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ) : (
                    <>
                      <UploadCloud className="h-8 w-8 text-slate-400 mb-2 animate-bounce" />
                      <p className="font-medium text-slate-600 dark:text-slate-400 text-[11px]">
                        Tarik &amp; lepas foto kegiatan di sini, atau
                      </p>
                      <label className="mt-1.5 inline-flex items-center gap-1 cursor-pointer bg-blue-50 hover:bg-blue-100 text-blue-600 dark:bg-blue-950/40 dark:text-blue-400 dark:hover:bg-blue-950/60 px-2.5 py-1.5 rounded-lg border border-blue-100/50 dark:border-blue-900/40 font-bold transition-all text-[10px]">
                        <Camera className="h-3.5 w-3.5" />
                        <span>Pilih File Foto</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleLogFileChange}
                          className="hidden"
                        />
                      </label>
                      <p className="text-[9px] text-slate-400 mt-1">Format: JPG, PNG, WEBP</p>
                    </>
                  )}
                </div>
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  className="rounded-lg border border-slate-200 px-4 py-2 font-bold text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-400"
                  onClick={() => setShowLogModal(false)}
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-blue-600 px-5 py-2 font-bold text-white hover:bg-blue-700 shadow-md"
                >
                  Ajukan Verifikasi Kinerja
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Review / Validate work log (Kepala / TU) */}
      {showReviewModal && selectedLogForReview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl dark:bg-slate-950 border border-slate-100 dark:border-slate-800">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                Otorisasi &amp; Verifikasi Kinerja
              </h3>
              <button onClick={() => setShowReviewModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mb-4 rounded-lg bg-slate-50 p-3 dark:bg-slate-900 text-xs space-y-1.5">
              <p className="font-semibold">Pegawai: <strong className="text-slate-800 dark:text-slate-200">{selectedLogForReview.employeeName}</strong> ({selectedLogForReview.role})</p>
              
              <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500 font-medium">
                <span>Tanggal: <strong className="text-slate-700 dark:text-slate-300">{selectedLogForReview.date}</strong></span>
                <span>•</span>
                <span>Shift: <strong className="text-blue-600 dark:text-blue-400">{selectedLogForReview.shiftType || 'Shift Reguler'}</strong></span>
                {selectedLogForReview.shiftHours && (
                  <>
                    <span>•</span>
                    <span>Jam: <strong className="font-mono text-slate-700 dark:text-slate-300">{selectedLogForReview.shiftHours}</strong></span>
                  </>
                )}
                <span>•</span>
                <span>Durasi: <strong>{selectedLogForReview.durationHours} Jam</strong></span>
              </div>

              <p className="font-semibold pt-1">Aktivitas Dilaporkan: <span className="text-slate-600 dark:text-slate-300 italic">"{selectedLogForReview.activity}"</span></p>
              {selectedLogForReview.imageUrl && (
                <div className="mt-2 rounded-lg border border-slate-200 dark:border-slate-800 overflow-hidden bg-slate-100 dark:bg-slate-950">
                  <img
                    src={selectedLogForReview.imageUrl}
                    alt="Foto Kegiatan Review"
                    className="w-full h-32 object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>
              )}
            </div>

            <form onSubmit={handleSubmitReview} className="space-y-4 text-xs">
              <div>
                <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Keputusan Verifikator</label>
                <select
                  className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900 font-bold"
                  value={reviewStatus}
                  onChange={(e) => setReviewStatus(e.target.value as any)}
                >
                  <option value="Disetujui">Setujui (Sesuai Target Kinerja)</option>
                  <option value="Revisi">Revisi (Minta Penjelasan Tambahan)</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Catatan Tanggapan / Feedback</label>
                <textarea
                  rows={3}
                  className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900"
                  value={reviewFeedback}
                  onChange={(e) => setReviewFeedback(e.target.value)}
                  placeholder="Opsional: masukkan alasan disetujui, revisi, atau koreksi durasi jam..."
                />
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  className="rounded-lg border border-slate-200 px-4 py-2 font-bold text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-400"
                  onClick={() => setShowReviewModal(false)}
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-blue-600 px-5 py-2 font-bold text-white hover:bg-blue-700 shadow-md"
                >
                  Kirim Keputusan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Pratinjau & Cetak Laporan Bulanan */}
      {showPrintModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs overflow-y-auto">
          <div className="relative w-full max-w-4xl my-8 rounded-2xl bg-white p-6 shadow-2xl dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex flex-col max-h-[90vh]">
            {/* Header / Actions bar */}
            <div className="mb-4 flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div>
                <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                  <Printer className="h-4 w-4 text-emerald-500" />
                  Pratinjau Cetak Laporan Bulanan
                </h3>
                <p className="text-[10px] text-slate-400">Silakan cetak sebagai PDF atau kirim langsung ke printer Anda.</p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    window.print();
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-700 shadow-sm cursor-pointer transition-all"
                >
                  <Printer className="h-4 w-4" />
                  <span>Cetak / PDF</span>
                </button>
                <button
                  onClick={() => setShowPrintModal(false)}
                  className="rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-400 flex items-center gap-1"
                >
                  <X className="h-4 w-4" />
                  <span>Tutup</span>
                </button>
              </div>
            </div>

            {/* Scrollable Report Content Area */}
            <div className="overflow-y-auto flex-1 p-4 bg-slate-50 dark:bg-slate-900/40 rounded-xl border border-slate-100 dark:border-slate-800/80">
              
              {/* Injection of print-only CSS */}
              <style>{`
                @media print {
                  body * {
                    visibility: hidden;
                  }
                  #printable-report, #printable-report * {
                    visibility: visible;
                  }
                  #printable-report {
                    position: absolute;
                    left: 0;
                    top: 0;
                    width: 100%;
                    background: white !important;
                    color: black !important;
                    padding: 20px !important;
                  }
                  .print-page-break {
                    page-break-before: always;
                  }
                  .page-break-inside-avoid {
                    page-break-inside: avoid;
                  }
                }
              `}</style>

              {/* The printable document itself */}
              <div
                id="printable-report"
                className="bg-white dark:bg-slate-950 p-8 sm:p-12 rounded-lg shadow-sm border border-slate-200 dark:border-slate-800/80 text-slate-800 dark:text-slate-100 font-sans mx-auto max-w-[210mm]"
              >
                {/* Official Letterhead */}
                <div className="flex items-center justify-center gap-4 border-b-4 border-double border-slate-800 dark:border-slate-200 pb-4 mb-6 text-left">
                  <img src={uptdLogoUrl || "https://upload.wikimedia.org/wikipedia/commons/0/06/Lambang_Kabupaten_Kotabaru.png"} alt="Logo Saijaan" className="h-14 w-14 object-contain shrink-0" referrerPolicy="no-referrer" />
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 leading-tight">
                      Pemerintah Kabupaten Kotabaru
                    </h4>
                    <h3 className="text-sm font-extrabold uppercase tracking-widest text-slate-900 dark:text-white leading-tight mt-0.5">
                      Dinas Perikanan
                    </h3>
                    <h2 className="text-sm font-black uppercase text-blue-600 dark:text-blue-400 leading-snug mt-1">
                      UPTD. Balai Benih Kesehatan Ikan (BBKI)
                    </h2>
                    <p className="text-[9px] text-slate-400 mt-1 italic leading-normal">
                      Alamat: Jl. raya Berangas Km 11 Desa Gedambaan Kec.Pulaulaut Sigam.
                    </p>
                  </div>
                </div>

                {/* Title */}
                <div className="text-center mb-6">
                  <h3 className="text-xs font-extrabold uppercase tracking-wider underline text-slate-900 dark:text-white">
                    LAPORAN BULANAN KINERJA HARIAN PEGAWAI
                  </h3>
                  <p className="text-[10px] text-slate-500 mt-1">
                    Periode Bulan: <span className="font-bold text-slate-800 dark:text-slate-200">{formatMonthYearStr(selectedMonth)}</span>
                  </p>
                </div>

                {/* Metadata details */}
                <div className="grid grid-cols-2 gap-4 text-[10px] bg-slate-50 dark:bg-slate-900 p-3 rounded-lg border border-slate-100 dark:border-slate-800 mb-6">
                  <div className="space-y-1 text-left">
                    <p><span className="text-slate-400">Nama Pegawai:</span> <strong className="text-slate-900 dark:text-white">{selectedEmployeeName === 'all' ? 'Semua Pegawai UPTD' : selectedEmployeeName}</strong></p>
                    <p>
                      <span className="text-slate-400">Jabatan/Peran:</span>{' '}
                      <strong className="text-slate-700 dark:text-slate-300">
                        {selectedEmployeeName === 'all'
                          ? 'Seluruh Staf & Teknisi'
                          : (() => {
                              const empObj = employees?.find((e) => e.name === selectedEmployeeName);
                              if (empObj) {
                                return empObj.position || empObj.role;
                              }
                              const logObj = workLogs.find((l) => l.employeeName === selectedEmployeeName);
                              return logObj ? logObj.role : 'Pegawai';
                            })()}
                      </strong>
                    </p>
                    <p>
                      <span className="text-slate-400">Divisi:</span>{' '}
                      <strong className="text-slate-700 dark:text-slate-300">
                        {selectedEmployeeName === 'all'
                          ? '-'
                          : (() => {
                              const empObj = employees?.find((e) => e.name === selectedEmployeeName);
                              return empObj?.division || '-';
                            })()}
                      </strong>
                    </p>
                  </div>
                  <div className="space-y-1 text-right">
                    <p><span className="text-slate-400">Total Laporan:</span> <strong className="text-slate-900 dark:text-white">{filteredWorkLogs.length} Hari Kerja</strong></p>
                    <p>
                      <span className="text-slate-400">Total Durasi Jam:</span>{' '}
                      <strong className="text-emerald-600 dark:text-emerald-400">
                        {filteredWorkLogs.reduce((acc, curr) => acc + curr.durationHours, 0)} Jam Kerja
                      </strong>
                    </p>
                  </div>
                </div>

                {/* Table of logs */}
                {filteredWorkLogs.length === 0 ? (
                  <div className="py-12 text-center text-xs text-slate-400 border border-dashed border-slate-200 dark:border-slate-800 rounded-lg">
                    Tidak ditemukan catatan kinerja harian pada periode dan filter ini.
                  </div>
                ) : (
                  <table className="w-full text-left border-collapse text-[9px] border border-slate-200 dark:border-slate-800">
                    <thead>
                      <tr className="bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
                        <th className="p-2 font-bold border-r border-slate-200 dark:border-slate-800 text-center w-8">No</th>
                        <th className="p-2 font-bold border-r border-slate-200 dark:border-slate-800 text-center w-16">Hari</th>
                        <th className="p-2 font-bold border-r border-slate-200 dark:border-slate-800 text-center w-20">Tanggal</th>
                        {selectedEmployeeName === 'all' && (
                          <th className="p-2 font-bold border-r border-slate-200 dark:border-slate-800 w-28">Pegawai (Peran)</th>
                        )}
                        <th className="p-2 font-bold border-r border-slate-200 dark:border-slate-800 text-center w-28">Shift &amp; Jam</th>
                        <th className="p-2 font-bold border-r border-slate-200 dark:border-slate-800">Aktivitas &amp; Kegiatan Kerja</th>
                        <th className="p-2 font-bold border-r border-slate-200 dark:border-slate-800 text-center w-12">Durasi</th>
                        <th className="p-2 font-bold text-center w-20">Verifikator / Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredWorkLogs
                        .sort((a, b) => a.date.localeCompare(b.date))
                        .map((log, index) => (
                          <tr
                            key={log.id}
                            className="border-b border-slate-200 dark:border-slate-800 hover:bg-slate-50/50 dark:hover:bg-slate-900/30"
                          >
                            <td className="p-2 border-r border-slate-200 dark:border-slate-800 text-center">{index + 1}</td>
                            <td className="p-2 border-r border-slate-200 dark:border-slate-800 text-center font-bold text-blue-700 dark:text-blue-400">
                              {getIndonesianDayName(log.date)}
                            </td>
                            <td className="p-2 border-r border-slate-200 dark:border-slate-800 font-mono text-center">
                              {log.date}
                            </td>
                            {selectedEmployeeName === 'all' && (
                              <td className="p-2 border-r border-slate-200 dark:border-slate-800 font-bold">
                                {log.employeeName} <span className="text-[8px] font-normal text-slate-400">({log.role})</span>
                              </td>
                            )}
                            <td className="p-2 border-r border-slate-200 dark:border-slate-800 text-center">
                              <div className="font-bold text-blue-700 dark:text-blue-400">{log.shiftType || 'Shift Reguler'}</div>
                              <div className="font-mono text-[8px] text-slate-500">{log.shiftHours || '-'}</div>
                            </td>
                            <td className="p-2 border-r border-slate-200 dark:border-slate-800 leading-relaxed italic">
                              "{log.activity}"
                              {log.feedback && (
                                <div className="mt-1 text-[8px] text-slate-400 font-sans not-italic border-t border-slate-100/60 pt-0.5">
                                  Catatan: {log.feedback}
                                </div>
                              )}
                            </td>
                            <td className="p-2 border-r border-slate-200 dark:border-slate-800 text-center font-bold">
                              {log.durationHours} Jam
                            </td>
                            <td className="p-2 text-center font-bold">
                              <span className={`inline-block px-1.5 py-0.5 rounded-full text-[8px] ${
                                log.status === 'Disetujui'
                                  ? 'text-emerald-700 bg-emerald-50 dark:text-emerald-400 dark:bg-emerald-950/20'
                                  : 'text-amber-700 bg-amber-50 dark:text-amber-400 dark:bg-amber-950/20'
                              }`}>
                                {log.status}
                              </span>
                              {log.approvedBy && (
                                <span className="block text-[7px] text-slate-400 font-normal mt-0.5 leading-none">
                                  Oleh: {log.approvedBy.split(' ')[0]}
                                </span>
                              )}
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                )}

                {/* Signatures */}
                <div className="mt-12 grid grid-cols-2 gap-8 text-[10px] text-center pt-8 border-t border-dashed border-slate-200 dark:border-slate-800">
                  <div className="space-y-12 text-left">
                    <p className="font-semibold text-slate-500 dark:text-slate-400">Disetujui Oleh,</p>
                    <div>
                      <p className="font-bold text-slate-900 dark:text-white">Kepala UPTD. BBKI</p>
                      <div className="h-12" />
                      <p className="font-bold underline text-slate-900 dark:text-white">
                        Susi Aengraini, S.Pi, M.Pi.
                      </p>
                      <p className="text-[8px] text-slate-400 font-mono">NIP. 197605042011012003</p>
                    </div>
                  </div>
                  <div className="space-y-12 text-right">
                    <p className="font-semibold text-slate-500 dark:text-slate-400">
                      Kotabaru, {new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                    </p>
                    <div>
                      <p className="font-bold underline text-slate-900 dark:text-white">
                        {selectedEmployeeName === 'all' ? currentUser.name : selectedEmployeeName}
                      </p>
                      <p className="text-[8px] text-slate-400 font-mono">
                        {selectedEmployeeName === 'all'
                          ? 'Pegawai UPTD'
                          : (() => {
                              const empObj = employees?.find((e) => e.name === selectedEmployeeName);
                              return empObj ? empObj.position : 'Pegawai UPTD BBKI';
                            })()}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Lampiran Foto Kegiatan */}
                {filteredWorkLogs.some(log => log.imageUrl) && (
                  <div className="mt-12 pt-8 border-t border-slate-200 dark:border-slate-800 print-page-break">
                    <h4 className="text-xs font-black uppercase text-center tracking-wider text-slate-800 dark:text-white mb-4">
                      LAMPIRAN: DOKUMENTASI FOTO KEGIATAN KINERJA HARIAN PEGAWAI
                    </h4>
                    <p className="text-[10px] text-center text-slate-500 mb-6 italic">
                      Dokumentasi foto berikut dikelompokkan sesuai nama pegawai, jabatan, dan divisi yang bersangkutan pada periode {formatMonthYearStr(selectedMonth)}
                    </p>
                    
                    <div className="grid grid-cols-2 gap-6">
                      {filteredWorkLogs
                        .filter(log => log.imageUrl)
                        .sort((a, b) => a.date.localeCompare(b.date))
                        .map((log) => {
                          const empObj = employees?.find((e) => e.name === log.employeeName);
                          const position = empObj?.position || log.role || 'Pegawai';
                          const division = empObj?.division || '-';
                          
                          return (
                            <div key={`lampiran-${log.id}`} className="border border-slate-200 dark:border-slate-800 p-3 rounded-lg flex flex-col space-y-2 bg-slate-50/50 dark:bg-slate-900/10 page-break-inside-avoid">
                              <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-1.5 text-[9px]">
                                <span className="font-mono font-bold text-blue-600 dark:text-blue-400">{log.date}</span>
                                <span className="text-slate-400">Durasi: {log.durationHours} Jam</span>
                              </div>
                              
                              <div className="h-44 w-full rounded-md overflow-hidden bg-slate-100 dark:bg-slate-950 flex items-center justify-center border border-slate-200/60 dark:border-slate-800">
                                <img
                                  src={log.imageUrl}
                                  alt={`Foto Kegiatan - ${log.date}`}
                                  className="h-full w-full object-cover"
                                  referrerPolicy="no-referrer"
                                />
                              </div>
                              
                              <div className="text-[9px] space-y-0.5 pt-1">
                                <p><span className="text-slate-400">Pegawai:</span> <strong className="text-slate-800 dark:text-slate-200">{log.employeeName}</strong></p>
                                <p><span className="text-slate-400">Jabatan:</span> <strong className="text-slate-700 dark:text-slate-300">{position}</strong></p>
                                <p><span className="text-slate-400">Divisi:</span> <strong className="text-slate-700 dark:text-slate-300">{division}</strong></p>
                                <p className="text-[8px] text-slate-500 italic mt-1 font-sans">
                                  "{log.activity}"
                                </p>
                              </div>
                            </div>
                          );
                        })}
                    </div>
                  </div>
                )}

              </div>

            </div>
          </div>
        </div>
      )}

      {/* MODAL: Tambah/Edit Catatan Produksi Kolam */}
      {showProdModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl dark:bg-slate-950 border border-slate-100 dark:border-slate-800">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                {editingProd ? 'Edit Data Produksi Kolam' : 'Tambah Catatan Produksi Kolam Baru'}
              </h3>
              <button onClick={() => setShowProdModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitProd} className="space-y-4 text-xs">
              <div className="grid gap-4 grid-cols-2">
                <div>
                  <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">ID / Nama Kolam</label>
                  <input
                    type="text"
                    required
                    className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900"
                    value={prodPoolId}
                    onChange={(e) => setProdPoolId(e.target.value)}
                    placeholder="Contoh: Kolam Induk A1"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Komoditas Budidaya</label>
                  <select
                    className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900 font-bold"
                    value={prodFishName}
                    onChange={(e) => setProdFishName(e.target.value)}
                  >
                    <option value="Nila Merah Prima">Nila Merah Prima</option>
                    <option value="Gurame Soang">Gurame Soang</option>
                    <option value="Patin Siam">Patin Siam</option>
                    <option value="Lele Sangkuriang">Lele Sangkuriang</option>
                    <option value="Bandeng Premium">Bandeng Premium</option>
                    <option value="Udang Vaname">Udang Vaname</option>
                    <option value="Larva Benur Windu">Larva Benur Windu</option>
                    <option value="Larva Nener Bandeng">Larva Nener Bandeng</option>
                    <option value="Ikan Hias">Ikan Hias</option>
                    <option value="Bibit Ikan Papuyu">Bibit Ikan Papuyu</option>
                    <option value="Bibit Ikan haruan/Gabus">Bibit Ikan haruan/Gabus</option>
                    <option value="Bibit Ikan Nila">Bibit Ikan Nila</option>
                    <option value="Bibit Ikan Lele">Bibit Ikan Lele</option>
                    <option value="Ikan Nila Hitam">Ikan Nila Hitam</option>
                    <option value="Ikan Haruan">Ikan Haruan</option>
                    <option value="Ikan Papuyu">Ikan Papuyu</option>
                  </select>
                </div>
              </div>

              <div className="grid gap-4 grid-cols-2">
                <div>
                  <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Jumlah Bibit Tebar (Ekor)</label>
                  <input
                    type="number"
                    required
                    min={100}
                    className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900 font-mono"
                    value={prodQtyPlanted}
                    onChange={(e) => setProdQtyPlanted(Number(e.target.value))}
                  />
                </div>
                <div>
                  <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Hasil Realisasi Panen (Ekor)</label>
                  <input
                    type="number"
                    required
                    min={0}
                    className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900 font-mono font-bold text-emerald-600"
                    value={prodQtyHarvested}
                    onChange={(e) => setProdQtyHarvested(Number(e.target.value))}
                  />
                </div>
              </div>

              <div className="grid gap-4 grid-cols-2">
                <div>
                  <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Tanggal Mulai Tebar</label>
                  <input
                    type="date"
                    required
                    className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900 font-mono"
                    value={prodStartDate}
                    onChange={(e) => setProdStartDate(e.target.value)}
                  />
                </div>
                <div>
                  <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Tanggal Panen / Target</label>
                  <input
                    type="date"
                    required
                    className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900 font-mono"
                    value={prodHarvestDate}
                    onChange={(e) => setProdHarvestDate(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid gap-4 grid-cols-2">
                <div>
                  <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Penanggungjawab Pokja</label>
                  <input
                    type="text"
                    required
                    className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900"
                    value={prodLeader}
                    onChange={(e) => setProdLeader(e.target.value)}
                    placeholder="Contoh: Irwan Saputra"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Nama Teknisi (Input Data)</label>
                  <input
                    type="text"
                    required
                    className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900 font-bold"
                    value={prodRecordedBy}
                    onChange={(e) => setProdRecordedBy(e.target.value)}
                    placeholder="Contoh: Zainal Abidin"
                  />
                </div>
              </div>

              {prodQtyPlanted > 0 && (
                <div>
                  <span className="mb-1 block font-bold text-slate-500">Estimasi Survival Rate (SR)</span>
                  <div className="rounded-lg bg-emerald-50 px-3 py-2.5 font-mono font-extrabold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400 text-center text-sm border border-emerald-100 dark:border-emerald-900">
                    {((prodQtyHarvested / prodQtyPlanted) * 100).toFixed(1)}% SR
                  </div>
                </div>
              )}

              <div>
                <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Catatan Hambatan / Kondisi Kolam</label>
                <textarea
                  rows={2}
                  className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900"
                  value={prodNotes}
                  onChange={(e) => setProdNotes(e.target.value)}
                  placeholder="Kondisi pakan, gangguan hama predator burung, penyakit insang..."
                />
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  className="rounded-lg border border-slate-200 px-4 py-2 font-bold text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-400"
                  onClick={() => setShowProdModal(false)}
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-blue-600 px-5 py-2 font-bold text-white hover:bg-blue-700 shadow-md"
                >
                  Simpan Produksi
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Tambah/Edit Data Karyawan */}
      {showEmployeeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl dark:bg-slate-950 border border-slate-100 dark:border-slate-800 animate-fade-in">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                {editingEmployee ? 'Edit Data Karyawan' : 'Tambah Karyawan UPTD Baru'}
              </h3>
              <button onClick={() => setShowEmployeeModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>

             <form onSubmit={handleSubmitEmployee} className="space-y-4 text-xs">
              {/* Photo Upload Section */}
              <div>
                <label className="mb-1.5 block font-bold text-slate-600 dark:text-slate-400 font-medium">Foto Profil Karyawan</label>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  {/* Photo Preview */}
                  <div className="relative h-16 w-16 shrink-0 rounded-full border-2 border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 flex items-center justify-center overflow-hidden group">
                    {empAvatar ? (
                      <img
                        src={empAvatar}
                        alt="Preview Avatar"
                        className="h-full w-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <User className="h-8 w-8 text-slate-300 dark:text-slate-600" />
                    )}
                    {empAvatar && (
                      <button
                        type="button"
                        onClick={() => setEmpAvatar('')}
                        className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white transition-opacity text-[10px] font-bold"
                        title="Hapus Foto"
                      >
                        Hapus
                      </button>
                    )}
                  </div>

                  {/* Drag and Drop Zone */}
                  <div
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    className={`flex-1 rounded-xl border-2 border-dashed p-3 text-center transition-all flex flex-col items-center justify-center cursor-pointer ${
                      isDragging
                        ? 'border-blue-500 bg-blue-50/50 dark:bg-blue-950/20'
                        : 'border-slate-200 hover:border-slate-300 bg-slate-50/50 dark:border-slate-800 dark:bg-slate-900/40 hover:bg-slate-50 dark:hover:bg-slate-900/60'
                    }`}
                    onClick={() => document.getElementById('emp-avatar-upload')?.click()}
                  >
                    <UploadCloud className="h-5 w-5 text-slate-400 mb-1" />
                    <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">
                      <span className="text-blue-600 dark:text-blue-400 font-bold">Pilih file</span> atau seret foto ke sini
                    </p>
                    <p className="text-[8px] text-slate-400 mt-0.5">PNG, JPG up to 2MB</p>
                    <input
                      id="emp-avatar-upload"
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleFileChange}
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400 font-medium">Nama Lengkap &amp; Gelar</label>
                <input
                  type="text"
                  required
                  className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900"
                  value={empName}
                  onChange={(e) => {
                    setEmpName(e.target.value);
                    if (!editingEmployee) {
                      setEmpUsername(generateDefaultUsername(e.target.value));
                    }
                  }}
                  placeholder="Contoh: Aminah, S.Pi"
                />
              </div>

              <div className="grid gap-4 grid-cols-2">
                <div>
                  <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400 font-medium">NIP / ID Karyawan</label>
                  <input
                    type="text"
                    required
                    className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900 font-mono"
                    value={empNip}
                    onChange={(e) => setEmpNip(e.target.value)}
                    placeholder="Contoh: 19881112 201504 1 009 atau PTK-..."
                  />
                </div>
                <div>
                  <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400 font-medium">Status Kepegawaian</label>
                  <select
                    className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900 font-bold"
                    value={empStatus}
                    onChange={(e) => setEmpStatus(e.target.value as any)}
                  >
                    <option value="Aktif">Aktif</option>
                    <option value="Cuti">Cuti</option>
                    <option value="Nonaktif">Nonaktif</option>
                  </select>
                </div>
              </div>

              <div className="grid gap-4 grid-cols-2">
                <div>
                  <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400 font-medium">Jabatan / Posisi Kerja</label>
                  <input
                    type="text"
                    required
                    className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900"
                    value={empPosition}
                    onChange={(e) => setEmpPosition(e.target.value)}
                    placeholder="Contoh: Teknisi Lapangan"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400 font-medium">Peran Otorisasi Sistem</label>
                  <select
                    className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900 font-bold"
                    value={empRole}
                    onChange={(e) => setEmpRole(e.target.value as any)}
                  >
                    <option value="Kepala UPTD">Kepala UPTD</option>
                    <option value="Kasubbag TU">Kasubbag TU</option>
                    <option value="Bendahara">Bendahara</option>
                    <option value="Staf">Staf</option>
                    <option value="Ketua Tim Pokja">Ketua Tim Pokja</option>
                    <option value="Teknisi">Teknisi</option>
                    <option value="Publik">Publik</option>
                  </select>
                </div>
              </div>

              <div className="grid gap-4 grid-cols-2">
                <div>
                  <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400 font-medium">Alamat Email Kerja</label>
                  <input
                    type="email"
                    required
                    className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900"
                    value={empEmail}
                    onChange={(e) => setEmpEmail(e.target.value)}
                    placeholder="Contoh: nama@uptd.go.id"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400 font-medium">Nomor Handphone / WhatsApp</label>
                  <input
                    type="text"
                    required
                    className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900 font-mono"
                    value={empPhone}
                    onChange={(e) => setEmpPhone(e.target.value)}
                    placeholder="Contoh: 08123456789"
                  />
                </div>
              </div>

              <div className="grid gap-4 grid-cols-2">
                <div>
                  <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400 font-medium">Kelompok Kerja (POKJA)</label>
                  <select
                    className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900 font-bold"
                    value={empPokja}
                    onChange={(e) => setEmpPokja(e.target.value)}
                  >
                    <option value="">Tanpa POKJA / Lainnya</option>
                    <optgroup label="POKJA Ketua Tim">
                      <option value="POKJA PENGELOLA PERBENIHAN DAN PAKAN MANDIRI">POKJA PENGELOLA PERBENIHAN DAN PAKAN MANDIRI</option>
                      <option value="POKJA PENGELOLA KESEHATAN IKAN DAN LINGKUNGAN BUDIDAYA">POKJA PENGELOLA KESEHATAN IKAN DAN LINGKUNGAN BUDIDAYA</option>
                    </optgroup>
                    <optgroup label="POKJA Lainnya">
                      <option value="POKJA PENGELOLA LAYANAN DAN TATA KELOLA">POKJA PENGELOLA LAYANAN DAN TATA KELOLA</option>
                      <option value="POKJA PENGELOLA PRODUKSI DAN TEKNOLOGI BUDIDAYA">POKJA PENGELOLA PRODUKSI DAN TEKNOLOGI BUDIDAYA</option>
                      <option value="POKJA PENGELOLA PRASARANA DAN SARANA BUDIDAYA">POKJA PENGELOLA PRASARANA DAN SARANA BUDIDAYA</option>
                    </optgroup>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400 font-medium">Divisi Kerja</label>
                  <select
                    className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900 font-bold"
                    value={empDivision}
                    onChange={(e) => setEmpDivision(e.target.value)}
                  >
                    <option value="">Tanpa Divisi / Lainnya</option>
                    <option value="Divisi Pakan Mandiri">Divisi Pakan Mandiri</option>
                    <option value="Divisi Pembenihan Tawar">Divisi Pembenihan Tawar</option>
                    <option value="Divisi Pembenihan Udang Windu">Divisi Pembenihan Udang Windu</option>
                    <option value="Divisi Pembenihan Ikan Hias">Divisi Pembenihan Ikan Hias</option>
                    <option value="Divisi Pakan Alami & Buatan">Divisi Pakan Alami & Buatan</option>
                    <option value="Divisi KA & Penyakit Ikan">Divisi KA & Penyakit Ikan</option>
                    <option value="Divisi Vaname">Divisi Vaname</option>
                    <option value="Divisi Pembenihan Bandeng">Divisi Pembenihan Bandeng</option>
                  </select>
                </div>
              </div>

              <div className="grid gap-4 grid-cols-2 bg-slate-50 dark:bg-slate-900/40 p-3 rounded-xl border border-slate-100 dark:border-slate-800/80">
                <div>
                  <label className="mb-1 block font-bold text-slate-700 dark:text-slate-300 font-medium">Username Aplikasi</label>
                  <input
                    type="text"
                    required
                    className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900 font-mono"
                    value={empUsername}
                    onChange={(e) => setEmpUsername(e.target.value.toLowerCase().replace(/\s+/g, ''))}
                    placeholder="Contoh: suparman"
                  />
                  <p className="text-[9px] text-slate-400 mt-0.5">Digunakan untuk login cepat ke web</p>
                </div>
                <div>
                  <label className="mb-1 block font-bold text-slate-700 dark:text-slate-300 font-medium">Kata Sandi (Password)</label>
                  <input
                    type="text"
                    required
                    className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900 font-mono"
                    value={empPassword}
                    onChange={(e) => setEmpPassword(e.target.value)}
                    placeholder="Contoh: 12345 atau rahasia"
                  />
                  <p className="text-[9px] text-slate-400 mt-0.5">Password otorisasi karyawan</p>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  className="rounded-lg border border-slate-200 px-4 py-2 font-bold text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-400"
                  onClick={() => setShowEmployeeModal(false)}
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-blue-600 px-5 py-2 font-bold text-white hover:bg-blue-700 shadow-md"
                >
                  Simpan Data Karyawan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Pratinjau & Cetak Laporan Bulanan Produksi */}
      {showProdPrintModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs overflow-y-auto">
          <div className="relative w-full max-w-4xl my-8 rounded-2xl bg-white p-6 shadow-2xl dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex flex-col max-h-[90vh]">
            {/* Header / Actions bar */}
            <div className="mb-4 flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div>
                <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                  <Printer className="h-4 w-4 text-emerald-500" />
                  Pratinjau Cetak Laporan Produksi
                </h3>
                <p className="text-[10px] text-slate-400">Silakan cetak sebagai PDF atau kirim langsung ke printer Anda.</p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    window.print();
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-700 shadow-sm cursor-pointer transition-all"
                >
                  <Printer className="h-4 w-4" />
                  <span>Cetak / PDF</span>
                </button>
                <button
                  onClick={() => setShowProdPrintModal(false)}
                  className="rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-400 flex items-center gap-1"
                >
                  <X className="h-4 w-4" />
                  <span>Tutup</span>
                </button>
              </div>
            </div>

            {/* Scrollable Report Content Area */}
            <div className="overflow-y-auto flex-1 p-4 bg-slate-50 dark:bg-slate-900/40 rounded-xl border border-slate-100 dark:border-slate-800/80">
              
              <style>{`
                @media print {
                  body * {
                    visibility: hidden;
                  }
                  #printable-production-report, #printable-production-report * {
                    visibility: visible;
                  }
                  #printable-production-report {
                    position: absolute;
                    left: 0;
                    top: 0;
                    width: 100%;
                    background: white !important;
                    color: black !important;
                    padding: 20px !important;
                  }
                }
              `}</style>

              {/* The printable document itself */}
              <div
                id="printable-production-report"
                className="bg-white dark:bg-slate-950 p-8 sm:p-12 rounded-lg shadow-sm border border-slate-200 dark:border-slate-800/80 text-slate-800 dark:text-slate-100 font-sans mx-auto max-w-[210mm]"
              >
                {/* Official Letterhead */}
                <div className="flex items-center justify-center gap-4 border-b-4 border-double border-slate-800 dark:border-slate-200 pb-4 mb-6 text-left">
                  {uptdLogoUrl && (
                    <img src={uptdLogoUrl} alt="Logo Saijaan" className="h-14 w-14 object-contain" referrerPolicy="no-referrer" />
                  )}
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 leading-tight">
                      Pemerintah Kabupaten Kotabaru
                    </h4>
                    <h3 className="text-sm font-extrabold uppercase tracking-widest text-slate-900 dark:text-white leading-tight mt-0.5">
                      Dinas Perikanan
                    </h3>
                    <h2 className="text-sm font-black uppercase text-blue-600 dark:text-blue-400 leading-snug mt-1">
                      UPTD. Balai Benih Kesehatan Ikan (BBKI)
                    </h2>
                    <p className="text-[9px] text-slate-400 mt-1 italic leading-normal">
                      Alamat: Jl. raya Berangas Km 11 Desa Gedambaan Kec.Pulaulaut Sigam.
                    </p>
                  </div>
                </div>

                {/* Title */}
                <div className="text-center mb-6 text-slate-900 dark:text-white">
                  <h3 className="text-xs font-extrabold uppercase tracking-wider underline">
                    LAPORAN BULANAN DATA PRODUKSI &amp; HASIL PANEN
                  </h3>
                  <p className="text-[10px] text-slate-500 mt-1">
                    Periode Bulan: <span className="font-bold">{getIndonesianMonthName(prodReportMonth)}</span>
                  </p>
                  {prodFilterPool !== 'Semua' && (
                    <p className="text-[9px] text-slate-500 mt-0.5">
                      Filter Kolam: <span className="font-bold text-blue-600">{prodFilterPool}</span>
                    </p>
                  )}
                  {prodFilterFish !== 'Semua' && (
                    <p className="text-[9px] text-slate-500 mt-0.5">
                      Filter Komoditas: <span className="font-bold text-emerald-600">{prodFilterFish}</span>
                    </p>
                  )}
                </div>

                {/* Report Table */}
                {getFilteredProduction().length === 0 ? (
                  <div className="py-12 text-center text-xs text-slate-400 border border-dashed border-slate-200 dark:border-slate-800 rounded-lg">
                    Tidak ditemukan data produksi pada periode dan filter ini.
                  </div>
                ) : (
                  <table className="w-full text-left border-collapse text-[9px] border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100">
                    <thead>
                      <tr className="bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
                        <th className="p-2 font-bold border-r border-slate-200 dark:border-slate-800 text-center w-8">No</th>
                        <th className="p-2 font-bold border-r border-slate-200 dark:border-slate-800 w-16">ID Kolam</th>
                        <th className="p-2 font-bold border-r border-slate-200 dark:border-slate-800">Komoditas Ikan</th>
                        <th className="p-2 font-bold border-r border-slate-200 dark:border-slate-800 text-right w-24">Tebar (Ekor)</th>
                        <th className="p-2 font-bold border-r border-slate-200 dark:border-slate-800 text-right w-24">Panen (Ekor)</th>
                        <th className="p-2 font-bold border-r border-slate-200 dark:border-slate-800 text-center w-16">SR (%)</th>
                        <th className="p-2 font-bold border-r border-slate-200 dark:border-slate-800 text-center w-28">Tgl Tebar / Panen</th>
                        <th className="p-2 font-bold border-r border-slate-200 dark:border-slate-800">Penanggung Jawab Pokja</th>
                        <th className="p-2 font-bold">Nama Teknisi</th>
                      </tr>
                    </thead>
                    <tbody>
                      {getFilteredProduction().map((p, index) => (
                        <tr
                          key={p.id}
                          className="border-b border-slate-200 dark:border-slate-800 hover:bg-slate-50/50 dark:hover:bg-slate-900/30"
                        >
                          <td className="p-2 border-r border-slate-200 dark:border-slate-800 text-center">{index + 1}</td>
                          <td className="p-2 border-r border-slate-200 dark:border-slate-800 font-bold">{p.poolId}</td>
                          <td className="p-2 border-r border-slate-200 dark:border-slate-800 font-semibold text-blue-600 dark:text-blue-400">
                            {p.fishName}
                          </td>
                          <td className="p-2 border-r border-slate-200 dark:border-slate-800 text-right font-mono">
                            {p.quantityPlanted.toLocaleString('id-ID')}
                          </td>
                          <td className="p-2 border-r border-slate-200 dark:border-slate-800 text-right font-mono">
                            {p.quantityHarvested.toLocaleString('id-ID')}
                          </td>
                          <td className="p-2 border-r border-slate-200 dark:border-slate-800 text-center font-bold font-mono">
                            {p.survivalRate}%
                          </td>
                          <td className="p-2 border-r border-slate-200 dark:border-slate-800 text-center text-[8px] font-mono leading-tight">
                            Tebar: {p.startDate}<br />
                            Panen: {p.harvestDate || '-'}
                          </td>
                          <td className="p-2 border-r border-slate-200 dark:border-slate-800 font-medium">{p.pokjaLeader}</td>
                          <td className="p-2 font-semibold text-slate-700 dark:text-slate-300">{p.recordedBy || '-'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}

                {/* Signatures */}
                <div className="mt-12 grid grid-cols-2 gap-8 text-[10px] text-center pt-8 border-t border-dashed border-slate-200 dark:border-slate-800">
                  <div className="space-y-12 text-left">
                    <p className="font-semibold text-slate-500 dark:text-slate-400">Disetujui Oleh,</p>
                    <div>
                      <p className="font-bold text-slate-900 dark:text-white">Kepala UPTD. BBKI Kotabaru</p>
                      <div className="h-12" />
                      <p className="font-bold underline text-slate-900 dark:text-white">
                        Susi Aengraini, S.Pi, M.Pi.
                      </p>
                      <p className="text-[8px] text-slate-400 font-mono">NIP. 197605042011012003</p>
                    </div>
                  </div>
                  <div className="space-y-12 text-right">
                    <p className="font-semibold text-slate-500 dark:text-slate-400">
                      Kotabaru, {new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                    </p>
                    <div>
                      <p className="font-bold text-slate-500 dark:text-slate-400">Ketua Tim Pokja Produksi</p>
                      <div className="h-12" />
                      <p className="font-bold underline text-slate-900 dark:text-white">
                        {currentUser.role === 'Ketua Tim Pokja' || currentUser.role === 'Kepala UPTD' ? currentUser.name : 'Ketua Pokja Produksi Benih'}
                      </p>
                      <p className="text-[8px] text-slate-400">Penanggung Jawab Wilayah Kotabaru</p>
                    </div>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </div>
      )}

      {/* MODULE 5: Laporan Administrasi Kesekretariatan */}
      {activeSubTab === 'secretariat' && (
        !isRestrictedAuthorized ? (
          <div className="rounded-2xl border border-amber-200 bg-amber-50/50 p-8 text-center dark:border-amber-900/50 dark:bg-amber-950/20 my-6 shadow-xs animate-fade-in">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-amber-100 dark:bg-amber-900/50 mb-4">
              <ShieldAlert className="h-8 w-8 text-amber-600 dark:text-amber-400" />
            </div>
            <h3 className="text-base font-extrabold text-slate-800 dark:text-slate-100 mb-2">
              Akses Dibatasi — Laporan Administrasi Kesekretariatan
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 max-w-lg mx-auto leading-relaxed mb-6">
              Sesuai kebijakan UPTD BBKI Kotabaru, modul <strong>Laporan Administrasi Kesekretariatan</strong> secara khusus hanya dapat diakses oleh pejabat dan staf berwenang berikut:
            </p>

            <div className="inline-grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-left text-xs bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs mb-6 max-w-md mx-auto">
              <div className="flex items-center gap-2 p-2 rounded-lg bg-slate-50 dark:bg-slate-800/60">
                <span className="h-2 w-2 rounded-full bg-amber-500"></span>
                <span className="font-bold text-slate-800 dark:text-slate-200">Kepala UPTD</span>
              </div>
              <div className="flex items-center gap-2 p-2 rounded-lg bg-slate-50 dark:bg-slate-800/60">
                <span className="h-2 w-2 rounded-full bg-amber-500"></span>
                <span className="font-bold text-slate-800 dark:text-slate-200">Kasubbag TU</span>
              </div>
              <div className="flex items-center gap-2 p-2 rounded-lg bg-slate-50 dark:bg-slate-800/60">
                <span className="h-2 w-2 rounded-full bg-blue-500"></span>
                <span className="font-bold text-slate-800 dark:text-slate-200">Radiatul Adawiah</span>
              </div>
              <div className="flex items-center gap-2 p-2 rounded-lg bg-slate-50 dark:bg-slate-800/60">
                <span className="h-2 w-2 rounded-full bg-blue-500"></span>
                <span className="font-bold text-slate-800 dark:text-slate-200">Muhammad Erwin</span>
              </div>
              <div className="flex items-center gap-2 p-2 rounded-lg sm:col-span-2 bg-slate-50 dark:bg-slate-800/60">
                <span className="h-2 w-2 rounded-full bg-blue-500"></span>
                <span className="font-bold text-slate-800 dark:text-slate-200">Muhammad Rafsan Jani</span>
              </div>
            </div>

            <p className="text-[11px] text-slate-400 italic">
              Pengguna saat ini: <strong>{currentUser?.name || 'Pengguna'}</strong> ({currentUser?.role || 'User'})
            </p>
          </div>
        ) : (
          <>
            <div className="space-y-6 animate-fade-in text-xs text-slate-700 dark:text-slate-300">
          
          {/* Header Card */}
          <div className="rounded-xl border border-amber-100 bg-gradient-to-r from-amber-50/40 to-blue-50/20 p-5 dark:border-slate-800 dark:from-slate-900/40 dark:to-slate-950/20">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="text-base font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                  <FileText className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                  Laporan Administrasi Kesekretariatan
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Arsip persuratan UPTD (Surat Masuk, Surat Keluar, Nota Dinas, Surat Tugas, Surat Undangan, Surat Ijin, Surat Pesanan) dengan fitur import file Word/Teks dan kearsipan berkas rekapan bulanan.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => {
                    setImportFileName('');
                    setImportFileContent('');
                    setParsedDocNumber('');
                    setParsedSenderOrRecipient('');
                    setParsedSubject('');
                    setShowWordImportModal(true);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50/50 hover:bg-blue-100/60 px-3.5 py-2 text-xs font-bold text-blue-700 shadow-xs dark:border-blue-900/40 dark:bg-blue-950/30 dark:text-blue-400 cursor-pointer transition-all"
                >
                  <Sparkles className="h-4 w-4 text-blue-500 animate-pulse" />
                  <span>Import Data Word / Teks</span>
                </button>
                <button
                  onClick={() => {
                    setRecapUploadFileName('');
                    setRecapUploadFileSize('');
                    setRecapUploadFileDataUrl('');
                    setRecapUploadNotes('');
                    setShowRecapUploadModal(true);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50/50 hover:bg-amber-100/60 px-3.5 py-2 text-xs font-bold text-amber-700 shadow-xs dark:border-amber-950/40 dark:bg-amber-950/30 dark:text-amber-400 cursor-pointer transition-all"
                >
                  <UploadCloud className="h-4 w-4 text-amber-500" />
                  <span>Upload Rekapan Bulanan</span>
                </button>
                <button
                  onClick={() => handleOpenSecretariatModal()}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 px-4 py-2 text-xs font-bold text-white shadow-md cursor-pointer transition-all"
                >
                  <Plus className="h-4 w-4" />
                  <span>Registrasi Dokumen</span>
                </button>
              </div>
            </div>
          </div>

          {/* Statistics Grid */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-7">
            {[
              { label: 'Surat Masuk', count: secretariatRecords.filter(r => r.docType === 'Surat Masuk').length, bg: 'from-blue-500/10 to-blue-500/5', text: 'text-blue-600 dark:text-blue-400', border: 'border-blue-100 dark:border-blue-950/40' },
              { label: 'Surat Keluar', count: secretariatRecords.filter(r => r.docType === 'Surat Keluar').length, bg: 'from-purple-500/10 to-purple-500/5', text: 'text-purple-600 dark:text-purple-400', border: 'border-purple-100 dark:border-purple-950/40' },
              { label: 'Nota Dinas', count: secretariatRecords.filter(r => r.docType === 'Nota Dinas').length, bg: 'from-amber-500/10 to-amber-500/5', text: 'text-amber-600 dark:text-amber-400', border: 'border-amber-100 dark:border-amber-950/40' },
              { label: 'Surat Tugas', count: secretariatRecords.filter(r => r.docType === 'Surat Tugas').length, bg: 'from-emerald-500/10 to-emerald-500/5', text: 'text-emerald-600 dark:text-emerald-400', border: 'border-emerald-100 dark:border-emerald-950/40' },
              { label: 'Surat Undangan', count: secretariatRecords.filter(r => r.docType === 'Surat Undangan').length, bg: 'from-rose-500/10 to-rose-500/5', text: 'text-rose-600 dark:text-rose-400', border: 'border-rose-100 dark:border-rose-950/40' },
              { label: 'Surat Ijin', count: secretariatRecords.filter(r => r.docType === 'Surat Ijin').length, bg: 'from-cyan-500/10 to-cyan-500/5', text: 'text-cyan-600 dark:text-cyan-400', border: 'border-cyan-100 dark:border-cyan-950/40' },
              { label: 'Surat Pesanan', count: secretariatRecords.filter(r => r.docType === 'Surat Pesanan').length, bg: 'from-indigo-500/10 to-indigo-500/5', text: 'text-indigo-600 dark:text-indigo-400', border: 'border-indigo-100 dark:border-indigo-950/40' }
            ].map((stat, idx) => (
              <div key={idx} className={`rounded-xl border ${stat.border} bg-gradient-to-br ${stat.bg} p-4 dark:bg-slate-900/50`}>
                <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">{stat.label}</p>
                <div className="mt-2 flex items-baseline gap-2">
                  <span className={`text-xl font-black ${stat.text}`}>{stat.count}</span>
                  <span className="text-[10px] text-slate-400">berkas</span>
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {/* Left side: Search, Filters, and Table */}
            <div className="lg:col-span-2 space-y-4">
              {/* Filter Panel */}
              <div className="rounded-xl border border-slate-100 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/60 shadow-xs">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <div className="relative flex-1">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                      <Filter className="h-3.5 w-3.5" />
                    </span>
                    <input
                      type="text"
                      className="w-full rounded-lg border border-slate-200 bg-white py-1.5 pl-9 pr-3 text-xs focus:outline-none focus:ring-1 focus:ring-amber-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
                      placeholder="Cari nomor surat, pengirim, perihal..."
                      value={searchSecText}
                      onChange={(e) => setSearchSecText(e.target.value)}
                    />
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <select
                      className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs dark:border-slate-800 dark:bg-slate-950 focus:outline-none focus:ring-1 focus:ring-amber-500"
                      value={filterSecDocType}
                      onChange={(e) => setFilterSecDocType(e.target.value)}
                    >
                      <option value="Semua">Semua Jenis Dokumen</option>
                      <option value="Surat Masuk">Surat Masuk</option>
                      <option value="Surat Keluar">Surat Keluar</option>
                      <option value="Nota Dinas">Nota Dinas</option>
                      <option value="Surat Tugas">Surat Tugas</option>
                      <option value="Surat Undangan">Surat Undangan</option>
                      <option value="Surat Ijin">Surat Ijin</option>
                      <option value="Surat Pesanan">Surat Pesanan</option>
                    </select>
                    <select
                      className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs dark:border-slate-800 dark:bg-slate-950 focus:outline-none focus:ring-1 focus:ring-amber-500"
                      value={filterSecMonth}
                      onChange={(e) => setFilterSecMonth(e.target.value)}
                    >
                      <option value="Semua">Semua Bulan</option>
                      {Array.from(new Set([
                        ...secretariatRecords.map(r => r.recapMonth),
                        ...secretariatRecaps.map(r => r.month),
                        new Date().toISOString().slice(0, 7)
                      ])).sort().reverse().map(m => (
                        <option key={m} value={m}>{m}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Document List Table */}
              <div className="rounded-xl border border-slate-100 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900/60 overflow-hidden">
                <div className="border-b border-slate-100 bg-slate-50/50 px-4 py-3 dark:border-slate-800 dark:bg-slate-900 flex justify-between items-center">
                  <h4 className="text-xs font-black text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                    <FileText className="h-4 w-4 text-amber-500" />
                    Daftar Arsip Dokumen Administrasi Kesekretariatan
                  </h4>
                  <span className="rounded-full bg-slate-100 dark:bg-slate-850 px-2 py-0.5 text-[10px] font-bold text-slate-500">
                    {secretariatRecords.filter(rec => {
                      const matchDocType = filterSecDocType === 'Semua' || rec.docType === filterSecDocType;
                      const matchMonth = filterSecMonth === 'Semua' || rec.recapMonth === filterSecMonth;
                      const matchSearch = searchSecText.trim() === '' || 
                        rec.docNumber.toLowerCase().includes(searchSecText.toLowerCase()) ||
                        rec.senderOrRecipient.toLowerCase().includes(searchSecText.toLowerCase()) ||
                        rec.subject.toLowerCase().includes(searchSecText.toLowerCase());
                      return matchDocType && matchMonth && matchSearch;
                    }).length} dari {secretariatRecords.length} Berkas
                  </span>
                </div>
                <div className="overflow-x-auto">
                  {secretariatRecords.filter(rec => {
                    const matchDocType = filterSecDocType === 'Semua' || rec.docType === filterSecDocType;
                    const matchMonth = filterSecMonth === 'Semua' || rec.recapMonth === filterSecMonth;
                    const matchSearch = searchSecText.trim() === '' || 
                      rec.docNumber.toLowerCase().includes(searchSecText.toLowerCase()) ||
                      rec.senderOrRecipient.toLowerCase().includes(searchSecText.toLowerCase()) ||
                      rec.subject.toLowerCase().includes(searchSecText.toLowerCase());
                    return matchDocType && matchMonth && matchSearch;
                  }).length === 0 ? (
                    <div className="text-center p-8 space-y-2">
                      <AlertCircle className="h-8 w-8 text-slate-300 mx-auto" />
                      <p className="text-slate-400 font-bold">Tidak ada dokumen kesekretariatan yang sesuai filter.</p>
                      <p className="text-[10px] text-slate-400">Silakan tambahkan dokumen baru atau sesuaikan filter pencarian Anda.</p>
                    </div>
                  ) : (
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-slate-100 bg-slate-50/30 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:border-slate-800 dark:bg-slate-900/20">
                          <th className="px-4 py-2.5">No. Dokumen / Jenis</th>
                          <th className="px-4 py-2.5">Tanggal</th>
                          <th className="px-4 py-2.5">Pengirim / Penerima</th>
                          <th className="px-4 py-2.5">Perihal &amp; Lampiran</th>
                          <th className="px-4 py-2.5 text-center">Aksi</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-[11px]">
                        {secretariatRecords.filter(rec => {
                          const matchDocType = filterSecDocType === 'Semua' || rec.docType === filterSecDocType;
                          const matchMonth = filterSecMonth === 'Semua' || rec.recapMonth === filterSecMonth;
                          const matchSearch = searchSecText.trim() === '' || 
                            rec.docNumber.toLowerCase().includes(searchSecText.toLowerCase()) ||
                            rec.senderOrRecipient.toLowerCase().includes(searchSecText.toLowerCase()) ||
                            rec.subject.toLowerCase().includes(searchSecText.toLowerCase());
                          return matchDocType && matchMonth && matchSearch;
                        }).map((rec) => {
                          let badgeBg = 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300';
                          if (rec.docType === 'Surat Keluar') badgeBg = 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300';
                          if (rec.docType === 'Nota Dinas') badgeBg = 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300';
                          if (rec.docType === 'Surat Tugas') badgeBg = 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300';
                          if (rec.docType === 'Surat Undangan') badgeBg = 'bg-rose-100 text-rose-800 dark:bg-rose-900/30 dark:text-rose-300';
                          if (rec.docType === 'Surat Ijin') badgeBg = 'bg-cyan-100 text-cyan-800 dark:bg-cyan-900/30 dark:text-cyan-300';
                          if (rec.docType === 'Surat Pesanan') badgeBg = 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-300';

                          return (
                            <tr key={rec.id} className="hover:bg-slate-50/40 dark:hover:bg-slate-900/20 transition-all">
                              <td className="px-4 py-3">
                                <p className="font-extrabold text-slate-800 dark:text-slate-200 select-all">{rec.docNumber}</p>
                                <span className={`inline-flex rounded-full px-2 py-0.5 text-[9px] font-bold mt-1 ${badgeBg}`}>
                                  {rec.docType}
                                </span>
                              </td>
                              <td className="px-4 py-3 text-slate-500 whitespace-nowrap font-mono">{rec.docDate}</td>
                              <td className="px-4 py-3 font-semibold text-slate-700 dark:text-slate-300">{rec.senderOrRecipient}</td>
                              <td className="px-4 py-3">
                                <p className="text-slate-600 dark:text-slate-400 font-medium">{rec.subject}</p>
                                {rec.attachmentName && (
                                  <div className="flex items-center gap-1.5 mt-1.5 text-[10px] text-blue-600 dark:text-blue-400 font-semibold bg-blue-50/50 dark:bg-blue-950/30 px-2 py-1 rounded-md w-fit">
                                    <FileText className="h-3 w-3" />
                                    <span className="truncate max-w-[150px]">{rec.attachmentName} ({rec.attachmentSize})</span>
                                    {rec.attachmentDataUrl && (
                                      <a
                                        href={rec.attachmentDataUrl}
                                        download={rec.attachmentName}
                                        className="hover:underline flex items-center gap-0.5 text-blue-700 dark:text-blue-300 ml-1"
                                      >
                                        <Download className="h-3 w-3" />
                                        <span>Unduh</span>
                                      </a>
                                    )}
                                  </div>
                                )}
                              </td>
                              <td className="px-4 py-3">
                                <div className="flex items-center justify-center gap-1.5">
                                  <button
                                    onClick={() => handleOpenSecretariatModal(rec)}
                                    className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:hover:bg-slate-850 cursor-pointer"
                                    title="Edit Dokumen"
                                  >
                                    <Edit className="h-3.5 w-3.5" />
                                  </button>
                                  <button
                                    onClick={() => {
                                      if (confirm(`Hapus dokumen ${rec.docNumber}?`)) {
                                        deleteSecretariatRecord(rec.id);
                                      }
                                    }}
                                    className="rounded-md p-1.5 text-red-500 hover:bg-red-50 hover:text-red-700 dark:hover:bg-red-950/20 cursor-pointer"
                                    title="Hapus Dokumen"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  )}
                </div>
              </div>
            </div>

            {/* Right side: Monthly Recap File Upload Area */}
            <div className="space-y-6">
              {/* Info Panel */}
              <div className="rounded-xl border border-amber-100 bg-amber-50/20 p-4 dark:border-slate-800 dark:bg-slate-900/20">
                <h4 className="text-xs font-black text-amber-800 dark:text-amber-400 flex items-center gap-1.5">
                  <Shield className="h-4 w-4" />
                  Keamanan Kearsipan UPTD BBKI
                </h4>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-2 leading-relaxed">
                  Semua berkas kearsipan dinas yang didaftarkan disimpan secara lokal dan aman di server internal UPTD Kotabaru. Format dokumen Word (.docx) atau berkas scan hasil rekapitulasi bulanan dapat diunggah langsung untuk mempercepat pengarsipan triwulan.
                </p>
              </div>

              {/* Monthly Recaps Uploaded Grid */}
              <div className="rounded-xl border border-slate-100 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/60 shadow-xs space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
                  <h4 className="text-xs font-black text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                    <FileSpreadsheet className="h-4 w-4 text-emerald-500" />
                    Arsip Rekapan Bulanan Terupload
                  </h4>
                  <span className="rounded-full bg-emerald-50 dark:bg-emerald-950/30 px-2 py-0.5 text-[9px] font-bold text-emerald-700 dark:text-emerald-400">
                    {secretariatRecaps.length} Berkas
                  </span>
                </div>

                {secretariatRecaps.length === 0 ? (
                  <div className="text-center py-6 text-slate-400">
                    <FileSpreadsheet className="h-8 w-8 text-slate-300 mx-auto mb-2" />
                    <p className="text-[10px] font-bold">Belum ada berkas rekapan bulanan.</p>
                    <p className="text-[9px] text-slate-400">Gunakan tombol 'Upload Rekapan' di atas untuk mengunggah arsip bulanan.</p>
                  </div>
                ) : (
                  <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
                    {secretariatRecaps.map(recap => (
                      <div
                        key={recap.id}
                        className="rounded-lg border border-slate-100 bg-slate-50/50 p-3 dark:border-slate-800 dark:bg-slate-900 flex flex-col gap-2 relative group"
                      >
                        <div className="flex items-start justify-between">
                          <div className="space-y-0.5">
                            <span className="rounded bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-400 text-[9px] font-extrabold px-1.5 py-0.5">
                              {recap.month}
                            </span>
                            <p className="font-extrabold text-slate-800 dark:text-slate-200 text-[10px] mt-1.5 break-words max-w-[170px]">
                              {recap.fileName}
                            </p>
                            <p className="text-[9px] text-slate-400 font-mono">
                              Ukuran: {recap.fileSize} | Diunggah: {new Date(recap.uploadedAt).toLocaleDateString('id-ID')}
                            </p>
                          </div>
                          <button
                            onClick={() => {
                              if (confirm(`Hapus berkas rekapan ${recap.fileName}?`)) {
                                deleteSecretariatRecap(recap.id);
                              }
                            }}
                            className="rounded-md p-1 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 cursor-pointer"
                            title="Hapus Rekapan"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        {recap.notes && (
                          <p className="text-[9px] text-slate-500 italic border-l-2 border-slate-300 dark:border-slate-700 pl-2">
                            {recap.notes}
                          </p>
                        )}
                        {recap.fileDataUrl && (
                          <a
                            href={recap.fileDataUrl}
                            download={recap.fileName}
                            className="inline-flex items-center gap-1.5 rounded bg-blue-50 hover:bg-blue-100 text-blue-700 text-[9px] font-bold px-2 py-1 w-fit dark:bg-blue-950/30 dark:text-blue-400"
                          >
                            <Download className="h-3 w-3" />
                            <span>Unduh Berkas</span>
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* MODAL 1: Tambah/Edit Surat/Dokumen */}
          {showSecretariatModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
              <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl dark:bg-slate-950 border border-slate-100 dark:border-slate-800 animate-fade-in text-xs">
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-black text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                      <FileText className="h-4.5 w-4.5 text-amber-500" />
                      {selectedSecretariatForEdit ? 'Ubah Rincian Dokumen Kesekretariatan' : 'Registrasi Dokumen Kesekretariatan Baru'}
                    </h3>
                    <p className="text-[10px] text-slate-400">Pastikan nomor dokumen dan tanggal surat terisi dengan benar.</p>
                  </div>
                  <button
                    onClick={() => setShowSecretariatModal(false)}
                    className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900 cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <form onSubmit={handleSubmitSecretariat} className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 mb-1">Jenis Dokumen *</label>
                      <select
                        required
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
                        value={secDocType}
                        onChange={(e) => setSecDocType(e.target.value as SecretariatDocType)}
                      >
                        <option value="Surat Masuk">Surat Masuk</option>
                        <option value="Surat Keluar">Surat Keluar</option>
                        <option value="Nota Dinas">Nota Dinas</option>
                        <option value="Surat Tugas">Surat Tugas</option>
                        <option value="Surat Undangan">Surat Undangan</option>
                        <option value="Surat Ijin">Surat Ijin</option>
                        <option value="Surat Pesanan">Surat Pesanan</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 mb-1">Tanggal Dokumen *</label>
                      <input
                        type="date"
                        required
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
                        value={secDocDate}
                        onChange={(e) => {
                          setSecDocDate(e.target.value);
                          setSecRecapMonth(e.target.value.slice(0, 7));
                        }}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 mb-1">Nomor Dokumen / Surat *</label>
                    <input
                      type="text"
                      required
                      placeholder="Contoh: 045.2/112/DKP-KOTABARU/2026"
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
                      value={secDocNumber}
                      onChange={(e) => setSecDocNumber(e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 mb-1">
                      {secDocType === 'Surat Masuk' ? 'Pengirim (Asal Surat) *' : 'Tujuan Penerima (Atau Nama Personil) *'}
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Contoh: Dinas Kelautan dan Perikanan Prov. Kalsel"
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
                      value={secSenderOrRecipient}
                      onChange={(e) => setSecSenderOrRecipient(e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 mb-1">Perihal / Ringkasan Isi Surat *</label>
                    <textarea
                      required
                      rows={3}
                      placeholder="Contoh: Undangan rapat koordinasi pendederan benih..."
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
                      value={secSubject}
                      onChange={(e) => setSecSubject(e.target.value)}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 mb-1">Bulan Rekapitulasi</label>
                      <input
                        type="month"
                        required
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
                        value={secRecapMonth}
                        onChange={(e) => setSecRecapMonth(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 mb-1">Lampiran Scan/Word</label>
                      <input
                        type="file"
                        className="w-full text-xs"
                        accept=".doc,.docx,.pdf,.png,.jpg,.jpeg,.txt"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            setSecAttachmentName(file.name);
                            setSecAttachmentSize(`${Math.round(file.size / 1024)} KB`);
                            
                            const reader = new FileReader();
                            reader.onload = (ev) => {
                              if (ev.target?.result) {
                                setSecAttachmentDataUrl(ev.target.result as string);
                              }
                            };
                            reader.readAsDataURL(file);
                          }
                        }}
                      />
                    </div>
                  </div>

                  <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <button
                      type="button"
                      className="rounded-lg border border-slate-200 px-4 py-2 font-bold text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-400 cursor-pointer"
                      onClick={() => setShowSecretariatModal(false)}
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      className="rounded-lg bg-blue-600 px-5 py-2 font-bold text-white hover:bg-blue-700 shadow-md cursor-pointer"
                    >
                      {selectedSecretariatForEdit ? 'Simpan Perubahan' : 'Registrasi Dokumen'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* MODAL 2: Import dari Word / Teks */}
          {showWordImportModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
              <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl dark:bg-slate-950 border border-slate-100 dark:border-slate-800 animate-fade-in text-xs">
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-black text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                      <Sparkles className="h-4.5 w-4.5 text-blue-500 animate-pulse" />
                      Import Data Surat Dari File Word / Teks
                    </h3>
                    <p className="text-[10px] text-slate-400">Pilih file Word/Teks atau paste teks surat untuk diekstraksi otomatis.</p>
                  </div>
                  <button
                    onClick={() => setShowWordImportModal(false)}
                    className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900 cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="space-y-4">
                  {/* Option A: Upload File */}
                  <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-4 text-center hover:bg-slate-50/50 dark:hover:bg-slate-900/30 transition-all">
                    <FileText className="h-8 w-8 text-slate-400 mx-auto mb-2" />
                    <p className="text-[11px] font-bold text-slate-600 dark:text-slate-400">Upload berkas teks surat Anda</p>
                    <p className="text-[9px] text-slate-400 mb-3">Mendukung format .docx, .doc, .txt atau salinan naskah dinas</p>
                    <input
                      type="file"
                      accept=".txt,.doc,.docx"
                      className="mx-auto text-xs"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          setImportFileName(file.name);
                          const reader = new FileReader();
                          reader.onload = (event) => {
                            const text = event.target?.result as string;
                            if (text) {
                              parseImportedText(text);
                            }
                          };
                          reader.readAsText(file);
                        }
                      }}
                    />
                  </div>

                  {/* Option B: Copy Paste Text */}
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 mb-1">Atau Tempel (Paste) Isi Teks Surat di Sini:</label>
                    <textarea
                      rows={4}
                      className="w-full rounded-lg border border-slate-200 bg-white p-2 text-xs font-mono dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
                      placeholder="Tempel teks surat di sini untuk parsing otomatis... (Contoh: Nomor: 523/089/UPTD-BBKI, Perihal: Undangan Koordinasi...)"
                      value={importFileContent}
                      onChange={(e) => parseImportedText(e.target.value)}
                    />
                  </div>

                  {/* Parsed Result Preview */}
                  {importFileContent && (
                    <div className="rounded-xl border border-blue-100 bg-blue-50/20 p-4 dark:border-slate-800 dark:bg-slate-900/30 space-y-3">
                      <h4 className="text-[10px] font-black text-blue-800 dark:text-blue-400 uppercase tracking-wider flex items-center gap-1.5">
                        <CheckCircle2 className="h-3.5 w-3.5 text-blue-500" />
                        Hasil Ekstraksi Data Otomatis:
                      </h4>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[9px] font-bold text-slate-400 uppercase">Jenis Dokumen (Hasil Deteksi)</label>
                          <select
                            className="w-full rounded bg-white border border-slate-200 p-1 text-xs dark:bg-slate-900 dark:border-slate-800 mt-1"
                            value={parsedDocType}
                            onChange={(e) => setParsedDocType(e.target.value as SecretariatDocType)}
                          >
                            <option value="Surat Masuk">Surat Masuk</option>
                            <option value="Surat Keluar">Surat Keluar</option>
                            <option value="Nota Dinas">Nota Dinas</option>
                            <option value="Surat Tugas">Surat Tugas</option>
                            <option value="Surat Undangan">Surat Undangan</option>
                            <option value="Surat Ijin">Surat Ijin</option>
                            <option value="Surat Pesanan">Surat Pesanan</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-[9px] font-bold text-slate-400 uppercase">Tanggal Dokumen</label>
                          <input
                            type="date"
                            className="w-full rounded bg-white border border-slate-200 p-1 text-xs dark:bg-slate-900 dark:border-slate-800 mt-1"
                            value={parsedDocDate}
                            onChange={(e) => setParsedDocDate(e.target.value)}
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[9px] font-bold text-slate-400 uppercase">Nomor Dokumen Extracted</label>
                        <input
                          type="text"
                          className="w-full rounded bg-white border border-slate-200 p-1.5 text-xs dark:bg-slate-900 dark:border-slate-800 mt-1 font-extrabold"
                          value={parsedDocNumber}
                          onChange={(e) => setParsedDocNumber(e.target.value)}
                        />
                      </div>

                      <div>
                        <label className="block text-[9px] font-bold text-slate-400 uppercase">Pengirim / Penerima Extracted</label>
                        <input
                          type="text"
                          className="w-full rounded bg-white border border-slate-200 p-1.5 text-xs dark:bg-slate-900 dark:border-slate-800 mt-1 font-semibold"
                          value={parsedSenderOrRecipient}
                          onChange={(e) => setParsedSenderOrRecipient(e.target.value)}
                        />
                      </div>

                      <div>
                        <label className="block text-[9px] font-bold text-slate-400 uppercase">Perihal / Subject Extracted</label>
                        <input
                          type="text"
                          className="w-full rounded bg-white border border-slate-200 p-1.5 text-xs dark:bg-slate-900 dark:border-slate-800 mt-1"
                          value={parsedSubject}
                          onChange={(e) => setParsedSubject(e.target.value)}
                        />
                      </div>
                    </div>
                  )}

                  <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <button
                      type="button"
                      className="rounded-lg border border-slate-200 px-4 py-2 font-bold text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-400 cursor-pointer"
                      onClick={() => setShowWordImportModal(false)}
                    >
                      Batal
                    </button>
                    <button
                      type="button"
                      disabled={!importFileContent}
                      className={`rounded-lg px-5 py-2 font-bold text-white shadow-md cursor-pointer ${
                        importFileContent ? 'bg-blue-600 hover:bg-blue-700' : 'bg-slate-300 cursor-not-allowed'
                      }`}
                      onClick={handleConfirmImport}
                    >
                      Konfirmasi &amp; Simpan Dokumen
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* MODAL 3: Upload Rekapan Bulanan */}
          {showRecapUploadModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
              <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl dark:bg-slate-950 border border-slate-100 dark:border-slate-800 animate-fade-in text-xs">
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-black text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                      <UploadCloud className="h-4.5 w-4.5 text-amber-500" />
                      Unggah Berkas Rekapan Bulanan Kesekretariatan
                    </h3>
                    <p className="text-[10px] text-slate-400">Arsipkan rangkuman laporan kinerja persuratan UPTD Kotabaru.</p>
                  </div>
                  <button
                    onClick={() => setShowRecapUploadModal(false)}
                    className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900 cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <form onSubmit={handleUploadRecapSubmit} className="space-y-4">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 mb-1">Periode Bulan Laporan *</label>
                    <input
                      type="month"
                      required
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-amber-500"
                      value={recapUploadMonth}
                      onChange={(e) => setRecapUploadMonth(e.target.value)}
                    />
                  </div>

                  {/* Drag and drop zone */}
                  <div className="rounded-xl border border-dashed border-amber-200 dark:border-amber-950 p-4 text-center bg-amber-50/10 hover:bg-amber-50/20 transition-all">
                    <FileSpreadsheet className="h-10 w-10 text-amber-500 mx-auto mb-2" />
                    <p className="text-[11px] font-bold text-slate-700 dark:text-slate-300">Pilih berkas Rekapan Bulanan (.doc, .docx, .pdf, .xls)</p>
                    <p className="text-[9px] text-slate-400 mb-3">Tarik &amp; lepas file di sini untuk memulai unggahan</p>
                    <input
                      type="file"
                      required
                      className="mx-auto text-xs"
                      accept=".doc,.docx,.xls,.xlsx,.pdf,.zip"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          setRecapUploadFileName(file.name);
                          setRecapUploadFileSize(`${Math.round(file.size / 1024)} KB`);
                          
                          const reader = new FileReader();
                          reader.onload = (ev) => {
                            if (ev.target?.result) {
                              setRecapUploadFileDataUrl(ev.target.result as string);
                            }
                          };
                          reader.readAsDataURL(file);
                        }
                      }}
                    />
                  </div>

                  {recapUploadFileName && (
                    <div className="rounded-lg bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/30 p-2.5 flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-500 flex-shrink-0" />
                      <div className="truncate">
                        <p className="font-bold text-slate-800 dark:text-slate-200 text-[10px] truncate">{recapUploadFileName}</p>
                        <p className="text-[9px] text-slate-400 font-mono">Ukuran berkas: {recapUploadFileSize}</p>
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 mb-1">Catatan / Keterangan Arsip</label>
                    <textarea
                      rows={2.5}
                      placeholder="Masukkan catatan rincian berkas rekapan bulanan ini..."
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-amber-500"
                      value={recapUploadNotes}
                      onChange={(e) => setRecapUploadNotes(e.target.value)}
                    />
                  </div>

                  <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <button
                      type="button"
                      className="rounded-lg border border-slate-200 px-4 py-2 font-bold text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-400 cursor-pointer"
                      onClick={() => setShowRecapUploadModal(false)}
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      disabled={!recapUploadFileName}
                      className={`rounded-lg px-5 py-2 font-bold text-white shadow-md cursor-pointer ${
                        recapUploadFileName ? 'bg-amber-600 hover:bg-amber-700' : 'bg-slate-300 cursor-not-allowed'
                      }`}
                    >
                      Mulai Pengarsipan
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      </>
    )
  )}

      {/* MODULE 6: Laporan SPJ Sub Kegiatan */}
      {activeSubTab === 'spj' && (
        !isRestrictedAuthorized ? (
          <div className="rounded-2xl border border-indigo-200 bg-indigo-50/50 p-8 text-center dark:border-indigo-900/50 dark:bg-indigo-950/20 my-6 shadow-xs animate-fade-in">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-indigo-100 dark:bg-indigo-900/50 mb-4">
              <ShieldAlert className="h-8 w-8 text-indigo-600 dark:text-indigo-400" />
            </div>
            <h3 className="text-base font-extrabold text-slate-800 dark:text-slate-100 mb-2">
              Akses Dibatasi — Laporan SPJ Sub Kegiatan
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 max-w-lg mx-auto leading-relaxed mb-6">
              Sesuai kebijakan UPTD BBKI Kotabaru, modul <strong>Laporan SPJ Sub Kegiatan</strong> secara khusus hanya dapat diakses oleh pejabat dan staf berwenang berikut:
            </p>

            <div className="inline-grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-left text-xs bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs mb-6 max-w-md mx-auto">
              <div className="flex items-center gap-2 p-2 rounded-lg bg-slate-50 dark:bg-slate-800/60">
                <span className="h-2 w-2 rounded-full bg-indigo-500"></span>
                <span className="font-bold text-slate-800 dark:text-slate-200">Kepala UPTD</span>
              </div>
              <div className="flex items-center gap-2 p-2 rounded-lg bg-slate-50 dark:bg-slate-800/60">
                <span className="h-2 w-2 rounded-full bg-indigo-500"></span>
                <span className="font-bold text-slate-800 dark:text-slate-200">Kasubbag TU</span>
              </div>
              <div className="flex items-center gap-2 p-2 rounded-lg bg-slate-50 dark:bg-slate-800/60">
                <span className="h-2 w-2 rounded-full bg-blue-500"></span>
                <span className="font-bold text-slate-800 dark:text-slate-200">Radiatul Adawiah</span>
              </div>
              <div className="flex items-center gap-2 p-2 rounded-lg bg-slate-50 dark:bg-slate-800/60">
                <span className="h-2 w-2 rounded-full bg-blue-500"></span>
                <span className="font-bold text-slate-800 dark:text-slate-200">Muhammad Erwin</span>
              </div>
              <div className="flex items-center gap-2 p-2 rounded-lg sm:col-span-2 bg-slate-50 dark:bg-slate-800/60">
                <span className="h-2 w-2 rounded-full bg-blue-500"></span>
                <span className="font-bold text-slate-800 dark:text-slate-200">Muhammad Rafsan Jani</span>
              </div>
            </div>

            <p className="text-[11px] text-slate-400 italic">
              Pengguna saat ini: <strong>{currentUser?.name || 'Pengguna'}</strong> ({currentUser?.role || 'User'})
            </p>
          </div>
        ) : (
          <>
            <div className="space-y-6 animate-fade-in">
          {/* Top Bar Header */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-base font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                <Receipt className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                <span>Laporan SPJ Sub Kegiatan UPTD</span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Pencatatan, pengarsipan, &amp; monitoring Surat Pertanggungjawaban (SPJ) Realisasi Anggaran Sub Kegiatan UPTD BBKI Kotabaru
              </p>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-xs font-bold text-indigo-700 hover:bg-indigo-100 dark:border-indigo-800 dark:bg-indigo-950/50 dark:text-indigo-300 dark:hover:bg-indigo-900/50 transition-all shadow-xs cursor-pointer"
                onClick={() => handlePrintSpjDocument()}
              >
                <Printer className="h-4 w-4" />
                <span>Cetak Laporan SPJ (Kop Resmi)</span>
              </button>
              <button
                type="button"
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-md hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 transition-all cursor-pointer"
                onClick={() => handleOpenSpjModal()}
              >
                <Plus className="h-4 w-4" />
                <span>Tambah SPJ Baru</span>
              </button>
            </div>
          </div>

          {/* SPJ KPI Metrics Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-xl border border-slate-100 bg-white p-4 dark:border-slate-800/80 dark:bg-slate-900/60 shadow-xs">
              <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs mb-1">
                <span className="font-semibold">Total Realisasi SPJ</span>
                <DollarSign className="h-4 w-4 text-indigo-500" />
              </div>
              <p className="text-lg font-black text-slate-800 dark:text-slate-100">
                Rp {getFilteredSpjRecords().reduce((acc, r) => acc + r.nominalRp, 0).toLocaleString('id-ID')}
              </p>
              <p className="text-[10px] text-slate-400 mt-0.5">
                {getFilteredSpjRecords().length} Berkas SPJ Terdaftar
              </p>
            </div>

            <div className="rounded-xl border border-slate-100 bg-white p-4 dark:border-slate-800/80 dark:bg-slate-900/60 shadow-xs">
              <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs mb-1">
                <span className="font-semibold">Total Pagu Sub-Kegiatan</span>
                <PieChart className="h-4 w-4 text-blue-500" />
              </div>
              <p className="text-lg font-black text-slate-800 dark:text-slate-100">
                Rp {(getFilteredSpjRecords().length > 0 ? getFilteredSpjRecords()[0].paguSubKegiatan : 75000000).toLocaleString('id-ID')}
              </p>
              <p className="text-[10px] text-slate-400 mt-0.5">
                DPA TA 2026 UPTD BBKI
              </p>
            </div>

            <div className="rounded-xl border border-slate-100 bg-white p-4 dark:border-slate-800/80 dark:bg-slate-900/60 shadow-xs">
              {(() => {
                const totalNom = getFilteredSpjRecords().reduce((acc, r) => acc + r.nominalRp, 0);
                const pagu = getFilteredSpjRecords().length > 0 ? getFilteredSpjRecords()[0].paguSubKegiatan : 75000000;
                const sisa = pagu - totalNom;
                return (
                  <>
                    <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs mb-1">
                      <span className="font-semibold">Sisa Pagu Anggaran</span>
                      <TrendingUp className={`h-4 w-4 ${sisa >= 0 ? 'text-emerald-500' : 'text-rose-500'}`} />
                    </div>
                    <p className={`text-lg font-black ${sisa >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                      Rp {sisa.toLocaleString('id-ID')}
                    </p>
                    <p className="text-[10px] text-slate-400 mt-0.5">
                      Sisa dana yang dapat direalisasikan
                    </p>
                  </>
                );
              })()}
            </div>

            <div className="rounded-xl border border-slate-100 bg-white p-4 dark:border-slate-800/80 dark:bg-slate-900/60 shadow-xs">
              <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs mb-1">
                <span className="font-semibold">SPJ Terverifikasi</span>
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
              </div>
              <p className="text-lg font-black text-slate-800 dark:text-slate-100">
                {getFilteredSpjRecords().filter(r => r.statusSpj === 'Lengkap' || r.statusSpj === 'Disetujui PA').length} <span className="text-xs font-normal text-slate-400">/ {getFilteredSpjRecords().length} Berkas</span>
              </p>
              <p className="text-[10px] text-emerald-600 dark:text-emerald-400 mt-0.5 font-medium">
                Siap Diajukan ke Keuangan Dinas
              </p>
            </div>
          </div>

          {/* Filter and Search Controls */}
          <div className="rounded-xl border border-slate-100 bg-white p-4 dark:border-slate-800/80 dark:bg-slate-900/60 shadow-xs space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {/* Search */}
              <div>
                <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">Cari SPJ / Uraian</label>
                <div className="relative">
                  <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
                  <input
                    type="text"
                    placeholder="No. SPJ, uraian, penerima..."
                    className="w-full rounded-lg border border-slate-200 bg-slate-50/50 pl-8 pr-3 py-1.5 text-xs dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    value={searchSpjText}
                    onChange={(e) => setSearchSpjText(e.target.value)}
                  />
                </div>
              </div>

              {/* Filter Sub Kegiatan */}
              <div>
                <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">Sub Kegiatan</label>
                <select
                  className="w-full rounded-lg border border-slate-200 bg-slate-50/50 px-3 py-1.5 text-xs dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  value={filterSpjSubKegiatan}
                  onChange={(e) => setFilterSpjSubKegiatan(e.target.value)}
                >
                  <option value="Semua">-- Semua Sub Kegiatan --</option>
                  {Array.from(new Set(spjSubKegiatanRecords.map(r => r.namaSubKegiatan))) .map((name: string) => (
                    <option key={name} value={name}>{name}</option>
                  ))}
                </select>
              </div>

              {/* Filter Bulan */}
              <div>
                <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">Bulan Pelaporan</label>
                <select
                  className="w-full rounded-lg border border-slate-200 bg-slate-50/50 px-3 py-1.5 text-xs dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  value={filterSpjBulan}
                  onChange={(e) => setFilterSpjBulan(e.target.value)}
                >
                  <option value="Semua">-- Semua Bulan --</option>
                  {(Array.from(new Set(spjSubKegiatanRecords.map(r => r.bulan))) as string[]).sort().reverse().map((b: string) => (
                    <option key={b} value={b}>{getIndonesianMonthName(b)}</option>
                  ))}
                </select>
              </div>

              {/* Filter Status */}
              <div>
                <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">Status Verifikasi</label>
                <select
                  className="w-full rounded-lg border border-slate-200 bg-slate-50/50 px-3 py-1.5 text-xs dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  value={filterSpjStatus}
                  onChange={(e) => setFilterSpjStatus(e.target.value)}
                >
                  <option value="Semua">-- Semua Status --</option>
                  <option value="Lengkap">Lengkap</option>
                  <option value="Verifikasi PPTK">Verifikasi PPTK</option>
                  <option value="Disetujui PA">Disetujui PA</option>
                  <option value="Belum Lengkap">Belum Lengkap</option>
                </select>
              </div>
            </div>
          </div>

          {/* SPJ Records Table */}
          <div className="rounded-2xl border border-slate-100 bg-white dark:border-slate-800 dark:bg-slate-900/60 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-[10px] font-extrabold uppercase tracking-wider text-slate-400 dark:bg-slate-950/80 border-b border-slate-100 dark:border-slate-800">
                  <tr>
                    <th className="px-4 py-3.5 text-center">No</th>
                    <th className="px-4 py-3.5">No. SPJ &amp; Tanggal</th>
                    <th className="px-4 py-3.5">Kode &amp; Rekening Belanja</th>
                    <th className="px-4 py-3.5">Uraian &amp; Penerima</th>
                    <th className="px-4 py-3.5 text-right">Nominal (Rp)</th>
                    <th className="px-4 py-3.5">PPTK / Bendahara</th>
                    <th className="px-4 py-3.5 text-center">Status SPJ</th>
                    <th className="px-4 py-3.5 text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                  {getFilteredSpjRecords().length === 0 ? (
                    <tr>
                      <td colSpan={8} className="px-4 py-12 text-center text-slate-400">
                        <FileText className="h-8 w-8 mx-auto mb-2 text-slate-300 dark:text-slate-700" />
                        <p className="font-semibold text-slate-600 dark:text-slate-400">Belum ada record Laporan SPJ</p>
                        <p className="text-[11px] text-slate-400">Klik "Tambah SPJ Baru" untuk mulai mencatat SPJ Sub Kegiatan UPTD</p>
                      </td>
                    </tr>
                  ) : (
                    getFilteredSpjRecords().map((rec, index) => (
                      <tr key={rec.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                        <td className="px-4 py-3.5 text-center font-bold text-slate-400">{index + 1}</td>
                        <td className="px-4 py-3.5">
                          <span className="font-mono font-bold text-slate-800 dark:text-slate-200 block text-xs">
                            {rec.nomorSpj}
                          </span>
                          <span className="text-[10px] text-indigo-600 dark:text-indigo-400 font-medium">
                            {getIndonesianDayName(rec.tanggalSpj)}, {rec.tanggalSpj}
                          </span>
                        </td>
                        <td className="px-4 py-3.5">
                          <span className="font-mono text-[10px] font-extrabold text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/60 px-1.5 py-0.5 rounded border border-indigo-100 dark:border-indigo-900/50 inline-block mb-0.5">
                            {rec.kodeRekening}
                          </span>
                          <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 line-clamp-1">
                            {rec.namaRekening}
                          </p>
                        </td>
                        <td className="px-4 py-3.5">
                          <p className="text-xs text-slate-800 dark:text-slate-200 font-medium line-clamp-2">
                            {rec.uraianBelanja}
                          </p>
                          <p className="text-[10px] text-slate-400 mt-0.5">
                            Penerima: <strong className="text-slate-600 dark:text-slate-300">{rec.penerimaName}</strong>
                          </p>
                        </td>
                        <td className="px-4 py-3.5 text-right font-black text-slate-800 dark:text-slate-100">
                          Rp {rec.nominalRp.toLocaleString('id-ID')}
                        </td>
                        <td className="px-4 py-3.5 text-[11px] text-slate-600 dark:text-slate-400">
                          <p className="truncate"><strong className="text-slate-700 dark:text-slate-300">PPTK:</strong> {rec.pptkName}</p>
                          <p className="truncate text-[10px] text-slate-400"><strong>Bendahara:</strong> {rec.bendaharaName}</p>
                        </td>
                        <td className="px-4 py-3.5 text-center">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                              rec.statusSpj === 'Disetujui PA'
                                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300'
                                : rec.statusSpj === 'Lengkap'
                                ? 'bg-teal-100 text-teal-800 dark:bg-teal-950/80 dark:text-teal-300'
                                : rec.statusSpj === 'Verifikasi PPTK'
                                ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300'
                                : 'bg-rose-100 text-rose-800 dark:bg-rose-950/80 dark:text-rose-300'
                            }`}
                          >
                            {rec.statusSpj === 'Disetujui PA' || rec.statusSpj === 'Lengkap' ? (
                              <CheckCircle2 className="h-3 w-3" />
                            ) : rec.statusSpj === 'Verifikasi PPTK' ? (
                              <Clock className="h-3 w-3" />
                            ) : (
                              <AlertCircle className="h-3 w-3" />
                            )}
                            {rec.statusSpj}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-center">
                          <div className="flex items-center justify-center gap-1">
                            <button
                              type="button"
                              title="Cetak SPJ per Item"
                              className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-indigo-600 dark:hover:bg-slate-800 dark:hover:text-indigo-400 transition-colors cursor-pointer"
                              onClick={() => handlePrintSpjDocument(rec)}
                            >
                              <Printer className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              title="Edit Record SPJ"
                              className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-amber-600 dark:hover:bg-slate-800 dark:hover:text-amber-400 transition-colors cursor-pointer"
                              onClick={() => handleOpenSpjModal(rec)}
                            >
                              <Edit className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              title="Hapus Record SPJ"
                              className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/50 dark:hover:text-rose-400 transition-colors cursor-pointer"
                              onClick={() => {
                                if (confirm(`Apakah Anda yakin ingin menghapus record SPJ Nomor ${rec.nomorSpj}?`)) {
                                  deleteSpjSubKegiatanRecord(rec.id);
                                }
                              }}
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

      {/* MODAL: Tambah/Edit SPJ Sub Kegiatan */}
      {showSpjModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs overflow-y-auto">
          <div className="w-full max-w-2xl rounded-2xl bg-white p-6 shadow-2xl dark:bg-slate-950 border border-slate-100 dark:border-slate-800 my-8 animate-fade-in">
            <div className="mb-4 flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <Receipt className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                <h3 className="text-base font-extrabold text-slate-800 dark:text-slate-100">
                  {editingSpj ? 'Ubah Record SPJ Sub Kegiatan' : 'Input SPJ Sub Kegiatan Baru'}
                </h3>
              </div>
              <button
                type="button"
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                onClick={() => setShowSpjModal(false)}
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveSpjSubmit} className="space-y-4 text-xs">
              {/* Row 1: Kode & Nama Sub Kegiatan */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 mb-1">Kode Sub Kegiatan</label>
                  <input
                    type="text"
                    required
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono"
                    value={spjKodeSubKegiatan}
                    onChange={(e) => setSpjKodeSubKegiatan(e.target.value)}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[10px] font-bold text-slate-500 mb-1">Nama Sub Kegiatan</label>
                  <input
                    type="text"
                    required
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    value={spjNamaSubKegiatan}
                    onChange={(e) => setSpjNamaSubKegiatan(e.target.value)}
                  />
                </div>
              </div>

              {/* Row 2: Kode & Nama Rekening */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 mb-1">Kode Rekening Belanja</label>
                  <input
                    type="text"
                    required
                    placeholder="5.1.02..."
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono"
                    value={spjKodeRekening}
                    onChange={(e) => setSpjKodeRekening(e.target.value)}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[10px] font-bold text-slate-500 mb-1">Nama Rekening Belanja</label>
                  <input
                    type="text"
                    required
                    placeholder="Belanja Bahan Pakan / Alat Tulis..."
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    value={spjNamaRekening}
                    onChange={(e) => setSpjNamaRekening(e.target.value)}
                  />
                </div>
              </div>

              {/* Row 3: Nomor SPJ & Tanggal & Bulan */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 mb-1">Nomor SPJ</label>
                  <input
                    type="text"
                    required
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono font-bold"
                    value={spjNomorSpj}
                    onChange={(e) => setSpjNomorSpj(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 mb-1">Tanggal SPJ</label>
                  <input
                    type="date"
                    required
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    value={spjTanggalSpj}
                    onChange={(e) => setSpjTanggalSpj(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 mb-1">Bulan Pelaporan (YYYY-MM)</label>
                  <input
                    type="month"
                    required
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    value={spjBulan}
                    onChange={(e) => setSpjBulan(e.target.value)}
                  />
                </div>
              </div>

              {/* Row 4: Uraian Belanja & Nominal */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-[10px] font-bold text-slate-500 mb-1">Uraian Belanja / Transaksi</label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Pembelian Pakan Pelet Terapung 500 kg..."
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    value={spjUraianBelanja}
                    onChange={(e) => setSpjUraianBelanja(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 mb-1">Nominal Realisasi (Rp)</label>
                  <input
                    type="number"
                    required
                    min={0}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-indigo-500 font-bold"
                    value={spjNominalRp}
                    onChange={(e) => setSpjNominalRp(Number(e.target.value))}
                  />
                </div>
              </div>

              {/* Row 5: PPTK & Bendahara & Penerima */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 mb-1">PPTK Sub Kegiatan</label>
                  <input
                    type="text"
                    required
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    value={spjPptkName}
                    onChange={(e) => setSpjPptkName(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 mb-1">Bendahara Pengeluaran Pembantu</label>
                  <input
                    type="text"
                    required
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    value={spjBendaharaName}
                    onChange={(e) => setSpjBendaharaName(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 mb-1">Penerima / Penyedia / Toko</label>
                  <input
                    type="text"
                    required
                    placeholder="Nama Toko / Perusahaan / Pihak Ke-3"
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    value={spjPenerimaName}
                    onChange={(e) => setSpjPenerimaName(e.target.value)}
                  />
                </div>
              </div>

              {/* Row 6: Status & Pagu */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 mb-1">Status SPJ</label>
                  <select
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-indigo-500 font-semibold"
                    value={spjStatusSpj}
                    onChange={(e) => setSpjStatusSpj(e.target.value as any)}
                  >
                    <option value="Verifikasi PPTK">Verifikasi PPTK</option>
                    <option value="Lengkap">Lengkap</option>
                    <option value="Belum Lengkap">Belum Lengkap</option>
                    <option value="Disetujui PA">Disetujui PA</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 mb-1">Pagu Sub Kegiatan (Rp)</label>
                  <input
                    type="number"
                    min={0}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-indigo-500 font-bold text-slate-600"
                    value={spjPaguSubKegiatan}
                    onChange={(e) => setSpjPaguSubKegiatan(Number(e.target.value))}
                  />
                </div>
              </div>

              {/* Row 7: Catatan */}
              <div>
                <label className="block text-[10px] font-bold text-slate-500 mb-1">Catatan / Keterangan SPJ (Opsional)</label>
                <textarea
                  rows={2}
                  placeholder="Catatan kwitansi, nota kelengkapan, dll..."
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  value={spjCatatan}
                  onChange={(e) => setSpjCatatan(e.target.value)}
                />
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  className="rounded-lg border border-slate-200 px-4 py-2 font-bold text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-400 cursor-pointer"
                  onClick={() => setShowSpjModal(false)}
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-indigo-600 px-5 py-2 font-bold text-white shadow-md hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 cursor-pointer"
                >
                  {editingSpj ? 'Simpan Perubahan SPJ' : 'Simpan SPJ Baru'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
          </>
        )
      )}

      {/* MODAL: Tambah/Edit Siklus Budidaya */}
      {showCycleModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl dark:bg-slate-950 border border-slate-100 dark:border-slate-800 animate-fade-in">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-black text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                  <PlusCircle className="h-4.5 w-4.5 text-blue-500" />
                  {selectedCycleForEdit ? 'Ubah Rincian Siklus' : 'Daftarkan Siklus Budidaya Baru'}
                </h3>
                <p className="text-[10px] text-slate-400">Silakan lengkapi formulir pendaftaran siklus di bawah ini.</p>
              </div>
              <button
                onClick={() => setShowCycleModal(false)}
                className="rounded-full p-1.5 hover:bg-slate-100 dark:hover:bg-slate-850 text-slate-400 hover:text-slate-600 transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmitCycle} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 mb-1">Nama Siklus Budidaya *</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Siklus Kakap Putih Blok A 2026"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  value={cycleName}
                  onChange={(e) => setCycleName(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 mb-1">Komoditas *</label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Kakap Putih"
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    value={cycleCommodity}
                    onChange={(e) => setCycleCommodity(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 mb-1">Status Siklus *</label>
                  <select
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    value={cycleStatus}
                    onChange={(e) => setCycleStatus(e.target.value as 'Aktif' | 'Selesai')}
                  >
                    <option value="Aktif">Aktif / Sedang Berjalan</option>
                    <option value="Selesai">Selesai / Panen Total</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 mb-1">Tanggal Mulai *</label>
                  <input
                    type="date"
                    required
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    value={cycleStartDate}
                    onChange={(e) => setCycleStartDate(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 mb-1">Tanggal Selesai (Opsional)</label>
                  <input
                    type="date"
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    value={cycleEndDate}
                    onChange={(e) => setCycleEndDate(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 mb-1">Catatan Tambahan</label>
                <textarea
                  placeholder="Tulis lokasi kolam, jumlah padat tebar awal, atau target produksi..."
                  rows={2}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  value={cycleNotes}
                  onChange={(e) => setCycleNotes(e.target.value)}
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  className="rounded-lg border border-slate-200 px-4 py-2 font-bold text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-400"
                  onClick={() => setShowCycleModal(false)}
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-blue-600 px-5 py-2 font-bold text-white hover:bg-blue-700 shadow-md"
                >
                  {selectedCycleForEdit ? 'Simpan Perubahan' : 'Daftarkan Siklus'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Tambah/Edit Data Utama Transaksi Budidaya */}
      {showBudidayaTransModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl dark:bg-slate-950 border border-slate-100 dark:border-slate-800 animate-fade-in">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-black text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                  <Activity className="h-4.5 w-4.5 text-emerald-500" />
                  {selectedBudidayaTransForEdit ? 'Ubah Data Utama Operasional' : 'Input Data Utama Operasional Budidaya'}
                </h3>
                <p className="text-[10px] text-slate-400">Silakan input pengeluaran operasional atau pendapatan panen.</p>
              </div>
              <button
                onClick={() => setShowBudidayaTransModal(false)}
                className="rounded-full p-1.5 hover:bg-slate-100 dark:hover:bg-slate-850 text-slate-400 hover:text-slate-600 transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmitBudidayaTrans} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 mb-1">Siklus Budidaya *</label>
                  <input
                    type="text"
                    required
                    list="budidaya-cycles-list"
                    placeholder="Ketik Nama Siklus..."
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    value={btCycleId}
                    onChange={(e) => setBtCycleId(e.target.value)}
                  />
                  <datalist id="budidaya-cycles-list">
                    {budidayaCycles.map(c => (
                      <option key={c.id} value={c.name} />
                    ))}
                  </datalist>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 mb-1">Tanggal Transaksi *</label>
                  <input
                    type="date"
                    required
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    value={btDate}
                    onChange={(e) => setBtDate(e.target.value)}
                  />
                </div>
              </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 mb-1">Kategori / Status Barang *</label>
                    <select
                      required
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
                      value={btItemType}
                      onChange={(e) => setBtItemType(e.target.value as BudidayaItemType)}
                    >
                      <option value="benih">Benih</option>
                      <option value="induk">Induk</option>
                      <option value="pakan buatan">Pakan Buatan (Mandiri)</option>
                      <option value="pakan alami">Pakan Alami</option>
                      <option value="pakan pabrikan">Pakan Pabrikan</option>
                      <option value="obat-obatan">Obat-obatan</option>
                      <option value="vitamin">Vitamin</option>
                      <option value="Jasa">Jasa Tenaga / Ahli</option>
                      <option value="harga jual">Harga Jual (Hasil Panen)</option>
                      <option value="lain-lain">Lain-lain</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 mb-1">Nama Barang / Deskripsi *</label>
                    <input
                      type="text"
                      required
                      placeholder="Contoh: Pakan Kakap O-Mega 3"
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
                      value={btItemName}
                      onChange={(e) => setBtItemName(e.target.value)}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 mb-1">Volume *</label>
                    <input
                      type="number"
                      required
                      min="0.1"
                      step="any"
                      placeholder="Contoh: 150"
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
                      value={btVolume}
                      onChange={(e) => setBtVolume(parseFloat(e.target.value) || 0)}
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 mb-1">Satuan *</label>
                    <input
                      type="text"
                      required
                      placeholder="Contoh: kg, ekor, botol"
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
                      value={btUnit}
                      onChange={(e) => setBtUnit(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 mb-1">Harga Satuan (Rp) *</label>
                    <input
                      type="number"
                      required
                      min="1"
                      placeholder="Contoh: 18000"
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
                      value={btUnitPrice}
                      onChange={(e) => setBtUnitPrice(parseInt(e.target.value) || 0)}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-400 mb-1">Keterangan / Catatan Pendukung</label>
                  <input
                    type="text"
                    placeholder="Contoh: Nota nomor 1198-B, Toko Saprotan Bahari"
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    value={btNotes}
                    onChange={(e) => setBtNotes(e.target.value)}
                  />
                </div>

                {/* Section: Teknisi Input & Otorisasi Verifikasi */}
                <div className="border-t border-slate-100 dark:border-slate-800 pt-3 mt-3 space-y-3">
                  <span className="text-[11px] font-extrabold text-slate-700 dark:text-slate-300 block">
                    Teknisi Input &amp; Hierarki Verifikasi / Persetujuan
                  </span>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 mb-1">Nama Teknisi Input *</label>
                    <input
                      type="text"
                      required
                      placeholder="Nama Teknisi Operasional..."
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
                      value={btTechnicianName}
                      onChange={(e) => setBtTechnicianName(e.target.value)}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 mb-1">Verifikasi Ketua Pokja</label>
                      <select
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
                        value={btPokjaStatus}
                        onChange={(e) => {
                          const status = e.target.value as 'Pending' | 'Terverifikasi' | 'Ditolak';
                          setBtPokjaStatus(status);
                          if (status === 'Terverifikasi' && !btVerifiedByPokja) {
                            setBtVerifiedByPokja('Irwan Saputra (Ketua Tim Pokja)');
                          }
                        }}
                      >
                        <option value="Pending">Pending</option>
                        <option value="Terverifikasi">Terverifikasi</option>
                        <option value="Ditolak">Ditolak</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 mb-1">Nama Ketua Pokja</label>
                      <input
                        type="text"
                        placeholder="Irwan Saputra (Ketua Tim Pokja)"
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
                        value={btVerifiedByPokja}
                        onChange={(e) => setBtVerifiedByPokja(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 mb-1">Mengetahui Kasubbag TU</label>
                      <select
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
                        value={btKasubbagStatus}
                        onChange={(e) => {
                          const status = e.target.value as 'Pending' | 'Diketahui' | 'Ditolak';
                          setBtKasubbagStatus(status);
                          if (status === 'Diketahui' && !btAcknowledgedByKasubbag) {
                            setBtAcknowledgedByKasubbag('H. Marzuki, S.Pi (Kasubbag TU)');
                          }
                        }}
                      >
                        <option value="Pending">Pending</option>
                        <option value="Diketahui">Diketahui</option>
                        <option value="Ditolak">Ditolak</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 mb-1">Nama Kasubbag TU</label>
                      <input
                        type="text"
                        placeholder="H. Marzuki, S.Pi (Kasubbag TU)"
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
                        value={btAcknowledgedByKasubbag}
                        onChange={(e) => setBtAcknowledgedByKasubbag(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 mb-1">Disetujui Kepala UPTD</label>
                      <select
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
                        value={btKepalaStatus}
                        onChange={(e) => {
                          const status = e.target.value as 'Pending' | 'Disetujui' | 'Ditolak';
                          setBtKepalaStatus(status);
                          if (status === 'Disetujui' && !btApprovedByKepalaUPTD) {
                            setBtApprovedByKepalaUPTD('Dr. Ir. H. Ahmad, M.Si (Kepala UPTD)');
                          }
                        }}
                      >
                        <option value="Pending">Pending</option>
                        <option value="Disetujui">Disetujui</option>
                        <option value="Ditolak">Ditolak</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 mb-1">Nama Kepala UPTD</label>
                      <input
                        type="text"
                        placeholder="Dr. Ir. H. Ahmad, M.Si (Kepala UPTD)"
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
                        value={btApprovedByKepalaUPTD}
                        onChange={(e) => setBtApprovedByKepalaUPTD(e.target.value)}
                      />
                    </div>
                  </div>
                </div>

                <div className="p-3.5 bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <span className="text-[10px] text-slate-400 font-bold">Kalkulasi Total Biaya:</span>
                  <span className="font-mono text-sm font-black text-slate-800 dark:text-slate-100">
                    Rp {(btVolume * btUnitPrice).toLocaleString('id-ID')}
                  </span>
                </div>

                <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <button
                    type="button"
                    className="rounded-lg border border-slate-200 px-4 py-2 font-bold text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-400"
                    onClick={() => setShowBudidayaTransModal(false)}
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="rounded-lg bg-emerald-600 px-5 py-2 font-bold text-white hover:bg-emerald-700 shadow-md"
                  >
                    {selectedBudidayaTransForEdit ? 'Simpan Perubahan' : 'Simpan Data Utama'}
                  </button>
                </div>
              </form>
          </div>
        </div>
      )}

      {/* MODAL: Cetak Laporan Rugi Laba Budidaya */}
      {showBudidayaPrintModal && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-900/70 p-4 backdrop-blur-xs">
          <div className="flex h-full max-h-[92vh] w-full max-w-4xl flex-col rounded-2xl bg-white shadow-2xl dark:bg-slate-950 border border-slate-100 dark:border-slate-800 overflow-hidden animate-fade-in">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 px-6 py-4">
              <div>
                <h3 className="text-sm font-black text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                  <Printer className="h-4.5 w-4.5 text-blue-500" />
                  Pratinjau Laporan Rugi Laba Operasional Budidaya
                </h3>
                <p className="text-[10px] text-slate-400">Silakan cetak laporan sebagai PDF atau ekspor sebagai berkas Word.</p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    const printArea = document.getElementById("print-budidaya-area");
                    if (printArea) {
                      const printContent = printArea.innerHTML;
                      const originalContent = document.body.innerHTML;
                      const style = `<style>
                        body { background: white; color: black; font-family: sans-serif; padding: 20px; }
                        table { width: 100%; border-collapse: collapse; margin-top: 15px; font-size: 11px; }
                        th, td { border: 1px solid #cbd5e1; padding: 6px 8px; text-align: left; }
                        th { background-color: #f1f5f9; font-weight: bold; }
                        .text-right { text-align: right; }
                        .text-center { text-align: center; }
                        .kop-surat { text-align: center; border-bottom: 3px double #000; padding-bottom: 10px; margin-bottom: 20px; }
                        .kop-surat h2 { margin: 0; font-size: 15px; }
                        .kop-surat p { margin: 2px 0; font-size: 10px; }
                        .report-title { text-align: center; text-transform: uppercase; margin-bottom: 20px; font-size: 13px; font-weight: bold; }
                        .signatures-grid { width: 100%; border: none; margin-top: 40px; }
                        .signatures-grid td { border: none; width: 50%; }
                      </style>`;
                      const win = window.open("", "_blank");
                      if (win) {
                        win.document.write(`<html><head><title>Laporan_Laba_Rugi_Budidaya</title>${style}</head><body>${printContent}</body></html>`);
                        win.document.close();
                        win.print();
                      }
                    }
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-blue-700 shadow-sm cursor-pointer"
                >
                  <Printer className="h-4 w-4" />
                  <span>Cetak / PDF</span>
                </button>
                <button
                  onClick={() => {
                    const todayStr = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
                    const totalIncome = budidayaTransactions.filter(t => t.itemType === 'harga jual').reduce((sum, t) => sum + t.totalPrice, 0);
                    const totalExpense = budidayaTransactions.filter(t => t.itemType !== 'harga jual').reduce((sum, t) => sum + t.totalPrice, 0);
                    const totalNet = totalIncome - totalExpense;

                    let rowsHtml = '';
                    budidayaTransactions.forEach(t => {
                      const cycle = budidayaCycles.find(c => c.id === t.cycleId);
                      const isInc = t.itemType === 'harga jual';
                      rowsHtml += `
                        <tr>
                          <td style="border: 1px solid #cbd5e1; padding: 6px; font-family: monospace;">${t.date}</td>
                          <td style="border: 1px solid #cbd5e1; padding: 6px;"><b>${cycle?.name || 'Siklus'}</b> (${cycle?.commodity})</td>
                          <td style="border: 1px solid #cbd5e1; padding: 6px; text-transform: uppercase; font-size: 9px;">${t.itemType}</td>
                          <td style="border: 1px solid #cbd5e1; padding: 6px;">${t.itemName}</td>
                          <td style="border: 1px solid #cbd5e1; padding: 6px; text-align: right;">${t.volume.toLocaleString('id-ID')} ${t.unit}</td>
                          <td style="border: 1px solid #cbd5e1; padding: 6px; text-align: right;">Rp ${t.unitPrice.toLocaleString('id-ID')}</td>
                          <td style="border: 1px solid #cbd5e1; padding: 6px; text-align: right; font-weight: bold;">${isInc ? '+' : '-'} Rp ${t.totalPrice.toLocaleString('id-ID')}</td>
                        </tr>
                      `;
                    });

                    const htmlContent = `
                      <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
                      <head><title>Laporan Rugi Laba Budidaya</title></head>
                      <body style="font-family: Arial, sans-serif; padding: 30px; font-size: 11px;">
                        <div style="text-align: center; border-bottom: 3px double black; padding-bottom: 10px; margin-bottom: 20px;">
                          <h2 style="margin: 0; text-transform: uppercase; font-size: 15px;">Pemerintah Kabupaten Kotabaru</h2>
                          <h2 style="margin: 2px 0; text-transform: uppercase; font-size: 14px;">Dinas Perikanan</h2>
                          <h3 style="margin: 2px 0; text-transform: uppercase; font-size: 13px; font-weight: bold;">UPTD. Balai Benih Kesehatan Ikan</h3>
                          <p style="margin: 2px 0; font-size: 10px; color: #475569;">Alamat: Jl. Raya Berangas KM 11 Desa Gedambaan Kotabaru Kalsel</p>
                        </div>
                        <h4 style="text-align: center; text-transform: uppercase; margin-bottom: 15px; font-size: 12px; font-weight: bold;">Laporan Akumulasi Rugi Laba Operasional Budidaya</h4>
                        <table style="width: 100%; border-collapse: collapse; margin-top: 10px;">
                          <thead>
                            <tr style="background-color: #f1f5f9; font-weight: bold;">
                              <th style="border: 1px solid #cbd5e1; padding: 6px;">Tanggal</th>
                              <th style="border: 1px solid #cbd5e1; padding: 6px;">Siklus</th>
                              <th style="border: 1px solid #cbd5e1; padding: 6px;">Kategori</th>
                              <th style="border: 1px solid #cbd5e1; padding: 6px;">Nama Barang</th>
                              <th style="border: 1px solid #cbd5e1; padding: 6px; text-align: right;">Volume</th>
                              <th style="border: 1px solid #cbd5e1; padding: 6px; text-align: right;">Harga Satuan</th>
                              <th style="border: 1px solid #cbd5e1; padding: 6px; text-align: right;">Total</th>
                            </tr>
                          </thead>
                          <tbody>
                            ${rowsHtml}
                            <tr style="font-weight: bold; background-color: #f8fafc;">
                              <td colspan="6" style="border: 1px solid #cbd5e1; padding: 8px;">TOTAL AKUMULASI PENDAPATAN (KREDIT):</td>
                              <td style="border: 1px solid #cbd5e1; padding: 8px; text-align: right; color: green;">Rp ${totalIncome.toLocaleString('id-ID')}</td>
                            </tr>
                            <tr style="font-weight: bold; background-color: #f8fafc;">
                              <td colspan="6" style="border: 1px solid #cbd5e1; padding: 8px;">TOTAL AKUMULASI BIAYA OPERASIONAL (DEBIT):</td>
                              <td style="border: 1px solid #cbd5e1; padding: 8px; text-align: right; color: red;">Rp ${totalExpense.toLocaleString('id-ID')}</td>
                            </tr>
                            <tr style="font-weight: bold; background-color: #f1f5f9;">
                              <td colspan="6" style="border: 1px solid #cbd5e1; padding: 8px; text-transform: uppercase;">SURPLUS / DEFISIT BERSIH OPERASIONAL:</td>
                              <td style="border: 1px solid #cbd5e1; padding: 8px; text-align: right; font-size: 12px; color: ${totalNet >= 0 ? 'green' : 'red'};">Rp ${totalNet.toLocaleString('id-ID')} ${totalNet >= 0 ? '(UNTUNG)' : '(RUGI)'}</td>
                            </tr>
                          </tbody>
                        </table>
                        <br/>
                        <table style="width: 100%; margin-top: 30px; border: none;">
                          <tr>
                            <td style="width: 50%; border: none;">
                              <p style="margin: 0 0 50px 0;">Disetujui Oleh,</p>
                              <p style="margin: 0; font-weight: bold;">Kepala UPTD. BBKI</p>
                              <div style="height: 40px;"></div>
                              <p style="margin: 0; font-weight: bold; text-decoration: underline;">Susi Aengraini, S.Pi, M.Pi.</p>
                              <p style="margin: 0; color: #475569; font-size: 8px;">NIP. 197605042011012003</p>
                            </td>
                            <td style="width: 50%; border: none; text-align: right;">
                              <p style="margin: 0 0 50px 0;">Kotabaru, ${todayStr}</p>
                              <p style="margin: 0; font-weight: bold;">Disiapkan Oleh,</p>
                              <div style="height: 40px;"></div>
                              <p style="margin: 0; font-weight: bold; text-decoration: underline;">${currentUser.name}</p>
                              <p style="margin: 0; color: #475569; font-size: 8px;">Staf Pelaksana BBKI</p>
                            </td>
                          </tr>
                        </table>
                      </body>
                      </html>
                    `;
                    const blob = new Blob(['\ufeff' + htmlContent], { type: 'application/msword;charset=utf-8' });
                    const url = URL.createObjectURL(blob);
                    const link = document.createElement("a");
                    link.setAttribute("href", url);
                    link.setAttribute("download", `Laporan_Rugi_Laba_Budidaya_${new Date().toISOString().slice(0,10)}.doc`);
                    link.style.visibility = 'hidden';
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-700 shadow-sm cursor-pointer"
                >
                  <FileText className="h-4 w-4" />
                  <span>Ekspor Word (.doc)</span>
                </button>
                <button
                  onClick={() => setShowBudidayaPrintModal(false)}
                  className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-400"
                >
                  <span>Tutup</span>
                </button>
              </div>
            </div>

            {/* Scrollable Document Body */}
            <div className="overflow-y-auto flex-1 p-8 bg-slate-100 dark:bg-slate-900/40">
              <div id="print-budidaya-area" className="mx-auto w-full max-w-3xl rounded-xl border border-slate-200 bg-white p-8 text-black shadow-lg">
                
                {/* Kop Surat Pemerintah */}
                <div className="text-center border-b-4 border-double border-slate-900 pb-4 mb-6">
                  <h2 className="text-sm font-black uppercase tracking-wide leading-tight">Pemerintah Kabupaten Kotabaru</h2>
                  <h2 className="text-sm font-black uppercase tracking-wide leading-tight mt-0.5">Dinas Perikanan</h2>
                  <h3 className="text-[12px] font-black uppercase mt-1 text-emerald-700">UPTD. Balai Benih Kesehatan Ikan</h3>
                  <p className="text-[10px] text-slate-500 mt-1.5 font-medium italic">Alamat: Jl. Raya Berangas KM 11 Desa Gedambaan Kotabaru Kalsel</p>
                </div>

                {/* Document Title */}
                <div className="text-center mb-6">
                  <h4 className="text-xs font-black uppercase tracking-wider underline">Laporan Akumulasi Rugi Laba Operasional Budidaya</h4>
                  <p className="text-[9px] text-slate-500 mt-1 font-mono">Periode Cetak: {new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                </div>

                {/* Ledger Details */}
                <table className="w-full text-[10px] border-collapse border border-slate-300">
                  <thead>
                    <tr className="bg-slate-100 font-bold text-slate-800">
                      <th className="border border-slate-300 p-2 text-center w-[12%]">Tanggal</th>
                      <th className="border border-slate-300 p-2">Siklus</th>
                      <th className="border border-slate-300 p-2 w-[15%]">Kategori</th>
                      <th className="border border-slate-300 p-2">Nama Barang</th>
                      <th className="border border-slate-300 p-2 text-right w-[15%]">Volume</th>
                      <th className="border border-slate-300 p-2 text-right w-[15%]">Harga Satuan</th>
                      <th className="border border-slate-300 p-2 text-right w-[15%]">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {budidayaTransactions.map(t => {
                      const cycle = budidayaCycles.find(c => c.id === t.cycleId);
                      const isInc = t.itemType === 'harga jual';
                      return (
                        <tr key={t.id} className="hover:bg-slate-50">
                          <td className="border border-slate-300 p-2 text-center font-mono">{t.date}</td>
                          <td className="border border-slate-300 p-2 font-bold">{cycle?.name || 'Siklus'} <span className="text-[8px] font-normal block">{cycle?.commodity}</span></td>
                          <td className="border border-slate-300 p-2 uppercase text-[8px] font-mono font-semibold">{t.itemType}</td>
                          <td className="border border-slate-300 p-2">{t.itemName}</td>
                          <td className="border border-slate-300 p-2 text-right font-mono">{t.volume.toLocaleString('id-ID')} {t.unit}</td>
                          <td className="border border-slate-300 p-2 text-right font-mono">Rp {t.unitPrice.toLocaleString('id-ID')}</td>
                          <td className="border border-slate-300 p-2 text-right font-mono font-bold">{isInc ? '+' : '-'} Rp {t.totalPrice.toLocaleString('id-ID')}</td>
                        </tr>
                      );
                    })}

                    {/* Totals block */}
                    {(() => {
                      const totalIncome = budidayaTransactions.filter(t => t.itemType === 'harga jual').reduce((sum, t) => sum + t.totalPrice, 0);
                      const totalExpense = budidayaTransactions.filter(t => t.itemType !== 'harga jual').reduce((sum, t) => sum + t.totalPrice, 0);
                      const totalNet = totalIncome - totalExpense;

                      return (
                        <>
                          <tr className="bg-slate-50 font-bold">
                            <td colSpan={6} className="border border-slate-300 p-2.5">TOTAL AKUMULASI PENDAPATAN (KREDIT):</td>
                            <td className="border border-slate-300 p-2.5 text-right font-mono text-emerald-600">Rp {totalIncome.toLocaleString('id-ID')}</td>
                          </tr>
                          <tr className="bg-slate-50 font-bold">
                            <td colSpan={6} className="border border-slate-300 p-2.5">TOTAL AKUMULASI BIAYA OPERASIONAL (DEBIT):</td>
                            <td className="border border-slate-300 p-2.5 text-right font-mono text-rose-500">Rp {totalExpense.toLocaleString('id-ID')}</td>
                          </tr>
                          <tr className="bg-slate-100 font-extrabold text-sm">
                            <td colSpan={6} className="border border-slate-300 p-3 uppercase">SURPLUS / DEFISIT BERSIH OPERASIONAL:</td>
                            <td className={`border border-slate-300 p-3 text-right font-mono ${totalNet >= 0 ? 'text-emerald-600' : 'text-rose-500'}`}>
                              Rp {totalNet.toLocaleString('id-ID')} {totalNet >= 0 ? '(UNTUNG)' : '(RUGI)'}
                            </td>
                          </tr>
                        </>
                      );
                    })()}
                  </tbody>
                </table>

                {/* Signature Board */}
                <table className="w-full mt-10 border-0 text-[10px]">
                  <tbody>
                    <tr className="border-0">
                      <td className="border-0 p-0 text-left align-top">
                        <p className="margin-0 mb-12 text-slate-600">Disetujui Oleh,</p>
                        <p className="margin-0 font-bold">Kepala UPTD. BBKI</p>
                        <div className="h-12" />
                        <p className="margin-0 font-bold underline">Susi Aengraini, S.Pi, M.Pi.</p>
                        <p className="margin-0 text-slate-500 font-mono text-[8px]">NIP. 197605042011012003</p>
                      </td>
                      <td className="border-0 p-0 text-right align-top">
                        <p className="margin-0 mb-12 text-slate-600">Kotabaru, {new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                        <p className="margin-0 font-bold">Disiapkan Oleh,</p>
                        <div className="h-12" />
                        <p className="margin-0 font-bold underline">{currentUser.name}</p>
                        <p className="margin-0 text-slate-500 text-[8px]">{currentUser.role || 'Staf Pelaksana BBKI'}</p>
                      </td>
                    </tr>
                  </tbody>
                </table>

              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Cetak / Pratinjau Dokumen SOP (Pembenihan, Pembesaran, Pakan Mandiri) */}
      {showSopPrintModal && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-900/70 p-4 backdrop-blur-xs">
          <div className="flex h-full max-h-[92vh] w-full max-w-4xl flex-col rounded-2xl bg-white shadow-2xl dark:bg-slate-950 border border-slate-100 dark:border-slate-800 overflow-hidden animate-fade-in">
            {/* Modal Header */}
            <div className="flex flex-wrap items-center justify-between border-b border-slate-100 dark:border-slate-800 px-6 py-4 gap-3 bg-slate-50/50 dark:bg-slate-900/50">
              <div>
                <h3 className="text-sm font-black text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                  <Printer className="h-4.5 w-4.5 text-emerald-600" />
                  Pratinjau Dokumen Standar Operasional Prosedur (SOP)
                </h3>
                <p className="text-[10px] text-slate-400">
                  {selectedSopForPrint 
                    ? `Dokumen Tunggal: ${selectedSopForPrint.title}` 
                    : `Katalog Rekap SOP Kategori: ${sopPrintCategoryFilter}`}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {!selectedSopForPrint && (
                  <select
                    value={sopPrintCategoryFilter}
                    onChange={(e) => setSopPrintCategoryFilter(e.target.value)}
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
                  >
                    <option value="Semua">Semua Kategori SOP</option>
                    <option value="Pembenihan">SOP Pembenihan</option>
                    <option value="Pembesaran">SOP Pembesaran</option>
                    <option value="Pembuatan Pakan Mandiri">SOP Pembuatan Pakan Mandiri</option>
                  </select>
                )}

                {selectedSopForPrint && (
                  <button
                    onClick={() => setSelectedSopForPrint(null)}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 cursor-pointer"
                  >
                    Lihat Rekap SOP
                  </button>
                )}

                <button
                  onClick={() => {
                    const printArea = document.getElementById("print-sop-area");
                    if (printArea) {
                      const printContent = printArea.innerHTML;
                      const style = `<style>
                        body { background: white; color: #0f172a; font-family: Arial, sans-serif; padding: 25px; font-size: 11px; }
                        table { width: 100%; border-collapse: collapse; margin-top: 15px; font-size: 11px; }
                        th, td { border: 1px solid #cbd5e1; padding: 6px 8px; text-align: left; }
                        th { background-color: #f1f5f9; font-weight: bold; }
                        .text-right { text-align: right; }
                        .text-center { text-align: center; }
                        .kop-surat { text-align: center; border-bottom: 3px double #000; padding-bottom: 10px; margin-bottom: 20px; }
                        .kop-surat h2 { margin: 0; font-size: 15px; }
                        .kop-surat h3 { margin: 2px 0; font-size: 13px; }
                        .kop-surat p { margin: 2px 0; font-size: 10px; color: #475569; }
                        .sop-box { border: 2px solid #0f172a; margin-bottom: 15px; }
                        .section-title { font-weight: bold; text-transform: uppercase; font-size: 11px; background-color: #f1f5f9; padding: 5px 8px; border: 1px solid #0f172a; margin-top: 12px; margin-bottom: 6px; }
                        .proc-text { border: 1px solid #cbd5e1; padding: 10px; background-color: #f8fafc; font-family: monospace; font-size: 10.5px; white-space: pre-line; line-height: 1.5; }
                        .param-text { border: 1px solid #10b981; background-color: #ecfdf5; padding: 8px; font-weight: bold; color: #065f46; margin-bottom: 8px; }
                        .safety-text { border: 1px solid #f59e0b; background-color: #fffbeb; padding: 8px; color: #92400e; font-style: italic; margin-bottom: 8px; }
                        .signatures-grid { width: 100%; border: none; margin-top: 35px; }
                        .signatures-grid td { border: none; width: 50%; }
                        @media print {
                          @page { size: ${selectedSopForPrint ? 'A4 portrait' : 'A4 landscape'}; margin: 12mm; }
                        }
                      </style>`;
                      const win = window.open("", "_blank");
                      if (win) {
                        win.document.write(`<html><head><title>SOP_UPTD_BBKI_${selectedSopForPrint ? selectedSopForPrint.title.replace(/\\s+/g, '_') : sopPrintCategoryFilter}</title>${style}</head><body>${printContent}</body></html>`);
                        win.document.close();
                        win.print();
                      }
                    }
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 shadow-sm cursor-pointer"
                >
                  <Printer className="h-4 w-4" />
                  <span>Cetak / PDF</span>
                </button>

                <button
                  onClick={() => {
                    const todayStr = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
                    let bodyContent = '';

                    if (selectedSopForPrint) {
                      bodyContent = `
                        <div style="border: 2px solid #000; margin-bottom: 20px;">
                          <table style="width: 100%; border-collapse: collapse; font-size: 11px;">
                            <tr>
                              <td style="border: 1px solid #000; padding: 8px; width: 30%; font-weight: bold; background-color: #f1f5f9;">STANDAR OPERASIONAL PROSEDUR</td>
                              <td style="border: 1px solid #000; padding: 8px; width: 45%; font-weight: bold; font-size: 13px; text-align: center; text-transform: uppercase;">${selectedSopForPrint.title}</td>
                              <td style="border: 1px solid #000; padding: 8px; width: 25%;">
                                <strong>Nomor:</strong> SOP/UPTD-BBKI/2026<br/>
                                <strong>Tanggal:</strong> ${selectedSopForPrint.revisedDate || todayStr}
                              </td>
                            </tr>
                            <tr>
                              <td style="border: 1px solid #000; padding: 8px; font-weight: bold; background-color: #f1f5f9;">KATEGORI &amp; LOKASI</td>
                              <td style="border: 1px solid #000; padding: 8px;">
                                <strong>Kategori:</strong> ${selectedSopForPrint.category}<br/>
                                <strong>Unit/Lokasi:</strong> ${selectedSopForPrint.targetStage || '-'}
                              </td>
                              <td style="border: 1px solid #000; padding: 8px;">
                                <strong>Komoditas:</strong> ${selectedSopForPrint.commodityOrType || '-'}
                              </td>
                            </tr>
                          </table>
                        </div>

                        <h4 style="font-size: 12px; font-weight: bold; text-transform: uppercase; background-color: #f1f5f9; padding: 6px; border: 1px solid #000;">I. PROSEDUR OPERASIONAL STANDAR (URUTAN KERJA)</h4>
                        <div style="border: 1px solid #cbd5e1; padding: 12px; font-family: monospace; font-size: 11px; white-space: pre-line; background-color: #f8fafc;">
                          ${selectedSopForPrint.standardProcedure}
                        </div>

                        ${selectedSopForPrint.parameterStandards ? `
                          <h4 style="font-size: 12px; font-weight: bold; text-transform: uppercase; background-color: #f1f5f9; padding: 6px; border: 1px solid #000; margin-top: 15px;">II. STANDAR KRITERIA &amp; PARAMETER KUNCI</h4>
                          <div style="border: 1px solid #10b981; padding: 10px; font-weight: bold; color: #065f46; background-color: #ecfdf5;">
                            ${selectedSopForPrint.parameterStandards}
                          </div>
                        ` : ''}

                        ${selectedSopForPrint.safetyNotes ? `
                          <h4 style="font-size: 12px; font-weight: bold; text-transform: uppercase; background-color: #f1f5f9; padding: 6px; border: 1px solid #000; margin-top: 15px;">III. CATATAN KESELAMATAN &amp; KESEHATAN KERJA (K3) / SANITASI</h4>
                          <div style="border: 1px solid #f59e0b; padding: 10px; color: #92400e; font-style: italic; background-color: #fffbeb;">
                            ⚠️ ${selectedSopForPrint.safetyNotes}
                          </div>
                        ` : ''}

                        <table style="width: 100%; margin-top: 40px; border: none;">
                          <tr>
                            <td style="width: 50%; border: none; text-align: left;">
                              Disusun Oleh,<br/>
                              <strong>Penyusun / Teknisi Operasional</strong>
                              <br/><br/><br/><br/>
                              <u><strong>${selectedSopForPrint.preparedBy || currentUser.name}</strong></u>
                            </td>
                            <td style="width: 50%; border: none; text-align: right;">
                              Kotabaru, ${selectedSopForPrint.revisedDate || todayStr}<br/>
                              Disetujui Oleh,<br/>
                              <strong>Kepala UPTD. BBKI Kotabaru</strong>
                              <br/><br/><br/><br/>
                              <u><strong>${selectedSopForPrint.approvedBy || 'Susi Aengraini, S.Pi, M.Pi'}</strong></u>
                            </td>
                          </tr>
                        </table>
                      `;
                    } else {
                      const filteredList = sopRecords.filter(s => sopPrintCategoryFilter === 'Semua' || s.category === sopPrintCategoryFilter);
                      const rows = filteredList.map((s, i) => `
                        <tr>
                          <td style="border: 1px solid #cbd5e1; padding: 6px; text-align: center;">${i + 1}</td>
                          <td style="border: 1px solid #cbd5e1; padding: 6px; font-weight: bold; color: #047857;">${s.category}</td>
                          <td style="border: 1px solid #cbd5e1; padding: 6px; font-weight: bold;">${s.title}</td>
                          <td style="border: 1px solid #cbd5e1; padding: 6px;">${s.commodityOrType || '-'} / ${s.targetStage || '-'}</td>
                          <td style="border: 1px solid #cbd5e1; padding: 6px; white-space: pre-line; font-size: 10px;">${s.standardProcedure}</td>
                          <td style="border: 1px solid #cbd5e1; padding: 6px;">${s.parameterStandards || '-'}</td>
                          <td style="border: 1px solid #cbd5e1; padding: 6px; text-align: center;">${s.revisedDate || '-'}</td>
                        </tr>
                      `).join('');

                      bodyContent = `
                        <h4 style="text-align: center; text-transform: uppercase; margin-bottom: 15px; font-size: 12px; font-weight: bold;">KATALOG STANDAR OPERASIONAL PROSEDUR (${sopPrintCategoryFilter})</h4>
                        <table style="width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 11px;">
                          <thead>
                            <tr style="background-color: #f1f5f9; font-weight: bold;">
                              <th style="border: 1px solid #cbd5e1; padding: 6px; width: 4%;">No</th>
                              <th style="border: 1px solid #cbd5e1; padding: 6px; width: 14%;">Kategori</th>
                              <th style="border: 1px solid #cbd5e1; padding: 6px; width: 20%;">Judul SOP</th>
                              <th style="border: 1px solid #cbd5e1; padding: 6px; width: 14%;">Komoditas/Unit</th>
                              <th style="border: 1px solid #cbd5e1; padding: 6px; width: 30%;">Prosedur Operasional Standar</th>
                              <th style="border: 1px solid #cbd5e1; padding: 6px; width: 10%;">Parameter Kunci</th>
                              <th style="border: 1px solid #cbd5e1; padding: 6px; width: 8%;">Tanggal</th>
                            </tr>
                          </thead>
                          <tbody>
                            ${rows}
                          </tbody>
                        </table>
                        <table style="width: 100%; margin-top: 40px; border: none;">
                          <tr>
                            <td style="width: 50%; border: none; text-align: left;">
                              Mengetahui,<br/>
                              <strong>Kepala UPTD. BBKI Kotabaru</strong>
                              <br/><br/><br/><br/>
                              <u><strong>Susi Aengraini, S.Pi, M.Pi</strong></u>
                            </td>
                            <td style="width: 50%; border: none; text-align: right;">
                              Kotabaru, ${todayStr}<br/>
                              <strong>Tim Penyusun SOP UPTD</strong>
                              <br/><br/><br/><br/>
                              <u><strong>${currentUser.name}</strong></u>
                            </td>
                          </tr>
                        </table>
                      `;
                    }

                    const htmlContent = `
                      <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
                      <head><title>SOP Dokumen UPTD BBKI</title></head>
                      <body style="font-family: Arial, sans-serif; padding: 30px; font-size: 11px; color: #1e293b;">
                        <div style="text-align: center; border-bottom: 3px double black; padding-bottom: 10px; margin-bottom: 20px;">
                          <h2 style="margin: 0; text-transform: uppercase; font-size: 15px;">Pemerintah Kabupaten Kotabaru</h2>
                          <h2 style="margin: 2px 0; text-transform: uppercase; font-size: 14px;">Dinas Perikanan</h2>
                          <h3 style="margin: 2px 0; text-transform: uppercase; font-size: 13px; font-weight: bold;">UPTD. Balai Benih Kesehatan Ikan</h3>
                          <p style="margin: 2px 0; font-size: 10px; color: #475569;">Alamat: Jl. Raya Berangas KM 11 Desa Gedambaan Kotabaru Kalsel</p>
                        </div>
                        ${bodyContent}
                      </body>
                      </html>
                    `;
                    const blob = new Blob(['\ufeff' + htmlContent], { type: 'application/msword;charset=utf-8' });
                    const url = URL.createObjectURL(blob);
                    const link = document.createElement("a");
                    link.setAttribute("href", url);
                    link.setAttribute("download", `SOP_BBKI_${selectedSopForPrint ? selectedSopForPrint.title.replace(/\\s+/g, '_') : sopPrintCategoryFilter}_${new Date().toISOString().slice(0,10)}.doc`);
                    link.style.visibility = 'hidden';
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-blue-700 shadow-sm cursor-pointer"
                >
                  <FileText className="h-4 w-4" />
                  <span>Ekspor Word (.doc)</span>
                </button>

                <button
                  onClick={() => setShowSopPrintModal(false)}
                  className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-400 cursor-pointer"
                >
                  <span>Tutup</span>
                </button>
              </div>
            </div>

            {/* Scrollable Document Area */}
            <div className="overflow-y-auto flex-1 p-6 sm:p-8 bg-slate-100 dark:bg-slate-900/40">
              <div id="print-sop-area" className="mx-auto w-full max-w-3xl rounded-xl border border-slate-200 bg-white p-8 text-black shadow-lg">
                
                {/* Official Kop Surat */}
                <div className="text-center border-b-4 border-double border-slate-900 pb-4 mb-6">
                  <h2 className="text-sm font-black uppercase tracking-wide leading-tight">Pemerintah Kabupaten Kotabaru</h2>
                  <h2 className="text-sm font-black uppercase tracking-wide leading-tight mt-0.5">Dinas Perikanan</h2>
                  <h3 className="text-[12px] font-black uppercase mt-1 text-emerald-700">UPTD. Balai Benih Kesehatan Ikan</h3>
                  <p className="text-[10px] text-slate-500 mt-1.5 font-medium italic">Alamat: Jl. Raya Berangas KM 11 Desa Gedambaan Kotabaru Kalsel</p>
                </div>

                {selectedSopForPrint ? (
                  /* SINGLE SOP RECORD OFFICIAL SHEET */
                  <div>
                    <div className="border-2 border-slate-900 mb-5">
                      <table className="w-full text-[11px] border-collapse">
                        <tbody>
                          <tr className="border-b border-slate-900">
                            <td className="w-1/4 p-2.5 font-bold bg-slate-100 border-r border-slate-900 text-[10px]">
                              STANDAR OPERASIONAL PROSEDUR
                            </td>
                            <td className="w-2/4 p-2.5 font-black text-center text-xs uppercase border-r border-slate-900 leading-snug">
                              {selectedSopForPrint.title}
                            </td>
                            <td className="w-1/4 p-2 text-[9px] leading-relaxed">
                              <strong>No. Dok:</strong> SOP/UPTD-BBKI/2026<br/>
                              <strong>Tgl Efektif:</strong> {selectedSopForPrint.revisedDate || new Date().toISOString().slice(0,10)}
                            </td>
                          </tr>
                          <tr>
                            <td className="p-2 font-bold bg-slate-100 border-r border-slate-900 text-[10px]">
                              KATEGORI &amp; UNIT
                            </td>
                            <td className="p-2 border-r border-slate-900 text-[10px]">
                              <span className="font-bold text-emerald-700">[{selectedSopForPrint.category}]</span> — Lokasi: {selectedSopForPrint.targetStage || '-'}
                            </td>
                            <td className="p-2 text-[10px]">
                              <strong>Komoditas:</strong> {selectedSopForPrint.commodityOrType || '-'}
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>

                    <div className="text-[11px] font-black uppercase bg-slate-100 p-2 border border-slate-900 mb-2 mt-4">
                      I. Prosedur Operasional Standar (Urutan Kerja / Langkah-langkah)
                    </div>
                    <div className="border border-slate-300 p-4 bg-slate-50 font-mono text-[10.5px] leading-relaxed whitespace-pre-line rounded-xs">
                      {selectedSopForPrint.standardProcedure}
                    </div>

                    {selectedSopForPrint.parameterStandards && (
                      <>
                        <div className="text-[11px] font-black uppercase bg-slate-100 p-2 border border-slate-900 mb-2 mt-4">
                          II. Standar Kriteria &amp; Parameter Kunci
                        </div>
                        <div className="border border-emerald-500/40 p-3 bg-emerald-50 text-emerald-900 font-semibold text-[10.5px] rounded-xs">
                          {selectedSopForPrint.parameterStandards}
                        </div>
                      </>
                    )}

                    {selectedSopForPrint.safetyNotes && (
                      <>
                        <div className="text-[11px] font-black uppercase bg-slate-100 p-2 border border-slate-900 mb-2 mt-4">
                          III. Catatan K3 &amp; Keselamatan Kerja / Sanitasi Biosecurity
                        </div>
                        <div className="border border-amber-500/40 p-3 bg-amber-50 text-amber-900 text-[10.5px] italic rounded-xs">
                          ⚠️ {selectedSopForPrint.safetyNotes}
                        </div>
                      </>
                    )}

                    {/* Dual Signatures */}
                    <table className="w-full mt-10 border-0 text-[10px]">
                      <tbody>
                        <tr className="border-0">
                          <td className="border-0 p-0 text-left align-top w-1/2">
                            <p className="margin-0 mb-12 text-slate-600">Disusun Oleh,</p>
                            <p className="margin-0 font-bold">Penyusun / Teknisi Budidaya</p>
                            <div className="h-12" />
                            <p className="margin-0 font-bold underline">{selectedSopForPrint.preparedBy || currentUser.name}</p>
                            <p className="margin-0 text-slate-500 text-[8px]">Staf / Teknisi Operasional BBKI</p>
                          </td>
                          <td className="border-0 p-0 text-right align-top w-1/2">
                            <p className="margin-0 mb-12 text-slate-600">Kotabaru, {selectedSopForPrint.revisedDate || new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                            <p className="margin-0 font-bold">Disetujui Oleh,</p>
                            <div className="h-12" />
                            <p className="margin-0 font-bold underline">{selectedSopForPrint.approvedBy || 'Susi Aengraini, S.Pi, M.Pi.'}</p>
                            <p className="margin-0 text-slate-500 text-[8px]">Kepala UPTD Balai Benih &amp; Kesehatan Ikan</p>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                ) : (
                  /* CATALOG REKAP SOP TABLE */
                  <div>
                    <div className="text-center mb-6">
                      <h4 className="text-xs font-black uppercase tracking-wider underline">
                        Katalog Standar Operasional Prosedur (SOP) Operasional
                      </h4>
                      <p className="text-[9px] text-slate-500 mt-1 font-mono">
                        Kategori: <strong className="text-slate-800">{sopPrintCategoryFilter}</strong> | Tanggal Cetak: {new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                      </p>
                    </div>

                    <table className="w-full text-[9.5px] border-collapse border border-slate-300">
                      <thead>
                        <tr className="bg-slate-100 font-bold text-slate-800">
                          <th className="border border-slate-300 p-2 text-center w-8">No</th>
                          <th className="border border-slate-300 p-2 w-28">Kategori</th>
                          <th className="border border-slate-300 p-2 w-44">Judul Dokumen SOP</th>
                          <th className="border border-slate-300 p-2 w-28">Komoditas &amp; Unit</th>
                          <th className="border border-slate-300 p-2">Rincian Prosedur Standar</th>
                          <th className="border border-slate-300 p-2 w-28">Parameter Mutu</th>
                          <th className="border border-slate-300 p-2 text-center w-16">Efektif</th>
                        </tr>
                      </thead>
                      <tbody>
                        {sopRecords
                          .filter(s => sopPrintCategoryFilter === 'Semua' || s.category === sopPrintCategoryFilter)
                          .map((s, idx) => (
                            <tr key={s.id} className="hover:bg-slate-50">
                              <td className="border border-slate-300 p-2 text-center">{idx + 1}</td>
                              <td className="border border-slate-300 p-2 font-bold text-emerald-800">{s.category}</td>
                              <td className="border border-slate-300 p-2 font-bold">{s.title}</td>
                              <td className="border border-slate-300 p-2 text-slate-600">{s.commodityOrType || '-'} / {s.targetStage || '-'}</td>
                              <td className="border border-slate-300 p-2 whitespace-pre-line leading-relaxed font-mono text-[9px]">{s.standardProcedure}</td>
                              <td className="border border-slate-300 p-2 text-emerald-700 font-semibold">{s.parameterStandards || '-'}</td>
                              <td className="border border-slate-300 p-2 text-center font-mono">{s.revisedDate || '-'}</td>
                            </tr>
                          ))}
                      </tbody>
                    </table>

                    {/* Dual Signatures for Rekap */}
                    <table className="w-full mt-10 border-0 text-[10px]">
                      <tbody>
                        <tr className="border-0">
                          <td className="border-0 p-0 text-left align-top w-1/2">
                            <p className="margin-0 mb-12 text-slate-600">Mengetahui,</p>
                            <p className="margin-0 font-bold">Kepala UPTD. BBKI Kotabaru</p>
                            <div className="h-12" />
                            <p className="margin-0 font-bold underline">Susi Aengraini, S.Pi, M.Pi.</p>
                            <p className="margin-0 text-slate-500 font-mono text-[8px]">NIP. 197605042011012003</p>
                          </td>
                          <td className="border-0 p-0 text-right align-top w-1/2">
                            <p className="margin-0 mb-12 text-slate-600">Kotabaru, {new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                            <p className="margin-0 font-bold">Tim Penyusun SOP</p>
                            <div className="h-12" />
                            <p className="margin-0 font-bold underline">{currentUser.name}</p>
                            <p className="margin-0 text-slate-500 text-[8px]">{currentUser.role || 'Staf Pelaksana BBKI'}</p>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                )}

              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Cetak / Pratinjau Catatan Pakan Alami */}
      {showPakanAlamiPrintModal && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-900/70 p-4 backdrop-blur-xs">
          <div className="flex h-full max-h-[92vh] w-full max-w-4xl flex-col rounded-2xl bg-white shadow-2xl dark:bg-slate-950 border border-slate-100 dark:border-slate-800 overflow-hidden animate-fade-in">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 px-6 py-4 bg-slate-50/50 dark:bg-slate-900/50">
              <div>
                <h3 className="text-sm font-black text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                  <Printer className="h-4.5 w-4.5 text-emerald-600" />
                  Pratinjau Laporan Catatan Pakan Alami
                </h3>
                <p className="text-[10px] text-slate-400">
                  {selectedPakanAlamiForPrint ? `Dokumen Lembar Catatan: ${selectedPakanAlamiForPrint.jenisPakan}` : 'Rekapitulasi Catatan Kultur & Pemberian Pakan Alami'}
                </p>
              </div>

              <div className="flex items-center gap-2">
                {selectedPakanAlamiForPrint && (
                  <button
                    onClick={() => setSelectedPakanAlamiForPrint(null)}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 cursor-pointer"
                  >
                    Lihat Rekap Tabel
                  </button>
                )}

                <button
                  onClick={() => {
                    const printArea = document.getElementById("print-pakan-alami-area");
                    if (printArea) {
                      const printContent = printArea.innerHTML;
                      const style = `<style>
                        body { background: white; color: #0f172a; font-family: Arial, sans-serif; padding: 25px; font-size: 11px; }
                        table { width: 100%; border-collapse: collapse; margin-top: 15px; font-size: 11px; }
                        th, td { border: 1px solid #cbd5e1; padding: 6px 8px; text-align: left; }
                        th { background-color: #f1f5f9; font-weight: bold; }
                        .text-right { text-align: right; }
                        .text-center { text-align: center; }
                        .kop-surat { text-align: center; border-bottom: 3px double #000; padding-bottom: 10px; margin-bottom: 20px; }
                        .kop-surat h2 { margin: 0; font-size: 15px; }
                        .kop-surat h3 { margin: 2px 0; font-size: 13px; }
                        .kop-surat p { margin: 2px 0; font-size: 10px; color: #475569; }
                        @media print {
                          @page { size: ${selectedPakanAlamiForPrint ? 'A4 portrait' : 'A4 landscape'}; margin: 12mm; }
                        }
                      </style>`;
                      const win = window.open("", "_blank");
                      if (win) {
                        win.document.write(`<html><head><title>Catatan_Pakan_Alami_BBKI</title>${style}</head><body>${printContent}</body></html>`);
                        win.document.close();
                        win.print();
                      }
                    }
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 shadow-sm cursor-pointer"
                >
                  <Printer className="h-4 w-4" />
                  <span>Cetak / PDF</span>
                </button>

                <button
                  onClick={() => setShowPakanAlamiPrintModal(false)}
                  className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-400 cursor-pointer"
                >
                  <span>Tutup</span>
                </button>
              </div>
            </div>

            <div className="overflow-y-auto flex-1 p-6 sm:p-8 bg-slate-100 dark:bg-slate-900/40">
              <div id="print-pakan-alami-area" className="mx-auto w-full max-w-3xl rounded-xl border border-slate-200 bg-white p-8 text-black shadow-lg">
                <div className="text-center border-b-4 border-double border-slate-900 pb-4 mb-6">
                  <h2 className="text-sm font-black uppercase tracking-wide leading-tight">Pemerintah Kabupaten Kotabaru</h2>
                  <h2 className="text-sm font-black uppercase tracking-wide leading-tight mt-0.5">Dinas Perikanan</h2>
                  <h3 className="text-[12px] font-black uppercase mt-1 text-emerald-700">UPTD. Balai Benih Kesehatan Ikan</h3>
                  <p className="text-[10px] text-slate-500 mt-1.5 font-medium italic">Alamat: Jl. Raya Berangas KM 11 Desa Gedambaan Kotabaru Kalsel</p>
                </div>

                {selectedPakanAlamiForPrint ? (
                  <div>
                    <div className="text-center mb-6">
                      <h4 className="text-xs font-black uppercase tracking-wider underline">
                        Lembar Pencatatan Kultur &amp; Aplikasi Pakan Alami
                      </h4>
                      <p className="text-[9px] text-slate-500 mt-1 font-mono">
                        ID Record: PA-{selectedPakanAlamiForPrint.id} | Tanggal Input: {selectedPakanAlamiForPrint.tanggalPencatatan}
                      </p>
                    </div>

                    <table className="w-full text-[11px] border-collapse border border-slate-300 mb-6">
                      <tbody>
                        <tr>
                          <td className="p-2.5 font-bold bg-slate-100 w-1/3 border border-slate-300">Jenis Pakan Alami</td>
                          <td className="p-2.5 font-extrabold text-emerald-700 border border-slate-300">{selectedPakanAlamiForPrint.jenisPakan}</td>
                        </tr>
                        <tr>
                          <td className="p-2.5 font-bold bg-slate-100 border border-slate-300">Jadwal Pemberian</td>
                          <td className="p-2.5 border border-slate-300">{selectedPakanAlamiForPrint.jadwalPemberian || '-'}</td>
                        </tr>
                        <tr>
                          <td className="p-2.5 font-bold bg-slate-100 border border-slate-300">Takaran / Kepadatan (/Liter)</td>
                          <td className="p-2.5 font-mono font-bold text-emerald-800 border border-slate-300">{selectedPakanAlamiForPrint.takaranPerLiter || '-'}</td>
                        </tr>
                        <tr>
                          <td className="p-2.5 font-bold bg-slate-100 border border-slate-300">Bahan Utama / Pupuk Nutrisi</td>
                          <td className="p-2.5 border border-slate-300 leading-relaxed">{selectedPakanAlamiForPrint.bahanUtama || '-'}</td>
                        </tr>
                        <tr>
                          <td className="p-2.5 font-bold bg-slate-100 border border-slate-300">Wadah &amp; Kultur Masal</td>
                          <td className="p-2.5 border border-slate-300">{selectedPakanAlamiForPrint.kulturMasal || '-'}</td>
                        </tr>
                        <tr>
                          <td className="p-2.5 font-bold bg-slate-100 border border-slate-300">Catatan &amp; Parameter Kualitas</td>
                          <td className="p-2.5 border border-slate-300 italic text-slate-700">{selectedPakanAlamiForPrint.catatan || '-'}</td>
                        </tr>
                      </tbody>
                    </table>

                    <table className="w-full mt-10 border-0 text-[10px]">
                      <tbody>
                        <tr className="border-0">
                          <td className="border-0 p-0 text-left align-top w-1/2">
                            <p className="margin-0 mb-12 text-slate-600">Mengetahui,</p>
                            <p className="margin-0 font-bold">Kepala UPTD. BBKI Kotabaru</p>
                            <div className="h-12" />
                            <p className="margin-0 font-bold underline">Susi Aengraini, S.Pi, M.Pi.</p>
                            <p className="margin-0 text-slate-500 font-mono text-[8px]">NIP. 197605042011012003</p>
                          </td>
                          <td className="border-0 p-0 text-right align-top w-1/2">
                            <p className="margin-0 mb-12 text-slate-600">Kotabaru, {new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                            <p className="margin-0 font-bold">Teknisi Pakan Alami</p>
                            <div className="h-12" />
                            <p className="margin-0 font-bold underline">{currentUser.name}</p>
                            <p className="margin-0 text-slate-500 text-[8px]">{currentUser.role || 'Staf Hatchery BBKI'}</p>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div>
                    <div className="text-center mb-6">
                      <h4 className="text-xs font-black uppercase tracking-wider underline">
                        Laporan Rekapitulasi Catatan Pakan Alami
                      </h4>
                      <p className="text-[9px] text-slate-500 mt-1 font-mono">
                        Filter: {filterPaJenis} | Total: {pakanAlamiRecords.filter(r => filterPaJenis === 'Semua' || r.jenisPakan.toLowerCase() === filterPaJenis.toLowerCase()).length} Dokumen
                      </p>
                    </div>

                    <table className="w-full text-[9.5px] border-collapse border border-slate-300">
                      <thead>
                        <tr className="bg-slate-100 font-bold text-slate-800">
                          <th className="border border-slate-300 p-2 text-center w-8">No</th>
                          <th className="border border-slate-300 p-2 w-20">Tanggal</th>
                          <th className="border border-slate-300 p-2 w-28">Jenis Pakan Alami</th>
                          <th className="border border-slate-300 p-2 w-24">Jadwal Pemberian</th>
                          <th className="border border-slate-300 p-2 w-24 text-center">Takaran (/Liter)</th>
                          <th className="border border-slate-300 p-2">Bahan Utama / Nutrisi</th>
                          <th className="border border-slate-300 p-2 w-28">Kultur Masal</th>
                          <th className="border border-slate-300 p-2 w-28">Catatan</th>
                        </tr>
                      </thead>
                      <tbody>
                        {pakanAlamiRecords
                          .filter(r => filterPaJenis === 'Semua' || r.jenisPakan.toLowerCase() === filterPaJenis.toLowerCase())
                          .map((r, idx) => (
                            <tr key={r.id} className="hover:bg-slate-50">
                              <td className="border border-slate-300 p-2 text-center">{idx + 1}</td>
                              <td className="border border-slate-300 p-2 font-mono">{r.tanggalPencatatan}</td>
                              <td className="border border-slate-300 p-2 font-bold text-emerald-800">{r.jenisPakan}</td>
                              <td className="border border-slate-300 p-2">{r.jadwalPemberian || '-'}</td>
                              <td className="border border-slate-300 p-2 text-center font-bold">{r.takaranPerLiter || '-'}</td>
                              <td className="border border-slate-300 p-2 leading-relaxed">{r.bahanUtama || '-'}</td>
                              <td className="border border-slate-300 p-2">{r.kulturMasal || '-'}</td>
                              <td className="border border-slate-300 p-2 italic text-slate-600">{r.catatan || '-'}</td>
                            </tr>
                          ))}
                      </tbody>
                    </table>

                    <table className="w-full mt-10 border-0 text-[10px]">
                      <tbody>
                        <tr className="border-0">
                          <td className="border-0 p-0 text-left align-top w-1/2">
                            <p className="margin-0 mb-12 text-slate-600">Mengetahui,</p>
                            <p className="margin-0 font-bold">Kepala UPTD. BBKI Kotabaru</p>
                            <div className="h-12" />
                            <p className="margin-0 font-bold underline">Susi Aengraini, S.Pi, M.Pi.</p>
                            <p className="margin-0 text-slate-500 font-mono text-[8px]">NIP. 197605042011012003</p>
                          </td>
                          <td className="border-0 p-0 text-right align-top w-1/2">
                            <p className="margin-0 mb-12 text-slate-600">Kotabaru, {new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                            <p className="margin-0 font-bold">Petugas / Teknisi Pakan Alami</p>
                            <div className="h-12" />
                            <p className="margin-0 font-bold underline">{currentUser.name}</p>
                            <p className="margin-0 text-slate-500 text-[8px]">{currentUser.role || 'Staf Hatchery BBKI'}</p>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Cetak / Pratinjau Catatan Pakan Buatan */}
      {showPakanBuatanPrintModal && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-900/70 p-4 backdrop-blur-xs">
          <div className="flex h-full max-h-[92vh] w-full max-w-4xl flex-col rounded-2xl bg-white shadow-2xl dark:bg-slate-950 border border-slate-100 dark:border-slate-800 overflow-hidden animate-fade-in">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 px-6 py-4 bg-slate-50/50 dark:bg-slate-900/50">
              <div>
                <h3 className="text-sm font-black text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                  <Printer className="h-4.5 w-4.5 text-indigo-600" />
                  Pratinjau Laporan Catatan Pakan Buatan
                </h3>
                <p className="text-[10px] text-slate-400">
                  {selectedPakanBuatanForPrint ? `Dokumen Lembar Catatan: ${selectedPakanBuatanForPrint.jenisPakan}` : 'Rekapitulasi Formulasi & Aplikasi Pakan Buatan'}
                </p>
              </div>

              <div className="flex items-center gap-2">
                {selectedPakanBuatanForPrint && (
                  <button
                    onClick={() => setSelectedPakanBuatanForPrint(null)}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 cursor-pointer"
                  >
                    Lihat Rekap Tabel
                  </button>
                )}

                <button
                  onClick={() => {
                    const printArea = document.getElementById("print-pakan-buatan-area");
                    if (printArea) {
                      const printContent = printArea.innerHTML;
                      const style = `<style>
                        body { background: white; color: #0f172a; font-family: Arial, sans-serif; padding: 25px; font-size: 11px; }
                        table { width: 100%; border-collapse: collapse; margin-top: 15px; font-size: 11px; }
                        th, td { border: 1px solid #cbd5e1; padding: 6px 8px; text-align: left; }
                        th { background-color: #f1f5f9; font-weight: bold; }
                        .text-right { text-align: right; }
                        .text-center { text-align: center; }
                        .kop-surat { text-align: center; border-bottom: 3px double #000; padding-bottom: 10px; margin-bottom: 20px; }
                        .kop-surat h2 { margin: 0; font-size: 15px; }
                        .kop-surat h3 { margin: 2px 0; font-size: 13px; }
                        .kop-surat p { margin: 2px 0; font-size: 10px; color: #475569; }
                        @media print {
                          @page { size: ${selectedPakanBuatanForPrint ? 'A4 portrait' : 'A4 landscape'}; margin: 12mm; }
                        }
                      </style>`;
                      const win = window.open("", "_blank");
                      if (win) {
                        win.document.write(`<html><head><title>Catatan_Pakan_Buatan_BBKI</title>${style}</head><body>${printContent}</body></html>`);
                        win.document.close();
                        win.print();
                      }
                    }
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-indigo-700 shadow-sm cursor-pointer"
                >
                  <Printer className="h-4 w-4" />
                  <span>Cetak / PDF</span>
                </button>

                <button
                  onClick={() => setShowPakanBuatanPrintModal(false)}
                  className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-400 cursor-pointer"
                >
                  <span>Tutup</span>
                </button>
              </div>
            </div>

            <div className="overflow-y-auto flex-1 p-6 sm:p-8 bg-slate-100 dark:bg-slate-900/40">
              <div id="print-pakan-buatan-area" className="mx-auto w-full max-w-3xl rounded-xl border border-slate-200 bg-white p-8 text-black shadow-lg">
                <div className="text-center border-b-4 border-double border-slate-900 pb-4 mb-6">
                  <h2 className="text-sm font-black uppercase tracking-wide leading-tight">Pemerintah Kabupaten Kotabaru</h2>
                  <h2 className="text-sm font-black uppercase tracking-wide leading-tight mt-0.5">Dinas Perikanan</h2>
                  <h3 className="text-[12px] font-black uppercase mt-1 text-indigo-700">UPTD. Balai Benih Kesehatan Ikan</h3>
                  <p className="text-[10px] text-slate-500 mt-1.5 font-medium italic">Alamat: Jl. Raya Berangas KM 11 Desa Gedambaan Kotabaru Kalsel</p>
                </div>

                {selectedPakanBuatanForPrint ? (
                  <div>
                    <div className="text-center mb-6">
                      <h4 className="text-xs font-black uppercase tracking-wider underline">
                        Lembar Pencatatan Formulasi &amp; Pemberian Pakan Buatan
                      </h4>
                      <p className="text-[9px] text-slate-500 mt-1 font-mono">
                        ID Record: PB-{selectedPakanBuatanForPrint.id} | Tanggal: {selectedPakanBuatanForPrint.tanggalPencatatan}
                      </p>
                    </div>

                    <table className="w-full text-[11px] border-collapse border border-slate-300 mb-6">
                      <tbody>
                        <tr>
                          <td className="p-2.5 font-bold bg-slate-100 w-1/3 border border-slate-300">Jenis / Peruntukan Pakan</td>
                          <td className="p-2.5 font-extrabold text-indigo-700 border border-slate-300">{selectedPakanBuatanForPrint.jenisPakan}</td>
                        </tr>
                        <tr>
                          <td className="p-2.5 font-bold bg-slate-100 border border-slate-300">Jadwal Pemberian Harian</td>
                          <td className="p-2.5 border border-slate-300">{selectedPakanBuatanForPrint.jadwalPemberian || '-'}</td>
                        </tr>
                        <tr>
                          <td className="p-2.5 font-bold bg-slate-100 border border-slate-300">Takaran / Dosis Pakan</td>
                          <td className="p-2.5 font-mono font-bold text-indigo-800 border border-slate-300">{selectedPakanBuatanForPrint.takaranPakan || '-'}</td>
                        </tr>
                        <tr>
                          <td className="p-2.5 font-bold bg-slate-100 border border-slate-300">Bahan Baku &amp; Formulasi</td>
                          <td className="p-2.5 border border-slate-300 leading-relaxed">{selectedPakanBuatanForPrint.bahanUtama || '-'}</td>
                        </tr>
                        <tr>
                          <td className="p-2.5 font-bold bg-slate-100 border border-slate-300">Catatan &amp; Parameter Mutu</td>
                          <td className="p-2.5 border border-slate-300 italic text-slate-700">{selectedPakanBuatanForPrint.catatan || '-'}</td>
                        </tr>
                      </tbody>
                    </table>

                    <table className="w-full mt-10 border-0 text-[10px]">
                      <tbody>
                        <tr className="border-0">
                          <td className="border-0 p-0 text-left align-top w-1/2">
                            <p className="margin-0 mb-12 text-slate-600">Mengetahui,</p>
                            <p className="margin-0 font-bold">Kepala UPTD. BBKI Kotabaru</p>
                            <div className="h-12" />
                            <p className="margin-0 font-bold underline">Susi Aengraini, S.Pi, M.Pi.</p>
                            <p className="margin-0 text-slate-500 font-mono text-[8px]">NIP. 197605042011012003</p>
                          </td>
                          <td className="border-0 p-0 text-right align-top w-1/2">
                            <p className="margin-0 mb-12 text-slate-600">Kotabaru, {new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                            <p className="margin-0 font-bold">Petugas / Pembuat Pakan</p>
                            <div className="h-12" />
                            <p className="margin-0 font-bold underline">{currentUser.name}</p>
                            <p className="margin-0 text-slate-500 text-[8px]">{currentUser.role || 'Staf Operasional BBKI'}</p>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div>
                    <div className="text-center mb-6">
                      <h4 className="text-xs font-black uppercase tracking-wider underline">
                        Laporan Rekapitulasi Catatan Pakan Buatan
                      </h4>
                      <p className="text-[9px] text-slate-500 mt-1 font-mono">
                        Filter: {filterPbJenis} | Total: {pakanBuatanRecords.filter(r => filterPbJenis === 'Semua' || r.jenisPakan.toLowerCase() === filterPbJenis.toLowerCase()).length} Dokumen
                      </p>
                    </div>

                    <table className="w-full text-[9.5px] border-collapse border border-slate-300">
                      <thead>
                        <tr className="bg-slate-100 font-bold text-slate-800">
                          <th className="border border-slate-300 p-2 text-center w-8">No</th>
                          <th className="border border-slate-300 p-2 w-20">Tanggal</th>
                          <th className="border border-slate-300 p-2 w-32">Komoditas / Peruntukan</th>
                          <th className="border border-slate-300 p-2 w-28">Jadwal Pemberian</th>
                          <th className="border border-slate-300 p-2 w-24 text-center">Takaran / Dosis</th>
                          <th className="border border-slate-300 p-2">Komposisi Bahan / Formulasi</th>
                          <th className="border border-slate-300 p-2 w-32">Catatan &amp; Mutu</th>
                        </tr>
                      </thead>
                      <tbody>
                        {pakanBuatanRecords
                          .filter(r => filterPbJenis === 'Semua' || r.jenisPakan.toLowerCase() === filterPbJenis.toLowerCase())
                          .map((r, idx) => (
                            <tr key={r.id} className="hover:bg-slate-50">
                              <td className="border border-slate-300 p-2 text-center">{idx + 1}</td>
                              <td className="border border-slate-300 p-2 font-mono">{r.tanggalPencatatan}</td>
                              <td className="border border-slate-300 p-2 font-bold text-indigo-800">{r.jenisPakan}</td>
                              <td className="border border-slate-300 p-2">{r.jadwalPemberian || '-'}</td>
                              <td className="border border-slate-300 p-2 text-center font-bold font-mono">{r.takaranPakan || '-'}</td>
                              <td className="border border-slate-300 p-2 leading-relaxed">{r.bahanUtama || '-'}</td>
                              <td className="border border-slate-300 p-2 italic text-slate-600">{r.catatan || '-'}</td>
                            </tr>
                          ))}
                      </tbody>
                    </table>

                    <table className="w-full mt-10 border-0 text-[10px]">
                      <tbody>
                        <tr className="border-0">
                          <td className="border-0 p-0 text-left align-top w-1/2">
                            <p className="margin-0 mb-12 text-slate-600">Mengetahui,</p>
                            <p className="margin-0 font-bold">Kepala UPTD. BBKI Kotabaru</p>
                            <div className="h-12" />
                            <p className="margin-0 font-bold underline">Susi Aengraini, S.Pi, M.Pi.</p>
                            <p className="margin-0 text-slate-500 font-mono text-[8px]">NIP. 197605042011012003</p>
                          </td>
                          <td className="border-0 p-0 text-right align-top w-1/2">
                            <p className="margin-0 mb-12 text-slate-600">Kotabaru, {new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                            <p className="margin-0 font-bold">Petugas / Pembuat Pakan</p>
                            <div className="h-12" />
                            <p className="margin-0 font-bold underline">{currentUser.name}</p>
                            <p className="margin-0 text-slate-500 text-[8px]">{currentUser.role || 'Staf Operasional BBKI'}</p>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

