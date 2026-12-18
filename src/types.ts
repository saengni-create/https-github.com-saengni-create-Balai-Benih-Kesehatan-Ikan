/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UserRole =
  | 'Kepala UPTD'
  | 'Kasubbag TU'
  | 'Bendahara'
  | 'Staf'
  | 'Ketua Tim Pokja'
  | 'Teknisi'
  | 'Publik';

export interface User {
  id: string;
  name: string;
  role: UserRole;
  email: string;
  phone?: string;
  avatar?: string;
}

export interface FishSeed {
  id: string;
  name: string;
  scientificName: string;
  size: string; // e.g., "3-5 cm"
  stock: number;
  pricePerUnit: number; // IDR
  image: string;
  description: string;
  category?: 'benih' | 'vaname' | 'konsumsi' | 'payau';
  priceMin?: number;
  priceMax?: number;
}

export type OrderStatus = 'Menunggu Pembayaran' | 'Diproses' | 'Siap Diambil' | 'Selesai' | 'Dibatalkan';

export interface SeedOrder {
  id: string;
  customerName: string;
  customerPhone: string;
  customerAddress?: string;
  seedId: string;
  seedName: string;
  quantity: number;
  totalPrice: number;
  status: OrderStatus;
  createdAt: string;
  paymentMethod: string;
  receiptNumber: string;
  notes?: string;
  orderDate?: string;
  orderSize?: string;
  recipientName?: string;
  isValidatedByStaff?: boolean;
  staffValidatorName?: string;
  notaMengetahuiLabel?: string;
  notaMengetahuiTitle?: string;
  notaMengetahuiName?: string;
  notaMengetahuiNip?: string;
  notaMengetahuiSignature?: string;
  notaMenyetujuiLabel?: string;
  notaMenyetujuiTitle?: string;
  notaMenyetujuiName?: string;
  notaMenyetujuiNip?: string;
  notaMenyetujuiSignature?: string;
}

export type ConsultationStatus = 
  | 'Menunggu Review' 
  | 'Sedang Ditangani' 
  | 'Selesai'
  | 'Uji Lapangan/in Situ'
  | 'Uji Kualitas Air dan Tanah (Uji Spektrofotometer dan Titrimetri)'
  | 'Uji Identifikasi PCR'
  | 'Uji Bakteri'
  | 'Uji Parasit';

export interface FishHealthConsultation {
  id: string;
  requesterName: string;
  requesterPhone: string;
  location: string;
  fishSpecies: string;
  symptoms: string;
  serviceType?: string; // e.g. 'Uji Penyakit Ikan', 'Uji Kualitas Air', 'Konsultasi Budidaya', 'Konsultasi Lingkungan Budidaya'
  imageUrl?: string;
  status: ConsultationStatus;
  technicianName?: string;
  diagnosis?: string;
  recommendation?: string;
  createdAt: string;
  updatedAt?: string;
  fieldDataFileName?: string;
  fieldDataFileSize?: string;
  fieldDataFileContent?: string; // base64 or placeholder
  technicianLabName?: string;
  ketuaPokjaName?: string;
  kepalaUptdName?: string;
}

export interface WaterQualityRecord {
  id: string;
  poolName: string;
  ph: number;
  temperature: number; // °C
  dissolvedOxygen: number; // mg/L
  salinity: number; // ppt
  status: 'Normal' | 'Peringatan' | 'Bahaya';
  checkedBy: string;
  createdAt: string;
  timeOfDay?: 'Pagi' | 'Sore';
  checkTime?: string;
  ammonia?: number; // mg/L, max 0.01
  alkalinity?: number; // ppm
  waterColor?: string;
  nitrite?: number; // mg/L
  nitrate?: number; // mg/L
}

export interface MarketPrice {
  id: string;
  fishName: string;
  size: string;
  localPrice: number; // Price at UPTD
  marketPriceRange: string; // e.g., "Rp 1.200 - Rp 1.500"
  region: string; // e.g., "Kab. Banjar"
  lastUpdated: string;
}

export interface MarketArticle {
  id: string;
  title: string;
  category: string; // e.g. 'Tips Budidaya', 'Berita Daerah', 'Harga Pasar', 'Nasional'
  date: string;
  excerpt: string;
  author: string;
  imageUrl?: string; // Support for upload / image URL
}

