/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { FishSeed, SeedOrder, OrderStatus, FeedProduct, FeedOrder } from '../types';
import { SignaturePad } from './SignaturePad';
import {
  ShoppingBag,
  Plus,
  Edit2,
  Trash2,
  Search,
  Filter,
  Printer,
  ChevronDown,
  X,
  PlusCircle,
  TrendingDown,
  CheckCircle2,
  AlertCircle,
  Wheat,
  Sparkles,
  Package,
  ShoppingCart,
  Truck,
  Lock,
  Fish,
  Waves,
  Camera,
  UploadCloud,
  FileText,
  CheckSquare
} from 'lucide-react';


interface SizeOption {
  size: string;
  price: number;
}

const SEED_SIZE_OPTIONS: Record<string, SizeOption[]> = {
  'seed-1': [
    { size: '2-3 cm', price: 250 },
    { size: '3-5 cm', price: 350 },
    { size: '5-7 cm', price: 500 },
    { size: '7-9 cm', price: 750 },
  ],
  'seed-2': [
    { size: '2-3 cm', price: 800 },
    { size: '4-6 cm', price: 1200 },
    { size: '6-8 cm', price: 1800 },
    { size: '8-10 cm', price: 2500 },
  ],
  'seed-3': [
    { size: '1-2 inch', price: 400 },
    { size: '2-3 inch', price: 600 },
    { size: '3-4 inch', price: 850 },
    { size: '4-5 inch', price: 1200 },
  ],
  'seed-4': [
    { size: '3-4 cm', price: 90 },
    { size: '5-7 cm', price: 150 },
    { size: '7-9 cm', price: 220 },
    { size: '9-12 cm', price: 320 },
  ],
  'seed-5': [
    { size: '1-2 cm (Nener)', price: 150 },
    { size: '3-4 cm', price: 250 },
    { size: '5-6 cm', price: 400 },
  ],
  'seed-py1': [
    { size: 'Crablet (1-2 cm)', price: 1500 },
    { size: 'Crablet (2-3 cm)', price: 2500 },
    { size: 'Kepiting Muda (50-100 gram)', price: 8000 },
  ],
  'seed-py2': [
    { size: '3-4 cm', price: 1200 },
    { size: '5-7 cm', price: 1800 },
    { size: '8-10 cm', price: 3000 },
  ],
  'seed-v1': [
    { size: 'PL-10', price: 45 },
    { size: 'PL-12', price: 50 },
    { size: 'PL-15', price: 60 },
    { size: 'PL-20', price: 75 },
  ],
  'seed-v2': [
    { size: 'PL-10', price: 45 },
    { size: 'PL-12', price: 50 },
    { size: 'PL-15', price: 60 },
    { size: 'PL-20', price: 75 },
  ],
  'seed-c1': [
    { size: '4-5 ekor / kg', price: 30000 },
    { size: '3-4 ekor / kg', price: 32000 },
    { size: '2-3 ekor / kg', price: 35000 },
  ],
  'seed-c2': [
    { size: '2-3 ekor / kg', price: 22000 },
    { size: '1-2 ekor / kg', price: 24000 },
    { size: 'Super (> 1 kg / ekor)', price: 28000 },
  ],
  'seed-c3': [
    { size: '8-10 ekor / kg', price: 18000 },
    { size: '6-8 ekor / kg', price: 20000 },
    { size: '4-6 ekor / kg', price: 22000 },
  ]
};

