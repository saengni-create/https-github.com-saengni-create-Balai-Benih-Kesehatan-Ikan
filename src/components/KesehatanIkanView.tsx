/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { FishHealthConsultation, WaterQualityRecord, ConsultationStatus } from '../types';
import {
  HeartPulse,
  Waves,
  Plus,
  Send,
  Trash2,
  FileText,
  AlertTriangle,
  CheckCircle2,
  Settings,
  X,
  FileCheck,
  Stethoscope,
  Clock,
  Lock,
  Download,
  FileSpreadsheet,
  Printer,
  Calendar,
  Filter,
  Upload
} from 'lucide-react';

export const KesehatanIkanView: React.FC = () => {
  const {
    currentUser,
    employees,
    consultations,
    addConsultation,
    updateConsultation,
    deleteConsultation,
    waterRecords,
    addWaterRecord,
    deleteWaterRecord,
    uptdLogoUrl
  } = useApp();

  const ALLOWED_WATER_LAB_USERS = [
    'Susi Aengraini, S.Pi, M.Pi',
    'Muhammad Rizaldy Fahmi, S.Pi',
    'Muhammad Akbar Norwinda, S.Tr,Pi',
    'Rahmat Fajriannoor',
    'Ziadatul Mawaddah, ST',
    'Siti Nur Alyfah Lutfi, S.Si'
  ];

  const isWaterLabAuthorized = ALLOWED_WATER_LAB_USERS.includes(currentUser.name) || currentUser.role === 'Ketua Tim Pokja';
  const uniquePools = Array.from(new Set(waterRecords.map((r) => r.poolName)));

  const [activeSubTab, setActiveSubTab] = useState<'consultation' | 'water'>('consultation');

  React.useEffect(() => {
    if (currentUser.role === 'Publik' && activeSubTab === 'water') {
      setActiveSubTab('consultation');
    }
  }, [currentUser.role, activeSubTab]);

  // Modal states - Consultation Form
  const [showConsultModal, setShowConsultModal] = useState(false);
  const [reqName, setReqName] = useState('');
  const [reqPhone, setReqPhone] = useState('');
  const [reqLoc, setReqLoc] = useState('');
  const [reqSpecies, setReqSpecies] = useState('Nila Merah');
  const [reqSymptoms, setReqSymptoms] = useState('');
  const [reqServiceType, setReqServiceType] = useState('Uji Penyakit Ikan');

  // Modal states - Diagnostic Form (for Technician/Staff)
  const [showDiagnoseModal, setShowDiagnoseModal] = useState(false);
  const [selectedConsultForDiag, setSelectedConsultForDiag] = useState<FishHealthConsultation | null>(null);
  const [diagText, setDiagText] = useState('');
  const [recText, setRecText] = useState('');
  const [consultStatus, setConsultStatus] = useState<ConsultationStatus>('Sedang Ditangani');
  const [techLabName, setTechLabName] = useState('');
  const [ketuaPokja, setKetuaPokja] = useState('Susi Aengraini, S.Pi, M.Pi');
  const [kepalaUptd, setKepalaUptd] = useState('Susi Aengraini, S.Pi, M.Pi'); // or UPTD head
  const [fieldFileName, setFieldFileName] = useState('');
  const [fieldFileSize, setFieldFileSize] = useState('');
  const [fieldFileContent, setFieldFileContent] = useState('');

  // Print state for a specific consultation
  const [showConsultPrintModal, setShowConsultPrintModal] = useState(false);
  const [selectedConsultForPrint, setSelectedConsultForPrint] = useState<FishHealthConsultation | null>(null);

  // Modal states - Water Quality Entry Form
  const [showWaterModal, setShowWaterModal] = useState(false);
  const [poolName, setPoolName] = useState('');
  const [phVal, setPhVal] = useState(7.0);
  const [tempVal, setTempVal] = useState(28.0);
  const [doVal, setDoVal] = useState(5.0);
  const [salinityVal, setSalinityVal] = useState(0);
  const [timeOfDay, setTimeOfDay] = useState<'Pagi' | 'Sore'>('Pagi');
  const [checkTime, setCheckTime] = useState('08:00');
  const [ammoniaVal, setAmmoniaVal] = useState(0.005);
  const [alkalinityVal, setAlkalinityVal] = useState(120);
  const [waterColorVal, setWaterColorVal] = useState('Hijau Muda');
  const [nitriteVal, setNitriteVal] = useState(0.01);
  const [nitrateVal, setNitrateVal] = useState(10.0);
  const [checkedByVal, setCheckedByVal] = useState('');

  // States for report selection and filtering
  const [reportMonth, setReportMonth] = useState<string>(() => {
    const today = new Date();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const yyyy = today.getFullYear();
    return `${yyyy}-${mm}`;
  });
  const [filterPool, setFilterPool] = useState<string>('Semua');
  const [showPrintModal, setShowPrintModal] = useState(false);

  const getStatusBadgeStyles = (status: ConsultationStatus) => {
    switch (status) {
      case 'Selesai':
        return {
          badge: 'bg-emerald-50 text-emerald-700 border-emerald-100 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-900',
          dot: 'bg-emerald-500'
        };
      case 'Sedang Ditangani':
        return {
          badge: 'bg-blue-50 text-blue-700 border-blue-100 dark:bg-blue-950/40 dark:text-blue-400 dark:border-blue-900',
          dot: 'bg-blue-500'
        };
      case 'Uji Lapangan/in Situ':
        return {
          badge: 'bg-indigo-50 text-indigo-700 border-indigo-100 dark:bg-indigo-950/40 dark:text-indigo-400 dark:border-indigo-900',
          dot: 'bg-indigo-500'
        };
      case 'Uji Kualitas Air dan Tanah (Uji Spektrofotometer dan Titrimetri)':
        return {
          badge: 'bg-cyan-50 text-cyan-700 border-cyan-100 dark:bg-cyan-950/40 dark:text-cyan-400 dark:border-cyan-900',
          dot: 'bg-cyan-500'
        };
      case 'Uji Identifikasi PCR':
        return {
          badge: 'bg-rose-50 text-rose-700 border-rose-100 dark:bg-rose-950/40 dark:text-rose-400 dark:border-rose-900',
          dot: 'bg-rose-500'
        };
      case 'Uji Bakteri':
        return {
          badge: 'bg-teal-50 text-teal-700 border-teal-100 dark:bg-teal-950/40 dark:text-teal-400 dark:border-teal-900',
          dot: 'bg-teal-500'
        };
      case 'Uji Parasit':
        return {
          badge: 'bg-purple-50 text-purple-700 border-purple-100 dark:bg-purple-950/40 dark:text-purple-400 dark:border-purple-900',
          dot: 'bg-purple-500'
        };
      case 'Menunggu Review':
      default:
        return {
          badge: 'bg-amber-50 text-amber-700 border-amber-100 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-900',
          dot: 'bg-amber-500'
        };
    }
  };

  const getFilteredRecords = () => {
    return waterRecords.filter((rec) => {
      // Filter by month
      const recDate = new Date(rec.createdAt);
      const recYear = recDate.getFullYear();
      const recMonth = String(recDate.getMonth() + 1).padStart(2, '0');
      const recYearMonth = `${recYear}-${recMonth}`;
      
      const matchMonth = recYearMonth === reportMonth;
      const matchPool = filterPool === 'Semua' || rec.poolName === filterPool;
      
      return matchMonth && matchPool;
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

  const handleDownloadCSV = () => {
    const filtered = getFilteredRecords();
    if (filtered.length === 0) {
      alert(`Tidak ada data catatan kualitas air untuk periode ${getIndonesianMonthName(reportMonth)}.`);
      return;
    }

    // Header metadata rows
    const title = `LAPORAN BULANAN KUALITAS AIR LAB LAPANGAN`;
    const subTitle = `UPTD. Balai Benih Kesehatan Ikan (BBKI), Dinas Perikanan, Pemerintah Kabupaten Kotabaru`;
    const period = `Periode Bulan: ${getIndonesianMonthName(reportMonth)}`;
    const totalData = `Total Catatan: ${filtered.length} data`;
    const border = `========================================================`;

    const headers = [
      'No',
      'Tanggal',
      'Jam Catat',
      'Waktu Pencatatan',
      'Nama Kolam / Bak',
      'pH',
      'Suhu (C)',
      'DO (mg/L)',
      'Salinitas (ppt)',
      'Amoniak (mg/L)',
      'Alkalinitas (ppm)',
      'Nitrit (mg/L)',
      'Nitrat (mg/L)',
      'Warna Air',
      'Petugas Penguji / Teknisi',
      'Status'
    ];

    const rows = filtered.map((rec, index) => {
      const formattedDate = new Date(rec.createdAt).toLocaleDateString('id-ID', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      });
      return [
        index + 1,
        formattedDate,
        rec.checkTime || '-',
        rec.timeOfDay || '-',
        rec.poolName,
        rec.ph,
        rec.temperature,
        rec.dissolvedOxygen,
        rec.salinity,
        rec.ammonia !== undefined ? rec.ammonia : '-',
        rec.alkalinity !== undefined ? rec.alkalinity : '-',
        rec.nitrite !== undefined ? rec.nitrite : '-',
        rec.nitrate !== undefined ? rec.nitrate : '-',
        rec.waterColor || '-',
        rec.checkedBy || '-',
        rec.status
      ];
    });

    // Helper to format CSV row properly
    const csvContent = [
      [title],
      [subTitle],
      [period],
      [totalData],
      [border],
      [],
      headers,
      ...rows
    ].map(e => e.map(val => {
      // Escape double quotes and wrap in quotes
      const strVal = String(val === null || val === undefined ? '' : val);
      const _escaped = strVal.replace(/"/g, '""');
      return `"${_escaped}"`;
    }).join(',')).join('\n');

    // Create download link with BOM to handle utf-8 in Excel
    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `Laporan_Kualitas_Air_BBKI_${reportMonth}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Handlers - Consultations
  const handleOpenConsultModal = () => {
    setReqName(currentUser.role === 'Publik' ? currentUser.name : '');
    setReqPhone(currentUser.role === 'Publik' ? currentUser.phone || '' : '');
    setReqLoc('');
    setReqSpecies('Nila Merah');
    setReqSymptoms('');
    setReqServiceType('Uji Penyakit Ikan');
    setShowConsultModal(true);
  };

  const handleSubmitConsult = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reqName || !reqPhone || !reqLoc || !reqSymptoms) return;

    addConsultation({
      requesterName: reqName,
      requesterPhone: reqPhone,
      location: reqLoc,
      fishSpecies: reqSpecies,
      symptoms: reqSymptoms,
      serviceType: reqServiceType,
    });

    setShowConsultModal(false);
  };

  // Handlers - Diagnosis Update
  const handleOpenDiagnoseModal = (consult: FishHealthConsultation) => {
    setSelectedConsultForDiag(consult);
    setDiagText(consult.diagnosis || '');
    setRecText(consult.recommendation || '');
    setConsultStatus(consult.status);
    setTechLabName(consult.technicianLabName || currentUser.name);
    setKetuaPokja(consult.ketuaPokjaName || 'Susi Aengraini, S.Pi, M.Pi');
    setKepalaUptd(consult.kepalaUptdName || 'Susi Aengraini, S.Pi, M.Pi');
    setFieldFileName(consult.fieldDataFileName || '');
    setFieldFileSize(consult.fieldDataFileSize || '');
    setFieldFileContent(consult.fieldDataFileContent || '');
    setShowDiagnoseModal(true);
  };

  const handleSubmitDiagnosis = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedConsultForDiag) return;

    updateConsultation({
      ...selectedConsultForDiag,
      status: consultStatus,
      technicianName: currentUser.name,
      diagnosis: diagText,
      recommendation: recText,
      fieldDataFileName: fieldFileName,
      fieldDataFileSize: fieldFileSize,
      fieldDataFileContent: fieldFileContent,
      technicianLabName: techLabName,
      ketuaPokjaName: ketuaPokja,
      kepalaUptdName: kepalaUptd,
    });

    setShowDiagnoseModal(false);
  };

  // Handlers - Water Quality
  const handleOpenWaterModal = () => {
    if (!isWaterLabAuthorized) {
      alert("Maaf, Anda tidak memiliki otorisasi untuk mencatat parameter kualitas air.");
      return;
    }
    const now = new Date();
    const currentHour = now.getHours();
    const formattedTime = `${String(currentHour).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    setPoolName('');
    setPhVal(7.0);
    setTempVal(28.5);
    setDoVal(5.5);
    setSalinityVal(0);
    setTimeOfDay(currentHour < 12 ? 'Pagi' : 'Sore');
    setCheckTime(formattedTime);
    setAmmoniaVal(0.005);
    setAlkalinityVal(120);
    setWaterColorVal('Hijau Muda');
    setNitriteVal(0.01);
    setNitrateVal(10.0);
    setCheckedByVal(`${currentUser.name} (${currentUser.role})`);
    setShowWaterModal(true);
  };

  const handleSubmitWater = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isWaterLabAuthorized) {
      alert("Maaf, Anda tidak memiliki otorisasi untuk mencatat parameter kualitas air.");
      return;
    }
    if (!poolName) return;

    addWaterRecord({
      poolName,
      ph: Number(phVal),
      temperature: Number(tempVal),
      dissolvedOxygen: Number(doVal),
      salinity: Number(salinityVal),
      timeOfDay,
      checkTime,
      ammonia: Number(ammoniaVal),
      alkalinity: Number(alkalinityVal),
      waterColor: waterColorVal,
      nitrite: Number(nitriteVal),
      nitrate: Number(nitrateVal),
      checkedBy: checkedByVal || `${currentUser.name} (${currentUser.role})`,
    });

    setShowWaterModal(false);
  };

  const isTechnicianOrStaff = ['Kepala UPTD', 'Kasubbag TU', 'Teknisi', 'Staf'].includes(currentUser.role);

  return (
    <div id="kesehatan-ikan-view" className="space-y-6">
      {/* Sub-Tab Navigation Header */}
      <div className="flex border-b border-slate-100 dark:border-slate-800">
        <button
          id="tab-kesehatan-ikan"
          className={`px-5 py-3 text-xs font-bold transition-all border-b-2 flex items-center gap-2 ${
            activeSubTab === 'consultation'
              ? 'border-blue-600 text-blue-600 dark:border-blue-400 dark:text-blue-400'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
          onClick={() => setActiveSubTab('consultation')}
        >
          <HeartPulse className="h-4.5 w-4.5" />
          <span>Konsultasi Penyakit &amp; Kesehatan Ikan</span>
        </button>
        {currentUser.role !== 'Publik' && (
          <button
            id="tab-kesehatan-air"
            className={`px-5 py-3 text-xs font-bold transition-all border-b-2 flex items-center gap-2 ${
              activeSubTab === 'water'
                ? 'border-blue-600 text-blue-600 dark:border-blue-400 dark:text-blue-400'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
            onClick={() => setActiveSubTab('water')}
          >
            <Waves className="h-4.5 w-4.5" />
            <span>Kualitas Lingkungan Kolam (Water Lab)</span>
          </button>
        )}
      </div>

      {/* MODULE 1: Konsultasi Kesehatan Ikan */}
      {activeSubTab === 'consultation' && (
        <div className="space-y-4 animate-fade-in">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-base font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                <Stethoscope className="h-5 w-5 text-blue-600" />
                Daftar Konsultasi Klinis Ikan
              </h3>
              <p className="text-xs text-slate-400">
                Pemeriksaan klinis gejala penyakit ikan budidaya langsung oleh Teknisi Balai Benih &amp; Kesehatan Ikan
              </p>
            </div>
            <button
              id="request-consultation-btn"
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-blue-700 shadow-sm"
              onClick={handleOpenConsultModal}
            >
              <Plus className="h-4 w-4" />
              <span>Ajukan Konsultasi</span>
            </button>
          </div>

          {/* Consultation Grid List */}
          <div className="grid gap-4 md:grid-cols-2">
            {consultations.length === 0 ? (
              <div className="col-span-2 py-12 text-center text-slate-400">
                Belum ada pengajuan konsultasi saat ini.
              </div>
            ) : (
              consultations.map((c) => (
                <div
                  key={c.id}
                  className="rounded-xl border border-slate-100 bg-white p-5 shadow-xs flex flex-col justify-between dark:border-slate-800 dark:bg-slate-900"
                >
                  <div>
                    {/* Header: Requester Meta */}
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="text-[10px] text-slate-400">Pengaju Konsultasi</span>
                        <h4 className="font-bold text-slate-700 dark:text-slate-200">{c.requesterName}</h4>
                        <p className="text-[10px] text-slate-400">{c.location} | WhatsApp: <span className="font-mono">{c.requesterPhone}</span></p>
                      </div>
                      <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[9px] font-bold border ${getStatusBadgeStyles(c.status).badge}`}>
                        <span className={`h-1 w-1 rounded-full ${getStatusBadgeStyles(c.status).dot}`} />
                        {c.status}
                      </span>
                    </div>

                    <div className="border-t border-slate-50 dark:border-slate-800/60 my-3 pt-3" />

                    {/* Complaint section */}
                    <div className="space-y-2">
                      <div className="flex flex-wrap gap-1.5 items-center text-xs">
                        <span className="rounded bg-blue-50 text-blue-700 border border-blue-100 px-2.5 py-0.5 text-[9px] font-bold dark:bg-blue-950/40 dark:text-blue-400 dark:border-blue-900">
                          {c.serviceType || 'Uji Penyakit Ikan'}
                        </span>
                        <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-extrabold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                          Komoditas: {c.fishSpecies}
                        </span>
                      </div>
                      <div className="rounded-lg bg-slate-50/50 p-3 dark:bg-slate-900 text-xs">
                        <strong className="block text-slate-400 text-[10px] font-bold uppercase tracking-wider">
                          {c.serviceType === 'Uji Penyakit Ikan' || !c.serviceType
                            ? 'Gejala Penyakit / Keluhan'
                            : c.serviceType === 'Uji Kualitas Air'
                            ? 'Detail Kolam & Deskripsi Sampel Air'
                            : c.serviceType === 'Konsultasi Budidaya'
                            ? 'Topik Pertanyaan / Kendala Budidaya'
                            : 'Deskripsi Masalah Lahan & Lingkungan'}
                        </strong>
                        <p className="text-slate-600 dark:text-slate-300 leading-relaxed mt-1">{c.symptoms}</p>
                      </div>
                    </div>

                    {/* Technical Diagnosis Result */}
                    {c.diagnosis ? (
                      <div className="mt-3.5 space-y-2 rounded-lg bg-emerald-50/20 p-3 dark:bg-emerald-950/10 border border-emerald-100/50 dark:border-emerald-900/30 text-xs">
                        <div className="flex items-center justify-between">
                          <strong className="text-emerald-700 dark:text-emerald-400 text-[10px] font-bold uppercase tracking-wider">Analisis &amp; Rekomendasi Teknisi</strong>
                          <span className="text-[9px] text-slate-400">Dokter Ikan: {c.technicianName}</span>
                        </div>
                        <p className="font-semibold text-slate-800 dark:text-slate-200 mt-1">Diagnosis: <span className="font-normal">{c.diagnosis}</span></p>
                        <p className="font-semibold text-slate-800 dark:text-slate-200 mt-1">Solusi: <span className="font-normal text-slate-600 dark:text-slate-400 leading-relaxed">{c.recommendation}</span></p>
                        
                        {c.fieldDataFileName && (
                          <div className="mt-2.5 flex items-center justify-between rounded-lg border border-slate-100 bg-white p-2 dark:border-slate-800 dark:bg-slate-900 text-[11px] shadow-2xs">
                            <div className="flex items-center gap-1.5 min-w-0">
                              <FileSpreadsheet className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                              <span className="font-semibold text-slate-700 dark:text-slate-300 truncate">{c.fieldDataFileName}</span>
                              <span className="text-[9px] text-slate-400">({c.fieldDataFileSize})</span>
                            </div>
                            <a
                              href={c.fieldDataFileContent || '#'}
                              download={c.fieldDataFileName}
                              onClick={(e) => {
                                if (!c.fieldDataFileContent) {
                                  e.preventDefault();
                                  alert('Konten file simulasi/lokal tidak tersedia.');
                                }
                              }}
                              className="flex items-center gap-1 font-bold text-blue-600 hover:text-blue-700 dark:text-blue-400"
                            >
                              <Download className="h-3 w-3" />
                              Unduh Data
                            </a>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="mt-3.5 rounded-lg border border-dashed border-slate-200 p-3 dark:border-slate-800 text-center text-xs text-slate-400">
                        Menunggu tindak lanjut diagnosa dari tim teknisi balai benih.
                      </div>
                    )}
                  </div>

                  {/* Actions footer */}
                  <div className="mt-4 pt-3 border-t border-slate-50 dark:border-slate-800 flex items-center justify-between">
                    <span className="font-mono text-[9px] text-slate-400 flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {new Date(c.createdAt).toLocaleDateString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                    <div className="flex gap-1.5 items-center">
                      {c.diagnosis && (
                        <button
                          className="rounded-lg bg-emerald-50 dark:bg-emerald-950/40 px-3 py-1.5 text-[10px] font-bold text-emerald-600 dark:text-emerald-400 hover:bg-emerald-100 flex items-center gap-1"
                          onClick={() => {
                            setSelectedConsultForPrint(c);
                            setShowConsultPrintModal(true);
                          }}
                        >
                          <Printer className="h-3.5 w-3.5" />
                          Cetak Laporan
                        </button>
                      )}
                      {isTechnicianOrStaff && (
                        <button
                          id={`diagnose-consult-btn-${c.id}`}
                          className="rounded-lg bg-blue-50 px-3 py-1.5 text-[10px] font-bold text-blue-600 hover:bg-blue-100 dark:bg-blue-950/40 dark:text-blue-400"
                          onClick={() => handleOpenDiagnoseModal(c)}
                        >
                          Diagnosa Klinis
                        </button>
                      )}
                      {['Kepala UPTD', 'Kasubbag TU'].includes(currentUser.role) && (
                        <button
                          id={`delete-consult-btn-${c.id}`}
                          className="rounded-lg p-1 text-rose-500 hover:bg-rose-50"
                          onClick={() => deleteConsultation(c.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* MODULE 2: Kesehatan Lingkungan & Kualitas Air */}
      {activeSubTab === 'water' && (
        <div className="space-y-4 animate-fade-in">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-base font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                <Waves className="h-5 w-5 text-blue-600" />
                Catatan Kualitas Air Lab Lapangan
              </h3>
              <p className="text-xs text-slate-400">
                Pencatatan parameter kimia-fisika kolam pendederan, pembenihan, dan induk untuk memastikan lingkungan stabil
              </p>
            </div>
            {isWaterLabAuthorized ? (
              <button
                id="add-water-record-btn"
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-blue-700 shadow-sm transition-all"
                onClick={handleOpenWaterModal}
              >
                <Plus className="h-4 w-4" />
                <span>Catat Parameter Kolam</span>
              </button>
            ) : (
              <div className="inline-flex items-center gap-2 rounded-lg bg-slate-100 border border-slate-200 dark:bg-slate-800 dark:border-slate-700 px-3 py-2 text-xs font-semibold text-slate-500 dark:text-slate-400 shadow-sm cursor-not-allowed">
                <Lock className="h-3.5 w-3.5 text-slate-400" />
                <span>+ Catat Terkunci (Hanya Petugas Terotorisasi)</span>
              </div>
            )}
          </div>

          {/* Guidelines / Parameter Standards */}
          <div className="grid gap-4 sm:grid-cols-3 rounded-xl border border-blue-100 bg-blue-50/25 p-4 dark:border-blue-950 dark:bg-blue-950/10 text-xs">
            <div className="space-y-1">
              <strong className="text-blue-700 dark:text-blue-400 font-bold block">Standar pH Air:</strong>
              <p className="text-slate-600 dark:text-slate-400">Optimum: <span className="font-bold">6.5 - 8.5</span>. Peringatan di bawah 6.5 (Asam) atau di atas 8.5 (Basa).</p>
            </div>
            <div className="space-y-1">
              <strong className="text-blue-700 dark:text-blue-400 font-bold block">Suhu Air Optimum:</strong>
              <p className="text-slate-600 dark:text-slate-400">Rentang: <span className="font-bold">26°C - 31°C</span>. Suhu dingin / panas mengganggu metabolisme benih.</p>
            </div>
            <div className="space-y-1">
              <strong className="text-blue-700 dark:text-blue-400 font-bold block">Oksigen Terlarut (DO):</strong>
              <p className="text-slate-600 dark:text-slate-400">Kadar optimum: <span className="font-bold">&gt; 4.0 mg/L</span>. Oksigen kritis di bawah 3.0 mg/L (kematian mendadak).</p>
            </div>
          </div>

          {/* Water Records list/table */}
          <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            {/* Control Bar: Month Selector, Pool Filter, Download Report Button */}
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between border-b border-slate-100 pb-4 mb-4 dark:border-slate-800">
              <div className="flex flex-wrap items-center gap-4">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-slate-400" />
                  <span className="text-xs font-bold text-slate-600 dark:text-slate-300">Pilih Bulan:</span>
                  <input
                    type="month"
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 outline-hidden focus:border-blue-500 focus:ring-1 focus:ring-blue-500 dark:border-slate-700 dark:bg-slate-850 dark:text-slate-200"
                    value={reportMonth}
                    onChange={(e) => setReportMonth(e.target.value)}
                  />
                </div>

                <div className="flex items-center gap-2">
                  <Filter className="h-4 w-4 text-slate-400" />
                  <span className="text-xs font-bold text-slate-600 dark:text-slate-300">Filter Kolam:</span>
                  <select
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 outline-hidden focus:border-blue-500 focus:ring-1 focus:ring-blue-500 dark:border-slate-700 dark:bg-slate-850 dark:text-slate-200"
                    value={filterPool}
                    onChange={(e) => setFilterPool(e.target.value)}
                  >
                    <option value="Semua">Semua Kolam/Bak</option>
                    {uniquePools.map((pool) => (
                      <option key={pool} value={pool}>
                        {pool}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 shadow-xs hover:bg-slate-50 transition-all dark:border-slate-700 dark:bg-slate-850 dark:text-slate-200 dark:hover:bg-slate-800"
                  onClick={handleDownloadCSV}
                >
                  <FileSpreadsheet className="h-4 w-4 text-emerald-600" />
                  <span>Unduh CSV (Excel)</span>
                </button>

                <button
                  type="button"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white shadow-xs hover:bg-emerald-700 transition-all"
                  onClick={() => setShowPrintModal(true)}
                >
                  <Printer className="h-4 w-4" />
                  <span>Pratinjau & Cetak Laporan</span>
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs min-w-[1000px]">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/50 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:border-slate-800 dark:bg-slate-900/40">
                    <th className="px-4 py-3">Tanggal & Waktu</th>
                    <th className="px-4 py-3">Nama Kolam / Bak</th>
                    <th className="px-4 py-3">pH</th>
                    <th className="px-4 py-3">Suhu (°C)</th>
                    <th className="px-4 py-3">DO (mg/L)</th>
                    <th className="px-4 py-3">Salinitas (ppt)</th>
                    <th className="px-4 py-3 text-rose-500 font-bold">Amoniak (mg/L)</th>
                    <th className="px-4 py-3">Alkalinitas</th>
                    <th className="px-4 py-3">Warna Air</th>
                    <th className="px-4 py-3">Nitrit / Nitrat</th>
                    <th className="px-4 py-3">Penguji / Petugas</th>
                    <th className="px-4 py-3 text-center">Status</th>
                    {['Kepala UPTD', 'Kasubbag TU'].includes(currentUser.role) && (
                      <th className="px-4 py-3 text-right">Aksi</th>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 dark:divide-slate-800/50">
                  {getFilteredRecords().length === 0 ? (
                    <tr>
                      <td colSpan={13} className="py-8 text-center text-slate-400">
                        Tidak ada data kualitas air kolam yang cocok untuk periode ini.
                      </td>
                    </tr>
                  ) : (
                    getFilteredRecords().map((w) => (
                      <tr key={w.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/40">
                        <td className="px-4 py-3 text-slate-400">
                          <div className="font-semibold text-slate-700 dark:text-slate-300">
                            {new Date(w.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                          </div>
                          <div className="text-[10px] flex items-center gap-1 mt-0.5">
                            <span className="font-mono text-slate-500 font-bold">{w.checkTime || new Date(w.createdAt).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}</span>
                            <span className={`px-1 py-0.2 rounded-xs text-[9px] font-bold ${
                              w.timeOfDay === 'Pagi' 
                                ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-400' 
                                : 'bg-blue-100 text-blue-800 dark:bg-blue-950/40 dark:text-blue-400'
                            }`}>
                              {w.timeOfDay === 'Pagi' ? 'Pagi' : 'Sore'}
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-3 font-semibold text-slate-800 dark:text-slate-200">{w.poolName}</td>
                        <td className="px-4 py-3 font-mono font-bold">{w.ph}</td>
                        <td className="px-4 py-3 font-mono">{w.temperature}°C</td>
                        <td className="px-4 py-3 font-mono font-bold text-blue-600 dark:text-blue-400">{w.dissolvedOxygen} mg/L</td>
                        <td className="px-4 py-3 font-mono">{w.salinity} ppt</td>
                        <td className="px-4 py-3 font-mono font-bold">
                          <div className={w.ammonia && w.ammonia > 0.01 ? "text-rose-600 dark:text-rose-400" : "text-slate-700 dark:text-slate-300"}>
                            {w.ammonia !== undefined ? `${w.ammonia} mg/L` : '-'}
                          </div>
                          {w.ammonia !== undefined && w.ammonia > 0.01 && (
                            <span className="text-[9px] font-bold text-rose-500 bg-rose-50 dark:bg-rose-950/40 px-1 py-0.5 rounded-xs block w-fit mt-0.5">⚠️ &gt; 0.01</span>
                          )}
                        </td>
                        <td className="px-4 py-3 font-mono">
                          {w.alkalinity !== undefined ? `${w.alkalinity} ppm` : '-'}
                        </td>
                        <td className="px-4 py-3">
                          <span className="inline-flex items-center gap-1 rounded-sm px-1.5 py-0.5 text-[10px] font-medium bg-slate-50 text-slate-700 border border-slate-100 dark:bg-slate-900/60 dark:text-slate-300 dark:border-slate-800">
                            {w.waterColor || '-'}
                          </span>
                        </td>
                        <td className="px-4 py-3 font-mono leading-normal">
                          <div className="text-slate-700 dark:text-slate-300">NO₂: {w.nitrite !== undefined ? `${w.nitrite} mg/L` : '-'}</div>
                          <div className="text-slate-400 text-[10px]">NO₃: {w.nitrate !== undefined ? `${w.nitrate} mg/L` : '-'}</div>
                        </td>
                        <td className="px-4 py-3 text-slate-500">{w.checkedBy}</td>
                        <td className="px-4 py-3 text-center">
                          <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold border ${
                            w.status === 'Normal'
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-100 dark:bg-emerald-950/40 dark:text-emerald-400'
                              : w.status === 'Peringatan'
                              ? 'bg-amber-50 text-amber-700 border-amber-100 dark:bg-amber-950/40 dark:text-amber-400'
                              : 'bg-red-50 text-red-700 border-red-100 dark:bg-red-950/40 dark:text-red-400'
                          }`}>
                            <span className={`h-1 w-1 rounded-full ${w.status === 'Normal' ? 'bg-emerald-500' : w.status === 'Peringatan' ? 'bg-amber-500' : 'bg-red-500'}`} />
                            {w.status}
                          </span>
                        </td>
                        {['Kepala UPTD', 'Kasubbag TU'].includes(currentUser.role) && (
                          <td className="px-4 py-3 text-right">
                            <button
                              id={`delete-water-btn-${w.id}`}
                              className="text-rose-500 hover:text-rose-700"
                              onClick={() => deleteWaterRecord(w.id)}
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
        </div>
      )}

      {/* MODAL: Submit Consultation Request */}
      {showConsultModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl dark:bg-slate-950 border border-slate-100 dark:border-slate-800">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                Ajukan Konsultasi Kesehatan Ikan
              </h3>
              <button onClick={() => setShowConsultModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitConsult} className="space-y-4 text-xs">
              <div>
                <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Nama Pengaju (Masyarakat/Kelompok Budidaya)</label>
                <input
                  type="text"
                  required
                  className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900"
                  value={reqName}
                  onChange={(e) => setReqName(e.target.value)}
                  placeholder="Nama pembudidaya..."
                />
              </div>

              <div className="grid gap-4 grid-cols-2">
                <div>
                  <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Nomor HP / WhatsApp</label>
                  <input
                    type="text"
                    required
                    className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900 font-mono"
                    value={reqPhone}
                    onChange={(e) => setReqPhone(e.target.value)}
                    placeholder="Contoh: 0813..."
                  />
                </div>
                <div>
                  <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Kecamatan / Lokasi Kolam</label>
                  <input
                    type="text"
                    required
                    className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900"
                    value={reqLoc}
                    onChange={(e) => setReqLoc(e.target.value)}
                    placeholder="Contoh: Karang Intan"
                  />
                </div>
              </div>

              <div className="grid gap-4 grid-cols-2">
                <div>
                  <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Jenis Layanan / Konsultasi</label>
                  <select
                    className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900"
                    value={reqServiceType}
                    onChange={(e) => setReqServiceType(e.target.value)}
                  >
                    <option value="Uji Penyakit Ikan">Uji Penyakit Ikan</option>
                    <option value="Uji Kualitas Air">Uji Kualitas Air Kolam</option>
                    <option value="Konsultasi Budidaya">Konsultasi Budidaya</option>
                    <option value="Konsultasi Lingkungan Budidaya">Konsultasi Lingkungan Budidaya</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Jenis Ikan Budidaya</label>
                  <select
                    className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900"
                    value={reqSpecies}
                    onChange={(e) => setReqSpecies(e.target.value)}
                  >
                    <option value="Nila Merah">Nila Merah</option>
                    <option value="Gurame">Gurame</option>
                    <option value="Patin">Patin</option>
                    <option value="Lele">Lele</option>
                    <option value="Bandeng">Bandeng</option>
                    <option value="Udang Windu">Udang Windu</option>
                    <option value="Udang Vaname">Udang Vaname</option>
                    <option value="Papayu">Papayu</option>
                    <option value="Haruan/Gabus">Haruan/Gabus</option>
                    <option value="Kepiting">Kepiting</option>
                    <option value="Ikan Hias">Ikan Hias</option>
                    <option value="Lainnya">Lainnya</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">
                  {reqServiceType === 'Uji Penyakit Ikan'
                    ? 'Deskripsi Gejala / Keluhan Penyakit'
                    : reqServiceType === 'Uji Kualitas Air'
                    ? 'Detail Kolam & Deskripsi Sampel Air'
                    : reqServiceType === 'Konsultasi Budidaya'
                    ? 'Topik Pertanyaan / Kendala Budidaya'
                    : 'Deskripsi Masalah Lahan & Lingkungan'}
                </label>
                <textarea
                  required
                  rows={4}
                  className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900"
                  value={reqSymptoms}
                  onChange={(e) => setReqSymptoms(e.target.value)}
                  placeholder={
                    reqServiceType === 'Uji Penyakit Ikan'
                      ? 'Tuliskan secara lengkap: kematian per hari, warna fisik ikan, gerakan ikan, kondisi nafsu makan, kondisi air kolam...'
                      : reqServiceType === 'Uji Kualitas Air'
                      ? 'Tuliskan detail kolam (misal: kolam terpal, kolam tanah), sumber air (sungai, sumur), dan tujuan pengujian parameter air...'
                      : reqServiceType === 'Konsultasi Budidaya'
                      ? 'Tuliskan topik konsultasi (misal: pakan mandiri, padat tebar tinggi, siklus pemijahan) dan kendala yang dihadapi...'
                      : 'Tuliskan deskripsi masalah lahan atau lingkungan sekitar (misal: limbah sekitar, sedimentasi, banjir, fluktuasi cuaca)...'
                  }
                />
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  className="rounded-lg border border-slate-200 px-4 py-2 font-bold text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-400"
                  onClick={() => setShowConsultModal(false)}
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-blue-600 px-5 py-2 font-bold text-white hover:bg-blue-700 shadow-md"
                >
                  Kirim Pengajuan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Diagnostic update (For Technicians) */}
      {showDiagnoseModal && selectedConsultForDiag && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl dark:bg-slate-950 border border-slate-100 dark:border-slate-800">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                Pemeriksaan Klinis &amp; Diagnosis Penyakit
              </h3>
              <button onClick={() => setShowDiagnoseModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mb-4 rounded-lg bg-slate-50 p-3 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 text-xs">
              <p className="font-semibold">Pengaju: <strong className="text-slate-800 dark:text-slate-200">{selectedConsultForDiag.requesterName}</strong></p>
              <p className="font-semibold mt-1">Komoditas: <span className="font-bold text-blue-600">{selectedConsultForDiag.fishSpecies}</span></p>
              <p className="mt-1.5 text-slate-500 italic leading-relaxed">"{selectedConsultForDiag.symptoms}"</p>
            </div>

            <form onSubmit={handleSubmitDiagnosis} className="space-y-4 text-xs">
              <div className="grid gap-4 grid-cols-2">
                <div>
                  <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Status Tindak Lanjut</label>
                  <select
                    className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900 font-semibold"
                    value={consultStatus}
                    onChange={(e) => setConsultStatus(e.target.value as ConsultationStatus)}
                  >
                    <option value="Menunggu Review">Menunggu Review</option>
                    <option value="Sedang Ditangani">Sedang Ditangani (Uji Mikrobiologi)</option>
                    <option value="Uji Lapangan/in Situ">Uji Lapangan / in Situ</option>
                    <option value="Uji Kualitas Air dan Tanah (Uji Spektrofotometer dan Titrimetri)">Uji Kualitas Air & Tanah (Spektrofotometer & Titrimetri)</option>
                    <option value="Uji Identifikasi PCR">Uji Identifikasi PCR</option>
                    <option value="Uji Bakteri">Uji Bakteri</option>
                    <option value="Uji Parasit">Uji Parasit</option>
                    <option value="Selesai">Selesai (Diagnosa Terlampir)</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Teknisi Penanggungjawab</label>
                  <input
                    type="text"
                    disabled
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 p-2.5 dark:border-slate-800 dark:bg-slate-800 text-slate-500"
                    value={currentUser.name}
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Hasil Diagnosa Klinis / Laboratorium</label>
                <input
                  type="text"
                  required
                  className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900"
                  value={diagText}
                  onChange={(e) => setDiagText(e.target.value)}
                  placeholder="Contoh: Terinfeksi kutu jangkar (Lernaea cyprinacea) di insang..."
                />
              </div>

              <div>
                <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Rekomendasi Penanganan / Obat Ikan</label>
                <textarea
                  required
                  rows={4}
                  className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900"
                  value={recText}
                  onChange={(e) => setRecText(e.target.value)}
                  placeholder="Langkah pengobatan: dosis garam krosok, pemberian disinfektan, pergantian sirkulasi air..."
                />
              </div>

              {/* File Upload Data Lapangan (Word/Excel) */}
              <div className="border-t border-slate-100 dark:border-slate-800 pt-4">
                <label className="mb-1 block font-bold text-slate-700 dark:text-slate-300">
                  Upload Data Lapangan / Hasil Uji (Word / Excel)
                </label>
                <p className="text-[10px] text-slate-400 mb-2">
                  Unggah file laporan pendukung hasil observasi lapangan atau laboratorium untuk dilampirkan dalam cetakan.
                </p>
                
                {fieldFileName ? (
                  <div className="flex items-center justify-between rounded-lg border border-emerald-100 bg-emerald-50/40 p-3 dark:border-emerald-900/30 dark:bg-emerald-950/20">
                    <div className="flex items-center gap-2">
                      <FileSpreadsheet className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                      <div>
                        <p className="font-bold text-slate-700 dark:text-slate-200">{fieldFileName}</p>
                        <p className="text-[10px] text-slate-400">{fieldFileSize}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setFieldFileName('');
                        setFieldFileSize('');
                        setFieldFileContent('');
                      }}
                      className="rounded p-1 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20 animate-pulse"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  <div className="relative border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-xl p-4 text-center hover:bg-slate-50 dark:hover:bg-slate-900/50 transition-colors">
                    <input
                      type="file"
                      accept=".doc,.docx,.xls,.xlsx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          setFieldFileName(file.name);
                          setFieldFileSize(`${(file.size / 1024).toFixed(1)} KB`);
                          const reader = new FileReader();
                          reader.onload = () => {
                            setFieldFileContent(reader.result as string);
                          };
                          reader.readAsDataURL(file);
                        }
                      }}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    />
                    <Upload className="h-6 w-6 text-slate-400 mx-auto mb-1.5 animate-bounce" />
                    <p className="font-bold text-slate-600 dark:text-slate-300">Pilih file data lapangan atau seret ke sini</p>
                    <p className="text-[10px] text-slate-400 mt-0.5">Mendukung format .doc, .docx, .xls, .xlsx</p>
                  </div>
                )}
              </div>

              {/* Form Tanda Tangan Laporan */}
              <div className="border-t border-slate-100 dark:border-slate-800 pt-4 space-y-3">
                <h4 className="font-bold text-slate-700 dark:text-slate-300">Konfigurasi Tanda Tangan Laporan</h4>
                <div className="grid gap-3 grid-cols-1 sm:grid-cols-3">
                  <div>
                    <label className="mb-1 block font-semibold text-slate-500">Teknisi Lab (Melaporkan)</label>
                    <input
                      type="text"
                      className="w-full rounded-lg border border-slate-200 bg-white p-2 dark:border-slate-800 dark:bg-slate-900 font-medium"
                      value={techLabName}
                      onChange={(e) => setTechLabName(e.target.value)}
                      placeholder="Nama Teknisi Lab"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-semibold text-slate-500">Ketua Pokja (Mengetahui)</label>
                    <input
                      type="text"
                      className="w-full rounded-lg border border-slate-200 bg-white p-2 dark:border-slate-800 dark:bg-slate-900 font-medium"
                      value={ketuaPokja}
                      onChange={(e) => setKetuaPokja(e.target.value)}
                      placeholder="Nama Ketua Pokja"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-semibold text-slate-500">Kepala UPTD (Menyetujui)</label>
                    <input
                      type="text"
                      className="w-full rounded-lg border border-slate-200 bg-white p-2 dark:border-slate-800 dark:bg-slate-900 font-medium"
                      value={kepalaUptd}
                      onChange={(e) => setKepalaUptd(e.target.value)}
                      placeholder="Nama Kepala UPTD"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  className="rounded-lg border border-slate-200 px-4 py-2 font-bold text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-400"
                  onClick={() => setShowDiagnoseModal(false)}
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-blue-600 px-5 py-2 font-bold text-white hover:bg-blue-700 shadow-md"
                >
                  Kirim Diagnosis Solusi
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Input Water Record parameters */}
      {showWaterModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl dark:bg-slate-950 border border-slate-100 dark:border-slate-800">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                <Waves className="h-5 w-5 text-blue-500" />
                Pencatatan Parameter Kolam Harian
              </h3>
              <button onClick={() => setShowWaterModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitWater} className="space-y-4 text-xs">
              <div className="grid gap-4 grid-cols-2">
                <div className="col-span-2">
                  <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Identifikasi Kolam / Bak UPTD</label>
                  <input
                    type="text"
                    required
                    className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900"
                    value={poolName}
                    onChange={(e) => setPoolName(e.target.value)}
                    placeholder="Contoh: Kolam Pendederan Gurame B4"
                  />
                </div>
              </div>

              <div className="grid gap-4 grid-cols-2">
                <div>
                  <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Waktu Pengukuran</label>
                  <select
                    className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900 font-bold text-blue-600 dark:text-blue-400"
                    value={timeOfDay}
                    onChange={(e) => setTimeOfDay(e.target.value as 'Pagi' | 'Sore')}
                  >
                    <option value="Pagi">🌅 Pagi</option>
                    <option value="Sore">🌇 Sore</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Jam Catat</label>
                  <input
                    type="time"
                    required
                    className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900 font-mono font-bold text-slate-700 dark:text-slate-300"
                    value={checkTime}
                    onChange={(e) => setCheckTime(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid gap-4 grid-cols-2">
                <div>
                  <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Kadar Air (pH)</label>
                  <input
                    type="number"
                    required
                    step="0.1"
                    min="1"
                    max="14"
                    className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900 font-mono font-bold"
                    value={phVal}
                    onChange={(e) => setPhVal(Number(e.target.value))}
                  />
                </div>
                <div>
                  <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Suhu Air (°C)</label>
                  <input
                    type="number"
                    required
                    step="0.1"
                    min="10"
                    max="45"
                    className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900 font-mono"
                    value={tempVal}
                    onChange={(e) => setTempVal(Number(e.target.value))}
                  />
                </div>
              </div>

              <div className="grid gap-4 grid-cols-2">
                <div>
                  <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Oksigen Terlarut (DO mg/L)</label>
                  <input
                    type="number"
                    required
                    step="0.1"
                    min="0"
                    max="20"
                    className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900 font-mono"
                    value={doVal}
                    onChange={(e) => setDoVal(Number(e.target.value))}
                  />
                </div>
                <div>
                  <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Salinitas (ppt)</label>
                  <input
                    type="number"
                    required
                    step="1"
                    min="0"
                    max="100"
                    className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900 font-mono"
                    value={salinityVal}
                    onChange={(e) => setSalinityVal(Number(e.target.value))}
                  />
                </div>
              </div>

              <div className="grid gap-4 grid-cols-2">
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="block font-bold text-slate-600 dark:text-slate-400">Kadar Amoniak (mg/L)</label>
                    <span className="text-[10px] text-rose-500 font-bold font-mono">maks 0.01</span>
                  </div>
                  <input
                    type="number"
                    required
                    step="0.001"
                    min="0"
                    max="5"
                    className={`w-full rounded-lg border p-2.5 font-mono font-bold ${
                      ammoniaVal > 0.01 
                        ? 'border-rose-400 bg-rose-50 text-rose-900 dark:bg-rose-950/20 dark:text-rose-400 dark:border-rose-800' 
                        : 'border-slate-200 bg-white text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-white'
                    }`}
                    value={ammoniaVal}
                    onChange={(e) => setAmmoniaVal(Number(e.target.value))}
                  />
                  {ammoniaVal > 0.01 && (
                    <span className="text-[10px] text-rose-500 font-bold mt-1 block">⚠️ Melebihi ambang batas toleransi (0.01)!</span>
                  )}
                </div>
                <div>
                  <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Alkalinitas (ppm)</label>
                  <input
                    type="number"
                    required
                    step="1"
                    min="0"
                    max="1000"
                    className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900 font-mono"
                    value={alkalinityVal}
                    onChange={(e) => setAlkalinityVal(Number(e.target.value))}
                    placeholder="Contoh: 120"
                  />
                </div>
              </div>

              <div className="grid gap-4 grid-cols-2">
                <div>
                  <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Nitrit (NO2 mg/L)</label>
                  <input
                    type="number"
                    required
                    step="0.01"
                    min="0"
                    max="10"
                    className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900 font-mono"
                    value={nitriteVal}
                    onChange={(e) => setNitriteVal(Number(e.target.value))}
                  />
                </div>
                <div>
                  <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Nitrat (NO3 mg/L)</label>
                  <input
                    type="number"
                    required
                    step="0.1"
                    min="0"
                    max="200"
                    className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900 font-mono"
                    value={nitrateVal}
                    onChange={(e) => setNitrateVal(Number(e.target.value))}
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Warna Air</label>
                <input
                  type="text"
                  required
                  className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900"
                  value={waterColorVal}
                  onChange={(e) => setWaterColorVal(e.target.value)}
                  placeholder="Contoh: Hijau Muda, Hijau Kecoklatan, Bening, Coklat Pekat"
                />
              </div>

              <div>
                <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Petugas Penguji / Teknisi Pencatat</label>
                <select
                  required
                  className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900 font-bold text-slate-700 dark:text-slate-300"
                  value={checkedByVal}
                  onChange={(e) => setCheckedByVal(e.target.value)}
                >
                  <option value="">-- Pilih Petugas --</option>
                  {employees?.filter((emp) => ALLOWED_WATER_LAB_USERS.includes(emp.name) || emp.role === 'Ketua Tim Pokja').map((emp) => (
                    <option key={emp.id} value={`${emp.name} (${emp.role})`}>
                      {emp.name} ({emp.role})
                    </option>
                  ))}
                  {!employees?.filter((emp) => ALLOWED_WATER_LAB_USERS.includes(emp.name) || emp.role === 'Ketua Tim Pokja').some(e => e.name === currentUser.name) && isWaterLabAuthorized && (
                    <option value={`${currentUser.name} (${currentUser.role})`}>
                      {currentUser.name} ({currentUser.role}) [Akun Aktif]
                    </option>
                  )}
                </select>
              </div>

              <div className="rounded-lg bg-slate-50/50 p-2.5 dark:bg-slate-900 text-[10px] text-slate-400 leading-normal">
                Sistem akan menghitung status keselamatan parameter secara otomatis (Normal, Peringatan, Bahaya) berdasarkan batas toleransi ilmiah budidaya air tawar/payau. Amoniak dibatasi maks <span className="font-bold text-rose-500">0.01 mg/L</span>.
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  className="rounded-lg border border-slate-200 px-4 py-2 font-bold text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-400"
                  onClick={() => setShowWaterModal(false)}
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-blue-600 px-5 py-2 font-bold text-white hover:bg-blue-700 shadow-md"
                >
                  Catat Kualitas Air
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PRINT REPORT MODAL */}
      {showPrintModal && (
        <div id="printable-report-modal" className="fixed inset-0 z-50 flex flex-col bg-slate-900/60 backdrop-blur-xs p-4 sm:p-6 overflow-y-auto no-print">
          {/* Style injection for printing */}
          <style>{`
            @media print {
              body {
                background: white !important;
                color: black !important;
                font-family: 'Inter', sans-serif !important;
              }
              /* Hide everything else on print */
              #root > div:not(#printable-report-modal),
              header,
              nav,
              aside,
              footer,
              .no-print,
              button {
                display: none !important;
              }
              /* Style the modal content for paper */
              #printable-report-modal {
                position: absolute !important;
                left: 0 !important;
                top: 0 !important;
                width: 100% !important;
                height: auto !important;
                background: white !important;
                padding: 0 !important;
                margin: 0 !important;
                box-shadow: none !important;
                border: none !important;
                overflow: visible !important;
                display: block !important;
              }
              .print-paper {
                box-shadow: none !important;
                border: none !important;
                margin: 0 !important;
                padding: 0 !important;
                max-width: 100% !important;
                width: 100% !important;
                background: white !important;
                color: black !important;
              }
              .table-bordered th, .table-bordered td {
                border: 1px solid #000 !important;
                color: black !important;
              }
            }
          `}</style>

          {/* Modal Header Controls */}
          <div className="mx-auto w-full max-w-5xl bg-slate-800 text-white rounded-t-2xl p-4 flex items-center justify-between shadow-lg no-print">
            <div className="flex items-center gap-2">
              <Printer className="h-5 w-5 text-emerald-400" />
              <div>
                <h4 className="text-sm font-bold">Pratinjau Cetak Laporan Bulanan</h4>
                <p className="text-[10px] text-slate-400">Periode: {getIndonesianMonthName(reportMonth)}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-xs font-bold text-white transition-all shadow-sm"
                onClick={() => window.print()}
              >
                <Printer className="h-3.5 w-3.5" />
                <span>Cetak Laporan</span>
              </button>
              <button
                type="button"
                className="p-1.5 rounded-lg hover:bg-slate-700 text-slate-300 transition-all"
                onClick={() => setShowPrintModal(false)}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Printable Sheet (Standard A4 Paper Feel in Web View) */}
          <div className="mx-auto w-full max-w-5xl bg-white text-slate-900 border border-slate-200 shadow-2xl p-8 sm:p-12 print-paper rounded-b-2xl overflow-x-auto">
            {/* Kop Surat (Government Letterhead) */}
            <div className="flex items-center justify-between border-b-4 border-double border-slate-900 pb-4 mb-6">
              <div className="flex items-center gap-4 text-left">
                {uptdLogoUrl ? (
                  <img src={uptdLogoUrl} alt="Logo Saijaan" className="h-14 w-14 object-contain" referrerPolicy="no-referrer" />
                ) : (
                  <Waves className="h-12 w-12 text-slate-900 stroke-[2.5]" />
                )}
                <div>
                  <h1 className="text-sm font-bold uppercase tracking-wider leading-tight text-slate-900">
                    Pemerintah Kabupaten Kotabaru
                  </h1>
                  <h2 className="text-base font-extrabold uppercase leading-tight text-slate-900">
                    Dinas Perikanan
                  </h2>
                  <h3 className="text-xs font-bold uppercase text-slate-800">
                    UPTD. Balai Benih Kesehatan Ikan (BBKI)
                  </h3>
                  <p className="text-[10px] text-slate-600 mt-0.5 leading-snug">
                    Kotabaru, Kalimantan Selatan | Telp: 085821133676
                  </p>
                </div>
              </div>
            </div>

            {/* Document Header */}
            <div className="text-center mb-6">
              <h2 className="text-sm font-bold uppercase underline tracking-wide text-slate-900 leading-tight">
                Laporan Hasil Pengujian Kualitas Air Lingkungan Kolam
              </h2>
              <p className="text-xs font-semibold text-slate-700 mt-1">
                Periode Bulan: {getIndonesianMonthName(reportMonth)}
              </p>
            </div>

            {/* Filter Metadata Info */}
            <div className="grid grid-cols-2 text-xs mb-4 text-slate-700 bg-slate-50 p-3 rounded-lg border border-slate-100 print:bg-white print:border-none print:p-0">
              <div className="space-y-1 text-left">
                <p><span className="font-semibold">Unit Kerja:</span> UPTD. BBKI Kotabaru</p>
                <p><span className="font-semibold">Laboratorium:</span> Lab Lapangan & Kesehatan Lingkungan</p>
              </div>
              <div className="space-y-1 text-right">
                <p><span className="font-semibold">Filter Kolam:</span> {filterPool}</p>
                <p><span className="font-semibold">Total Catatan:</span> {getFilteredRecords().length} data</p>
              </div>
            </div>

            {/* Table */}
            <table className="w-full text-left text-[10px] border-collapse table-bordered">
              <thead>
                <tr className="border border-slate-900 bg-slate-100 text-[9px] font-bold uppercase text-slate-800">
                  <th className="border border-slate-900 px-2 py-1.5 text-center w-8">No</th>
                  <th className="border border-slate-900 px-2 py-1.5">Tanggal & Waktu</th>
                  <th className="border border-slate-900 px-2 py-1.5">Nama Kolam</th>
                  <th className="border border-slate-900 px-2 py-1.5 text-center">pH</th>
                  <th className="border border-slate-900 px-2 py-1.5 text-center">Suhu (°C)</th>
                  <th className="border border-slate-900 px-2 py-1.5 text-center">DO (mg/L)</th>
                  <th className="border border-slate-900 px-2 py-1.5 text-center">Salinitas</th>
                  <th className="border border-slate-900 px-2 py-1.5 text-center text-red-600">Amoniak</th>
                  <th className="border border-slate-900 px-2 py-1.5 text-center">Alkalinitas</th>
                  <th className="border border-slate-900 px-2 py-1.5">Nitrit / Nitrat</th>
                  <th className="border border-slate-900 px-2 py-1.5">Warna Air</th>
                  <th className="border border-slate-900 px-2 py-1.5">Petugas Penguji</th>
                  <th className="border border-slate-900 px-2 py-1.5 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-300">
                {getFilteredRecords().length === 0 ? (
                  <tr>
                    <td colSpan={13} className="border border-slate-900 py-6 text-center text-slate-500 font-semibold">
                      Tidak ada data kualitas air yang tercatat pada periode ini.
                    </td>
                  </tr>
                ) : (
                  getFilteredRecords().map((rec, index) => (
                    <tr key={rec.id} className="hover:bg-slate-50 border border-slate-900">
                      <td className="border border-slate-900 px-2 py-1 text-center font-semibold">{index + 1}</td>
                      <td className="border border-slate-900 px-2 py-1">
                        <div>
                          {new Date(rec.createdAt).toLocaleDateString('id-ID', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric'
                          })}
                        </div>
                        <div className="text-[8px] text-slate-500">
                          {rec.checkTime || '08:00'} ({rec.timeOfDay || 'Pagi'})
                        </div>
                      </td>
                      <td className="border border-slate-900 px-2 py-1 font-bold">{rec.poolName}</td>
                      <td className="border border-slate-900 px-2 py-1 text-center font-mono font-bold">{rec.ph}</td>
                      <td className="border border-slate-900 px-2 py-1 text-center font-mono">{rec.temperature}°C</td>
                      <td className="border border-slate-900 px-2 py-1 text-center font-mono font-bold">{rec.dissolvedOxygen} mg/L</td>
                      <td className="border border-slate-900 px-2 py-1 text-center font-mono">{rec.salinity} ppt</td>
                      <td className="border border-slate-900 px-2 py-1 text-center font-mono font-bold text-red-600">
                        {rec.ammonia !== undefined ? `${rec.ammonia} mg/L` : '-'}
                      </td>
                      <td className="border border-slate-900 px-2 py-1 text-center font-mono">
                        {rec.alkalinity !== undefined ? `${rec.alkalinity} ppm` : '-'}
                      </td>
                      <td className="border border-slate-900 px-2 py-1">
                        <div className="font-mono">NO2: {rec.nitrite !== undefined ? rec.nitrite : '-'} mg/L</div>
                        <div className="font-mono text-[8px] text-slate-500">NO3: {rec.nitrate !== undefined ? rec.nitrate : '-'} mg/L</div>
                      </td>
                      <td className="border border-slate-900 px-2 py-1">{rec.waterColor || '-'}</td>
                      <td className="border border-slate-900 px-2 py-1">{rec.checkedBy || '-'}</td>
                      <td className="border border-slate-900 px-2 py-1 text-center">
                        <span className={`px-1.5 py-0.5 rounded text-[8px] font-extrabold uppercase ${
                          rec.status === 'Normal' 
                            ? 'bg-emerald-100 text-emerald-800' 
                            : rec.status === 'Peringatan' 
                            ? 'bg-amber-100 text-amber-800' 
                            : 'bg-rose-100 text-rose-800'
                        }`}>
                          {rec.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>

            {/* Statistic Summaries */}
            {getFilteredRecords().length > 0 && (
              <div className="mt-6 p-3 rounded-lg border border-slate-300 grid grid-cols-4 gap-4 text-[10px] bg-slate-50 print:bg-white print:border-none print:p-0 print:mt-4">
                <div className="text-left">
                  <p className="text-slate-500 font-semibold">Rata-rata pH:</p>
                  <p className="text-xs font-bold font-mono">
                    {(getFilteredRecords().reduce((acc, c) => acc + c.ph, 0) / getFilteredRecords().length).toFixed(2)}
                  </p>
                </div>
                <div className="text-left">
                  <p className="text-slate-500 font-semibold">Rata-rata Suhu:</p>
                  <p className="text-xs font-bold font-mono">
                    {(getFilteredRecords().reduce((acc, c) => acc + c.temperature, 0) / getFilteredRecords().length).toFixed(1)}°C
                  </p>
                </div>
                <div className="text-left">
                  <p className="text-slate-500 font-semibold">Rata-rata DO:</p>
                  <p className="text-xs font-bold font-mono">
                    {(getFilteredRecords().reduce((acc, c) => acc + c.dissolvedOxygen, 0) / getFilteredRecords().length).toFixed(1)} mg/L
                  </p>
                </div>
                <div className="text-left">
                  <p className="text-slate-500 font-semibold">Kondisi Kolam:</p>
                  <p className="text-xs font-bold text-emerald-700">
                    {getFilteredRecords().filter(r => r.status === 'Normal').length} Normal / {getFilteredRecords().filter(r => r.status !== 'Normal').length} Abnormal
                  </p>
                </div>
              </div>
            )}

            {/* Signature Blocks */}
            <div className="mt-12 grid grid-cols-2 text-xs font-semibold print:mt-12">
              <div className="space-y-16 text-left">
                <div>
                  <p>Mengetahui,</p>
                  <p>Teknisi Pencatat Laboratorium</p>
                </div>
                <div>
                  <p className="font-bold underline">
                    {getFilteredRecords().length > 0 
                      ? getFilteredRecords()[0].checkedBy.split(' (')[0] 
                      : '_______________________'}
                  </p>
                  <p className="text-[10px] text-slate-500 font-medium">Petugas Pemeriksa Lapangan</p>
                </div>
              </div>

              <div className="text-right space-y-16">
                <div>
                  <p>Kotabaru, {new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                  <p>Kepala UPTD. BBKI Kotabaru</p>
                </div>
                <div>
                  <p className="font-bold underline">Susi Aengraini, S.Pi, M.Pi</p>
                  <p className="text-[10px] text-slate-500 font-mono">NIP. 197605042011012003</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CONSULTATION PRINT MODAL */}
      {showConsultPrintModal && selectedConsultForPrint && (
        <div id="printable-consult-modal" className="fixed inset-0 z-50 flex flex-col bg-slate-900/60 backdrop-blur-xs p-4 sm:p-6 overflow-y-auto no-print">
          {/* Style injection for printing */}
          <style>{`
            @media print {
              body {
                background: white !important;
                color: black !important;
                font-family: 'Times New Roman', Times, serif !important;
              }
              /* Hide everything else on print */
              #root > div:not(#printable-consult-modal),
              header,
              nav,
              aside,
              footer,
              .no-print,
              button {
                display: none !important;
              }
              /* Style the modal content for paper */
              #printable-consult-modal {
                position: absolute !important;
                left: 0 !important;
                top: 0 !important;
                width: 100% !important;
                height: auto !important;
                background: white !important;
                padding: 0 !important;
                margin: 0 !important;
                box-shadow: none !important;
                border: none !important;
                overflow: visible !important;
                display: block !important;
              }
              .print-paper-consult {
                box-shadow: none !important;
                border: none !important;
                margin: 0 !important;
                padding: 0 !important;
                max-width: 100% !important;
                width: 100% !important;
                background: white !important;
                color: black !important;
              }
              .table-bordered th, .table-bordered td {
                border: 1px solid #000 !important;
                color: black !important;
              }
            }
          `}</style>

          {/* Modal Header Controls */}
          <div className="mx-auto w-full max-w-4xl bg-slate-800 text-white rounded-t-2xl p-4 flex items-center justify-between shadow-lg no-print">
            <div className="flex items-center gap-2">
              <Printer className="h-5 w-5 text-emerald-400" />
              <div>
                <h4 className="text-sm font-bold">Pratinjau Cetak Hasil Diagnosa &amp; Kesehatan Ikan</h4>
                <p className="text-[10px] text-slate-400">ID Konsultasi: {selectedConsultForPrint.id}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-xs font-bold text-white transition-all shadow-sm"
                onClick={() => window.print()}
              >
                <Printer className="h-3.5 w-3.5" />
                Cetak Laporan
              </button>
              <button
                type="button"
                className="rounded-lg bg-slate-700 hover:bg-slate-600 p-1.5 text-slate-300 transition-all"
                onClick={() => {
                  setShowConsultPrintModal(false);
                  setSelectedConsultForPrint(null);
                }}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Printable Sheet (Official Letterhead Paper Feel) */}
          <div className="mx-auto w-full max-w-4xl bg-white text-slate-900 border border-slate-200 shadow-2xl p-8 sm:p-12 print-paper-consult rounded-b-2xl overflow-x-auto">
            {/* Header / Kop Surat Resmi */}
            <div className="flex items-center justify-between border-b-4 border-double border-slate-900 pb-4 mb-6">
              {uptdLogoUrl ? (
                <img 
                  src={uptdLogoUrl} 
                  alt="Logo Kabupaten" 
                  className="h-20 w-16 object-contain"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="h-20 w-16 bg-slate-205 flex items-center justify-center text-[10px] font-bold">LOGO</div>
              )}
              <div className="flex-1 text-center px-4">
                <h3 className="text-sm font-extrabold tracking-wide uppercase text-slate-900">PEMERINTAH KABUPATEN KOTABARU</h3>
                <h2 className="text-lg font-black tracking-wider uppercase text-slate-900">DINAS PERIKANAN</h2>
                <h2 className="text-base font-extrabold tracking-wider uppercase text-slate-900">UPTD. BALAI BENIH KESEHATAN IKAN &amp; LINGKUNGAN BUDIDAYA (BBKI)</h2>
                <p className="text-[9px] text-slate-500 font-medium mt-1">
                  Jl. Raya Berangas KM 11 Desa Gedambaan Kotabaru | Telp: 0858-21133676 | Email: balaibenihikan5@gmail.com
                </p>
              </div>
              <div className="w-16 h-20"></div> {/* Balanced Spacer */}
            </div>

            {/* Document Title */}
            <div className="text-center mb-6">
              <h4 className="text-base font-bold underline tracking-wide">SURAT LAPORAN HASIL DIAGNOSA KESEHATAN IKAN</h4>
              <p className="text-[10px] text-slate-500 mt-0.5">Nomor: BBKI.KI-LB/{selectedConsultForPrint.id.substring(0, 8).toUpperCase()}/{new Date(selectedConsultForPrint.createdAt).getFullYear()}</p>
            </div>

            {/* Section 1: Data Pengaju / Pemilik */}
            <div className="mb-6 text-left">
              <h5 className="font-bold text-xs uppercase border-b border-slate-300 pb-1 mb-2">I. DATA PEMILIK / PENGAJU KONSULTASI</h5>
              <table className="w-full text-xs text-slate-700 leading-relaxed text-left">
                <tbody>
                  <tr className="align-top">
                    <td className="w-1/3 py-1 font-semibold text-slate-500">Nama Lengkap Pengaju</td>
                    <td className="w-4 py-1">:</td>
                    <td className="py-1 font-bold text-slate-850">{selectedConsultForPrint.requesterName}</td>
                  </tr>
                  <tr className="align-top">
                    <td className="py-1 font-semibold text-slate-500">Alamat / Lokasi Budidaya</td>
                    <td className="py-1">:</td>
                    <td className="py-1">{selectedConsultForPrint.location}</td>
                  </tr>
                  <tr className="align-top">
                    <td className="py-1 font-semibold text-slate-500">No. WhatsApp / Telepon</td>
                    <td className="py-1">:</td>
                    <td className="py-1 font-mono">{selectedConsultForPrint.requesterPhone}</td>
                  </tr>
                  <tr className="align-top">
                    <td className="py-1 font-semibold text-slate-500">Tanggal Pengajuan</td>
                    <td className="py-1">:</td>
                    <td className="py-1">
                      {new Date(selectedConsultForPrint.createdAt).toLocaleDateString('id-ID', {
                        weekday: 'long',
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric'
                      })}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Section 2: Sampel & Keluhan Lapangan */}
            <div className="mb-6 text-left">
              <h5 className="font-bold text-xs uppercase border-b border-slate-300 pb-1 mb-2">II. DETAIL SAMPEL DAN KELUHAN LAPANGAN</h5>
              <table className="w-full text-xs text-slate-700 leading-relaxed text-left">
                <tbody>
                  <tr className="align-top">
                    <td className="w-1/3 py-1 font-semibold text-slate-500">Komoditas / Spesies Ikan</td>
                    <td className="w-4 py-1">:</td>
                    <td className="py-1 font-bold text-blue-800">{selectedConsultForPrint.fishSpecies}</td>
                  </tr>
                  <tr className="align-top">
                    <td className="py-1 font-semibold text-slate-500">Jenis Layanan Uji</td>
                    <td className="py-1">:</td>
                    <td className="py-1">
                      <span className="font-semibold bg-blue-50 text-blue-700 px-2 py-0.5 rounded text-[10px]">
                        {selectedConsultForPrint.serviceType || 'Uji Penyakit Ikan'}
                      </span>
                    </td>
                  </tr>
                  <tr className="align-top">
                    <td className="py-1 font-semibold text-slate-500">Gejala Klinis / Deskripsi Masalah</td>
                    <td className="py-1">:</td>
                    <td className="py-1 italic text-slate-650">"{selectedConsultForPrint.symptoms}"</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Section 3: Laporan Lampiran File Data Lapangan */}
            <div className="mb-6 text-left">
              <h5 className="font-bold text-xs uppercase border-b border-slate-300 pb-1 mb-2">III. BERKAS PENDUKUNG DATA LAPANGAN</h5>
              {selectedConsultForPrint.fieldDataFileName ? (
                <div className="text-xs p-3 rounded-lg border border-emerald-250 bg-emerald-50/20 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <FileSpreadsheet className="h-5 w-5 text-emerald-600" />
                    <div className="text-left">
                      <p className="font-bold text-slate-800">{selectedConsultForPrint.fieldDataFileName}</p>
                      <p className="text-[10px] text-slate-500">Ukuran: {selectedConsultForPrint.fieldDataFileSize} | Terlampir dalam Sistem Informasi Kesehatan Ikan</p>
                    </div>
                  </div>
                  <span className="text-[10px] text-emerald-700 font-bold uppercase bg-emerald-100/50 px-2.5 py-0.5 rounded">VERIFIED</span>
                </div>
              ) : (
                <p className="text-xs text-slate-500 italic">Tidak ada lampiran file word/excel data lapangan yang diunggah.</p>
              )}
            </div>

            {/* Section 4: Analisis dan Hasil Diagnosa */}
            <div className="mb-8 text-left">
              <h5 className="font-bold text-xs uppercase border-b border-slate-300 pb-1 mb-2">IV. HASIL DIAGNOSA KLINIS &amp; LABORATORIUM</h5>
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3 leading-relaxed text-xs">
                <div>
                  <strong className="block text-[10px] uppercase tracking-wider text-slate-400">Hasil Analisis / Diagnosis</strong>
                  <p className="text-slate-800 font-bold text-sm mt-0.5">{selectedConsultForPrint.diagnosis || 'Belum dianalisis'}</p>
                </div>
                <div>
                  <strong className="block text-[10px] uppercase tracking-wider text-slate-400">Rekomendasi Penanganan &amp; Tindakan</strong>
                  <p className="text-slate-700 whitespace-pre-line mt-1">{selectedConsultForPrint.recommendation || 'Belum diberikan rekomendasi'}</p>
                </div>
                <div className="pt-2 border-t border-slate-200 flex justify-between text-[10px] text-slate-400">
                  <span>Metode Pengujian: {selectedConsultForPrint.status}</span>
                  <span>Diperiksa Oleh: {selectedConsultForPrint.technicianName}</span>
                </div>
              </div>
            </div>

            {/* Three Signatures Block */}
            <div className="mt-12 text-xs leading-relaxed">
              <div className="text-right mb-6">
                <p>Kotabaru, {new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
              </div>
              <div className="grid grid-cols-3 gap-4 text-center">
                {/* 1. Teknisi Laboratorium */}
                <div className="flex flex-col justify-between h-36">
                  <div>
                    <p className="font-semibold text-slate-500 uppercase text-[9px] tracking-wider">Dilaporkan Oleh,</p>
                    <p className="font-bold text-slate-700">Teknisi Laboratorium</p>
                  </div>
                  <div>
                    <p className="font-bold underline text-slate-850">{selectedConsultForPrint.technicianLabName || selectedConsultForPrint.technicianName || '_______________________'}</p>
                    <p className="text-[10px] text-slate-400">UPTD. BBKI KOTABARU</p>
                  </div>
                </div>

                {/* 2. Ketua Pokja */}
                <div className="flex flex-col justify-between h-36">
                  <div>
                    <p className="font-semibold text-slate-500 uppercase text-[9px] tracking-wider">Diketahui Oleh,</p>
                    <p className="font-bold text-slate-700">Ketua Tim Pokja Pengelola KI &amp; LB</p>
                  </div>
                  <div>
                    <p className="font-bold underline text-slate-850">{selectedConsultForPrint.ketuaPokjaName || 'Susi Aengraini, S.Pi, M.Pi'}</p>
                    <p className="text-[10px] text-slate-400">UPTD. BBKI KOTABARU</p>
                  </div>
                </div>

                {/* 3. Kepala UPTD */}
                <div className="flex flex-col justify-between h-36">
                  <div>
                    <p className="font-semibold text-slate-500 uppercase text-[9px] tracking-wider">Menyetujui,</p>
                    <p className="font-bold text-slate-700">Kepala UPTD BBKI Kotabaru</p>
                  </div>
                  <div>
                    <p className="font-bold underline text-slate-850">{selectedConsultForPrint.kepalaUptdName || 'Susi Aengraini, S.Pi, M.Pi'}</p>
                    <p className="text-[10px] text-slate-400">NIP. 197605042011012003</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Footnote */}
            <div className="mt-12 pt-4 border-t border-slate-200 text-center text-[9px] text-slate-400">
              <p>Laporan diagnosa ini dihasilkan secara digital melalui UPTD Balai Benih Kesehatan Ikan Kotabaru.</p>
              <p className="font-mono mt-0.5">Sistem Informasi Kesehatan Ikan Terintegrasi (SIKIT)</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