export interface DailyWorkLog {
  id: string;
  employeeName: string;
  role: UserRole;
  date: string;
  activity: string;
  durationHours: number;
  shiftType?: string; // e.g. 'Shift Pagi', 'Shift Siang / Sore', 'Shift Malam', 'Shift Reguler'
  shiftStartTime?: string; // e.g. '08:00'
  shiftEndTime?: string; // e.g. '16:00'
  shiftHours?: string; // e.g. '08:00 - 16:00'
  status: 'Draft' | 'Diajukan' | 'Disetujui' | 'Revisi';
  feedback?: string;
  approvedBy?: string;
  imageUrl?: string;
}

export interface FinancialTransaction {
  id: string;
  type: 'Pemasukan' | 'Pengeluaran';
  category: string; // e.g., "Penjualan Benih", "Pakan", "Listrik", "Gaji"
  amount: number;
  description: string;
  date: string;
  recordedBy: string;
  referenceId?: string; // Links to order or production if applicable
  receiptNumber: string;
}

export interface ProductionRecord {
  id: string;
  poolId: string;
  fishName: string;
  quantityPlanted: number;
  quantityHarvested: number;
  survivalRate: number; // percentage
  startDate: string;
  harvestDate: string;
  pokjaLeader: string;
  recordedBy?: string; // Nama Teknisi yang bertanggung jawab input data
  notes?: string;
}

export interface Employee {
  id: string;
  nip: string;
  name: string;
  role: UserRole;
  position: string;
  email: string;
  phone: string;
  status: 'Aktif' | 'Cuti' | 'Nonaktif';
  pokja?: string; // Pilihan Kelompok Kerja
  division?: string; // Pilihan Divisi
  avatar?: string;
  username?: string;
  password?: string;
}

export interface FeedProduct {
  id: string;
  name: string;
  type: string; // e.g. "Pelet Apung", "Pelet Tenggelam", "Pakan Starter"
  proteinContent: string; // e.g. "28-30%", "32-35%"
  size: string; // e.g. "1 mm", "2 mm", "3 mm"
  stock: number; // kg
  pricePerKg: number; // Rupiah per kg
  image: string;
  description: string;
}

export interface FeedOrder {
  id: string;
  customerName: string;
  customerPhone: string;
  customerAddress?: string;
  feedId: string;
  feedName: string;
  proteinPercentage?: string;
  quantityKg: number;
  totalPrice: number;
  status: OrderStatus;
  createdAt: string;
  paymentMethod: string;
  receiptNumber: string;
  notes?: string;
  recipientName?: string;
}

export interface GroupWaterRecord {
  id: string;
  groupName: string;
  location: string;
  coordinates?: string;
  photoUrl?: string;
  commodity: string;
  ph: number;
  temperature: number;
  dissolvedOxygen: number;
  salinity: number;
  ammonia?: number;
  nitrite?: number;
  nitrate?: number;
  waterColor?: string;
  notes?: string;
  status: 'Normal' | 'Peringatan' | 'Bahaya';
  checkedBy: string;
  createdAt: string;
  recommendation?: {
    advisorName: string;
    advice: string;
    date: string;
  };
}

export interface FixedAsset {
  id: string;
  code: string;
  name: string;
  category: 'Tanah & Bangunan' | 'Peralatan & Mesin' | 'Kolam & Sarana' | 'Kendaraan Dinas' | 'Lainnya';
  acquisitionDate: string;
  acquisitionCost: number;
  condition: 'Baik' | 'Rusak Ringan' | 'Rusak Berat';
  location: string;
  depreciationYears: number;
  accumulatedDepreciation: number;
  description?: string;
}

export type BudidayaItemType = 
  | 'benih' 
  | 'induk' 
  | 'pakan buatan' 
  | 'pakan alami' 
  | 'pakan pabrikan' 
  | 'obat-obatan' 
  | 'vitamin' 
  | 'Jasa' 
  | 'harga jual' 
  | 'lain-lain';

export interface BudidayaCycle {
  id: string;
  name: string;
  commodity: string;
  startDate: string;
  endDate?: string;
  status: 'Aktif' | 'Selesai';
  notes?: string;
}

export interface BudidayaTransaction {
  id: string;
  cycleId: string; // References BudidayaCycle
  date: string;
  itemType: BudidayaItemType;
  itemName: string;
  volume: number;
  unit: string;
  unitPrice: number;
  totalPrice: number; // Volume * UnitPrice
  notes?: string;
  technicianName?: string; // Nama teknisi yang input data utama
  verifiedByPokja?: string; // Nama Ketua Pokja Verifikasi
  pokjaStatus?: 'Pending' | 'Terverifikasi' | 'Ditolak';
  acknowledgedByKasubbag?: string; // Nama Kasubbag TU Mengetahui
  kasubbagStatus?: 'Pending' | 'Diketahui' | 'Ditolak';
  approvedByKepalaUPTD?: string; // Nama Kepala UPTD Disetujui
  kepalaStatus?: 'Pending' | 'Disetujui' | 'Ditolak';
}