export const PenyediaanBenihView: React.FC = () => {
  const {
    currentUser,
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
    employees,
    uptdLogoUrl
  } = useApp();

  // Active Category Switcher: 'benih' (Benih Ikan), 'payau' (Benih Payau), 'vaname' (Katalog Udang Vaname), 'konsumsi' (Katalog Ikan Konsumsi), or 'pakan' (Pakan Mandiri)
  const [activeCategory, setActiveCategory] = useState<'benih' | 'payau' | 'vaname' | 'konsumsi' | 'pakan'>('benih');

  // Search/Filters states - Seed
  const [searchSeed, setSearchSeed] = useState('');
  const [searchOrder, setSearchOrder] = useState('');
  const [filterOrderStatus, setFilterOrderStatus] = useState<string>('Semua');
  const [sortOrder, setSortOrder] = useState<'baru' | 'lama'>('baru');

  // Search/Filters states - Feed (Pakan)
  const [searchFeed, setSearchFeed] = useState('');
  const [searchFeedOrder, setSearchFeedOrder] = useState('');
  const [filterFeedOrderStatus, setFilterFeedOrderStatus] = useState<string>('Semua');
  const [sortFeedOrder, setSortFeedOrder] = useState<'baru' | 'lama'>('baru');

  // Modals state - Seed
  const [showSeedModal, setShowSeedModal] = useState(false);
  const [editingSeed, setEditingSeed] = useState<FishSeed | null>(null);

  const [showOrderModal, setShowOrderModal] = useState(false);
  const [selectedSeedForOrder, setSelectedSeedForOrder] = useState<FishSeed | null>(null);

  const [showReceiptModal, setShowReceiptModal] = useState(false);
  const [selectedOrderForReceipt, setSelectedOrderForReceipt] = useState<SeedOrder | null>(null);

  const [showSuratPesananModal, setShowSuratPesananModal] = useState(false);
  const [selectedOrderForSurat, setSelectedOrderForSurat] = useState<SeedOrder | null>(null);

  const [showNotaModal, setShowNotaModal] = useState(false);
  const [selectedOrderForNota, setSelectedOrderForNota] = useState<SeedOrder | null>(null);

  // Modals state - Feed (Pakan)
  const [showFeedModal, setShowFeedModal] = useState(false);
  const [editingFeed, setEditingFeed] = useState<FeedProduct | null>(null);

  const [showFeedOrderModal, setShowFeedOrderModal] = useState(false);
  const [selectedFeedForOrder, setSelectedFeedForOrder] = useState<FeedProduct | null>(null);

  const [showFeedReceiptModal, setShowFeedReceiptModal] = useState(false);
  const [selectedFeedOrderForReceipt, setSelectedFeedOrderForReceipt] = useState<FeedOrder | null>(null);

  // Form states - Seed
  const [seedName, setSeedName] = useState('');
  const [seedScientific, setSeedScientific] = useState('');
  const [seedSize, setSeedSize] = useState('');
  const [seedStock, setSeedStock] = useState(1000);
  const [seedPrice, setSeedPrice] = useState(200);
  const [seedPriceMin, setSeedPriceMin] = useState(200);
  const [seedPriceMax, setSeedPriceMax] = useState(300);
  const [seedDesc, setSeedDesc] = useState('');
  const [seedImg, setSeedImg] = useState('');
  const [seedCategory, setSeedCategory] = useState<'benih' | 'payau' | 'vaname' | 'konsumsi'>('benih');

  // Form states - Feed (Pakan)
  const [feedName, setFeedName] = useState('');
  const [feedType, setFeedType] = useState('Pelet Apung');
  const [feedProtein, setFeedProtein] = useState('28-30%');
  const [feedSize, setFeedSize] = useState('2 mm');
  const [feedStock, setFeedStock] = useState(500);
  const [feedPrice, setFeedPrice] = useState(8000);
  const [feedDesc, setFeedDesc] = useState('');
  const [feedImg, setFeedImg] = useState('');

  // Form states - Order (Publik/Staf order entry) - Seed
  const [custName, setCustName] = useState('');
  const [custPhone, setCustPhone] = useState('');
  const [custAddress, setCustAddress] = useState('');
  const [orderQty, setOrderQty] = useState(1000);
  const [payMethod, setPayMethod] = useState('Transfer Bank Mandiri');
  const [orderNotes, setOrderNotes] = useState('');
  const [orderDate, setOrderDate] = useState('');
  const [orderSize, setOrderSize] = useState('');
  const [selectedUnitPrice, setSelectedUnitPrice] = useState<number>(0);
  const [isCustomPrice, setIsCustomPrice] = useState(false);
  const [recipientName, setRecipientName] = useState('');
  const [isValidatedByStaff, setIsValidatedByStaff] = useState(false);
  const [staffValidatorName, setStaffValidatorName] = useState('');

  const getCurrentUnitPrice = () => {
    if (!selectedSeedForOrder) return 0;
    const options = SEED_SIZE_OPTIONS[selectedSeedForOrder.id];
    if (options) {
      const match = options.find(opt => opt.size === orderSize);
      if (match) return match.price;
    }
    return selectedSeedForOrder.priceMin || selectedSeedForOrder.pricePerUnit;
  };

  const getUnitPriceOptions = () => {
    if (!selectedSeedForOrder) return [];
    const optionsSet = new Set<number>();
    
    // 1. Add size option price if available
    const sizeOptions = SEED_SIZE_OPTIONS[selectedSeedForOrder.id];
    if (sizeOptions) {
      const match = sizeOptions.find(opt => opt.size === orderSize);
      if (match) {
        optionsSet.add(match.price);
      }
    }
    
    // 2. Add base price/pricePerUnit
    if (selectedSeedForOrder.pricePerUnit) {
      optionsSet.add(selectedSeedForOrder.pricePerUnit);
    }
    
    // 3. Add range options if priceMin and priceMax are defined
    const pMin = selectedSeedForOrder.priceMin;
    const pMax = selectedSeedForOrder.priceMax;
    
    if (pMin && pMax) {
      optionsSet.add(pMin);
      optionsSet.add(pMax);
      
      const diff = pMax - pMin;
      if (diff > 0) {
        let step = 50;
        if (diff <= 100) {
          step = 10;
        } else if (diff <= 500) {
          step = 50;
        } else if (diff <= 2000) {
          step = 100;
        } else if (diff <= 10000) {
          step = 500;
        } else {
          step = 1000;
        }
        
        for (let p = Math.ceil(pMin / step) * step; p < pMax; p += step) {
          if (p > pMin) {
            optionsSet.add(p);
          }
        }
      }
    }
    
    return Array.from(optionsSet).sort((a, b) => a - b);
  };

  // Form states - Order (Publik/Staf order entry) - Feed (Pakan)
  const [feedCustName, setFeedCustName] = useState('');
  const [feedCustPhone, setFeedCustPhone] = useState('');
  const [feedCustAddress, setFeedCustAddress] = useState('');
  const [feedOrderQty, setFeedOrderQty] = useState(50);
  const [feedProteinPercentage, setFeedProteinPercentage] = useState('');
  const [feedPayMethod, setFeedPayMethod] = useState('Transfer Bank Mandiri');
  const [feedOrderNotes, setFeedOrderNotes] = useState('');
  const [feedRecipientName, setFeedRecipientName] = useState('');

  // Form states - Edit Order Status - Seed
  const [editingOrder, setEditingOrder] = useState<SeedOrder | null>(null);
  const [showEditOrderModal, setShowEditOrderModal] = useState(false);
  const [orderStatusField, setOrderStatusField] = useState<OrderStatus>('Menunggu Pembayaran');
  const [orderReceiptNumberField, setOrderReceiptNumberField] = useState('');

  // Form states - Full Edit Seed Order
  const [fullEditingOrder, setFullEditingOrder] = useState<SeedOrder | null>(null);
  const [showFullEditOrderModal, setShowFullEditOrderModal] = useState(false);
  const [editOrderReceiptNumber, setEditOrderReceiptNumber] = useState('');
  const [editOrderDate, setEditOrderDate] = useState('');
  const [editOrderCustomerName, setEditOrderCustomerName] = useState('');
  const [editOrderRecipientName, setEditOrderRecipientName] = useState('');
  const [editOrderCustomerPhone, setEditOrderCustomerPhone] = useState('');
  const [editOrderCustomerAddress, setEditOrderCustomerAddress] = useState('');
  const [editOrderSeedId, setEditOrderSeedId] = useState('');
  const [editOrderSize, setEditOrderSize] = useState('');
  const [editOrderQty, setEditOrderQty] = useState<number>(100);
  const [editOrderUnitPrice, setEditOrderUnitPrice] = useState<number>(0);
  const [editOrderPayMethod, setEditOrderPayMethod] = useState('Transfer Bank Mandiri');
  const [editOrderStatus, setEditOrderStatus] = useState<OrderStatus>('Menunggu Pembayaran');
  const [editOrderNotes, setEditOrderNotes] = useState('');
  const [editOrderValidated, setEditOrderValidated] = useState(false);
  const [editOrderValidatorName, setEditOrderValidatorName] = useState('');

  // Form states - Edit Nota Pesanan Signatories (Mengetahui & Menyetujui)
  const DEFAULT_NOTA_MENGETAHUI = {
    label: 'Mengetahui,',
    title: 'Kasubbag Tata Usaha UPTD BBKI',
    name: 'Rieke Kesuma Dewi, S.Pi.',
    nip: 'NIP. 198201172009062001',
  };
  const DEFAULT_NOTA_MENYETUJUI = {
    label: 'Menyetujui,',
    title: 'Kepala UPTD. BBKI Kotabaru,',
    name: 'Susi Aengraini, S.Pi, M.Pi',
    nip: 'NIP. 19760504 201101 2 003',
  };
  const [isEditingNotaSignatories, setIsEditingNotaSignatories] = useState(false);
  const [notaMengetahuiLabel, setNotaMengetahuiLabel] = useState(DEFAULT_NOTA_MENGETAHUI.label);
  const [notaMengetahuiTitle, setNotaMengetahuiTitle] = useState(DEFAULT_NOTA_MENGETAHUI.title);
  const [notaMengetahuiName, setNotaMengetahuiName] = useState(DEFAULT_NOTA_MENGETAHUI.name);
  const [notaMengetahuiNip, setNotaMengetahuiNip] = useState(DEFAULT_NOTA_MENGETAHUI.nip);
  const [notaMengetahuiSignature, setNotaMengetahuiSignature] = useState('');
  const [notaMenyetujuiLabel, setNotaMenyetujuiLabel] = useState(DEFAULT_NOTA_MENYETUJUI.label);
  const [notaMenyetujuiTitle, setNotaMenyetujuiTitle] = useState(DEFAULT_NOTA_MENYETUJUI.title);
  const [notaMenyetujuiName, setNotaMenyetujuiName] = useState(DEFAULT_NOTA_MENYETUJUI.name);
  const [notaMenyetujuiNip, setNotaMenyetujuiNip] = useState(DEFAULT_NOTA_MENYETUJUI.nip);
  const [notaMenyetujuiSignature, setNotaMenyetujuiSignature] = useState('');

  // Form states - Edit Order Status - Feed (Pakan)
  const [editingFeedOrder, setEditingFeedOrder] = useState<FeedOrder | null>(null);
  const [showEditFeedOrderModal, setShowEditFeedOrderModal] = useState(false);
  const [feedOrderStatusField, setFeedOrderStatusField] = useState<OrderStatus>('Menunggu Pembayaran');

  // States for Quick Stock Update (Fitur Tambah Stok Sesuai Divisi Karyawan)
  const [showQuickStockModal, setShowQuickStockModal] = useState(false);
  const [quickStockType, setQuickStockType] = useState<'seed' | 'feed'>('seed');
  const [selectedItemForQuickStock, setSelectedItemForQuickStock] = useState<any>(null);
  const [quickStockAmount, setQuickStockAmount] = useState<number>(100);
  const [quickStockNotes, setQuickStockNotes] = useState<string>('');
  const [quickStockAction, setQuickStockAction] = useState<'tambah' | 'kurang' | 'set'>('tambah');

  // Drag and drop states for file upload
  const [isSeedDragOver, setIsSeedDragOver] = useState(false);
  const [isFeedDragOver, setIsFeedDragOver] = useState(false);

  const handleSeedFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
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
      reader.onloadend = () => {
        setSeedImg(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSeedDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsSeedDragOver(true);
  };

  const handleSeedDragLeave = () => {
    setIsSeedDragOver(false);
  };

  const handleSeedDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsSeedDragOver(false);
    const file = e.dataTransfer.files?.[0];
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
      reader.onloadend = () => {
        setSeedImg(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleFeedFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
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
      reader.onloadend = () => {
        setFeedImg(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleFeedDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsFeedDragOver(true);
  };

  const handleFeedDragLeave = () => {
    setIsFeedDragOver(false);
  };

  const handleFeedDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsFeedDragOver(false);
    const file = e.dataTransfer.files?.[0];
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
      reader.onloadend = () => {
        setFeedImg(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Helper to map seed name to division
  const getSeedDivision = (seedName: string): string => {
    const lower = seedName.toLowerCase();
    if (lower.includes('bandeng')) return 'Divisi Pembenihan Bandeng';
    if (lower.includes('udang') || lower.includes('windu') || lower.includes('vaname')) return 'Divisi Pembenihan Udang Windu';
    return 'Divisi Pembenihan Tawar'; // default freshwater
  };

  // Dynamic header based on active category
  const getCatalogHeader = () => {
    switch (activeCategory) {
      case 'payau':
        return {
          title: 'Katalog Benih Air Payau',
          subtitle: 'Penyediaan benih bandeng, kepiting bakau, dan komoditas air payau berkualitas tinggi',
          icon: <Waves className="h-5.5 w-5.5 text-teal-600" />,
          searchPlaceholder: 'Cari benih air payau...',
          addBtnText: 'Tambah Benih Air Payau',
          unit: 'ekor',
          ordersTitle: 'Daftar Pesanan Benih Payau Masuk',
          ordersSubtitle: 'Manajemen pesanan benih air payau (bandeng, kepiting bakau, kakap putih), verifikasi & serah terima',
          ordersEmptyText: 'Belum ada transaksi pemesanan untuk Katalog Benih Payau.',
          itemColHeader: 'Komoditas Payau',
          sizeColHeader: 'Ukuran / Size'
        };
      case 'vaname':
        return {
          title: 'Katalog Udang Vaname Unggul',
          subtitle: 'Penyediaan post larva (PL) Udang Vaname berkualitas ekspor bersertifikat bebas patogen (SPF)',
          icon: <Waves className="h-5.5 w-5.5 text-cyan-500" />,
          searchPlaceholder: 'Cari udang vaname...',
          addBtnText: 'Tambah Udang Vaname',
          unit: 'kg',
          ordersTitle: 'Daftar Pesanan Udang Vaname Masuk',
          ordersSubtitle: 'Manajemen pesanan udang vaname, verifikasi bukti bayar, dan status pengiriman',
          ordersEmptyText: 'Belum ada transaksi pemesanan untuk Katalog Udang Vaname.',
          itemColHeader: 'Jenis Udang Vaname',
          sizeColHeader: 'Ukuran PL / Size'
        };
      case 'konsumsi':
        return {
          title: 'Katalog Ikan Konsumsi Segar',
          subtitle: 'Hasil panen segar dari kolam UPTD, siap konsumsi untuk ketahanan pangan harian masyarakat',
          icon: <Fish className="h-5.5 w-5.5 text-teal-500" />,
          searchPlaceholder: 'Cari ikan konsumsi...',
          addBtnText: 'Tambah Ikan Konsumsi',
          unit: 'kg',
          ordersTitle: 'Daftar Pesanan Ikan Konsumsi Masuk',
          ordersSubtitle: 'Manajemen pesanan ikan konsumsi segar hasil panen kolam UPTD dan status serah terima',
          ordersEmptyText: 'Belum ada transaksi pemesanan untuk Katalog Ikan Konsumsi.',
          itemColHeader: 'Jenis Ikan Konsumsi',
          sizeColHeader: 'Size (Ekor / Kg)'
        };
      default:
        return {
          title: 'Katalog Benih Ikan Tersedia',
          subtitle: 'Penyediaan bibit ikan berkualitas tinggi, bersertifikat unggul dari Balai Benih',
          icon: <ShoppingBag className="h-5.5 w-5.5 text-blue-600" />,
          searchPlaceholder: 'Cari benih ikan...',
          addBtnText: 'Tambah Benih Ikan',
          unit: 'ekor',
          ordersTitle: 'Daftar Pesanan Benih Ikan Masuk',
          ordersSubtitle: 'Manajemen pesanan online benih ikan air tawar, verifikasi bukti bayar, dan status serah terima',
          ordersEmptyText: 'Belum ada transaksi pemesanan untuk Katalog Benih Ikan.',
          itemColHeader: 'Nama Komoditas',
          sizeColHeader: 'Ukuran / Size'
        };
    }
  };

  const catalogMeta = getCatalogHeader();

  const getLoggedInEmployee = () => {
    return employees.find(e => e.id === currentUser.id || e.email === currentUser.email);
  };

  const canUpdateStock = (productType: 'seed' | 'feed', productName: string): boolean => {
    if (currentUser.role === 'Kepala UPTD' || currentUser.role === 'Kasubbag TU' || currentUser.role === 'Bendahara') {
      return true;
    }
    const loggedInEmployee = getLoggedInEmployee();
    if (!loggedInEmployee) return false;
    
    // Special authorization for Pakan Mandiri editing by specific employees
    if (productType === 'feed') {
      const allowedFeedEmployees = [
        'Rahmat Fajriannoor',
        'Muhammad Fatahul Karim',
        'Firman, S.Pi',
        'Arjun',
        'Muhammad Reza Ramadan'
      ];
      if (allowedFeedEmployees.includes(loggedInEmployee.name)) {
        return true;
      }
    }

    // Special authorization for Udang Vaname editing by specific employees
    if (productType === 'seed') {
      const lowerName = productName.toLowerCase();
      const isVaname = lowerName.includes('vaname') || lowerName.includes('udang');
      if (isVaname) {
        const allowedVanameEmployees = [
          'Rahmat Fajriannoor',
          'Rahmat fajriannoor',
          'Ahmad Syamsul Suriadi, S.Pi',
          'Dessy Ramadhana, S.Pi',
          'Hamdani, S.Pi'
        ];
        if (allowedVanameEmployees.includes(loggedInEmployee.name)) {
          return true;
        }
      }
    }

    const userDivision = loggedInEmployee.division;
    if (!userDivision) return false;

    if (productType === 'feed') {
      return userDivision === 'Divisi Pakan Alami & Buatan';
    } else {
      const itemDivision = getSeedDivision(productName);
      return userDivision === itemDivision;
    }
  };

  const canEditSeedCategory = (category: string): boolean => {
    if (currentUser.role === 'Kepala UPTD' || currentUser.role === 'Kasubbag TU' || currentUser.role === 'Bendahara') {
      return true;
    }
    const loggedInEmployee = getLoggedInEmployee();
    if (!loggedInEmployee) return false;

    if (category === 'vaname') {
      const allowedVanameEmployees = [
        'Rahmat Fajriannoor',
        'Rahmat fajriannoor',
        'Ahmad Syamsul Suriadi, S.Pi',
        'Dessy Ramadhana, S.Pi',
        'Hamdani, S.Pi'
      ];
      if (allowedVanameEmployees.includes(loggedInEmployee.name)) {
        return true;
      }
    }

    return isStaffOrAdmin;
  };

  const canEditFeed = (): boolean => {
    if (currentUser.role === 'Kepala UPTD' || currentUser.role === 'Kasubbag TU' || currentUser.role === 'Bendahara') {
      return true;
    }
    const loggedInEmployee = getLoggedInEmployee();
    if (!loggedInEmployee) return false;
    
    const allowedFeedEmployees = [
      'Rahmat Fajriannoor',
      'Muhammad Fatahul Karim',
      'Firman, S.Pi',
      'Arjun',
      'Muhammad Reza Ramadan'
    ];
    if (allowedFeedEmployees.includes(loggedInEmployee.name)) {
      return true;
    }
    
    return (currentUser.role === 'Staf' || currentUser.role === 'Teknisi') && loggedInEmployee.division === 'Divisi Pakan Alami & Buatan';
  };

  const handleOpenQuickStock = (type: 'seed' | 'feed', item: any) => {
    setQuickStockType(type);
    setSelectedItemForQuickStock(item);
    setQuickStockAction('tambah');
    setQuickStockAmount(type === 'seed' ? 5000 : 100);
    setQuickStockNotes('Update stok divisi harian');
    setShowQuickStockModal(true);
  };

  const handleSaveQuickStock = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItemForQuickStock || quickStockAmount < 0) return;

    let newStock = Number(selectedItemForQuickStock.stock);
    if (quickStockAction === 'tambah') {
      newStock += Number(quickStockAmount);
    } else if (quickStockAction === 'kurang') {
      newStock = Math.max(0, newStock - Number(quickStockAmount));
    } else if (quickStockAction === 'set') {
      newStock = Number(quickStockAmount);
    }

    if (quickStockType === 'seed') {
      const updatedSeed = {
        ...selectedItemForQuickStock,
        stock: newStock
      };
      updateSeed(updatedSeed);
    } else {
      const updatedFeed = {
        ...selectedItemForQuickStock,
        stock: newStock
      };
      updateFeedProduct(updatedFeed);
    }

    setShowQuickStockModal(false);
  };

  // Handlers - Seed Catalog
  const handleOpenSeedModal = (seed: FishSeed | null = null) => {
    if (seed) {
      setEditingSeed(seed);
      setSeedName(seed.name);
      setSeedScientific(seed.scientificName);
      setSeedSize(seed.size);
      setSeedStock(seed.stock);
      setSeedPrice(seed.pricePerUnit);
      setSeedPriceMin(seed.priceMin || seed.pricePerUnit);
      setSeedPriceMax(seed.priceMax || seed.pricePerUnit);
      setSeedDesc(seed.description);
      setSeedImg(seed.image);
      setSeedCategory(seed.category || 'benih');
    } else {
      setEditingSeed(null);
      setSeedName('');
      setSeedScientific('');
      setSeedSize('3-5 cm');
      setSeedStock(10000);
      setSeedPrice(300);
      setSeedPriceMin(300);
      setSeedPriceMax(500);
      setSeedDesc('');
      setSeedImg('https://images.unsplash.com/photo-1522069169874-c58ec4b76be5?w=500&auto=format&fit=crop&q=60');
      setSeedCategory(activeCategory === 'pakan' ? 'benih' : activeCategory);
    }
    setShowSeedModal(true);
  };

  const handleSaveSeed = (e: React.FormEvent) => {
    e.preventDefault();
    if (!seedName || !seedSize || seedStock < 0 || seedPriceMin <= 0 || seedPriceMax <= 0) return;

    const seedData = {
      name: seedName,
      scientificName: seedScientific || 'Cichlidae',
      size: seedSize,
      stock: Number(seedStock),
      pricePerUnit: Number(seedPriceMin), // represent as priceMin as fallback
      priceMin: Number(seedPriceMin),
      priceMax: Number(seedPriceMax),
      description: seedDesc,
      image: seedImg || 'https://images.unsplash.com/photo-1522069169874-c58ec4b76be5?w=500&auto=format&fit=crop&q=60',
      category: seedCategory
    };

    if (editingSeed) {
      updateSeed({ ...seedData, id: editingSeed.id });
    } else {
      addSeed(seedData);
    }
    setShowSeedModal(false);
  };

  // Handlers - Seed Order Form
  const handleOpenOrderModal = (seed: FishSeed) => {
    setSelectedSeedForOrder(seed);
    setCustName(currentUser.role === 'Publik' ? currentUser.name : '');
    setCustPhone(currentUser.role === 'Publik' ? currentUser.phone || '' : '');
    setCustAddress('');
    setOrderQty(1000);
    setPayMethod('Transfer Bank Mandiri');
    setOrderNotes('');
    setOrderDate(new Date().toISOString().slice(0, 10));
    setOrderSize(seed.size);
    setRecipientName(currentUser.role === 'Publik' ? currentUser.name : '');
    
    // Set initial unit price
    const options = SEED_SIZE_OPTIONS[seed.id];
    let initialPrice = seed.priceMin || seed.pricePerUnit || 0;
    if (options) {
      const match = options.find(opt => opt.size === seed.size);
      if (match) initialPrice = match.price;
    }
    setSelectedUnitPrice(initialPrice);
    setIsCustomPrice(false);
    
    const isStaff = ['Kepala UPTD', 'Kasubbag TU', 'Staf', 'Bendahara'].includes(currentUser.role);
    setIsValidatedByStaff(isStaff);
    setStaffValidatorName(isStaff ? currentUser.name : '');
    
    setShowOrderModal(true);
  };

  const handleCreateOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSeedForOrder || !custName || !custPhone || orderQty <= 0) return;

    if (orderQty > selectedSeedForOrder.stock) {
      alert(`Stok tidak mencukupi! Stok tersedia hanya ${selectedSeedForOrder.stock} ekor.`);
      return;
    }

    const unitPrice = selectedUnitPrice || getCurrentUnitPrice();

    addOrder({
      customerName: custName,
      customerPhone: custPhone,
      customerAddress: custAddress,
      seedId: selectedSeedForOrder.id,
      seedName: selectedSeedForOrder.name,
      quantity: Number(orderQty),
      totalPrice: unitPrice * Number(orderQty),
      status: currentUser.role === 'Publik' ? 'Menunggu Pembayaran' : 'Siap Diambil',
      paymentMethod: payMethod,
      notes: orderNotes,
      orderDate: orderDate,
      orderSize: orderSize,
      recipientName: recipientName || custName,
      isValidatedByStaff: isValidatedByStaff,
      staffValidatorName: isValidatedByStaff ? (staffValidatorName || currentUser.name || 'Ahmad Fauzi, A.Md') : undefined
    });

    setShowOrderModal(false);
  };

  // Handlers - Edit Order Status
  const handleOpenEditOrder = (order: SeedOrder) => {
    setEditingOrder(order);
    setOrderReceiptNumberField(order.receiptNumber);
    setOrderStatusField(order.status);
    setIsValidatedByStaff(!!order.isValidatedByStaff);
    setStaffValidatorName(order.staffValidatorName || currentUser.name || 'Ahmad Fauzi, A.Md');
    setShowEditOrderModal(true);
  };

  const handleSaveOrderStatus = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingOrder) return;
    const trimmedReceipt = orderReceiptNumberField.trim() || editingOrder.receiptNumber;
    updateOrder({
      ...editingOrder,
      receiptNumber: trimmedReceipt,
      status: orderStatusField,
      isValidatedByStaff: isValidatedByStaff,
      staffValidatorName: isValidatedByStaff ? staffValidatorName : undefined
    });
    setShowEditOrderModal(false);
  };

  // Handlers - Full Edit Order (Daftar Pesanan Benih Masuk)
  const handleOpenFullEditOrder = (order: SeedOrder) => {
    setFullEditingOrder(order);
    setEditOrderReceiptNumber(order.receiptNumber || '');
    setEditOrderDate(order.orderDate || (order.createdAt ? order.createdAt.slice(0, 10) : new Date().toISOString().slice(0, 10)));
    setEditOrderCustomerName(order.customerName || '');
    setEditOrderRecipientName(order.recipientName || order.customerName || '');
    setEditOrderCustomerPhone(order.customerPhone || '');
    setEditOrderCustomerAddress(order.customerAddress || '');
    setEditOrderSeedId(order.seedId);
    setEditOrderSize(order.orderSize || '');
    setEditOrderQty(order.quantity || 1);
    setEditOrderUnitPrice(order.quantity > 0 ? Math.round(order.totalPrice / order.quantity) : 0);
    setEditOrderPayMethod(order.paymentMethod || 'Transfer Bank Mandiri');
    setEditOrderStatus(order.status);
    setEditOrderNotes(order.notes || '');
    setEditOrderValidated(!!order.isValidatedByStaff);
    setEditOrderValidatorName(order.staffValidatorName || currentUser.name || 'Ahmad Fauzi, A.Md');
    setShowFullEditOrderModal(true);
  };

  const handleSaveFullEditOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullEditingOrder) return;
    const trimmedReceipt = editOrderReceiptNumber.trim();
    const trimmedCustomer = editOrderCustomerName.trim();
    if (!trimmedReceipt || !trimmedCustomer || editOrderQty <= 0) return;

    const targetSeed = seeds.find(s => s.id === editOrderSeedId);
    if (targetSeed && editOrderStatus !== 'Dibatalkan') {
      const returnedQty = fullEditingOrder.seedId === targetSeed.id && fullEditingOrder.status !== 'Dibatalkan'
        ? fullEditingOrder.quantity
        : 0;
      const availableStock = targetSeed.stock + returnedQty;
      if (editOrderQty > availableStock) {
        alert(`Stok tidak mencukupi! Stok tersedia untuk ${targetSeed.name} hanya ${availableStock.toLocaleString('id-ID')}.`);
        return;
      }
    }

    updateOrder({
      ...fullEditingOrder,
      receiptNumber: trimmedReceipt,
      orderDate: editOrderDate,
      customerName: trimmedCustomer,
      recipientName: editOrderRecipientName.trim() || trimmedCustomer,
      customerPhone: editOrderCustomerPhone.trim(),
      customerAddress: editOrderCustomerAddress.trim(),
      seedId: targetSeed ? targetSeed.id : fullEditingOrder.seedId,
      seedName: targetSeed ? targetSeed.name : fullEditingOrder.seedName,
      orderSize: editOrderSize.trim(),
      quantity: Number(editOrderQty),
      totalPrice: Number(editOrderQty) * Number(editOrderUnitPrice),
      paymentMethod: editOrderPayMethod,
      status: editOrderStatus,
      notes: editOrderNotes.trim(),
      isValidatedByStaff: editOrderValidated,
      staffValidatorName: editOrderValidated ? (editOrderValidatorName.trim() || currentUser.name || 'Ahmad Fauzi, A.Md') : undefined,
    });
    setShowFullEditOrderModal(false);
  };

  // Handlers - Receipt
  const handleViewReceipt = (order: SeedOrder) => {
    setSelectedOrderForReceipt(order);
    setShowReceiptModal(true);
  };

  const handleViewSuratPesanan = (order: SeedOrder) => {
    setSelectedOrderForSurat(order);
    setShowSuratPesananModal(true);
  };

  const handleViewNota = (order: SeedOrder) => {
    setSelectedOrderForNota(order);
    setNotaMengetahuiLabel(order.notaMengetahuiLabel || DEFAULT_NOTA_MENGETAHUI.label);
    setNotaMengetahuiTitle(order.notaMengetahuiTitle || DEFAULT_NOTA_MENGETAHUI.title);
    setNotaMengetahuiName(order.notaMengetahuiName || DEFAULT_NOTA_MENGETAHUI.name);
    setNotaMengetahuiNip(order.notaMengetahuiNip ?? DEFAULT_NOTA_MENGETAHUI.nip);
    setNotaMengetahuiSignature(order.notaMengetahuiSignature || '');
    setNotaMenyetujuiLabel(order.notaMenyetujuiLabel || DEFAULT_NOTA_MENYETUJUI.label);
    setNotaMenyetujuiTitle(order.notaMenyetujuiTitle || DEFAULT_NOTA_MENYETUJUI.title);
    setNotaMenyetujuiName(order.notaMenyetujuiName || DEFAULT_NOTA_MENYETUJUI.name);
    setNotaMenyetujuiNip(order.notaMenyetujuiNip ?? DEFAULT_NOTA_MENYETUJUI.nip);
    setNotaMenyetujuiSignature(order.notaMenyetujuiSignature || '');
    setIsEditingNotaSignatories(false);
    setShowNotaModal(true);
  };

  const handleSaveNotaSignatories = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrderForNota) return;
    const updatedOrder: SeedOrder = {
      ...selectedOrderForNota,
      notaMengetahuiLabel: notaMengetahuiLabel.trim() || DEFAULT_NOTA_MENGETAHUI.label,
      notaMengetahuiTitle: notaMengetahuiTitle.trim() || DEFAULT_NOTA_MENGETAHUI.title,
      notaMengetahuiName: notaMengetahuiName.trim() || DEFAULT_NOTA_MENGETAHUI.name,
      notaMengetahuiNip: notaMengetahuiNip.trim(),
      notaMengetahuiSignature: notaMengetahuiSignature || '',
      notaMenyetujuiLabel: notaMenyetujuiLabel.trim() || DEFAULT_NOTA_MENYETUJUI.label,
      notaMenyetujuiTitle: notaMenyetujuiTitle.trim() || DEFAULT_NOTA_MENYETUJUI.title,
      notaMenyetujuiName: notaMenyetujuiName.trim() || DEFAULT_NOTA_MENYETUJUI.name,
      notaMenyetujuiNip: notaMenyetujuiNip.trim(),
      notaMenyetujuiSignature: notaMenyetujuiSignature || '',
    };
    updateOrder(updatedOrder);
    setSelectedOrderForNota(updatedOrder);
    setIsEditingNotaSignatories(false);
  };

  const handleResetNotaSignatories = () => {
    setNotaMengetahuiLabel(DEFAULT_NOTA_MENGETAHUI.label);
    setNotaMengetahuiTitle(DEFAULT_NOTA_MENGETAHUI.title);
    setNotaMengetahuiName(DEFAULT_NOTA_MENGETAHUI.name);
    setNotaMengetahuiNip(DEFAULT_NOTA_MENGETAHUI.nip);
    setNotaMengetahuiSignature('');
    setNotaMenyetujuiLabel(DEFAULT_NOTA_MENYETUJUI.label);
    setNotaMenyetujuiTitle(DEFAULT_NOTA_MENYETUJUI.title);
    setNotaMenyetujuiName(DEFAULT_NOTA_MENYETUJUI.name);
    setNotaMenyetujuiNip(DEFAULT_NOTA_MENYETUJUI.nip);
    setNotaMenyetujuiSignature('');
  };

  const handlePrintReceipt = () => {
    window.print();
  };

  // Handlers - Feed Catalog (Pakan Mandiri)
  const handleOpenFeedModal = (feed: FeedProduct | null = null) => {
    if (feed) {
      setEditingFeed(feed);
      setFeedName(feed.name);
      setFeedType(feed.type);
      setFeedProtein(feed.proteinContent);
      setFeedSize(feed.size);
      setFeedStock(feed.stock);
      setFeedPrice(feed.pricePerKg);
      setFeedDesc(feed.description);
      setFeedImg(feed.image);
    } else {
      setEditingFeed(null);
      setFeedName('');
      setFeedType('Pelet Apung');
      setFeedProtein('28-30%');
      setFeedSize('2 mm');
      setFeedStock(500);
      setFeedPrice(8000);
      setFeedDesc('');
      setFeedImg('https://images.unsplash.com/photo-1599599810769-bcde5a160d32?w=500&auto=format&fit=crop&q=60');
    }
    setShowFeedModal(true);
  };

  const handleSaveFeed = (e: React.FormEvent) => {
    e.preventDefault();
    if (!feedName || !feedType || feedStock < 0 || feedPrice <= 0) return;

    const feedData = {
      name: feedName,
      type: feedType,
      proteinContent: feedProtein,
      size: feedSize,
      stock: Number(feedStock),
      pricePerKg: Number(feedPrice),
      description: feedDesc,
      image: feedImg || 'https://images.unsplash.com/photo-1599599810769-bcde5a160d32?w=500&auto=format&fit=crop&q=60'
    };

    if (editingFeed) {
      updateFeedProduct({ ...feedData, id: editingFeed.id });
    } else {
      addFeedProduct(feedData);
    }
    setShowFeedModal(false);
  };

  // Handlers - Feed Order
  const handleOpenFeedOrderModal = (feed: FeedProduct) => {
    setSelectedFeedForOrder(feed);
    setFeedCustName(currentUser.role === 'Publik' ? currentUser.name : '');
    setFeedCustPhone(currentUser.role === 'Publik' ? currentUser.phone || '' : '');
    setFeedCustAddress('');
    setFeedOrderQty(50);
    setFeedProteinPercentage(feed.proteinContent || '');
    setFeedPayMethod('Transfer Bank Mandiri');
    setFeedOrderNotes('');
    setFeedRecipientName(currentUser.role === 'Publik' ? currentUser.name : '');
    setShowFeedOrderModal(true);
  };

  const handleCreateFeedOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFeedForOrder || !feedCustName || !feedCustPhone || feedOrderQty <= 0) return;

    if (feedOrderQty > selectedFeedForOrder.stock) {
      alert(`Stok tidak mencukupi! Stok pakan tersedia hanya ${selectedFeedForOrder.stock} kg.`);
      return;
    }

    const rawProtein = (feedProteinPercentage.trim() || selectedFeedForOrder.proteinContent || '').trim();
    const formattedProtein = rawProtein && !rawProtein.includes('%') ? `${rawProtein}%` : rawProtein;

    addFeedOrder({
      customerName: feedCustName,
      customerPhone: feedCustPhone,
      customerAddress: feedCustAddress,
      feedId: selectedFeedForOrder.id,
      feedName: selectedFeedForOrder.name,
      proteinPercentage: formattedProtein,
      quantityKg: Number(feedOrderQty),
      totalPrice: selectedFeedForOrder.pricePerKg * Number(feedOrderQty),
      status: currentUser.role === 'Publik' ? 'Menunggu Pembayaran' : 'Siap Diambil',
      paymentMethod: feedPayMethod,
      notes: feedOrderNotes,
      recipientName: feedRecipientName || feedCustName
    });

    setShowFeedOrderModal(false);
  };

  // Handlers - Edit Feed Order Status
  const handleOpenEditFeedOrder = (order: FeedOrder) => {
    setEditingFeedOrder(order);
    setFeedOrderStatusField(order.status);
    setShowEditFeedOrderModal(true);
  };

  const handleSaveFeedOrderStatus = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingFeedOrder) return;
    updateFeedOrder({
      ...editingFeedOrder,
      status: feedOrderStatusField
    });
    setShowEditFeedOrderModal(false);
  };

  // Handlers - Feed Receipt
  const handleViewFeedReceipt = (order: FeedOrder) => {
    setSelectedFeedOrderForReceipt(order);
    setShowFeedReceiptModal(true);
  };

  // Filter & Sort Data
  const filteredSeeds = seeds.filter(s => {
    const itemCategory = s.category || 'benih';
    if (itemCategory !== activeCategory) return false;
    return (
      s.name.toLowerCase().includes(searchSeed.toLowerCase()) ||
      s.scientificName.toLowerCase().includes(searchSeed.toLowerCase())
    );
  });

  const filteredFeeds = feedProducts.filter(f =>
    f.name.toLowerCase().includes(searchFeed.toLowerCase()) ||
    f.type.toLowerCase().includes(searchFeed.toLowerCase()) ||
    f.description.toLowerCase().includes(searchFeed.toLowerCase())
  );

  const filteredFeedOrders = feedOrders
    .filter(fo => {
      const matchSearch = fo.customerName.toLowerCase().includes(searchFeedOrder.toLowerCase()) || fo.receiptNumber.toLowerCase().includes(searchFeedOrder.toLowerCase()) || fo.feedName.toLowerCase().includes(searchFeedOrder.toLowerCase());
      const matchStatus = filterFeedOrderStatus === 'Semua' || fo.status === filterFeedOrderStatus;
      return matchSearch && matchStatus;
    })
    .sort((a, b) => {
      const dateA = new Date(a.createdAt).getTime();
      const dateB = new Date(b.createdAt).getTime();
      return sortFeedOrder === 'baru' ? dateB - dateA : dateA - dateB;
    });

  const getSeedOrderCategory = (order: SeedOrder): 'benih' | 'payau' | 'vaname' | 'konsumsi' => {
    const matchedSeed = seeds.find(s => s.id === order.seedId);
    if (matchedSeed?.category) {
      return matchedSeed.category;
    }
    const lowerName = order.seedName.toLowerCase();
    if (lowerName.includes('vaname')) return 'vaname';
    if (lowerName.includes('konsumsi')) return 'konsumsi';
    if (lowerName.includes('bandeng') || lowerName.includes('kepiting') || lowerName.includes('kakap') || lowerName.includes('payau')) {
      return 'payau';
    }
    return 'benih';
  };

  const orderCountsByCategory = {
    benih: orders.filter(o => getSeedOrderCategory(o) === 'benih').length,
    payau: orders.filter(o => getSeedOrderCategory(o) === 'payau').length,
    vaname: orders.filter(o => getSeedOrderCategory(o) === 'vaname').length,
    konsumsi: orders.filter(o => getSeedOrderCategory(o) === 'konsumsi').length,
    pakan: feedOrders.length,
  };

  const filteredOrders = orders
    .filter(o => {
      if (activeCategory !== 'pakan' && getSeedOrderCategory(o) !== activeCategory) {
        return false;
      }
      const matchSearch = o.customerName.toLowerCase().includes(searchOrder.toLowerCase()) || o.receiptNumber.toLowerCase().includes(searchOrder.toLowerCase()) || o.seedName.toLowerCase().includes(searchOrder.toLowerCase());
      const matchStatus = filterOrderStatus === 'Semua' || o.status === filterOrderStatus;
      return matchSearch && matchStatus;
    })
    .sort((a, b) => {
      const dateA = new Date(a.createdAt).getTime();
      const dateB = new Date(b.createdAt).getTime();
      return sortOrder === 'baru' ? dateB - dateA : dateA - dateB;
    });

  const getStatusColor = (status: OrderStatus) => {
    switch (status) {
      case 'Selesai':
        return 'bg-emerald-50 text-emerald-700 border-emerald-100 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-900';
      case 'Diproses':
        return 'bg-blue-50 text-blue-700 border-blue-100 dark:bg-blue-950/40 dark:text-blue-400 dark:border-blue-900';
      case 'Siap Diambil':
        return 'bg-indigo-50 text-indigo-700 border-indigo-100 dark:bg-indigo-950/40 dark:text-indigo-400 dark:border-indigo-900';
      case 'Menunggu Pembayaran':
        return 'bg-amber-50 text-amber-700 border-amber-100 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-900';
      case 'Dibatalkan':
        return 'bg-rose-50 text-rose-700 border-rose-100 dark:bg-rose-950/40 dark:text-rose-400 dark:border-rose-900';
    }
  };

  const isStaffOrAdmin = ['Kepala UPTD', 'Kasubbag TU', 'Staf', 'Bendahara'].includes(currentUser.role);

  return (
    <div id="penyediaan-benih-view" className="space-y-8">
      {/* Category Tabs Switcher */}
      <div className="flex flex-wrap border-b border-slate-100 dark:border-slate-800">
        <button
          onClick={() => setActiveCategory('benih')}
          className={`px-5 py-3 text-sm font-bold border-b-2 transition-all flex items-center gap-2 ${
            activeCategory === 'benih'
              ? 'border-blue-600 text-blue-600 dark:text-blue-400 dark:border-blue-400 font-extrabold'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <ShoppingBag className="h-4.5 w-4.5 text-blue-500" />
          <span>Katalog Benih Ikan</span>
          {currentUser.role !== 'Publik' && (
            <span className="rounded-md bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              {orderCountsByCategory.benih}
            </span>
          )}
        </button>
        <button
          onClick={() => setActiveCategory('payau')}
          className={`px-5 py-3 text-sm font-bold border-b-2 transition-all flex items-center gap-2 ${
            activeCategory === 'payau'
              ? 'border-blue-600 text-blue-600 dark:text-blue-400 dark:border-blue-400 font-extrabold'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <Waves className="h-4.5 w-4.5 text-emerald-500" />
          <span>Katalog Benih Payau</span>
          {currentUser.role !== 'Publik' && (
            <span className="rounded-md bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              {orderCountsByCategory.payau}
            </span>
          )}
        </button>
        <button
          onClick={() => setActiveCategory('vaname')}
          className={`px-5 py-3 text-sm font-bold border-b-2 transition-all flex items-center gap-2 ${
            activeCategory === 'vaname'
              ? 'border-blue-600 text-blue-600 dark:text-blue-400 dark:border-blue-400 font-extrabold'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <Waves className="h-4.5 w-4.5 text-cyan-500" />
          <span>Katalog Udang Vaname</span>
          {currentUser.role !== 'Publik' && (
            <span className="rounded-md bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              {orderCountsByCategory.vaname}
            </span>
          )}
        </button>
        <button
          onClick={() => setActiveCategory('konsumsi')}
          className={`px-5 py-3 text-sm font-bold border-b-2 transition-all flex items-center gap-2 ${
            activeCategory === 'konsumsi'
              ? 'border-blue-600 text-blue-600 dark:text-blue-400 dark:border-blue-400 font-extrabold'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <Fish className="h-4.5 w-4.5 text-teal-500" />
          <span>Katalog Ikan Konsumsi</span>
          {currentUser.role !== 'Publik' && (
            <span className="rounded-md bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              {orderCountsByCategory.konsumsi}
            </span>
          )}
        </button>
        <button
          onClick={() => setActiveCategory('pakan')}
          className={`px-5 py-3 text-sm font-bold border-b-2 transition-all flex items-center gap-2 ${
            activeCategory === 'pakan'
              ? 'border-blue-600 text-blue-600 dark:text-blue-400 dark:border-blue-400 font-extrabold'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <Wheat className="h-4.5 w-4.5 text-amber-500" />
          <span>Penyediaan Pakan Mandiri</span>
          {currentUser.role !== 'Publik' && (
            <span className="rounded-md bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              {orderCountsByCategory.pakan}
            </span>
          )}
        </button>
      </div>

      {activeCategory !== 'pakan' ? (
        <>
          {/* SECTION 1: Catalog */}
          <div className="space-y-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-2">
              {catalogMeta.icon}
              {catalogMeta.title}
            </h2>
            <p className="text-xs text-slate-400">{catalogMeta.subtitle}</p>
          </div>
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                id="search-seed-input"
                type="text"
                placeholder={catalogMeta.searchPlaceholder}
                className="w-48 rounded-lg border border-slate-200 bg-white py-1.5 pl-9 pr-4 text-xs dark:border-slate-800 dark:bg-slate-900"
                value={searchSeed}
                onChange={(e) => setSearchSeed(e.target.value)}
              />
            </div>
            {canEditSeedCategory(activeCategory) && (
              <button
                id="add-seed-btn"
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-blue-700 shadow-sm animate-fade-in"
                onClick={() => handleOpenSeedModal(null)}
              >
                <Plus className="h-4 w-4" />
                <span>{catalogMeta.addBtnText}</span>
              </button>
            )}
          </div>
        </div>

        {/* Seeds Grid */}
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredSeeds.map((seed) => (
            <div
              key={seed.id}
              className="group overflow-hidden rounded-xl border border-slate-100 bg-white shadow-xs transition-all hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
            >
              {/* Product Image */}
              <div className="relative h-44 w-full bg-slate-100 overflow-hidden">
                <img
                  src={seed.image}
                  alt={seed.name}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <span className="absolute left-3 top-3 rounded-md bg-blue-600 px-2.5 py-1 text-[10px] font-extrabold text-white">
                  {seed.category === 'vaname' || seed.category === 'konsumsi' ? 'Size' : 'Ukuran'}: {seed.size}
                </span>
                {seed.stock === 0 ? (
                  <span className="absolute right-3 top-3 rounded-md bg-rose-600 px-2.5 py-1 text-[10px] font-extrabold text-white uppercase">
                    Habis
                  </span>
                ) : (
                  <span className="absolute right-3 top-3 rounded-md bg-emerald-600 px-2.5 py-1 text-[10px] font-extrabold text-white">
                    Stok: {seed.stock.toLocaleString('id-ID')} {seed.category === 'konsumsi' || seed.category === 'vaname' ? 'kg' : 'ekor'}
                  </span>
                )}
              </div>

              {/* Product Info */}
              <div className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-bold text-slate-800 dark:text-slate-200">{seed.name}</h3>
                    <p className="font-mono text-[10px] italic text-slate-400">{seed.scientificName}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-medium text-slate-400">Harga / {seed.category === 'konsumsi' || seed.category === 'vaname' ? 'kg' : 'ekor'}</span>
                    <p className="text-xs font-extrabold text-blue-600 dark:text-blue-400">
                      {seed.priceMin && seed.priceMax && seed.priceMin !== seed.priceMax ? (
                        <span>Rp {seed.priceMin.toLocaleString('id-ID')} - Rp {seed.priceMax.toLocaleString('id-ID')}</span>
                      ) : (
                        <span>Rp {(seed.priceMin || seed.pricePerUnit).toLocaleString('id-ID')}</span>
                      )}
                    </p>
                  </div>
                </div>

                <p className="mt-2 text-xs text-slate-500 line-clamp-2 leading-relaxed">
                  {seed.description || 'Tidak ada deskripsi tambahan.'}
                </p>

                {/* Quick Stock Indicator & Button */}
                {currentUser.role !== 'Publik' && (
                  <div className="mt-3 bg-slate-50 dark:bg-slate-900/50 p-2 rounded-lg border border-slate-100 dark:border-slate-800 text-[10px] flex items-center justify-between">
                    <div>
                      <span className="text-slate-400 block uppercase font-bold tracking-wider">Divisi Pengelola</span>
                      <span className="font-semibold text-slate-700 dark:text-slate-300">
                        {getSeedDivision(seed.name)}
                      </span>
                    </div>
                    {canUpdateStock('seed', seed.name) ? (
                      <button
                        type="button"
                        onClick={() => handleOpenQuickStock('seed', seed)}
                        className="inline-flex items-center gap-1 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold px-2 py-1 rounded shadow-xs text-[10px]"
                      >
                        <Edit2 className="h-3 w-3" />
                        <span>Edit Stok</span>
                      </button>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-slate-400 font-bold bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded" title="Hanya untuk divisi terkait">
                        <Lock className="h-3 w-3 text-slate-400" />
                        <span>Terkunci</span>
                      </span>
                    )}
                  </div>
                )}

                {/* Card CTA Actions */}
                <div className="mt-4 pt-3.5 border-t border-slate-50 dark:border-slate-800 flex items-center justify-between">
                  {canEditSeedCategory(seed.category) ? (
                    <div className="flex gap-1">
                      <button
                        id={`edit-seed-btn-${seed.id}`}
                        className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:hover:bg-slate-800"
                        onClick={() => handleOpenSeedModal(seed)}
                        title="Edit stok benih"
                      >
                        <Edit2 className="h-4 w-4" />
                      </button>
                      <button
                        id={`delete-seed-btn-${seed.id}`}
                        className="rounded-lg p-2 text-rose-500 hover:bg-rose-50 hover:text-rose-700 dark:hover:bg-rose-950/30"
                        onClick={() => deleteSeed(seed.id)}
                        title="Hapus benih"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ) : (
                    <span className="text-[10px] font-bold text-emerald-600">✓ Bersertifikat Balai</span>
                  )}

                  <button
                    id={`order-seed-btn-${seed.id}`}
                    className={`rounded-lg px-4 py-2 text-xs font-extrabold transition-all cursor-pointer ${
                      seed.stock === 0
                        ? 'bg-slate-100 text-slate-400 cursor-not-allowed dark:bg-slate-800 dark:text-slate-600'
                        : 'bg-blue-600 text-white hover:bg-blue-700 shadow-xs shadow-blue-500/20'
                    }`}
                    onClick={() => seed.stock > 0 && handleOpenOrderModal(seed)}
                    disabled={seed.stock === 0}
                  >
                    Pesan Online
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* SECTION 2: Daftar Transaksi Pemesanan */}
      {currentUser.role !== 'Publik' && (
        <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-base font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                <span>{catalogMeta.ordersTitle}</span>
                <span className="rounded-md bg-blue-50 px-2 py-0.5 font-mono text-xs font-bold text-blue-600 dark:bg-blue-950/40 dark:text-blue-400">
                  {filteredOrders.length}
                </span>
              </h3>
              <p className="text-xs text-slate-400">{catalogMeta.ordersSubtitle}</p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* Search */}
              <div className="relative">
                <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-400" />
                <input
                  id="search-order-input"
                  type="text"
                  placeholder="Cari order..."
                  className="w-36 rounded-lg border border-slate-200 bg-white py-1.5 pl-8 pr-3 text-xs dark:border-slate-800 dark:bg-slate-900"
                  value={searchOrder}
                  onChange={(e) => setSearchOrder(e.target.value)}
                />
              </div>

              {/* Filter Status */}
              <div className="flex items-center gap-1.5 text-xs">
                <span className="text-slate-400">Status:</span>
                <select
                  id="order-status-filter"
                  className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 font-medium dark:border-slate-800 dark:bg-slate-900"
                  value={filterOrderStatus}
                  onChange={(e) => setFilterOrderStatus(e.target.value)}
                >
                  <option value="Semua">Semua</option>
                  <option value="Menunggu Pembayaran">Menunggu Pembayaran</option>
                  <option value="Diproses">Diproses</option>
                  <option value="Siap Diambil">Siap Diambil</option>
                  <option value="Selesai">Selesai</option>
                  <option value="Dibatalkan">Dibatalkan</option>
                </select>
              </div>

              {/* Sort */}
              <select
                id="order-sort-by"
                className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs font-medium dark:border-slate-800 dark:bg-slate-900"
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value as any)}
              >
                <option value="baru">Terbaru</option>
                <option value="lama">Terlama</option>
              </select>
            </div>
          </div>

          {/* Scrollable Orders Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/50 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:border-slate-800 dark:bg-slate-900/40">
                  <th className="px-4 py-3">No. Faktur</th>
                  <th className="px-4 py-3">Pelanggan</th>
                  <th className="px-4 py-3">{catalogMeta.itemColHeader}</th>
                  <th className="px-4 py-3">{catalogMeta.sizeColHeader}</th>
                  <th className="px-4 py-3">Jumlah / Volume</th>
                  <th className="px-4 py-3">Total Harga</th>
                  <th className="px-4 py-3">Tanggal Pesan</th>
                  <th className="px-4 py-3 text-center">Status</th>
                  <th className="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 dark:divide-slate-800/50">
                {filteredOrders.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="py-10 text-center text-slate-400">
                      {catalogMeta.ordersEmptyText}
                    </td>
                  </tr>
                ) : (
                  filteredOrders.map((order) => (
                    <tr key={order.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/40">
                      <td className="px-4 py-3.5 font-mono font-bold text-blue-600 dark:text-blue-400">{order.receiptNumber}</td>
                      <td className="px-4 py-3.5">
                        <div className="font-semibold text-slate-700 dark:text-slate-300">{order.customerName}</div>
                        <div className="text-[10px] text-slate-400">{order.customerPhone}</div>
                      </td>
                      <td className="px-4 py-3.5 font-medium">{order.seedName}</td>
                      <td className="px-4 py-3.5 font-medium text-slate-600 dark:text-slate-400">
                        {order.orderSize || '-'}
                      </td>
                      <td className="px-4 py-3.5 font-mono">
                        {order.quantity.toLocaleString('id-ID')}{' '}
                        {(() => {
                          const oSeed = seeds.find(s => s.id === order.seedId);
                          return oSeed?.category === 'konsumsi' || oSeed?.category === 'vaname' || order.seedName.toLowerCase().includes('vaname') ? 'kg' : 'ekor';
                        })()}
                      </td>
                      <td className="px-4 py-3.5 font-mono font-bold text-slate-800 dark:text-slate-200">
                        Rp {order.totalPrice.toLocaleString('id-ID')}
                      </td>
                      <td className="px-4 py-3.5 text-slate-400 font-mono">
                        {order.orderDate ? (
                          new Date(order.orderDate).toLocaleDateString('id-ID', { day: '2-digit', month: '2-digit', year: 'numeric' })
                        ) : (
                          new Date(order.createdAt).toLocaleDateString('id-ID')
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-center">
                        <div className="flex flex-col items-center gap-1">
                          <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold border ${getStatusColor(order.status)}`}>
                            {order.status}
                          </span>
                          {order.isValidatedByStaff ? (
                            <span className="inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 text-[9px] font-extrabold text-emerald-700 bg-emerald-50 border border-emerald-100 dark:bg-emerald-950/30 dark:text-emerald-400 dark:border-emerald-900/50" title={`Divalidasi oleh: ${order.staffValidatorName || 'Staf'}`}>
                              ✓ Validated
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 text-[9px] font-extrabold text-amber-700 bg-amber-50 border border-amber-100 dark:bg-amber-950/30 dark:text-amber-400 dark:border-amber-900/50">
                              ⌛ Pending Validasi
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-right space-x-1.5 whitespace-nowrap">
                        {/* Cetak struck */}
                        <button
                          id={`print-invoice-btn-${order.id}`}
                          className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2 py-1 text-[10px] font-bold text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-400 dark:hover:bg-slate-800"
                          onClick={() => handleViewReceipt(order)}
                          title="Cetak Struk Transaksi"
                        >
                          <Printer className="h-3 w-3" />
                          <span>Struk</span>
                        </button>

                        {/* Surat Pesanan */}
                        <button
                          id={`surat-pesanan-btn-${order.id}`}
                          className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2 py-1 text-[10px] font-bold text-indigo-600 hover:bg-indigo-50 dark:border-slate-800 dark:text-indigo-400 dark:hover:bg-indigo-950/30"
                          onClick={() => handleViewSuratPesanan(order)}
                          title="Download Surat Pesanan Online (Divalidasi oleh Staf)"
                        >
                          <FileText className="h-3 w-3" />
                          <span>Surat</span>
                        </button>

                        {/* Nota Pesanan */}
                        <button
                          id={`nota-pesanan-btn-${order.id}`}
                          className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2 py-1 text-[10px] font-bold text-emerald-600 hover:bg-emerald-50 dark:border-slate-800 dark:text-emerald-400 dark:hover:bg-emerald-950/30"
                          onClick={() => handleViewNota(order)}
                          title="Cetak Nota Pesanan (Divalidasi Kasubbag TU dan Kepala UPTD)"
                        >
                          <CheckSquare className="h-3 w-3" />
                          <span>Nota</span>
                        </button>

                        {isStaffOrAdmin && (
                          <button
                            id={`edit-order-full-btn-${order.id}`}
                            className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-2.5 py-1 text-[10px] font-bold text-amber-700 hover:bg-amber-100 dark:bg-amber-950/40 dark:text-amber-400"
                            onClick={() => handleOpenFullEditOrder(order)}
                            title="Edit Data Pesanan Benih"
                          >
                            <Edit2 className="h-3 w-3" />
                            <span>Edit</span>
                          </button>
                        )}

                        {isStaffOrAdmin && (
                          <button
                            id={`edit-order-status-btn-${order.id}`}
                            className="rounded-md bg-blue-50 px-2.5 py-1 text-[10px] font-bold text-blue-600 hover:bg-blue-100 dark:bg-blue-950/40 dark:text-blue-400"
                            onClick={() => handleOpenEditOrder(order)}
                          >
                            Status
                          </button>
                        )}

                        {isStaffOrAdmin && (
                          <button
                            id={`delete-order-btn-${order.id}`}
                            className="rounded-md p-1 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                            onClick={() => deleteOrder(order.id)}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </>
  ) : (
    <>
      {/* SECTION 1: Catalog Pakan Mandiri */}
      <div className="space-y-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-2">
              <Wheat className="h-5.5 w-5.5 text-amber-500 animate-pulse" />
              Katalog Pakan Mandiri UPTD
            </h2>
            <p className="text-xs text-slate-400">Pakan ikan berkualitas tinggi buatan mandiri UPTD. BBKI Kotabaru untuk pembudidaya</p>
          </div>
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                id="search-feed-input"
                type="text"
                placeholder="Cari pakan..."
                className="w-48 rounded-lg border border-slate-200 bg-white py-1.5 pl-9 pr-4 text-xs dark:border-slate-800 dark:bg-slate-900"
                value={searchFeed}
                onChange={(e) => setSearchFeed(e.target.value)}
              />
            </div>
            {canEditFeed() && (
              <button
                id="add-feed-btn"
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-blue-700 shadow-sm"
                onClick={() => handleOpenFeedModal(null)}
              >
                <Plus className="h-4 w-4" />
                <span>Tambah Pakan</span>
              </button>
            )}
          </div>
        </div>

        {/* Feeds Grid */}
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredFeeds.map((feed) => (
            <div
              key={feed.id}
              className="group overflow-hidden rounded-xl border border-slate-100 bg-white shadow-xs transition-all hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
            >
              {/* Product Image */}
              <div className="relative h-44 w-full bg-slate-100 overflow-hidden">
                <img
                  src={feed.image}
                  alt={feed.name}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <span className="absolute left-3 top-3 rounded-md bg-amber-600 px-2.5 py-1 text-[10px] font-extrabold text-white">
                  Protein: {feed.proteinContent}
                </span>
                <span className="absolute left-3 top-10 rounded-md bg-blue-600 px-2.5 py-1 text-[10px] font-extrabold text-white">
                  Ukuran: {feed.size}
                </span>
                {feed.stock === 0 ? (
                  <span className="absolute right-3 top-3 rounded-md bg-rose-600 px-2.5 py-1 text-[10px] font-extrabold text-white uppercase">
                    Habis
                  </span>
                ) : (
                  <span className="absolute right-3 top-3 rounded-md bg-emerald-600 px-2.5 py-1 text-[10px] font-extrabold text-white">
                    Stok: {feed.stock.toLocaleString('id-ID')} kg
                  </span>
                )}
              </div>

              {/* Product Info */}
              <div className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-bold text-slate-800 dark:text-slate-200">{feed.name}</h3>
                    <p className="font-mono text-[10px] italic text-slate-400">{feed.type}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-medium text-slate-400">Harga / kg</span>
                    <p className="text-sm font-extrabold text-blue-600 dark:text-blue-400">
                      Rp {feed.pricePerKg.toLocaleString('id-ID')}
                    </p>
                  </div>
                </div>

                <p className="mt-2 text-xs text-slate-500 line-clamp-2 leading-relaxed">
                  {feed.description || 'Pakan dengan nutrisi seimbang untuk pertumbuhan optimal ikan budidaya.'}
                </p>

                {/* Quick Stock Indicator & Button */}
                {currentUser.role !== 'Publik' && (
                  <div className="mt-3 bg-slate-50 dark:bg-slate-900/50 p-2 rounded-lg border border-slate-100 dark:border-slate-800 text-[10px] flex items-center justify-between">
                    <div>
                      <span className="text-slate-400 block uppercase font-bold tracking-wider">Divisi Pengelola</span>
                      <span className="font-semibold text-slate-700 dark:text-slate-300">
                        Divisi Pakan Alami &amp; Buatan
                      </span>
                    </div>
                    {canUpdateStock('feed', feed.name) ? (
                      <button
                        type="button"
                        onClick={() => handleOpenQuickStock('feed', feed)}
                        className="inline-flex items-center gap-1 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold px-2 py-1 rounded shadow-xs text-[10px]"
                      >
                        <Edit2 className="h-3 w-3" />
                        <span>Edit Stok</span>
                      </button>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-slate-400 font-bold bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded" title="Hanya untuk divisi terkait">
                        <Lock className="h-3 w-3 text-slate-400" />
                        <span>Terkunci</span>
                      </span>
                    )}
                  </div>
                )}

                {/* Card CTA Actions */}
                <div className="mt-4 pt-3.5 border-t border-slate-50 dark:border-slate-800 flex items-center justify-between">
                  {canEditFeed() ? (
                    <div className="flex gap-1">
                      <button
                        id={`edit-feed-btn-${feed.id}`}
                        className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:hover:bg-slate-800"
                        onClick={() => handleOpenFeedModal(feed)}
                        title="Edit pakan"
                      >
                        <Edit2 className="h-4 w-4" />
                      </button>
                      <button
                        id={`delete-feed-btn-${feed.id}`}
                        className="rounded-lg p-2 text-rose-500 hover:bg-rose-50 hover:text-rose-700 dark:hover:bg-rose-950/30"
                        onClick={() => deleteFeedProduct(feed.id)}
                        title="Hapus pakan"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ) : (
                    <span className="text-[10px] font-bold text-emerald-600">✓ Nutrisi Teruji</span>
                  )}

                  <button
                    id={`order-feed-btn-${feed.id}`}
                    className={`rounded-lg px-4 py-2 text-xs font-extrabold transition-all cursor-pointer ${
                      feed.stock === 0
                        ? 'bg-slate-100 text-slate-400 cursor-not-allowed dark:bg-slate-800 dark:text-slate-600'
                        : 'bg-blue-600 text-white hover:bg-blue-700 shadow-xs shadow-blue-500/20'
                    }`}
                    onClick={() => feed.stock > 0 && handleOpenFeedOrderModal(feed)}
                    disabled={feed.stock === 0}
                  >
                    Pesan Online
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* SECTION 2: Daftar Transaksi Pemesanan Pakan */}
      {currentUser.role !== 'Publik' && (
        <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900 mt-8">
          <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-base font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                <span>Daftar Pesanan Pakan Mandiri Masuk</span>
                <span className="rounded-md bg-amber-50 px-2 py-0.5 font-mono text-xs font-bold text-amber-700 dark:bg-amber-950/40 dark:text-amber-400">
                  {filteredFeedOrders.length}
                </span>
              </h3>
              <p className="text-xs text-slate-400">Manajemen pesanan pakan mandiri, status transaksi, dan serah terima pakan</p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* Search */}
              <div className="relative">
                <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-400" />
                <input
                  id="search-feed-order-input"
                  type="text"
                  placeholder="Cari order..."
                  className="w-36 rounded-lg border border-slate-200 bg-white py-1.5 pl-8 pr-3 text-xs dark:border-slate-800 dark:bg-slate-900"
                  value={searchFeedOrder}
                  onChange={(e) => setSearchFeedOrder(e.target.value)}
                />
              </div>

              {/* Status Filter */}
              <div className="relative flex items-center">
                <Filter className="absolute left-2.5 h-3.5 w-3.5 text-slate-400 pointer-events-none" />
                <select
                  className="rounded-lg border border-slate-200 bg-white py-1.5 pl-8 pr-6 text-xs font-medium text-slate-700 outline-none appearance-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
                  value={filterFeedOrderStatus}
                  onChange={(e) => setFilterFeedOrderStatus(e.target.value)}
                >
                  <option value="Semua">Semua Status</option>
                  <option value="Menunggu Pembayaran">Menunggu Bayar</option>
                  <option value="Diproses">Diproses</option>
                  <option value="Siap Diambil">Siap Diambil</option>
                  <option value="Selesai">Selesai</option>
                  <option value="Dibatalkan">Dibatalkan</option>
                </select>
                <ChevronDown className="absolute right-2 h-3.5 w-3.5 text-slate-400 pointer-events-none" />
              </div>

              {/* Sort Order */}
              <button
                className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800"
                onClick={() => setSortFeedOrder(prev => prev === 'baru' ? 'lama' : 'baru')}
              >
                Urutkan: {sortFeedOrder === 'baru' ? 'Terbaru' : 'Terlama'}
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse font-sans">
              <thead>
                <tr className="border-b border-slate-100 text-slate-400 dark:border-slate-800 font-bold uppercase tracking-wider text-[10px]">
                  <th className="pb-3 font-semibold">No. Faktur</th>
                  <th className="pb-3 font-semibold">Pelanggan</th>
                  <th className="pb-3 font-semibold">Produk Pakan</th>
                  <th className="pb-3 font-semibold text-right">Jumlah</th>
                  <th className="pb-3 font-semibold text-right">Total Biaya</th>
                  <th className="pb-3 font-semibold text-center">Tanggal</th>
                  <th className="pb-3 font-semibold text-center">Status</th>
                  <th className="pb-3 font-semibold text-center">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filteredFeedOrders.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-8 text-center text-slate-400">
                      Tidak ada data transaksi pemesanan pakan mandiri yang cocok.
                    </td>
                  </tr>
                ) : (
                  filteredFeedOrders.map((order) => (
                    <tr
                      key={order.id}
                      className="border-b border-slate-50 last:border-0 hover:bg-slate-50/50 dark:border-slate-800/50 dark:hover:bg-slate-800/20"
                    >
                      <td className="py-3 font-mono font-bold text-slate-700 dark:text-slate-300">{order.receiptNumber}</td>
                      <td className="py-3">
                        <div className="font-bold text-slate-800 dark:text-slate-200">{order.customerName}</div>
                        <div className="text-[10px] text-slate-400 font-mono">{order.customerPhone}</div>
                      </td>
                      <td className="py-3 font-semibold text-slate-800 dark:text-slate-300">
                        <div>{order.feedName}</div>
                        {order.proteinPercentage && (
                          <div className="text-[10px] font-medium text-amber-600 dark:text-amber-400">
                            Protein: {order.proteinPercentage}
                          </div>
                        )}
                      </td>
                      <td className="py-3 text-right font-mono font-bold">{order.quantityKg} kg</td>
                      <td className="py-3 text-right font-mono font-extrabold text-blue-600 dark:text-blue-400">
                        Rp {order.totalPrice.toLocaleString('id-ID')}
                      </td>
                      <td className="py-3 text-center text-slate-500 font-medium">
                        {new Date(order.createdAt).toLocaleDateString('id-ID', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric'
                        })}
                      </td>
                      <td className="py-3 text-center">
                        <span className={`inline-block rounded-full border px-2.5 py-0.5 text-[10px] font-extrabold ${getStatusColor(order.status)}`}>
                          {order.status}
                        </span>
                      </td>
                      <td className="py-3 text-center flex items-center justify-center gap-1.5">
                        <button
                          id={`view-feed-receipt-btn-${order.id}`}
                          className="rounded-md border border-slate-200 p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:border-slate-800 dark:hover:bg-slate-800"
                          onClick={() => handleViewFeedReceipt(order)}
                          title="Cetak Faktur"
                        >
                          <Printer className="h-3.5 w-3.5" />
                        </button>

                        {isStaffOrAdmin && (
                          <button
                            id={`edit-feed-status-btn-${order.id}`}
                            className="rounded-md bg-slate-100 px-2.5 py-1 text-[10px] font-bold text-slate-700 hover:bg-blue-600 hover:text-white dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-blue-600"
                            onClick={() => handleOpenEditFeedOrder(order)}
                          >
                            Status
                          </button>
                        )}

                        {isStaffOrAdmin && (
                          <button
                            id={`delete-feed-order-btn-${order.id}`}
                            className="rounded-md p-1 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                            onClick={() => deleteFeedOrder(order.id)}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </>
  )}

      {/* MODAL: Tambah/Edit Benih */}
      {showSeedModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl dark:bg-slate-950 border border-slate-100 dark:border-slate-800">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                {editingSeed ? 'Edit Detail Komoditas' : 'Tambah Komoditas Baru'}
              </h3>
              <button onClick={() => setShowSeedModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveSeed} className="space-y-4 text-xs">
              <div>
                <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Kategori Katalog</label>
                <select
                  required
                  className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900 font-bold text-slate-700 dark:text-slate-300"
                  value={seedCategory}
                  onChange={(e) => setSeedCategory(e.target.value as any)}
                >
                  <option value="benih">Katalog Benih Ikan</option>
                  <option value="payau">Katalog Benih Payau</option>
                  <option value="vaname">Katalog Udang Vaname</option>
                  <option value="konsumsi">Katalog Ikan Konsumsi</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Nama Komoditas / Produk</label>
                <input
                  type="text"
                  required
                  className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900"
                  value={seedName}
                  onChange={(e) => setSeedName(e.target.value)}
                  placeholder="Contoh: Nila Merah Prima atau PL Vaname SPF"
                />
              </div>

              <div className="grid gap-4 grid-cols-2">
                <div>
                  <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Nama Ilmiah</label>
                  <input
                    type="text"
                    className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900"
                    value={seedScientific}
                    onChange={(e) => setSeedScientific(e.target.value)}
                    placeholder="Contoh: Oreochromis niloticus"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">
                    {seedCategory === 'vaname' || seedCategory === 'konsumsi' ? 'Ukuran Size (Ekor)' : 'Ukuran Bibit'}
                  </label>
                  <input
                    type="text"
                    required
                    className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900"
                    value={seedSize}
                    onChange={(e) => setSeedSize(e.target.value)}
                    placeholder={seedCategory === 'vaname' ? 'Contoh: Size 100, Size 80' : seedCategory === 'konsumsi' ? 'Contoh: 4-6 ekor, 8-10 ekor' : seedCategory === 'payau' ? 'Contoh: 3-4 cm, Crablet 1-2 cm' : 'Contoh: 3-5 cm atau 2-3 inch'}
                  />
                </div>
              </div>

              <div className="grid gap-4 grid-cols-3">
                <div>
                  <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400 text-xs truncate">
                    Stok ({seedCategory === 'konsumsi' || seedCategory === 'vaname' ? 'Kg' : 'Ekor'})
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900 font-mono"
                    value={seedStock}
                    onChange={(e) => setSeedStock(Number(e.target.value))}
                  />
                </div>
                <div>
                  <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400 text-xs truncate">
                    Harga Min (IDR)
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900 font-mono text-blue-600 dark:text-blue-400 font-bold"
                    value={seedPriceMin}
                    onChange={(e) => setSeedPriceMin(Number(e.target.value))}
                  />
                </div>
                <div>
                  <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400 text-xs truncate">
                    Harga Max (IDR)
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900 font-mono text-blue-600 dark:text-blue-400 font-bold"
                    value={seedPriceMax}
                    onChange={(e) => setSeedPriceMax(Number(e.target.value))}
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Foto Komoditas</label>
                <div
                  onDragOver={handleSeedDragOver}
                  onDragLeave={handleSeedDragLeave}
                  onDrop={handleSeedDrop}
                  className={`relative flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-4 text-center transition-all ${
                    isSeedDragOver
                      ? 'border-blue-500 bg-blue-50/50 dark:bg-blue-950/20'
                      : 'border-slate-200 hover:border-slate-300 dark:border-slate-800 dark:hover:border-slate-700'
                  }`}
                >
                  {seedImg ? (
                    <div className="relative h-32 w-full max-w-[200px] rounded-lg overflow-hidden border border-slate-200 dark:border-slate-800">
                      <img
                        src={seedImg}
                        alt="Preview Komoditas"
                        className="h-full w-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                      <button
                        type="button"
                        onClick={() => setSeedImg('')}
                        className="absolute top-1 right-1 bg-rose-500 hover:bg-rose-600 text-white rounded-full p-1 shadow-md transition-colors"
                        title="Hapus foto"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ) : (
                    <>
                      <UploadCloud className="h-8 w-8 text-slate-400 mb-2 animate-pulse" />
                      <p className="font-medium text-slate-600 dark:text-slate-400 text-[11px]">
                        Tarik &amp; lepas foto komoditas di sini, atau
                      </p>
                      <label className="mt-1.5 inline-flex items-center gap-1 cursor-pointer bg-blue-50 hover:bg-blue-100 text-blue-600 dark:bg-blue-950/40 dark:text-blue-400 dark:hover:bg-blue-950/60 px-2.5 py-1.5 rounded-lg border border-blue-100/50 dark:border-blue-900/40 font-bold transition-all text-[10px]">
                        <Camera className="h-3.5 w-3.5" />
                        <span>Pilih File Foto</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleSeedFileChange}
                          className="hidden"
                        />
                      </label>
                      <p className="text-[9px] text-slate-400 mt-1">Format: JPG, PNG, WEBP (Maks. 2MB)</p>
                    </>
                  )}
                </div>
              </div>

              <div>
                <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Keterangan / Deskripsi</label>
                <textarea
                  rows={3}
                  className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900"
                  value={seedDesc}
                  onChange={(e) => setSeedDesc(e.target.value)}
                  placeholder="Tuliskan petunjuk budidaya singkat, keunggulan bibit..."
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  className="rounded-lg border border-slate-200 px-4 py-2 font-bold text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-400"
                  onClick={() => setShowSeedModal(false)}
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-blue-600 px-5 py-2 font-bold text-white hover:bg-blue-700 shadow-md"
                >
                  Simpan Perubahan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Pesan Benih Online Form */}
      {showOrderModal && selectedSeedForOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl dark:bg-slate-950 border border-slate-100 dark:border-slate-800">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                {selectedSeedForOrder.category === 'konsumsi' ? (
                  <Fish className="h-5 w-5 text-teal-600" />
                ) : selectedSeedForOrder.category === 'vaname' ? (
                  <Waves className="h-5 w-5 text-cyan-600" />
                ) : selectedSeedForOrder.category === 'payau' ? (
                  <Waves className="h-5 w-5 text-emerald-600" />
                ) : (
                  <ShoppingBag className="h-5 w-5 text-blue-600" />
                )}
                <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                  Formulir Pemesanan {selectedSeedForOrder.category === 'konsumsi' ? 'Ikan Konsumsi' : selectedSeedForOrder.category === 'vaname' ? 'Udang Vaname' : selectedSeedForOrder.category === 'payau' ? 'Benih Air Payau' : 'Benih Online'}
                </h3>
              </div>
              <button onClick={() => setShowOrderModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mb-4 rounded-lg bg-slate-50 p-3 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 text-xs">
              <div className="flex justify-between">
                <span className="font-semibold text-slate-600 dark:text-slate-400">Komoditas Terpilih:</span>
                <span className="font-extrabold text-slate-800 dark:text-slate-200">{selectedSeedForOrder.name}</span>
              </div>
              <div className="flex justify-between mt-1">
                <span className="font-semibold text-slate-600 dark:text-slate-400">Harga Satuan:</span>
                <span className="font-bold text-blue-600 dark:text-blue-400 font-mono">
                  {selectedSeedForOrder.priceMin && selectedSeedForOrder.priceMax && selectedSeedForOrder.priceMin !== selectedSeedForOrder.priceMax ? (
                    <span>Rp {selectedSeedForOrder.priceMin.toLocaleString('id-ID')} - Rp {selectedSeedForOrder.priceMax.toLocaleString('id-ID')}</span>
                  ) : (
                    <span>Rp {(selectedSeedForOrder.priceMin || selectedSeedForOrder.pricePerUnit).toLocaleString('id-ID')}</span>
                  )} / {selectedSeedForOrder.category === 'konsumsi' || selectedSeedForOrder.category === 'vaname' ? 'kg' : 'ekor'}
                </span>
              </div>
              <div className="flex justify-between mt-1">
                <span className="font-semibold text-slate-600 dark:text-slate-400">Stok Balai:</span>
                <span className="font-bold text-emerald-600 font-mono">{selectedSeedForOrder.stock.toLocaleString('id-ID')} {selectedSeedForOrder.category === 'konsumsi' || selectedSeedForOrder.category === 'vaname' ? 'kg' : 'ekor'}</span>
              </div>
            </div>

            <form onSubmit={handleCreateOrder} className="space-y-4 text-xs">
              <div className="grid gap-4 grid-cols-2">
                <div>
                  <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Nama Lengkap Pelanggan</label>
                  <input
                    type="text"
                    required
                    className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900"
                    value={custName}
                    onChange={(e) => {
                      setCustName(e.target.value);
                      // Auto-fill recipient name if they match
                      setRecipientName(e.target.value);
                    }}
                    placeholder="Masukkan nama pembeli..."
                  />
                </div>
                <div>
                  <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Nama Penerima / Pengambil</label>
                  <input
                    type="text"
                    required
                    className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900"
                    value={recipientName}
                    onChange={(e) => setRecipientName(e.target.value)}
                    placeholder="Nama yang akan mengambil/menerima..."
                  />
                </div>
              </div>

              <div className="grid gap-4 grid-cols-2">
                <div>
                  <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">No. Telepon / WhatsApp</label>
                  <input
                    type="text"
                    required
                    className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900 font-mono"
                    value={custPhone}
                    onChange={(e) => setCustPhone(e.target.value)}
                    placeholder="Contoh: 081234..."
                  />
                </div>
                <div>
                  <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Tanggal Pemesanan</label>
                  <input
                    type="date"
                    required
                    className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900 font-mono"
                    value={orderDate}
                    onChange={(e) => setOrderDate(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid gap-4 grid-cols-2">
                <div>
                  <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Ukuran / Size Pemesanan</label>
                  {SEED_SIZE_OPTIONS[selectedSeedForOrder.id] ? (
                    <div className="space-y-1.5">
                      <select
                        className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900 font-bold text-slate-700 dark:text-slate-300"
                        value={SEED_SIZE_OPTIONS[selectedSeedForOrder.id].some(opt => opt.size === orderSize) ? orderSize : 'Kustom'}
                        onChange={(e) => {
                          const val = e.target.value;
                          if (val === 'Kustom') {
                            setOrderSize('');
                          } else {
                            setOrderSize(val);
                            // Auto-set the unit price based on this size option!
                            const match = SEED_SIZE_OPTIONS[selectedSeedForOrder.id].find(opt => opt.size === val);
                            if (match) {
                              setSelectedUnitPrice(match.price);
                              setIsCustomPrice(false);
                            }
                          }
                        }}
                      >
                        {SEED_SIZE_OPTIONS[selectedSeedForOrder.id].map((opt) => (
                          <option key={opt.size} value={opt.size}>
                            {opt.size} (Rp {opt.price.toLocaleString('id-ID')} / {selectedSeedForOrder.category === 'konsumsi' || selectedSeedForOrder.category === 'vaname' ? 'Kg' : 'ekor'})
                          </option>
                        ))}
                        <option value="Kustom">Tulis Ukuran Kustom...</option>
                      </select>
                      
                      {!SEED_SIZE_OPTIONS[selectedSeedForOrder.id].some(opt => opt.size === orderSize) && (
                        <input
                          type="text"
                          required
                          className="w-full rounded-lg border border-slate-200 bg-white p-2 dark:border-slate-800 dark:bg-slate-900 font-medium text-xs mt-1"
                          value={orderSize}
                          onChange={(e) => setOrderSize(e.target.value)}
                          placeholder="Masukkan ukuran kustom..."
                        />
                      )}
                    </div>
                  ) : (
                    <input
                      type="text"
                      required
                      className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900"
                      value={orderSize}
                      onChange={(e) => setOrderSize(e.target.value)}
                      placeholder="Contoh: 3-5 cm, PL-10..."
                    />
                  )}
                </div>
                <div>
                  <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Harga Satuan (Pilihan Range)</label>
                  <div className="space-y-1.5">
                    <select
                      className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900 font-mono font-bold text-blue-600 dark:text-blue-400"
                      value={isCustomPrice ? 'custom' : selectedUnitPrice}
                      onChange={(e) => {
                        const val = e.target.value;
                        if (val === 'custom') {
                          setIsCustomPrice(true);
                        } else {
                          setIsCustomPrice(false);
                          setSelectedUnitPrice(Number(val));
                        }
                      }}
                    >
                      {getUnitPriceOptions().map((price) => {
                        let label = `Rp ${price.toLocaleString('id-ID')}`;
                        if (price === selectedSeedForOrder.priceMin) label += ' (Harga Min)';
                        else if (price === selectedSeedForOrder.priceMax) label += ' (Harga Maks)';
                        else if (price === selectedSeedForOrder.pricePerUnit) label += ' (Harga Acuan)';
                        
                        const sizeOptions = SEED_SIZE_OPTIONS[selectedSeedForOrder.id];
                        if (sizeOptions) {
                          const match = sizeOptions.find(opt => opt.price === price);
                          if (match) label += ` (Ukuran ${match.size})`;
                        }

                        return (
                          <option key={price} value={price}>
                            {label}
                          </option>
                        );
                      })}
                      <option value="custom">Tulis Harga Kustom...</option>
                    </select>

                    {isCustomPrice && (
                      <div className="relative mt-1">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 font-bold text-slate-400 font-sans text-xs">Rp</span>
                        <input
                          type="number"
                          required
                          min={1}
                          className="w-full rounded-lg border border-slate-200 bg-white pl-8 pr-12 py-2 dark:border-slate-800 dark:bg-slate-900 font-mono font-bold text-xs"
                          value={selectedUnitPrice || ''}
                          onChange={(e) => setSelectedUnitPrice(Number(e.target.value))}
                          placeholder="Masukkan harga kustom..."
                        />
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-slate-500 font-sans">
                          / {selectedSeedForOrder.category === 'konsumsi' || selectedSeedForOrder.category === 'vaname' ? 'Kg' : 'ekor'}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="grid gap-4 grid-cols-2">
                <div>
                  <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">
                    Jumlah Pesanan ({selectedSeedForOrder.category === 'konsumsi' || selectedSeedForOrder.category === 'vaname' ? 'Kg' : 'Ekor'})
                  </label>
                  <input
                    type="number"
                    required
                    min={selectedSeedForOrder.category === 'konsumsi' || selectedSeedForOrder.category === 'vaname' ? 5 : 100}
                    max={selectedSeedForOrder.stock}
                    className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900 font-mono font-bold"
                    value={orderQty}
                    onChange={(e) => setOrderQty(Number(e.target.value))}
                  />
                </div>
                <div>
                  <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Metode Pembayaran</label>
                  <select
                    className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900 font-medium text-slate-700 dark:text-slate-300"
                    value={payMethod}
                    onChange={(e) => setPayMethod(e.target.value)}
                  >
                    <option value="Transfer Bank Mandiri">Transfer Bank Mandiri (Faktur UPTD)</option>
                    <option value="Transfer Bank BNI">Transfer Bank BNI (Faktur UPTD)</option>
                    <option value="Bayar Tunai di Balai">Bayar Tunai / Cash di Balai Benih</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Alamat Lengkap Pengiriman</label>
                <input
                  type="text"
                  className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900"
                  value={custAddress}
                  onChange={(e) => setCustAddress(e.target.value)}
                  placeholder="Kecamatan, Kabupaten / Kota..."
                />
              </div>

              <div>
                <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Catatan Tambahan (Opsional)</label>
                <textarea
                  rows={2}
                  className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900"
                  value={orderNotes}
                  onChange={(e) => setOrderNotes(e.target.value)}
                  placeholder="Contoh: Kirim hari Sabtu pagi, butuh tabung oksigen..."
                />
              </div>

              {/* Staff Validation Section */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/40 p-4 space-y-3">
                <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-1.5">
                  <CheckSquare className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                  <span className="font-extrabold text-slate-700 dark:text-slate-300">Validasi &amp; Persetujuan Staf</span>
                </div>
                
                {['Kepala UPTD', 'Kasubbag TU', 'Staf', 'Bendahara'].includes(currentUser.role) ? (
                  <div className="space-y-3">
                    <label className="flex items-start gap-2.5 cursor-pointer">
                      <input
                        type="checkbox"
                        className="mt-0.5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 h-4 w-4"
                        checked={isValidatedByStaff}
                        onChange={(e) => setIsValidatedByStaff(e.target.checked)}
                      />
                      <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                        Saya menyetujui dan memvalidasi pesanan benih online ini atas nama Staf Pelaksana BBKI
                      </span>
                    </label>
                    {isValidatedByStaff && (
                      <div>
                        <label className="mb-1 block font-bold text-slate-500">Nama Staf Validator / Pemeriksa</label>
                        <input
                          type="text"
                          required
                          className="w-full rounded-lg border border-slate-200 bg-white p-2 dark:border-slate-800 dark:bg-slate-900 font-medium"
                          value={staffValidatorName}
                          onChange={(e) => setStaffValidatorName(e.target.value)}
                          placeholder="Masukkan nama staf pemeriksa..."
                        />
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-slate-500 text-[11px] leading-relaxed space-y-2">
                    <p>
                      Pesanan Anda akan masuk ke sistem sebagai <span className="font-bold text-amber-600">Menunggu Pembayaran</span> dan memerlukan pemeriksaan/validasi fisik serta dokumen oleh Staf Administrasi BBKI Kotabaru sebelum disiapkan.
                    </p>
                    <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 font-semibold bg-indigo-50/50 dark:bg-indigo-950/20 p-2 rounded-lg border border-indigo-100/50 dark:border-indigo-950/50">
                      <div className="h-1.5 w-1.5 rounded-full bg-indigo-600 animate-pulse"></div>
                      <span>Status Validasi: Menunggu Persetujuan Staf</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Realtime Pricing Calculator */}
              <div className="rounded-xl bg-blue-50/50 p-4 dark:bg-blue-950/20 border border-blue-100 dark:border-blue-900 text-xs">
                <div className="flex justify-between items-center text-slate-600 dark:text-slate-400">
                  <span>Harga Satuan Terpilih:</span>
                  <span className="font-mono font-bold text-slate-800 dark:text-slate-200">
                    Rp {selectedUnitPrice.toLocaleString('id-ID')} / {selectedSeedForOrder.category === 'konsumsi' || selectedSeedForOrder.category === 'vaname' ? 'Kg' : 'ekor'}
                  </span>
                </div>
                <div className="flex justify-between items-center mt-1.5 text-slate-600 dark:text-slate-400">
                  <span>Subtotal:</span>
                  <span className="font-mono">{orderQty.toLocaleString('id-ID')} x Rp {selectedUnitPrice.toLocaleString('id-ID')}</span>
                </div>
                <div className="flex justify-between items-center mt-1.5 pt-1.5 border-t border-blue-100 dark:border-blue-900">
                  <span className="font-extrabold text-slate-800 dark:text-slate-200">Total Pembayaran:</span>
                  <span className="text-sm font-extrabold text-blue-600 dark:text-blue-400 font-mono">
                    Rp {(orderQty * selectedUnitPrice).toLocaleString('id-ID')}
                  </span>
                </div>
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  className="rounded-lg border border-slate-200 px-4 py-2 font-bold text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-400"
                  onClick={() => setShowOrderModal(false)}
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-blue-600 px-5 py-2 font-bold text-white hover:bg-blue-700 shadow-md"
                >
                  Konfirmasi Pemesanan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Edit Order Status */}
      {showEditOrderModal && editingOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl dark:bg-slate-950 border border-slate-100 dark:border-slate-800">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                Ubah Status &amp; No. Faktur Pemesanan
              </h3>
              <button onClick={() => setShowEditOrderModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveOrderStatus} className="space-y-4 text-xs">
              <div className="rounded-lg bg-slate-50 p-3 dark:bg-slate-900 border border-slate-100 dark:border-slate-800">
                <p className="font-semibold text-slate-500">Nama Pembeli: <strong className="text-slate-800 dark:text-slate-200">{editingOrder.customerName}</strong></p>
                <p className="font-semibold text-slate-500 mt-1">Total Transaksi: <strong className="text-blue-600 font-mono">Rp {editingOrder.totalPrice.toLocaleString('id-ID')}</strong></p>
              </div>

              <div>
                <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">No. Faktur (Nomor Surat Pesanan)</label>
                <input
                  id="edit-order-receipt-number"
                  type="text"
                  required
                  className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900 font-mono font-bold text-slate-800 dark:text-slate-100"
                  value={orderReceiptNumberField}
                  onChange={(e) => setOrderReceiptNumberField(e.target.value)}
                  placeholder="Contoh: INV-20260625-7821"
                />
              </div>

              <div>
                <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Pilih Status Baru</label>
                <select
                  className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900 font-semibold text-slate-700 dark:text-slate-200"
                  value={orderStatusField}
                  onChange={(e) => setOrderStatusField(e.target.value as OrderStatus)}
                >
                  <option value="Menunggu Pembayaran">Menunggu Pembayaran (Belum Lunas)</option>
                  <option value="Diproses">Diproses (Packing Oksigen)</option>
                  <option value="Siap Diambil">Siap Diambil (Ready di Kolam UPTD)</option>
                  <option value="Selesai">Selesai (Sudah Diambil &amp; Lunas)</option>
                  <option value="Dibatalkan">Dibatalkan (Batalkan Pesanan)</option>
                </select>
              </div>

              {/* Validation checkbox in status edit */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/40 p-3 space-y-2">
                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    className="mt-0.5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 h-4 w-4"
                    checked={isValidatedByStaff}
                    onChange={(e) => setIsValidatedByStaff(e.target.checked)}
                  />
                  <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                    Sahkan / Validasi Pesanan Online ini (Staf)
                  </span>
                </label>
                {isValidatedByStaff && (
                  <div>
                    <label className="mb-1 block font-bold text-slate-500">Nama Staf Validator</label>
                    <input
                      type="text"
                      required
                      className="w-full rounded-lg border border-slate-200 bg-white p-2 dark:border-slate-800 dark:bg-slate-900 font-medium"
                      value={staffValidatorName}
                      onChange={(e) => setStaffValidatorName(e.target.value)}
                      placeholder="Nama staf..."
                    />
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  className="rounded-lg border border-slate-200 px-4 py-2 font-bold text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-400"
                  onClick={() => setShowEditOrderModal(false)}
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-blue-600 px-5 py-2 font-bold text-white hover:bg-blue-700 shadow-md"
                >
                  Update Status
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Full Edit Order (Daftar Pesanan Benih Masuk) */}
      {showFullEditOrderModal && fullEditingOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-xl rounded-2xl bg-white p-6 shadow-2xl dark:bg-slate-950 border border-slate-100 dark:border-slate-800 max-h-[90vh] overflow-y-auto">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Edit2 className="h-4 w-4 text-amber-600" />
                <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                  Edit Data Pesanan Benih
                </h3>
              </div>
              <button onClick={() => setShowFullEditOrderModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveFullEditOrder} className="space-y-4 text-xs">
              <div className="grid gap-4 grid-cols-1 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">No. Faktur (Nomor Surat)</label>
                  <input
                    id="full-edit-order-receipt"
                    type="text"
                    required
                    className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900 font-mono font-bold text-slate-800 dark:text-slate-100"
                    value={editOrderReceiptNumber}
                    onChange={(e) => setEditOrderReceiptNumber(e.target.value)}
                    placeholder="Contoh: INV-20260625-7821"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Tanggal Pemesanan</label>
                  <input
                    id="full-edit-order-date"
                    type="date"
                    required
                    className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900 font-mono"
                    value={editOrderDate}
                    onChange={(e) => setEditOrderDate(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid gap-4 grid-cols-1 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Nama Pelanggan / Pemesan</label>
                  <input
                    id="full-edit-order-customer"
                    type="text"
                    required
                    className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900 font-medium"
                    value={editOrderCustomerName}
                    onChange={(e) => setEditOrderCustomerName(e.target.value)}
                  />
                </div>
                <div>
                  <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Nama Penerima / Pengambil</label>
                  <input
                    id="full-edit-order-recipient"
                    type="text"
                    required
                    className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900 font-medium"
                    value={editOrderRecipientName}
                    onChange={(e) => setEditOrderRecipientName(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid gap-4 grid-cols-1 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">No. Telepon / WhatsApp</label>
                  <input
                    id="full-edit-order-phone"
                    type="text"
                    required
                    className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900 font-mono"
                    value={editOrderCustomerPhone}
                    onChange={(e) => setEditOrderCustomerPhone(e.target.value)}
                  />
                </div>
                <div>
                  <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Alamat Lengkap</label>
                  <input
                    id="full-edit-order-address"
                    type="text"
                    className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900"
                    value={editOrderCustomerAddress}
                    onChange={(e) => setEditOrderCustomerAddress(e.target.value)}
                    placeholder="Kecamatan, Kabupaten / Kota..."
                  />
                </div>
              </div>

              <div className="grid gap-4 grid-cols-1 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Komoditas Benih</label>
                  <select
                    id="full-edit-order-seed"
                    className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900 font-semibold text-slate-700 dark:text-slate-200"
                    value={editOrderSeedId}
                    onChange={(e) => {
                      const nextId = e.target.value;
                      setEditOrderSeedId(nextId);
                      const nextSeed = seeds.find(s => s.id === nextId);
                      if (nextSeed) {
                        const opts = SEED_SIZE_OPTIONS[nextSeed.id];
                        if (opts && opts.length > 0) {
                          setEditOrderSize(opts[0].size);
                          setEditOrderUnitPrice(opts[0].price);
                        } else {
                          setEditOrderSize(nextSeed.size || '');
                          setEditOrderUnitPrice(nextSeed.priceMin || nextSeed.pricePerUnit || 0);
                        }
                      }
                    }}
                  >
                    {!seeds.some(s => s.id === editOrderSeedId) && (
                      <option value={editOrderSeedId}>{fullEditingOrder.seedName}</option>
                    )}
                    {seeds.map((s) => {
                      const catLabel =
                        s.category === 'payau'
                          ? 'Benih Payau'
                          : s.category === 'vaname'
                          ? 'Udang Vaname'
                          : s.category === 'konsumsi'
                          ? 'Ikan Konsumsi'
                          : 'Benih Ikan';
                      return (
                        <option key={s.id} value={s.id}>
                          [{catLabel}] {s.name} (Stok: {s.stock.toLocaleString('id-ID')})
                        </option>
                      );
                    })}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Ukuran / Size</label>
                  {SEED_SIZE_OPTIONS[editOrderSeedId] ? (
                    <div className="space-y-1.5">
                      <select
                        className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900 font-semibold text-slate-700 dark:text-slate-200"
                        value={SEED_SIZE_OPTIONS[editOrderSeedId].some(opt => opt.size === editOrderSize) ? editOrderSize : 'Kustom'}
                        onChange={(e) => {
                          const val = e.target.value;
                          if (val === 'Kustom') {
                            setEditOrderSize('');
                          } else {
                            setEditOrderSize(val);
                            const match = SEED_SIZE_OPTIONS[editOrderSeedId].find(opt => opt.size === val);
                            if (match) setEditOrderUnitPrice(match.price);
                          }
                        }}
                      >
                        {SEED_SIZE_OPTIONS[editOrderSeedId].map((opt) => (
                          <option key={opt.size} value={opt.size}>
                            {opt.size} — Rp {opt.price.toLocaleString('id-ID')}
                          </option>
                        ))}
                        <option value="Kustom">Ukuran Kustom...</option>
                      </select>
                      {!SEED_SIZE_OPTIONS[editOrderSeedId].some(opt => opt.size === editOrderSize) && (
                        <input
                          type="text"
                          required
                          className="w-full rounded-lg border border-slate-200 bg-white p-2 dark:border-slate-800 dark:bg-slate-900 font-medium"
                          value={editOrderSize}
                          onChange={(e) => setEditOrderSize(e.target.value)}
                          placeholder="Masukkan ukuran kustom..."
                        />
                      )}
                    </div>
                  ) : (
                    <input
                      id="full-edit-order-size"
                      type="text"
                      className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900"
                      value={editOrderSize}
                      onChange={(e) => setEditOrderSize(e.target.value)}
                      placeholder="Contoh: 3-5 cm, PL-10..."
                    />
                  )}
                </div>
              </div>

              <div className="grid gap-4 grid-cols-1 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">
                    Jumlah / Volume ({(() => {
                      const s = seeds.find(item => item.id === editOrderSeedId);
                      return s?.category === 'konsumsi' || s?.category === 'vaname' || (s?.name || fullEditingOrder.seedName).toLowerCase().includes('vaname') ? 'Kg' : 'Ekor';
                    })()})
                  </label>
                  <input
                    id="full-edit-order-qty"
                    type="number"
                    required
                    min={1}
                    className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900 font-mono font-bold"
                    value={editOrderQty || ''}
                    onChange={(e) => setEditOrderQty(Number(e.target.value))}
                  />
                </div>
                <div>
                  <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Harga Satuan (Rp)</label>
                  <input
                    id="full-edit-order-price"
                    type="number"
                    required
                    min={0}
                    className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900 font-mono font-bold text-blue-600 dark:text-blue-400"
                    value={editOrderUnitPrice}
                    onChange={(e) => setEditOrderUnitPrice(Number(e.target.value))}
                  />
                </div>
              </div>

              <div className="grid gap-4 grid-cols-1 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Metode Pembayaran</label>
                  <select
                    id="full-edit-order-payment"
                    className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900 font-medium text-slate-700 dark:text-slate-300"
                    value={editOrderPayMethod}
                    onChange={(e) => setEditOrderPayMethod(e.target.value)}
                  >
                    <option value="Transfer Bank Mandiri">Transfer Bank Mandiri (Faktur UPTD)</option>
                    <option value="Transfer Bank BNI">Transfer Bank BNI (Faktur UPTD)</option>
                    <option value="Bayar Tunai di Balai">Bayar Tunai / Cash di Balai Benih</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Status Pesanan</label>
                  <select
                    id="full-edit-order-status"
                    className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900 font-semibold text-slate-700 dark:text-slate-200"
                    value={editOrderStatus}
                    onChange={(e) => setEditOrderStatus(e.target.value as OrderStatus)}
                  >
                    <option value="Menunggu Pembayaran">Menunggu Pembayaran (Belum Lunas)</option>
                    <option value="Diproses">Diproses (Packing Oksigen)</option>
                    <option value="Siap Diambil">Siap Diambil (Ready di Kolam UPTD)</option>
                    <option value="Selesai">Selesai (Sudah Diambil &amp; Lunas)</option>
                    <option value="Dibatalkan">Dibatalkan (Batalkan Pesanan)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Catatan Tambahan</label>
                <textarea
                  id="full-edit-order-notes"
                  rows={2}
                  className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900"
                  value={editOrderNotes}
                  onChange={(e) => setEditOrderNotes(e.target.value)}
                  placeholder="Catatan pesanan..."
                />
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/40 p-3 space-y-2">
                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    className="mt-0.5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 h-4 w-4"
                    checked={editOrderValidated}
                    onChange={(e) => setEditOrderValidated(e.target.checked)}
                  />
                  <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                    Sahkan / Validasi Pesanan Online ini (Staf)
                  </span>
                </label>
                {editOrderValidated && (
                  <div>
                    <label className="mb-1 block font-bold text-slate-500">Nama Staf Validator</label>
                    <input
                      type="text"
                      required
                      className="w-full rounded-lg border border-slate-200 bg-white p-2 dark:border-slate-800 dark:bg-slate-900 font-medium"
                      value={editOrderValidatorName}
                      onChange={(e) => setEditOrderValidatorName(e.target.value)}
                      placeholder="Nama staf..."
                    />
                  </div>
                )}
              </div>

              <div className="rounded-xl bg-blue-50/50 p-3.5 dark:bg-blue-950/20 border border-blue-100 dark:border-blue-900 flex items-center justify-between">
                <span className="font-bold text-slate-700 dark:text-slate-300">Total Harga Baru:</span>
                <span className="text-sm font-extrabold text-blue-600 dark:text-blue-400 font-mono">
                  Rp {(Number(editOrderQty || 0) * Number(editOrderUnitPrice || 0)).toLocaleString('id-ID')}
                </span>
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  className="rounded-lg border border-slate-200 px-4 py-2 font-bold text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-400"
                  onClick={() => setShowFullEditOrderModal(false)}
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-amber-600 px-5 py-2 font-bold text-white hover:bg-amber-700 shadow-md"
                >
                  Simpan Perubahan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL PRINTABLE: Cetak Struk (Receipt) */}
      {showReceiptModal && selectedOrderForReceipt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 p-4 backdrop-blur-sm print:absolute print:inset-0 print:bg-white print:p-0">
          <div className="w-full max-w-sm rounded-xl bg-white p-6 shadow-2xl dark:bg-slate-900 print:max-w-full print:rounded-none print:shadow-none print:border-none print:p-8">
            
            {/* Struk Content Frame */}
            <div id="physical-receipt" className="border border-dashed border-slate-300 p-5 font-mono text-xs text-slate-800 dark:text-slate-200 bg-slate-50 dark:bg-slate-950/80 print:bg-white print:border-none">
              
              {/* Receipt Header */}
              <div className="text-center space-y-1">
                <h2 className="text-sm font-extrabold uppercase">UPTD. BBKI KOTABARU</h2>
                <p className="text-[9px] leading-tight text-slate-500">
                  Dinas Perikanan, Kab. Kotabaru<br />
                  Jl. Raya Berangas KM 11 Desa Gedambaan Kotabaru<br />
                  Telp: 0858-21133676 | Email: balaibenihikan5@gmail.com<br />
                  IG: uptd_bbki_kotabaru
                </p>
                <div className="border-b border-dashed border-slate-300 my-3" />
              </div>

              {/* Receipt Body Meta */}
              <div className="space-y-1.5 text-[10px]">
                <div className="flex justify-between">
                  <span>No. Faktur:</span>
                  <span className="font-bold">{selectedOrderForReceipt.receiptNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span>Tanggal Pesan:</span>
                  <span>
                    {selectedOrderForReceipt.orderDate ? (
                      new Date(selectedOrderForReceipt.orderDate).toLocaleDateString('id-ID', { day: '2-digit', month: '2-digit', year: 'numeric' })
                    ) : (
                      new Date(selectedOrderForReceipt.createdAt).toLocaleDateString('id-ID')
                    )}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Pelanggan:</span>
                  <span className="truncate max-w-[150px]">{selectedOrderForReceipt.customerName}</span>
                </div>
                <div className="flex justify-between">
                  <span>No. Telp:</span>
                  <span>{selectedOrderForReceipt.customerPhone}</span>
                </div>
                <div className="flex justify-between">
                  <span>Nama Penerima:</span>
                  <span className="truncate max-w-[150px]">{selectedOrderForReceipt.recipientName || selectedOrderForReceipt.customerName}</span>
                </div>
                {selectedOrderForReceipt.orderSize && (
                  <div className="flex justify-between">
                    <span>Ukuran/Size:</span>
                    <span>{selectedOrderForReceipt.orderSize}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Metode:</span>
                  <span>{selectedOrderForReceipt.paymentMethod}</span>
                </div>
              </div>

              <div className="border-b border-dashed border-slate-300 my-3.5" />

              {/* Receipt Items */}
              <div className="space-y-2">
                <div className="font-bold text-slate-600 dark:text-slate-400 uppercase text-[9px] tracking-wider">Deskripsi Item</div>
                <div className="flex justify-between text-[11px]">
                  <div>
                    <span className="font-bold">{selectedOrderForReceipt.seedName}</span>
                    <div className="text-[10px] text-slate-400">
                      {selectedOrderForReceipt.quantity.toLocaleString('id-ID')}{' '}
                      {(() => {
                        const recSeed = seeds.find(s => s.id === selectedOrderForReceipt.seedId);
                        return recSeed?.category === 'konsumsi' || recSeed?.category === 'vaname' || selectedOrderForReceipt.seedName.toLowerCase().includes('vaname') ? 'kg' : 'ekor';
                      })()}{' '}
                      x Rp {(selectedOrderForReceipt.totalPrice / selectedOrderForReceipt.quantity).toLocaleString('id-ID')}
                    </div>
                  </div>
                  <span className="font-bold">Rp {selectedOrderForReceipt.totalPrice.toLocaleString('id-ID')}</span>
                </div>
              </div>

              <div className="border-b border-dashed border-slate-300 my-4" />

              {/* Total calculations */}
              <div className="space-y-1.5 text-[11px]">
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span>Rp {selectedOrderForReceipt.totalPrice.toLocaleString('id-ID')}</span>
                </div>
                <div className="flex justify-between">
                  <span>Pajak (0%):</span>
                  <span>Rp 0</span>
                </div>
                <div className="flex justify-between text-xs font-bold border-t border-dashed border-slate-200 pt-1.5">
                  <span>TOTAL AKHIR:</span>
                  <span>Rp {selectedOrderForReceipt.totalPrice.toLocaleString('id-ID')}</span>
                </div>
              </div>

              <div className="border-b border-dashed border-slate-300 my-4" />

              {/* Status Warning & Footer */}
              <div className="text-center space-y-2">
                <span className={`inline-block px-3 py-1 rounded-full text-[9px] font-bold border ${
                  selectedOrderForReceipt.status === 'Selesai'
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
                    : 'bg-amber-50 text-amber-700 border-amber-100'
                }`}>
                  Faktur Status: {selectedOrderForReceipt.status.toUpperCase()}
                </span>
                
                <p className="text-[9px] leading-tight text-slate-400 pt-1">
                  Terima kasih atas kepercayaan Anda membeli benih ikan unggul di UPTD. BBKI Kotabaru.<br />
                  Benih bersertifikat bebas penyakit.
                </p>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="mt-5 flex justify-end gap-2 print:hidden">
              <button
                className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-400"
                onClick={() => setShowReceiptModal(false)}
              >
                Tutup
              </button>
              <button
                className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-5 py-2 text-xs font-bold text-white hover:bg-blue-700 shadow-md"
                onClick={handlePrintReceipt}
              >
                <Printer className="h-4 w-4" />
                <span>Cetak Struk</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL PRINTABLE: Surat Pesanan Online */}
      {showSuratPesananModal && selectedOrderForSurat && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 p-4 backdrop-blur-sm print:absolute print:inset-0 print:bg-white print:p-0">
          <div className="w-full max-w-2xl rounded-xl bg-white p-6 shadow-2xl dark:bg-slate-900 print:max-w-full print:rounded-none print:shadow-none print:border-none print:p-8">
            
            {/* Document Frame */}
            <div id="surat-pesanan-paper" className="border border-slate-200 p-6 font-serif text-xs text-slate-800 bg-white print:border-none dark:text-slate-200 dark:bg-slate-950/30">
              
              {/* Document Title */}
              <div className="text-center mt-2 mb-6">
                <h1 className="text-sm font-extrabold underline uppercase tracking-wide text-slate-900 dark:text-white">SURAT PESANAN BENIH ONLINE</h1>
              </div>

              {/* Surat Body */}
              <div className="space-y-4 font-sans text-xs">
                <p className="leading-relaxed text-justify">
                  Yang bertanda tangan di bawah ini mengajukan permohonan pemesanan benih ikan online pada UPTD Balai Benih Kesehatan Ikan (BBKI) Kotabaru, dengan rincian data sebagai berikut:
                </p>

                {/* Section 1: Pemesan */}
                <div className="space-y-2">
                  <h3 className="font-bold border-b border-slate-200 pb-1 text-slate-700 dark:text-slate-300">I. DATA PEMESAN (PELANGGAN)</h3>
                  <table className="w-full text-left text-[11px] leading-relaxed">
                    <tbody>
                      <tr>
                        <td className="w-1/3 font-semibold text-slate-500 py-1">Nama Pemesan</td>
                        <td className="w-4 py-1">:</td>
                        <td className="font-bold text-slate-800 dark:text-slate-200 py-1">{selectedOrderForSurat.customerName}</td>
                      </tr>
                      <tr>
                        <td className="font-semibold text-slate-500 py-1">Nomor Telepon/WA</td>
                        <td className="py-1">:</td>
                        <td className="font-mono text-slate-800 dark:text-slate-200 py-1">{selectedOrderForSurat.customerPhone}</td>
                      </tr>
                      <tr>
                        <td className="font-semibold text-slate-500 py-1">Alamat Lengkap</td>
                        <td className="py-1">:</td>
                        <td className="text-slate-800 dark:text-slate-200 py-1">{selectedOrderForSurat.customerAddress || 'Kabupaten Kotabaru, Kalimantan Selatan'}</td>
                      </tr>
                      <tr>
                        <td className="font-semibold text-slate-500 py-1">Nama Penerima/Pengambil</td>
                        <td className="py-1">:</td>
                        <td className="text-slate-800 dark:text-slate-200 py-1 font-semibold">{selectedOrderForSurat.recipientName || selectedOrderForSurat.customerName}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                {/* Section 2: Detail Benih */}
                <div className="space-y-2">
                  <h3 className="font-bold border-b border-slate-200 pb-1 text-slate-700 dark:text-slate-300">II. RINCIAN BARANG / BENIH YANG DIPESAN</h3>
                  <table className="w-full text-left text-[11px] leading-relaxed">
                    <tbody>
                      <tr>
                        <td className="w-1/3 font-semibold text-slate-500 py-1">Nama Komoditas</td>
                        <td className="w-4 py-1">:</td>
                        <td className="font-bold text-slate-800 dark:text-slate-200 py-1">{selectedOrderForSurat.seedName}</td>
                      </tr>
                      <tr>
                        <td className="font-semibold text-slate-500 py-1">Ukuran / Size</td>
                        <td className="py-1">:</td>
                        <td className="font-semibold text-slate-800 dark:text-slate-200 py-1">{selectedOrderForSurat.orderSize || '-'}</td>
                      </tr>
                      <tr>
                        <td className="font-semibold text-slate-500 py-1">Volume / Jumlah</td>
                        <td className="py-1">:</td>
                        <td className="font-mono font-bold text-slate-800 dark:text-slate-200 py-1">
                          {selectedOrderForSurat.quantity.toLocaleString('id-ID')}{' '}
                          {(() => {
                            const recSeed = seeds.find(s => s.id === selectedOrderForSurat.seedId);
                            return recSeed?.category === 'konsumsi' || recSeed?.category === 'vaname' || selectedOrderForSurat.seedName.toLowerCase().includes('vaname') ? 'kg' : 'ekor';
                          })()}
                        </td>
                      </tr>
                      <tr>
                        <td className="font-semibold text-slate-500 py-1">Total Nilai Pemesanan</td>
                        <td className="py-1">:</td>
                        <td className="font-mono font-bold text-blue-600 dark:text-blue-400 py-1">
                          Rp {selectedOrderForSurat.totalPrice.toLocaleString('id-ID')}
                        </td>
                      </tr>
                      <tr>
                        <td className="font-semibold text-slate-500 py-1">Metode Pembayaran</td>
                        <td className="py-1">:</td>
                        <td className="font-semibold text-slate-800 dark:text-slate-200 py-1">{selectedOrderForSurat.paymentMethod}</td>
                      </tr>
                      <tr>
                        <td className="font-semibold text-slate-500 py-1">Keterangan Khusus</td>
                        <td className="py-1">:</td>
                        <td className="italic text-slate-600 dark:text-slate-400 py-1">{selectedOrderForSurat.notes || '-'}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                {/* Section 3: Pernyataan & Validasi */}
                <div className={`space-y-1.5 rounded-lg border p-3 ${selectedOrderForSurat.isValidatedByStaff ? 'border-indigo-100 bg-indigo-50/40 dark:border-indigo-950/30 dark:bg-indigo-950/10' : 'border-amber-100 bg-amber-50/40 dark:border-amber-950/30 dark:bg-amber-950/10'}`}>
                  <p className={`font-semibold ${selectedOrderForSurat.isValidatedByStaff ? 'text-indigo-900 dark:text-indigo-300' : 'text-amber-900 dark:text-amber-300'}`}>III. STATUS VALIDASI LAYANAN ONLINE</p>
                  <p className={`text-[11px] leading-relaxed ${selectedOrderForSurat.isValidatedByStaff ? 'text-indigo-700/90 dark:text-indigo-400' : 'text-amber-700/90 dark:text-amber-400'}`}>
                    {selectedOrderForSurat.isValidatedByStaff ? (
                      `Pemesanan ini dilakukan secara online melalui aplikasi BBKI-Online dan telah TERVALIDASI oleh Staf Administrasi (${selectedOrderForSurat.staffValidatorName || 'Ahmad Fauzi, A.Md'}) yang bertugas di Balai Benih Kesehatan Ikan Kotabaru. Surat pesanan ini memiliki kedudukan sah sebagai dokumen perencanaan pengambilan benih.`
                    ) : (
                      "Pemesanan ini dilakukan secara online melalui aplikasi BBKI-Online dan saat ini MENUNGGU VALIDASI/PERSETUJUAN oleh Staf Administrasi yang bertugas di Balai Benih Kesehatan Ikan Kotabaru sebelum proses penyediaan fisik benih dapat dilakukan."
                    )}
                  </p>
                </div>
              </div>

              {/* Signature Blocks */}
              <div className="mt-12 grid grid-cols-2 text-xs font-sans print:mt-12">
                <div className="space-y-16 text-left">
                  <div>
                    <p className="font-semibold">Pemohon / Pemesan,</p>
                  </div>
                  <div>
                    <p className="font-bold underline">{selectedOrderForSurat.customerName}</p>
                    <p className="text-[10px] text-slate-500 font-medium">Pelanggan Online</p>
                  </div>
                </div>

                <div className="text-right space-y-12">
                  <div>
                    <p>Kotabaru, {selectedOrderForSurat.orderDate ? (
                      new Date(selectedOrderForSurat.orderDate).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
                    ) : (
                      new Date(selectedOrderForSurat.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
                    )}</p>
                    <p className="font-semibold text-slate-800 dark:text-slate-200">Divalidasi Oleh,</p>
                    <p className="text-[10px] text-slate-500 font-medium">Staf Administrasi BBKI Kotabaru</p>
                  </div>
                  <div className="relative">
                    {/* Digitally Validated Badge */}
                    {selectedOrderForSurat.isValidatedByStaff ? (
                      <div className="absolute right-0 bottom-12 rotate-[-4deg] border-2 border-emerald-500 bg-emerald-50/90 px-3 py-1 rounded text-[10px] font-bold text-emerald-600 shadow-sm uppercase tracking-wider font-mono">
                        ✓ VALIDATED ONLINE
                        <div className="text-[8px] font-medium text-emerald-500 normal-case">Staf Administrasi UPTD</div>
                      </div>
                    ) : (
                      <div className="absolute right-0 bottom-12 rotate-[-4deg] border-2 border-amber-500 bg-amber-50/90 px-3 py-1 rounded text-[10px] font-bold text-amber-600 shadow-sm uppercase tracking-wider font-mono">
                        ⌛ PENDING VALIDASI
                        <div className="text-[8px] font-medium text-amber-500 normal-case">Staf Administrasi UPTD</div>
                      </div>
                    )}
                    <p className="font-bold underline text-slate-800 dark:text-slate-200">{selectedOrderForSurat.isValidatedByStaff ? (selectedOrderForSurat.staffValidatorName || 'Ahmad Fauzi, A.Md') : '................................................'}</p>
                    <p className="text-[10px] text-slate-500 font-mono">Staf Pelaksana Teknis</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="mt-6 flex justify-end gap-2 print:hidden">
              <button
                className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-400 dark:hover:bg-slate-800"
                onClick={() => setShowSuratPesananModal(false)}
              >
                Tutup
              </button>
              <button
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-5 py-2 text-xs font-bold text-white hover:bg-indigo-700 shadow-md"
                onClick={handlePrintReceipt}
              >
                <Printer className="h-4 w-4" />
                <span>Download &amp; Cetak Surat</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL PRINTABLE: Cetak Nota Pesanan */}
      {showNotaModal && selectedOrderForNota && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 p-4 backdrop-blur-sm print:absolute print:inset-0 print:bg-white print:p-0">
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-xl bg-white p-6 shadow-2xl dark:bg-slate-900 print:max-w-full print:max-h-none print:overflow-visible print:rounded-none print:shadow-none print:border-none print:p-8">
            
            {/* Document Frame */}
            <div id="nota-pesanan-paper" className="border border-slate-200 p-6 font-serif text-xs text-slate-800 bg-white print:border-none dark:text-slate-200 dark:bg-slate-950/30">
              
              {/* Government Header (Kop Surat) */}
              <div className="relative flex items-center justify-center gap-3 pb-4 border-b-2 border-double border-slate-800">
                <img
                  src={uptdLogoUrl || '/src/assets/images/logo_saijaan_1783736241120.jpg'}
                  alt="Logo Kabupaten Kotabaru"
                  className="h-14 w-14 object-contain shrink-0 sm:absolute sm:left-2"
                  referrerPolicy="no-referrer"
                />
                <div className="text-center space-y-1 sm:px-16">
                  <h2 className="text-sm font-extrabold uppercase text-slate-900 dark:text-white">PEMERINTAH KABUPATEN KOTABARU</h2>
                  <h2 className="text-sm font-extrabold uppercase text-blue-800 dark:text-blue-400">DINAS PERIKANAN</h2>
                  <h3 className="text-xs font-bold uppercase text-slate-700 dark:text-slate-300">UPTD. BALAI BENIH KESEHATAN IKAN (BBKI)</h3>
                  <p className="text-[10px] leading-tight text-slate-500 font-sans">
                    Alamat: Jl. Raya Berangas KM 11 Desa Gedambaan Kotabaru | Telp: 0858-21133676 | Email: balaibenihikan5@gmail.com | IG: uptd_bbki_kotabaru
                  </p>
                </div>
              </div>

              {/* Document Title */}
              <div className="text-center my-6 space-y-1">
                <h1 className="text-sm font-extrabold underline uppercase tracking-wide text-slate-900 dark:text-white">NOTA PESANAN BENIH IKAN</h1>
                <p className="font-mono text-[10px] text-slate-500">Nomor: NOTA/{selectedOrderForNota.receiptNumber}</p>
              </div>

              {/* Nota Body */}
              <div className="space-y-4 font-sans text-xs">
                
                {/* Metadata Grid */}
                <div className="grid grid-cols-2 gap-4 text-[11px] leading-relaxed">
                  <div>
                    <span className="font-bold text-slate-500 block text-[9px] tracking-wider uppercase mb-1">DITUJUKAN KEPADA:</span>
                    <table className="w-full text-left">
                      <tbody>
                        <tr>
                          <td className="w-24 font-semibold text-slate-500 py-0.5">Nama Pelanggan</td>
                          <td className="w-3 py-0.5">:</td>
                          <td className="font-bold text-slate-800 dark:text-slate-200 py-0.5">{selectedOrderForNota.customerName}</td>
                        </tr>
                        <tr>
                          <td className="font-semibold text-slate-500 py-0.5">No. Telp</td>
                          <td className="py-0.5">:</td>
                          <td className="font-mono text-slate-800 dark:text-slate-200 py-0.5">{selectedOrderForNota.customerPhone}</td>
                        </tr>
                        <tr>
                          <td className="font-semibold text-slate-500 py-0.5">Alamat</td>
                          <td className="py-0.5">:</td>
                          <td className="text-slate-800 dark:text-slate-200 py-0.5 truncate max-w-[180px]">{selectedOrderForNota.customerAddress || 'Kabupaten Kotabaru'}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  <div>
                    <span className="font-bold text-slate-500 block text-[9px] tracking-wider uppercase mb-1">PENGIRIMAN &amp; PEMBAYARAN:</span>
                    <table className="w-full text-left">
                      <tbody>
                        <tr>
                          <td className="w-24 font-semibold text-slate-500 py-0.5">Tanggal Nota</td>
                          <td className="w-3 py-0.5">:</td>
                          <td className="font-mono text-slate-800 dark:text-slate-200 py-0.5">
                            {selectedOrderForNota.orderDate ? (
                              new Date(selectedOrderForNota.orderDate).toLocaleDateString('id-ID', { day: '2-digit', month: '2-digit', year: 'numeric' })
                            ) : (
                              new Date(selectedOrderForNota.createdAt).toLocaleDateString('id-ID')
                            )}
                          </td>
                        </tr>
                        <tr>
                          <td className="font-semibold text-slate-500 py-0.5">Penerima/Pengambil</td>
                          <td className="py-0.5">:</td>
                          <td className="text-slate-800 dark:text-slate-200 py-0.5 font-bold">{selectedOrderForNota.recipientName || selectedOrderForNota.customerName}</td>
                        </tr>
                        <tr>
                          <td className="font-semibold text-slate-500 py-0.5">Metode Bayar</td>
                          <td className="py-0.5">:</td>
                          <td className="text-slate-800 dark:text-slate-200 py-0.5">{selectedOrderForNota.paymentMethod}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Items Table */}
                <div className="mt-4">
                  <span className="font-bold text-slate-500 block mb-2 text-[9px] tracking-wider uppercase">DETAIL KOMODITAS BENIH:</span>
                  <table className="w-full text-left text-[11px] border border-slate-200 dark:border-slate-800">
                    <thead>
                      <tr className="bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 font-bold text-[10px] uppercase">
                        <th className="px-3 py-2 text-center w-10">No</th>
                        <th className="px-3 py-2">Nama Komoditas</th>
                        <th className="px-3 py-2 text-center w-24">Ukuran/Size</th>
                        <th className="px-3 py-2 text-right w-24">Jumlah/Volume</th>
                        <th className="px-3 py-2 text-right w-32">Harga Satuan</th>
                        <th className="px-3 py-2 text-right w-36">Total Harga</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                      <tr>
                        <td className="px-3 py-2.5 text-center font-mono">1</td>
                        <td className="px-3 py-2.5 font-bold text-slate-800 dark:text-slate-200">{selectedOrderForNota.seedName}</td>
                        <td className="px-3 py-2.5 text-center font-semibold text-slate-600 dark:text-slate-400">{selectedOrderForNota.orderSize || '-'}</td>
                        <td className="px-3 py-2.5 text-right font-mono">
                          {selectedOrderForNota.quantity.toLocaleString('id-ID')}{' '}
                          {(() => {
                            const recSeed = seeds.find(s => s.id === selectedOrderForNota.seedId);
                            return recSeed?.category === 'konsumsi' || recSeed?.category === 'vaname' || selectedOrderForNota.seedName.toLowerCase().includes('vaname') ? 'kg' : 'ekor';
                          })()}
                        </td>
                        <td className="px-3 py-2.5 text-right font-mono">
                          Rp {(selectedOrderForNota.totalPrice / selectedOrderForNota.quantity).toLocaleString('id-ID')}
                        </td>
                        <td className="px-3 py-2.5 text-right font-mono font-bold text-slate-800 dark:text-slate-200">
                          Rp {selectedOrderForNota.totalPrice.toLocaleString('id-ID')}
                        </td>
                      </tr>
                      {/* Blank space filler */}
                      <tr className="h-10">
                        <td colSpan={6} className="px-3 py-2 text-center text-slate-400 italic bg-slate-50/20">
                          Satu Item Komoditas Benih (Bebas Penyakit &amp; Lolos Sertifikasi BBKI)
                        </td>
                      </tr>
                      {/* Total calculations */}
                      <tr className="bg-slate-50 dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 font-bold">
                        <td colSpan={4} className="px-3 py-2 text-right font-bold text-slate-600">Subtotal:</td>
                        <td colSpan={2} className="px-3 py-2 text-right font-mono">Rp {selectedOrderForNota.totalPrice.toLocaleString('id-ID')}</td>
                      </tr>
                      <tr className="bg-slate-50 dark:bg-slate-900 font-bold">
                        <td colSpan={4} className="px-3 py-2 text-right text-slate-600">Pajak Pertambahan Nilai (PPN 0%):</td>
                        <td colSpan={2} className="px-3 py-2 text-right font-mono">Rp 0</td>
                      </tr>
                      <tr className="bg-slate-100 dark:bg-slate-800 text-sm font-extrabold border-t-2 border-slate-400">
                        <td colSpan={4} className="px-3 py-2.5 text-right text-slate-800 dark:text-white uppercase tracking-wider">TOTAL AKHIR:</td>
                        <td colSpan={2} className="px-3 py-2.5 text-right font-mono text-blue-600 dark:text-blue-400">Rp {selectedOrderForNota.totalPrice.toLocaleString('id-ID')}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <p className="text-[10px] italic text-slate-500 mt-2">
                  * Catatan: <span className="font-semibold text-slate-700 dark:text-slate-300">
                    Benih ikan telah melewati uji laboratorium kesehatan ikan dan dinyatakan layak disalurkan.
                  </span>
                </p>
              </div>

              {/* Dual Signature Section (Kasubbag TU & Kepala UPTD) */}
              <div className="mt-12 grid grid-cols-2 text-xs font-sans print:mt-12">
                <div className="text-left">
                  <div>
                    <p className="font-semibold text-slate-500">{selectedOrderForNota.notaMengetahuiLabel || DEFAULT_NOTA_MENGETAHUI.label}</p>
                    <p className="font-bold text-slate-800 dark:text-slate-200">{selectedOrderForNota.notaMengetahuiTitle || DEFAULT_NOTA_MENGETAHUI.title}</p>
                  </div>
                  <div className="h-16 my-1 flex items-center justify-start">
                    {selectedOrderForNota.notaMengetahuiSignature && (
                      <img
                        src={selectedOrderForNota.notaMengetahuiSignature}
                        alt="Tanda Tangan Mengetahui"
                        className="max-h-16 max-w-[160px] object-contain dark:invert print:!invert-0"
                      />
                    )}
                  </div>
                  <div>
                    <p className="font-bold underline text-slate-800 dark:text-slate-200">{selectedOrderForNota.notaMengetahuiName || DEFAULT_NOTA_MENGETAHUI.name}</p>
                    {(selectedOrderForNota.notaMengetahuiNip ?? DEFAULT_NOTA_MENGETAHUI.nip) && (
                      <p className="text-[10px] text-slate-500 font-mono">{selectedOrderForNota.notaMengetahuiNip ?? DEFAULT_NOTA_MENGETAHUI.nip}</p>
                    )}
                  </div>
                </div>

                <div className="text-right">
                  <div>
                    <p className="text-slate-500">Kotabaru, {selectedOrderForNota.orderDate ? (
                      new Date(selectedOrderForNota.orderDate).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
                    ) : (
                      new Date(selectedOrderForNota.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
                    )}</p>
                    <p className="font-semibold text-slate-500">{selectedOrderForNota.notaMenyetujuiLabel || DEFAULT_NOTA_MENYETUJUI.label}</p>
                    <p className="font-bold text-slate-800 dark:text-slate-200">{selectedOrderForNota.notaMenyetujuiTitle || DEFAULT_NOTA_MENYETUJUI.title}</p>
                  </div>
                  <div className="h-16 my-1 flex items-center justify-end">
                    {selectedOrderForNota.notaMenyetujuiSignature && (
                      <img
                        src={selectedOrderForNota.notaMenyetujuiSignature}
                        alt="Tanda Tangan Menyetujui"
                        className="max-h-16 max-w-[160px] object-contain ml-auto dark:invert print:!invert-0"
                      />
                    )}
                  </div>
                  <div>
                    <p className="font-bold underline text-slate-800 dark:text-slate-200 font-sans">{selectedOrderForNota.notaMenyetujuiName || DEFAULT_NOTA_MENYETUJUI.name}</p>
                    {(selectedOrderForNota.notaMenyetujuiNip ?? DEFAULT_NOTA_MENYETUJUI.nip) && (
                      <p className="text-[10px] text-slate-500 font-mono">{selectedOrderForNota.notaMenyetujuiNip ?? DEFAULT_NOTA_MENYETUJUI.nip}</p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Inline Edit Signatories Form (Mengetahui & Menyetujui) */}
            {isStaffOrAdmin && isEditingNotaSignatories && (
              <form onSubmit={handleSaveNotaSignatories} className="mt-4 rounded-xl border border-amber-200 bg-amber-50/50 p-4 text-xs dark:border-amber-900/50 dark:bg-amber-950/20 print:hidden space-y-4">
                <div className="flex items-center justify-between border-b border-amber-200/70 pb-2 dark:border-amber-900/50">
                  <span className="font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                    <Edit2 className="h-3.5 w-3.5 text-amber-600" />
                    Edit Penandatangan Nota Pesanan (Mengetahui &amp; Menyetujui)
                  </span>
                  <button
                    type="button"
                    onClick={handleResetNotaSignatories}
                    className="text-[11px] font-semibold text-amber-700 hover:underline dark:text-amber-400"
                  >
                    Reset Default
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {/* Kiri: Mengetahui */}
                  <div className="space-y-2.5 rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
                    <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">Bagian Kiri (Mengetahui)</p>
                    <div>
                      <label className="mb-1 block text-[11px] font-bold text-slate-600 dark:text-slate-400">Keterangan</label>
                      <input
                        id="nota-mengetahui-label"
                        type="text"
                        required
                        className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-950"
                        value={notaMengetahuiLabel}
                        onChange={(e) => setNotaMengetahuiLabel(e.target.value)}
                        placeholder="Mengetahui,"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] font-bold text-slate-600 dark:text-slate-400">Jabatan</label>
                      <input
                        id="nota-mengetahui-title"
                        type="text"
                        required
                        className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-950"
                        value={notaMengetahuiTitle}
                        onChange={(e) => setNotaMengetahuiTitle(e.target.value)}
                        placeholder="Kasubbag Tata Usaha UPTD BBKI"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] font-bold text-slate-600 dark:text-slate-400">Nama Pejabat</label>
                      <input
                        id="nota-mengetahui-name"
                        type="text"
                        required
                        className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-semibold dark:border-slate-700 dark:bg-slate-950"
                        value={notaMengetahuiName}
                        onChange={(e) => setNotaMengetahuiName(e.target.value)}
                        placeholder="Rieke Kesuma Dewi, S.Pi."
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] font-bold text-slate-600 dark:text-slate-400">NIP</label>
                      <input
                        id="nota-mengetahui-nip"
                        type="text"
                        className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-mono dark:border-slate-700 dark:bg-slate-950"
                        value={notaMengetahuiNip}
                        onChange={(e) => setNotaMengetahuiNip(e.target.value)}
                        placeholder="NIP. 198201172009062001"
                      />
                    </div>
                    <SignaturePad
                      id="nota-mengetahui-signature-pad"
                      label="Tanda Tangan (Mengetahui)"
                      value={notaMengetahuiSignature}
                      onChange={setNotaMengetahuiSignature}
                    />
                  </div>

                  {/* Kanan: Menyetujui */}
                  <div className="space-y-2.5 rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
                    <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">Bagian Kanan (Menyetujui)</p>
                    <div>
                      <label className="mb-1 block text-[11px] font-bold text-slate-600 dark:text-slate-400">Keterangan</label>
                      <input
                        id="nota-menyetujui-label"
                        type="text"
                        required
                        className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-950"
                        value={notaMenyetujuiLabel}
                        onChange={(e) => setNotaMenyetujuiLabel(e.target.value)}
                        placeholder="Menyetujui,"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] font-bold text-slate-600 dark:text-slate-400">Jabatan</label>
                      <input
                        id="nota-menyetujui-title"
                        type="text"
                        required
                        className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-950"
                        value={notaMenyetujuiTitle}
                        onChange={(e) => setNotaMenyetujuiTitle(e.target.value)}
                        placeholder="Kepala UPTD. BBKI Kotabaru,"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] font-bold text-slate-600 dark:text-slate-400">Nama Pejabat</label>
                      <input
                        id="nota-menyetujui-name"
                        type="text"
                        required
                        className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-semibold dark:border-slate-700 dark:bg-slate-950"
                        value={notaMenyetujuiName}
                        onChange={(e) => setNotaMenyetujuiName(e.target.value)}
                        placeholder="Susi Aengraini, S.Pi, M.Pi"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] font-bold text-slate-600 dark:text-slate-400">NIP</label>
                      <input
                        id="nota-menyetujui-nip"
                        type="text"
                        className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-mono dark:border-slate-700 dark:bg-slate-950"
                        value={notaMenyetujuiNip}
                        onChange={(e) => setNotaMenyetujuiNip(e.target.value)}
                        placeholder="NIP. 19760504 201101 2 003"
                      />
                    </div>
                    <SignaturePad
                      id="nota-menyetujui-signature-pad"
                      label="Tanda Tangan (Menyetujui)"
                      value={notaMenyetujuiSignature}
                      onChange={setNotaMenyetujuiSignature}
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setIsEditingNotaSignatories(false)}
                    className="rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="rounded-lg bg-amber-600 px-4 py-1.5 text-xs font-bold text-white hover:bg-amber-700 shadow-sm"
                  >
                    Simpan Penandatangan
                  </button>
                </div>
              </form>
            )}

            {/* Modal Actions */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-2 print:hidden">
              <div>
                {isStaffOrAdmin && (
                  <button
                    id="edit-nota-signatories-btn"
                    type="button"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs font-bold text-amber-700 hover:bg-amber-100 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-400"
                    onClick={() => {
                      if (!isEditingNotaSignatories) {
                        setNotaMengetahuiLabel(selectedOrderForNota.notaMengetahuiLabel || DEFAULT_NOTA_MENGETAHUI.label);
                        setNotaMengetahuiTitle(selectedOrderForNota.notaMengetahuiTitle || DEFAULT_NOTA_MENGETAHUI.title);
                        setNotaMengetahuiName(selectedOrderForNota.notaMengetahuiName || DEFAULT_NOTA_MENGETAHUI.name);
                        setNotaMengetahuiNip(selectedOrderForNota.notaMengetahuiNip ?? DEFAULT_NOTA_MENGETAHUI.nip);
                        setNotaMengetahuiSignature(selectedOrderForNota.notaMengetahuiSignature || '');
                        setNotaMenyetujuiLabel(selectedOrderForNota.notaMenyetujuiLabel || DEFAULT_NOTA_MENYETUJUI.label);
                        setNotaMenyetujuiTitle(selectedOrderForNota.notaMenyetujuiTitle || DEFAULT_NOTA_MENYETUJUI.title);
                        setNotaMenyetujuiName(selectedOrderForNota.notaMenyetujuiName || DEFAULT_NOTA_MENYETUJUI.name);
                        setNotaMenyetujuiNip(selectedOrderForNota.notaMenyetujuiNip ?? DEFAULT_NOTA_MENYETUJUI.nip);
                        setNotaMenyetujuiSignature(selectedOrderForNota.notaMenyetujuiSignature || '');
                      }
                      setIsEditingNotaSignatories(prev => !prev);
                    }}
                  >
                    <Edit2 className="h-3.5 w-3.5" />
                    <span>{isEditingNotaSignatories ? 'Tutup Input TTD & Edit' : 'Input TTD & Edit Penandatangan'}</span>
                  </button>
                )}
              </div>
              <div className="flex justify-end gap-2">
                <button
                  className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-400 dark:hover:bg-slate-800"
                  onClick={() => setShowNotaModal(false)}
                >
                  Tutup
                </button>
                <button
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-5 py-2 text-xs font-bold text-white hover:bg-emerald-700 shadow-md"
                  onClick={handlePrintReceipt}
                >
                  <Printer className="h-4 w-4" />
                  <span>Cetak Nota</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Tambah/Edit Pakan Mandiri */}
      {showFeedModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl dark:bg-slate-950 border border-slate-100 dark:border-slate-800">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                {editingFeed ? 'Edit Detail Pakan Mandiri' : 'Tambah Pakan Mandiri Baru'}
              </h3>
              <button onClick={() => setShowFeedModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveFeed} className="space-y-4 text-xs">
              <div className="grid gap-4 grid-cols-2">
                <div>
                  <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Nama Produk Pakan</label>
                  <input
                    type="text"
                    required
                    className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900"
                    value={feedName}
                    onChange={(e) => setFeedName(e.target.value)}
                    placeholder="Contoh: Pakan Nila Starter"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Tipe Pakan</label>
                  <select
                    className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900 font-semibold text-slate-700 dark:text-slate-200"
                    value={feedType}
                    onChange={(e) => setFeedType(e.target.value)}
                  >
                    <option value="Pelet Apung">Pelet Apung</option>
                    <option value="Pelet Tenggelam">Pelet Tenggelam</option>
                    <option value="Serbuk (Powder)">Serbuk (Powder)</option>
                    <option value="Remah (Crumble)">Remah (Crumble)</option>
                  </select>
                </div>
              </div>

              <div className="grid gap-4 grid-cols-2">
                <div>
                  <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Kadar Protein (%)</label>
                  <input
                    type="text"
                    required
                    className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900"
                    value={feedProtein}
                    onChange={(e) => setFeedProtein(e.target.value)}
                    placeholder="Contoh: 28-30% atau 32%"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Ukuran Pakan (mm)</label>
                  <input
                    type="text"
                    required
                    className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900"
                    value={feedSize}
                    onChange={(e) => setFeedSize(e.target.value)}
                    placeholder="Contoh: 2 mm atau 3-4 mm"
                  />
                </div>
              </div>

              <div className="grid gap-4 grid-cols-2">
                <div>
                  <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Stok Tersedia (Kg)</label>
                  <input
                    type="number"
                    required
                    min={0}
                    className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900 font-mono"
                    value={feedStock}
                    onChange={(e) => setFeedStock(Number(e.target.value))}
                  />
                </div>
                <div>
                  <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Harga per Kg (Rp)</label>
                  <input
                    type="number"
                    required
                    min={100}
                    className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900 font-mono"
                    value={feedPrice}
                    onChange={(e) => setFeedPrice(Number(e.target.value))}
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Foto Pakan Mandiri</label>
                <div
                  onDragOver={handleFeedDragOver}
                  onDragLeave={handleFeedDragLeave}
                  onDrop={handleFeedDrop}
                  className={`relative flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-4 text-center transition-all ${
                    isFeedDragOver
                      ? 'border-blue-500 bg-blue-50/50 dark:bg-blue-950/20'
                      : 'border-slate-200 hover:border-slate-300 dark:border-slate-800 dark:hover:border-slate-700'
                  }`}
                >
                  {feedImg ? (
                    <div className="relative h-32 w-full max-w-[200px] rounded-lg overflow-hidden border border-slate-200 dark:border-slate-800">
                      <img
                        src={feedImg}
                        alt="Preview Pakan"
                        className="h-full w-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                      <button
                        type="button"
                        onClick={() => setFeedImg('')}
                        className="absolute top-1 right-1 bg-rose-500 hover:bg-rose-600 text-white rounded-full p-1 shadow-md transition-colors"
                        title="Hapus foto"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ) : (
                    <>
                      <UploadCloud className="h-8 w-8 text-slate-400 mb-2 animate-pulse" />
                      <p className="font-medium text-slate-600 dark:text-slate-400 text-[11px]">
                        Tarik &amp; lepas foto pakan di sini, atau
                      </p>
                      <label className="mt-1.5 inline-flex items-center gap-1 cursor-pointer bg-blue-50 hover:bg-blue-100 text-blue-600 dark:bg-blue-950/40 dark:text-blue-400 dark:hover:bg-blue-950/60 px-2.5 py-1.5 rounded-lg border border-blue-100/50 dark:border-blue-900/40 font-bold transition-all text-[10px]">
                        <Camera className="h-3.5 w-3.5" />
                        <span>Pilih File Foto</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleFeedFileChange}
                          className="hidden"
                        />
                      </label>
                      <p className="text-[9px] text-slate-400 mt-1">Format: JPG, PNG, WEBP (Maks. 2MB)</p>
                    </>
                  )}
                </div>
              </div>

              <div>
                <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Deskripsi Pakan</label>
                <textarea
                  rows={3}
                  className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900"
                  value={feedDesc}
                  onChange={(e) => setFeedDesc(e.target.value)}
                  placeholder="Keterangan nutrisi, bahan baku utama, kecocokan ikan..."
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  className="rounded-lg border border-slate-200 px-4 py-2 font-bold text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-400"
                  onClick={() => setShowFeedModal(false)}
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-blue-600 px-5 py-2 font-bold text-white hover:bg-blue-700 shadow-md"
                >
                  Simpan Pakan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Pesan Pakan Online Form */}
      {showFeedOrderModal && selectedFeedForOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md max-h-[90vh] overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl dark:bg-slate-950 border border-slate-100 dark:border-slate-800">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Wheat className="h-5 w-5 text-amber-500 animate-bounce" />
                <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                  Formulir Pemesanan Pakan Mandiri Online
                </h3>
              </div>
              <button onClick={() => setShowFeedOrderModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mb-4 rounded-lg bg-slate-50 p-3 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 text-xs">
              <div className="flex justify-between">
                <span className="font-semibold text-slate-600 dark:text-slate-400">Pakan Terpilih:</span>
                <span className="font-extrabold text-slate-800 dark:text-slate-200">{selectedFeedForOrder.name}</span>
              </div>
              {selectedFeedForOrder.proteinContent && (
                <div className="flex justify-between mt-1">
                  <span className="font-semibold text-slate-600 dark:text-slate-400">Protein Katalog:</span>
                  <span className="font-bold text-amber-600 dark:text-amber-400 font-mono">{selectedFeedForOrder.proteinContent}</span>
                </div>
              )}
              <div className="flex justify-between mt-1">
                <span className="font-semibold text-slate-600 dark:text-slate-400">Harga per Kg:</span>
                <span className="font-bold text-blue-600 dark:text-blue-400 font-mono">Rp {selectedFeedForOrder.pricePerKg.toLocaleString('id-ID')} / kg</span>
              </div>
              <div className="flex justify-between mt-1">
                <span className="font-semibold text-slate-600 dark:text-slate-400">Stok Tersedia:</span>
                <span className="font-bold text-emerald-600 font-mono">{selectedFeedForOrder.stock.toLocaleString('id-ID')} kg</span>
              </div>
            </div>

            <form onSubmit={handleCreateFeedOrder} className="space-y-3.5 text-xs">
              <div className="grid gap-4 grid-cols-2">
                <div>
                  <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Nama Lengkap Pelanggan</label>
                  <input
                    type="text"
                    required
                    className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900"
                    value={feedCustName}
                    onChange={(e) => {
                      setFeedCustName(e.target.value);
                      setFeedRecipientName(e.target.value);
                    }}
                    placeholder="Masukkan nama pembeli..."
                  />
                </div>
                <div>
                  <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Nama Penerima / Pengambil</label>
                  <input
                    type="text"
                    required
                    className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900"
                    value={feedRecipientName}
                    onChange={(e) => setFeedRecipientName(e.target.value)}
                    placeholder="Nama yang akan mengambil/menerima..."
                  />
                </div>
              </div>

              <div className="grid gap-4 grid-cols-2">
                <div>
                  <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">No. Telepon / WhatsApp</label>
                  <input
                    type="text"
                    required
                    className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900 font-mono"
                    value={feedCustPhone}
                    onChange={(e) => setFeedCustPhone(e.target.value)}
                    placeholder="Contoh: 081234..."
                  />
                </div>
                <div>
                  <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Jumlah Pesanan (Kg)</label>
                  <input
                    type="number"
                    required
                    min={1}
                    max={selectedFeedForOrder.stock}
                    className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900 font-mono font-bold"
                    value={feedOrderQty}
                    onChange={(e) => setFeedOrderQty(Number(e.target.value))}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="feed-protein-percentage-input" className="mb-1 block font-bold text-slate-600 dark:text-slate-400">
                  Persen Protein Pakan yang Dipesan (%)
                </label>
                <input
                  id="feed-protein-percentage-input"
                  type="text"
                  required
                  className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900 font-mono font-bold"
                  value={feedProteinPercentage}
                  onChange={(e) => setFeedProteinPercentage(e.target.value)}
                  placeholder="Contoh: 28% atau 30-32%"
                />
              </div>

              <div>
                <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Alamat Lengkap Pengiriman / Ambil</label>
                <textarea
                  rows={2}
                  className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900"
                  value={feedCustAddress}
                  onChange={(e) => setFeedCustAddress(e.target.value)}
                  placeholder="Tulis alamat jika ingin dikirim atau catat 'Ambil Sendiri'..."
                />
              </div>

              <div className="grid gap-4 grid-cols-2">
                <div>
                  <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Metode Pembayaran</label>
                  <select
                    className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900 font-semibold text-slate-700 dark:text-slate-200"
                    value={feedPayMethod}
                    onChange={(e) => setFeedPayMethod(e.target.value)}
                  >
                    <option value="Transfer Bank Mandiri">Transfer Bank Mandiri</option>
                    <option value="Bayar Tunai di UPTD (COD)">Bayar Tunai di UPTD (COD)</option>
                    <option value="QRIS / LinkAja">QRIS / LinkAja</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Catatan Tambahan</label>
                  <input
                    type="text"
                    className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900"
                    value={feedOrderNotes}
                    onChange={(e) => setFeedOrderNotes(e.target.value)}
                    placeholder="Contoh: Titip di pos satpam..."
                  />
                </div>
              </div>

              <div className="border-t border-slate-100 dark:border-slate-800 pt-3 flex items-center justify-between text-xs">
                <span className="font-extrabold text-slate-600 dark:text-slate-400">ESTIMASI TOTAL BIAYA:</span>
                <span className="font-mono text-base font-extrabold text-blue-600 dark:text-blue-400">
                  Rp {(feedOrderQty * selectedFeedForOrder.pricePerKg).toLocaleString('id-ID')}
                </span>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  className="rounded-lg border border-slate-200 px-4 py-2 font-bold text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-400"
                  onClick={() => setShowFeedOrderModal(false)}
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-blue-600 px-5 py-2 font-bold text-white hover:bg-blue-700 shadow-md"
                >
                  Konfirmasi Pemesanan Pakan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Edit Feed Order Status */}
      {showEditFeedOrderModal && editingFeedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl dark:bg-slate-950 border border-slate-100 dark:border-slate-800">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                Ubah Status Pemesanan Pakan
              </h3>
              <button onClick={() => setShowEditFeedOrderModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveFeedOrderStatus} className="space-y-4 text-xs">
              <div className="rounded-lg bg-slate-50 p-3 dark:bg-slate-900 border border-slate-100 dark:border-slate-800">
                <p className="font-semibold text-slate-500">No. Faktur: <strong className="text-slate-800 dark:text-slate-200 font-mono">{editingFeedOrder.receiptNumber}</strong></p>
                <p className="font-semibold text-slate-500 mt-1">Nama Pembeli: <strong className="text-slate-800 dark:text-slate-200">{editingFeedOrder.customerName}</strong></p>
                {editingFeedOrder.proteinPercentage && (
                  <p className="font-semibold text-slate-500 mt-1">Protein Pakan: <strong className="text-amber-600 dark:text-amber-400 font-mono">{editingFeedOrder.proteinPercentage}</strong></p>
                )}
                <p className="font-semibold text-slate-500 mt-1">Total Transaksi: <strong className="text-blue-600 font-mono">Rp {editingFeedOrder.totalPrice.toLocaleString('id-ID')}</strong></p>
              </div>

              <div>
                <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Pilih Status Baru</label>
                <select
                  className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900 font-semibold text-slate-700 dark:text-slate-200"
                  value={feedOrderStatusField}
                  onChange={(e) => setFeedOrderStatusField(e.target.value as OrderStatus)}
                >
                  <option value="Menunggu Pembayaran">Menunggu Pembayaran (Belum Lunas)</option>
                  <option value="Diproses">Diproses (Pengemasan / Timbang)</option>
                  <option value="Siap Diambil">Siap Diambil (Ready di Gudang Pakan)</option>
                  <option value="Selesai">Selesai (Sudah Serah Terima &amp; Lunas)</option>
                  <option value="Dibatalkan">Dibatalkan (Batalkan Pesanan)</option>
                </select>
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  className="rounded-lg border border-slate-200 px-4 py-2 font-bold text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-400"
                  onClick={() => setShowEditFeedOrderModal(false)}
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-blue-600 px-5 py-2 font-bold text-white hover:bg-blue-700 shadow-md"
                >
                  Update Status
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL PRINTABLE: Cetak Struk Pakan (Receipt) */}
      {showFeedReceiptModal && selectedFeedOrderForReceipt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 p-4 backdrop-blur-sm print:absolute print:inset-0 print:bg-white print:p-0">
          <div className="w-full max-w-sm rounded-xl bg-white p-6 shadow-2xl dark:bg-slate-900 print:max-w-full print:rounded-none print:shadow-none print:border-none print:p-8">
            
            {/* Struk Content Frame */}
            <div id="physical-feed-receipt" className="border border-dashed border-slate-300 p-5 font-mono text-xs text-slate-800 dark:text-slate-200 bg-slate-50 dark:bg-slate-950/80 print:bg-white print:border-none">
              
              {/* Receipt Header */}
              <div className="text-center space-y-1">
                <h2 className="text-sm font-extrabold uppercase">UPTD. BBKI KOTABARU</h2>
                <p className="text-[9px] leading-tight text-slate-500">
                  Dinas Perikanan, Kab. Kotabaru<br />
                  Jl. Raya Berangas KM 11 Desa Gedambaan Kotabaru<br />
                  Telp: 0858-21133676 | Email: balaibenihikan5@gmail.com<br />
                  IG: uptd_bbki_kotabaru
                </p>
                <div className="border-b border-dashed border-slate-300 my-3" />
              </div>

              {/* Receipt Body Meta */}
              <div className="space-y-1.5 text-[10px]">
                <div className="flex justify-between">
                  <span>No. Faktur:</span>
                  <span className="font-bold">{selectedFeedOrderForReceipt.receiptNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span>Tanggal:</span>
                  <span>{new Date(selectedFeedOrderForReceipt.createdAt).toLocaleString('id-ID')}</span>
                </div>
                <div className="flex justify-between">
                  <span>Pelanggan:</span>
                  <span className="truncate max-w-[150px]">{selectedFeedOrderForReceipt.customerName}</span>
                </div>
                <div className="flex justify-between">
                  <span>No. Telp:</span>
                  <span>{selectedFeedOrderForReceipt.customerPhone}</span>
                </div>
                <div className="flex justify-between">
                  <span>Nama Penerima:</span>
                  <span className="truncate max-w-[150px]">{selectedFeedOrderForReceipt.recipientName || selectedFeedOrderForReceipt.customerName}</span>
                </div>
                <div className="flex justify-between">
                  <span>Metode:</span>
                  <span>{selectedFeedOrderForReceipt.paymentMethod}</span>
                </div>
              </div>

              <div className="border-b border-dashed border-slate-300 my-3.5" />

              {/* Receipt Items */}
              <div className="space-y-2">
                <div className="font-bold text-slate-600 dark:text-slate-400 uppercase text-[9px] tracking-wider">Deskripsi Item</div>
                <div className="flex justify-between text-[11px]">
                  <div>
                    <span className="font-bold">{selectedFeedOrderForReceipt.feedName}</span>
                    {selectedFeedOrderForReceipt.proteinPercentage && (
                      <div className="text-[10px] text-slate-500">Protein: {selectedFeedOrderForReceipt.proteinPercentage}</div>
                    )}
                    <div className="text-[10px] text-slate-400">{selectedFeedOrderForReceipt.quantityKg} kg x Rp {(selectedFeedOrderForReceipt.totalPrice / selectedFeedOrderForReceipt.quantityKg).toLocaleString('id-ID')}</div>
                  </div>
                  <span className="font-bold">Rp {selectedFeedOrderForReceipt.totalPrice.toLocaleString('id-ID')}</span>
                </div>
              </div>

              <div className="border-b border-dashed border-slate-300 my-4" />

              {/* Total calculations */}
              <div className="space-y-1.5 text-[11px]">
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span>Rp {selectedFeedOrderForReceipt.totalPrice.toLocaleString('id-ID')}</span>
                </div>
                <div className="flex justify-between">
                  <span>Pajak (0%):</span>
                  <span>Rp 0</span>
                </div>
                <div className="flex justify-between text-xs font-bold border-t border-dashed border-slate-200 pt-1.5">
                  <span>TOTAL AKHIR:</span>
                  <span>Rp {selectedFeedOrderForReceipt.totalPrice.toLocaleString('id-ID')}</span>
                </div>
              </div>

              <div className="border-b border-dashed border-slate-300 my-4" />

              {/* Status Warning & Footer */}
              <div className="text-center space-y-2">
                <span className={`inline-block px-3 py-1 rounded-full text-[9px] font-bold border ${
                  selectedFeedOrderForReceipt.status === 'Selesai'
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
                    : 'bg-amber-50 text-amber-700 border-amber-100'
                }`}>
                  Faktur Status: {selectedFeedOrderForReceipt.status.toUpperCase()}
                </span>
                
                <p className="text-[9px] leading-tight text-slate-400 pt-1">
                  Terima kasih atas pembelian pakan ikan mandiri buatan UPTD. BBKI Kotabaru.<br />
                  Formulasi nutrisi tinggi &amp; higienis.
                </p>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="mt-5 flex justify-end gap-2 print:hidden">
              <button
                className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-400"
                onClick={() => setShowFeedReceiptModal(false)}
              >
                Tutup
              </button>
              <button
                className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-5 py-2 text-xs font-bold text-white hover:bg-blue-700 shadow-md"
                onClick={handlePrintReceipt}
              >
                <Printer className="h-4 w-4" />
                <span>Cetak Struk</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Tambah/Edit Stok Sesuai Divisi */}
      {showQuickStockModal && selectedItemForQuickStock && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl dark:bg-slate-950 border border-slate-100 dark:border-slate-800">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Edit2 className="h-5 w-5 text-emerald-500" />
                <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                  Kelola &amp; Edit Stok Komoditas
                </h3>
              </div>
              <button onClick={() => setShowQuickStockModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mb-4 rounded-lg bg-slate-50 p-3 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 text-xs">
              <div className="flex justify-between">
                <span className="font-semibold text-slate-600 dark:text-slate-400">Nama Item:</span>
                <span className="font-extrabold text-slate-800 dark:text-slate-200">{selectedItemForQuickStock.name}</span>
              </div>
              <div className="flex justify-between mt-1">
                <span className="font-semibold text-slate-600 dark:text-slate-400">Stok Saat Ini:</span>
                <span className="font-mono font-bold text-blue-600 dark:text-blue-400">
                  {selectedItemForQuickStock.stock.toLocaleString('id-ID')} {selectedItemForQuickStock.category === 'konsumsi' || selectedItemForQuickStock.category === 'vaname' || quickStockType === 'feed' ? 'kg' : 'ekor'}
                </span>
              </div>
              <div className="flex justify-between mt-1">
                <span className="font-semibold text-slate-600 dark:text-slate-400">Divisi Pengelola:</span>
                <span className="font-bold text-emerald-600 text-[10px]">
                  {quickStockType === 'seed' ? getSeedDivision(selectedItemForQuickStock.name) : 'Divisi Pakan Alami & Buatan'}
                </span>
              </div>
            </div>

            <form onSubmit={handleSaveQuickStock} className="space-y-4 text-xs">
              <div>
                <label className="mb-1.5 block font-bold text-slate-600 dark:text-slate-400">Pilih Aksi Edit Stok</label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setQuickStockAction('tambah');
                      setQuickStockAmount(quickStockType === 'seed' ? 5000 : 100);
                    }}
                    className={`py-2 rounded-lg font-bold border text-center transition-all ${
                      quickStockAction === 'tambah'
                        ? 'bg-emerald-50 border-emerald-500 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-400'
                    }`}
                  >
                    Tambah (+)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setQuickStockAction('kurang');
                      setQuickStockAmount(quickStockType === 'seed' ? 1000 : 50);
                    }}
                    className={`py-2 rounded-lg font-bold border text-center transition-all ${
                      quickStockAction === 'kurang'
                        ? 'bg-rose-50 border-rose-500 text-rose-700 dark:bg-rose-950/30 dark:text-rose-400'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-400'
                    }`}
                  >
                    Kurangi (-)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setQuickStockAction('set');
                      setQuickStockAmount(selectedItemForQuickStock.stock);
                    }}
                    className={`py-2 rounded-lg font-bold border text-center transition-all ${
                      quickStockAction === 'set'
                        ? 'bg-blue-50 border-blue-500 text-blue-700 dark:bg-blue-950/30 dark:text-blue-400'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-400'
                    }`}
                  >
                    Set Baru (=)
                  </button>
                </div>
              </div>

              <div>
                <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">
                  {quickStockAction === 'tambah'
                    ? `Jumlah Stok Ditambahkan (${selectedItemForQuickStock.category === 'konsumsi' || selectedItemForQuickStock.category === 'vaname' || quickStockType === 'feed' ? 'Kg' : 'Ekor'})`
                    : quickStockAction === 'kurang'
                    ? `Jumlah Stok Dikurangkan (${selectedItemForQuickStock.category === 'konsumsi' || selectedItemForQuickStock.category === 'vaname' || quickStockType === 'feed' ? 'Kg' : 'Ekor'})`
                    : `Jumlah Stok Baru (${selectedItemForQuickStock.category === 'konsumsi' || selectedItemForQuickStock.category === 'vaname' || quickStockType === 'feed' ? 'Kg' : 'Ekor'})`}
                </label>
                <input
                  type="number"
                  required
                  min={0}
                  className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900 font-mono font-bold text-slate-800 dark:text-slate-100"
                  value={quickStockAmount}
                  onChange={(e) => setQuickStockAmount(Number(e.target.value))}
                  placeholder="Masukkan jumlah..."
                />
              </div>

              <div>
                <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Catatan / Keterangan Perubahan</label>
                <input
                  type="text"
                  required
                  className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900"
                  value={quickStockNotes}
                  onChange={(e) => setQuickStockNotes(e.target.value)}
                  placeholder="Contoh: Panen baru, penyesuaian susut, atau stock-opname berkala"
                />
              </div>

              <div className="border-t border-slate-100 dark:border-slate-800 pt-3 flex items-center justify-between text-xs">
                <span className="font-extrabold text-slate-600 dark:text-slate-400">ESTIMASI TOTAL STOK BARU:</span>
                <span className="font-mono text-sm font-extrabold text-emerald-600">
                  {(quickStockAction === 'tambah'
                    ? selectedItemForQuickStock.stock + Number(quickStockAmount || 0)
                    : quickStockAction === 'kurang'
                    ? Math.max(0, selectedItemForQuickStock.stock - Number(quickStockAmount || 0))
                    : Number(quickStockAmount || 0)
                  ).toLocaleString('id-ID')} {selectedItemForQuickStock.category === 'konsumsi' || selectedItemForQuickStock.category === 'vaname' || quickStockType === 'feed' ? 'kg' : 'ekor'}
                </span>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  className="rounded-lg border border-slate-200 px-4 py-2 font-bold text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-400"
                  onClick={() => setShowQuickStockModal(false)}
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-emerald-600 px-5 py-2 font-bold text-white hover:bg-emerald-700 shadow-md flex items-center gap-1"
                >
                  <Edit2 className="h-4 w-4" />
                  <span>Simpan Perubahan</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