export type SecretariatDocType = 'Surat Masuk' | 'Surat Keluar' | 'Nota Dinas' | 'Surat Tugas' | 'Surat Undangan' | 'Surat Ijin' | 'Surat Pesanan';

export interface SecretariatRecord {
  id: string;
  docType: SecretariatDocType;
  docNumber: string;
  docDate: string;
  senderOrRecipient: string; // Asal atau Tujuan Surat
  subject: string; // Perihal / Ringkasan Isi
  recapMonth: string; // e.g. "2026-07" for monthly recap grouping
  attachmentName?: string; // Filename of uploaded file/word data
  attachmentSize?: string;
  attachmentDataUrl?: string; // Base64 or mock file url
  createdAt: string;
}

export interface SecretariatRecap {
  id: string;
  month: string; // e.g. "2026-07"
  fileName: string;
  fileSize: string;
  uploadedAt: string;
  notes?: string;
  fileDataUrl?: string;
}

export interface PakanAlamiRecord {
  id: string;
  jenisPakan: string; // Skeletonema, cacing sutera, chlorela, rotifera, artemia, dll
  jadwalPemberian: string; // Jadwal pemberian pakan alami
  takaranPerLiter: string; // Takaran pakan alami (per liter)
  bahanUtama: string; // Bahan Utama Pembentuk Pakan Alami
  kulturMasal: string; // Kultur Masal Pakan Alami
  tanggalPencatatan: string; // Tanggal input/pencatatan
  catatan?: string;
  createdAt: string;
}

export interface PakanBuatanRecord {
  id: string;
  jenisPakan: string; // Udang Vaname, Udang Windu, Bandeng, Ikan tawar, dll
  jadwalPemberian: string; // Jadwal pemberian pakan buatan
  takaranPakan: string; // Takaran pakan buatan (dengan satuan mg, gr, kg)
  bahanUtama: string; // Bahan Utama Pakan Buatan
  tanggalPencatatan: string; // Tanggal input/pencatatan
  catatan?: string;
  createdAt: string;
}

export interface SpjSubKegiatanRecord {
  id: string;
  kodeSubKegiatan: string; // e.g. "1.02.02.2.01.0003"
  namaSubKegiatan: string; // e.g. "Penyediaan Benih dan Induk Ikan Air Tawar/Payau/Laut"
  kodeRekening: string; // e.g. "5.1.02.01.01.0024"
  namaRekening: string; // e.g. "Belanja Bahan Pakan Ikan & Suplemen"
  nomorSpj: string; // e.g. "SPJ/001/BBKI/2026"
  tanggalSpj: string; // e.g. "2026-08-01"
  pptkName: string; // Pejabat Pelaksana Teknis Kegiatan
  bendaharaName: string; // Bendahara Pengeluaran Pembantu
  penerimaName: string; // Penerima / Penyedia / Pihak Ketiga
  uraianBelanja: string; // Keperluan belanja SPJ
  nominalRp: number; // Jumlah total nominal SPJ
  paguSubKegiatan: number; // Total Pagu Anggaran Sub-Kegiatan
  bulan: string; // e.g. "2026-08"
  statusSpj: 'Verifikasi PPTK' | 'Lengkap' | 'Belum Lengkap' | 'Disetujui PA';
  buktiUrl?: string; // Nama berkas / bukti kuitansi
  catatan?: string;
  createdAt: string;
}

export type SopCategory = 'Pembenihan' | 'Pembesaran' | 'Pembuatan Pakan Mandiri';

export interface SopRecord {
  id: string;
  category: SopCategory; // 'Pembenihan' | 'Pembesaran' | 'Pembuatan Pakan Mandiri'
  title: string; // Judul SOP (misal "SOP Seleksi Induk & Pemijahan Ikan Nila Merah")
  commodityOrType?: string; // Komoditas / Jenis Spesifik
  targetStage?: string; // Lokasi / Unit Kerja
  standardProcedure: string; // Langkah-langkah Prosedur Operasional Standar
  parameterStandards?: string; // Standar Kriteria / Parameter
  safetyNotes?: string; // Catatan K3 & Sanitasi Lingkungan
  revisedDate: string; // Tanggal Berlaku / Efektif SOP
  preparedBy: string; // Penanggung Jawab / Teknisi Penyusun
  approvedBy?: string; // Pejabat Yang Menyetujui
  attachmentUrl?: string;
  createdAt: string;
}





