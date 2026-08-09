/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { MarketPrice } from '../types';
import {
  TrendingUp,
  Plus,
  Edit2,
  Trash2,
  Search,
  MapPin,
  Newspaper,
  Calendar,
  X,
  Sparkles,
  Info,
  Upload,
  Image
} from 'lucide-react';

export const InformasiPasarView: React.FC = () => {
  const {
    currentUser,
    marketPrices,
    addMarketPrice,
    updateMarketPrice,
    deleteMarketPrice,
    marketArticles,
    addMarketArticle,
    updateMarketArticle,
    deleteMarketArticle
  } = useApp();

  const [searchPrice, setSearchPrice] = useState('');

  // Price Modals state
  const [showPriceModal, setShowPriceModal] = useState(false);
  const [editingPrice, setEditingPrice] = useState<MarketPrice | null>(null);

  // Price Form states
  const [fishName, setFishName] = useState('');
  const [fishSize, setFishSize] = useState('');
  const [localPrice, setLocalPrice] = useState(25000);
  const [marketPriceRange, setMarketPriceRange] = useState('');
  const [region, setRegion] = useState('Kotabaru & Sekitarnya');

  // Article Modals state
  const [showArticleModal, setShowArticleModal] = useState(false);
  const [editingArticle, setEditingArticle] = useState<any | null>(null);
  const [selectedArticleForView, setSelectedArticleForView] = useState<any | null>(null);

  // Article Form states
  const [articleTitle, setArticleTitle] = useState('');
  const [articleCategory, setArticleCategory] = useState('Tips Budidaya');
  const [articleExcerpt, setArticleExcerpt] = useState('');
  const [articleAuthor, setArticleAuthor] = useState('');
  const [articleImage, setArticleImage] = useState<string | undefined>(undefined);
  const [dragActive, setDragActive] = useState(false);

  // Article handlers
  const handleArticleImageUpload = (file: File) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setArticleImage(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleArticleImageUpload(e.dataTransfer.files[0]);
    }
  };

  const handleOpenArticleModal = (article: any | null = null) => {
    if (article) {
      setEditingArticle(article);
      setArticleTitle(article.title);
      setArticleCategory(article.category);
      setArticleExcerpt(article.excerpt);
      setArticleAuthor(article.author);
      setArticleImage(article.imageUrl);
    } else {
      setEditingArticle(null);
      setArticleTitle('');
      setArticleCategory('Tips Budidaya');
      setArticleExcerpt('');
      setArticleAuthor(currentUser.name || 'Admin');
      setArticleImage(undefined);
    }
    setShowArticleModal(true);
  };

  const handleSubmitArticle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!articleTitle || !articleExcerpt || !articleAuthor) return;

    const articleData = {
      title: articleTitle,
      category: articleCategory,
      excerpt: articleExcerpt,
      author: articleAuthor,
      imageUrl: articleImage,
    };

    if (editingArticle) {
      updateMarketArticle({
        ...editingArticle,
        ...articleData,
      });
    } else {
      addMarketArticle(articleData);
    }
    setShowArticleModal(false);
  };

  const handleOpenPriceModal = (price: MarketPrice | null = null) => {
    if (price) {
      setEditingPrice(price);
      setFishName(price.fishName);
      setFishSize(price.size);
      setLocalPrice(price.localPrice);
      setMarketPriceRange(price.marketPriceRange);
      setRegion(price.region);
    } else {
      setEditingPrice(null);
      setFishName('');
      setFishSize('3-5 cm (per ekor)');
      setLocalPrice(350);
      setMarketPriceRange('Rp 450 - Rp 600');
      setRegion('Kotabaru & Sekitarnya');
    }
    setShowPriceModal(true);
  };

  const handleSubmitPrice = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fishName || !fishSize || localPrice <= 0 || !marketPriceRange) return;

    const priceData = {
      fishName,
      size: fishSize,
      localPrice: Number(localPrice),
      marketPriceRange,
      region
    };

    if (editingPrice) {
      updateMarketPrice({
        ...priceData,
        id: editingPrice.id,
        lastUpdated: new Date().toISOString().slice(0, 10)
      });
    } else {
      addMarketPrice(priceData);
    }

    setShowPriceModal(false);
  };

  const filteredPrices = marketPrices.filter(mp =>
    mp.fishName.toLowerCase().includes(searchPrice.toLowerCase()) ||
    mp.region.toLowerCase().includes(searchPrice.toLowerCase())
  );

  const isStaffOrAdmin = ['Kepala UPTD', 'Kasubbag TU', 'Staf', 'Ketua Tim Pokja'].includes(currentUser.role);

  return (
    <div id="informasi-pasar-view" className="space-y-6">
      {/* Top Section */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <TrendingUp className="h-5.5 w-5.5 text-blue-600 animate-pulse" />
            Informasi Pasar Terpadu (Market Trends)
          </h2>
          <p className="text-xs text-slate-400 font-medium">Membandingkan patokan harga jual benih UPTD dengan rentang harga rata-rata pasar umum di wilayah Kotabaru dan sekitarnya guna memperluas jangkauan transparansi pasar.</p>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
            <input
              id="search-price-input"
              type="text"
              placeholder="Cari ikan / wilayah..."
              className="w-44 rounded-lg border border-slate-200 bg-white py-1.5 pl-8.5 pr-4 text-xs dark:border-slate-800 dark:bg-slate-900"
              value={searchPrice}
              onChange={(e) => setSearchPrice(e.target.value)}
            />
          </div>

          {isStaffOrAdmin && (
            <button
              id="add-market-price-btn"
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-blue-700 shadow-sm"
              onClick={() => handleOpenPriceModal(null)}
            >
              <Plus className="h-4 w-4" />
              <span>Input Harga Baru</span>
            </button>
          )}
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {/* Market Prices Table Ledger (2/3 width) */}
        <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900 md:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-bold text-slate-800 dark:text-slate-200 text-sm">Ledger Harga Eceran Terupdate</h3>
            <span className="flex items-center gap-1.5 text-[10px] text-slate-400 font-semibold font-mono">
              <MapPin className="h-3 w-3 text-red-500" />
              Kotabaru &amp; Sekitarnya
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/50 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:border-slate-800 dark:bg-slate-900/40">
                  <th className="px-4 py-3">Komoditas Benih</th>
                  <th className="px-4 py-3">Ukuran / Gradasi</th>
                  <th className="px-4 py-3">Harga Jual Benih UPTD</th>
                  <th className="px-4 py-3">Rentang Rata-Rata Pasar</th>
                  <th className="px-4 py-3">Wilayah Pasar</th>
                  <th className="px-4 py-3 text-center">Tgl Update</th>
                  {isStaffOrAdmin && <th className="px-4 py-3 text-right">Aksi</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 dark:divide-slate-800/50">
                {filteredPrices.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-slate-400">
                      Tidak ditemukan info harga komoditas terkait.
                    </td>
                  </tr>
                ) : (
                  filteredPrices.map((mp) => (
                    <tr key={mp.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/40">
                      <td className="px-4 py-3 font-bold text-slate-700 dark:text-slate-300">{mp.fishName}</td>
                      <td className="px-4 py-3 text-slate-500 font-mono text-[11px]">{mp.size}</td>
                      <td className="px-4 py-3 font-mono font-bold text-emerald-600">
                        Rp {mp.localPrice.toLocaleString('id-ID')}
                      </td>
                      <td className="px-4 py-3 font-mono text-blue-600 dark:text-blue-400 font-semibold">{mp.marketPriceRange}</td>
                      <td className="px-4 py-3">
                        <span className="inline-flex items-center gap-1 text-[11px]">
                          <MapPin className="h-3 w-3 text-red-500 shrink-0" />
                          {mp.region}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center text-slate-400 font-mono text-[10px]">{mp.lastUpdated}</td>
                      {isStaffOrAdmin && (
                        <td className="px-4 py-3 text-right space-x-1.5 whitespace-nowrap">
                          <button
                            id={`edit-price-btn-${mp.id}`}
                            className="text-slate-500 hover:text-slate-800"
                            onClick={() => handleOpenPriceModal(mp)}
                          >
                            <Edit2 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            id={`delete-price-btn-${mp.id}`}
                            className="text-rose-500 hover:text-rose-700"
                            onClick={() => deleteMarketPrice(mp.id)}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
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

        {/* Market News / Articles (1/3 width) */}
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-bold text-slate-800 dark:text-slate-200 text-sm flex items-center gap-2">
                <Newspaper className="h-4.5 w-4.5 text-blue-600" />
                Kilas Berita Budidaya &amp; Pasar
              </h3>
              {isStaffOrAdmin && (
                <button
                  id="add-news-btn"
                  className="inline-flex items-center gap-1 rounded-lg bg-blue-50 px-2.5 py-1 text-[10px] font-bold text-blue-600 hover:bg-blue-100 transition-colors"
                  onClick={() => handleOpenArticleModal(null)}
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Kilas Baru</span>
                </button>
              )}
            </div>

            <div className="space-y-4 max-h-[500px] overflow-y-auto pr-1">
              {marketArticles.length === 0 ? (
                <div className="text-center py-8 text-slate-400 text-xs">
                  Belum ada kilas berita terunggah.
                </div>
              ) : (
                marketArticles.map((art) => (
                  <div
                    key={art.id}
                    className="group relative space-y-2 border-b border-slate-50 pb-4 dark:border-slate-800/60 last:border-b-0 last:pb-0 cursor-pointer"
                    onClick={() => setSelectedArticleForView(art)}
                  >
                    <div className="flex justify-between items-start">
                      <span className="inline-flex rounded-full bg-blue-50 px-2 py-0.5 text-[9px] font-bold text-blue-700 dark:bg-blue-950/40 dark:text-blue-400">
                        {art.category}
                      </span>
                      {isStaffOrAdmin && (
                        <div className="flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            title="Edit Berita"
                            className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleOpenArticleModal(art);
                            }}
                          >
                            <Edit2 className="h-3 w-3" />
                          </button>
                          <button
                            title="Hapus Berita"
                            className="text-rose-400 hover:text-rose-600"
                            onClick={(e) => {
                              e.stopPropagation();
                              if (confirm(`Apakah Anda yakin ingin menghapus berita "${art.title}"?`)) {
                                deleteMarketArticle(art.id);
                              }
                            }}
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      )}
                    </div>
                    
                    {art.imageUrl && (
                      <div className="mt-1 overflow-hidden rounded-lg border border-slate-100 dark:border-slate-800">
                        <img src={art.imageUrl} alt={art.title} className="w-full h-24 object-cover" referrerPolicy="no-referrer" />
                      </div>
                    )}

                    <h4 className="font-bold text-slate-800 group-hover:text-blue-600 dark:text-slate-200 text-xs leading-snug">
                      {art.title}
                    </h4>
                    <p className="text-[11px] text-slate-500 line-clamp-3 leading-relaxed">
                      {art.excerpt}
                    </p>
                    <div className="flex justify-between text-[9px] text-slate-400 font-mono pt-0.5">
                      <span className="truncate max-w-[120px]">{art.author}</span>
                      <span>{art.date}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Quick FAQ / Info */}
          <div className="rounded-2xl bg-gradient-to-br from-indigo-900 to-slate-950 p-5 text-white shadow-lg">
            <div className="flex gap-2">
              <Info className="h-5 w-5 text-indigo-400 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-xs font-bold text-indigo-100">Hubungi UPTD Balai Benih Kotabaru</h4>
                <p className="text-[10px] text-indigo-200/80 mt-1 leading-relaxed">
                  Ingin mendaftarkan komoditas perikanan kelompok tani Anda di sistem atau berkonsultasi mengenai pengadaan massal? Kunjungi kantor Balai Benih Kotabaru di hari kerja.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* MODAL: Add/Edit Price */}
      {showPriceModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl dark:bg-slate-950 border border-slate-100 dark:border-slate-800">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                {editingPrice ? 'Edit Informasi Harga Pasar' : 'Input Baris Harga Pasar Baru'}
              </h3>
              <button onClick={() => setShowPriceModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitPrice} className="space-y-4 text-xs">
              <div>
                <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Nama Komoditas Ikan</label>
                <input
                  type="text"
                  required
                  className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900"
                  value={fishName}
                  onChange={(e) => setFishName(e.target.value)}
                  placeholder="Contoh: Nila Merah (Konsumsi)"
                />
              </div>

              <div className="grid gap-4 grid-cols-2">
                <div>
                  <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Gradasi / Ukuran</label>
                  <input
                    type="text"
                    required
                    className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900"
                    value={fishSize}
                    onChange={(e) => setFishSize(e.target.value)}
                    placeholder="Contoh: Sekilo isi 4-5 ekor"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Wilayah Pasar</label>
                  <input
                    type="text"
                    required
                    className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900"
                    value={region}
                    onChange={(e) => setRegion(e.target.value)}
                    placeholder="Contoh: Pasar Martapura"
                  />
                </div>
              </div>

              <div className="grid gap-4 grid-cols-2">
                <div>
                  <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Harga Jual Benih UPTD (IDR)</label>
                  <input
                    type="number"
                    required
                    min={1}
                    className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900 font-mono"
                    value={localPrice}
                    onChange={(e) => setLocalPrice(Number(e.target.value))}
                  />
                </div>
                <div>
                  <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Rentang Harga Umum Pasar</label>
                  <input
                    type="text"
                    required
                    className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900"
                    value={marketPriceRange}
                    onChange={(e) => setMarketPriceRange(e.target.value)}
                    placeholder="Contoh: Rp 450 - Rp 600"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  className="rounded-lg border border-slate-200 px-4 py-2 font-bold text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-400"
                  onClick={() => setShowPriceModal(false)}
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-blue-600 px-5 py-2 font-bold text-white hover:bg-blue-700 shadow-md"
                >
                  Simpan Harga
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Add/Edit Kilas Berita */}
      {showArticleModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl dark:bg-slate-950 border border-slate-100 dark:border-slate-800">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                {editingArticle ? 'Edit Kilas Berita Budidaya & Pasar' : 'Unggah Kilas Berita Baru'}
              </h3>
              <button onClick={() => setShowArticleModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitArticle} className="space-y-4 text-xs">
              <div>
                <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Judul Berita / Tren Pasar</label>
                <input
                  type="text"
                  required
                  className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900"
                  value={articleTitle}
                  onChange={(e) => setArticleTitle(e.target.value)}
                  placeholder="Contoh: Lonjakan Kebutuhan Benih Bandeng di Kotabaru"
                />
              </div>

              <div className="grid gap-4 grid-cols-2">
                <div>
                  <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Kategori Berita</label>
                  <select
                    className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900"
                    value={articleCategory}
                    onChange={(e) => setArticleCategory(e.target.value)}
                  >
                    <option value="Tips Budidaya">Tips Budidaya</option>
                    <option value="Berita Daerah">Berita Daerah</option>
                    <option value="Harga Pasar">Harga Pasar</option>
                    <option value="Nasional">Nasional</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Penulis</label>
                  <input
                    type="text"
                    required
                    className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900"
                    value={articleAuthor}
                    onChange={(e) => setArticleAuthor(e.target.value)}
                    placeholder="Contoh: Humas UPTD"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Kilas Singkat / Berita Utama</label>
                <textarea
                  required
                  rows={4}
                  className="w-full rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900 leading-relaxed"
                  value={articleExcerpt}
                  onChange={(e) => setArticleExcerpt(e.target.value)}
                  placeholder="Tuliskan berita utama atau kilasan informasi pasar perikanan di sini secara mendalam..."
                />
              </div>

              <div>
                <label className="mb-1 block font-bold text-slate-600 dark:text-slate-400">Upload Lampiran Foto / Gambar</label>
                <div
                  className={`relative overflow-hidden rounded-xl transition-all ${
                    dragActive ? "border-blue-500 bg-blue-50/20" : ""
                  }`}
                  onDragEnter={handleDrag}
                  onDragOver={handleDrag}
                  onDragLeave={handleDrag}
                  onDrop={handleDrop}
                >
                  {articleImage ? (
                    <div className="relative group rounded-xl overflow-hidden border border-slate-100 dark:border-slate-800">
                      <img src={articleImage} alt="Preview" className="w-full h-32 object-cover" referrerPolicy="no-referrer" />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-all">
                        <button
                          type="button"
                          onClick={() => setArticleImage(undefined)}
                          className="bg-rose-600 hover:bg-rose-700 text-white font-bold text-[10px] px-2.5 py-1.5 rounded-lg shadow-md"
                        >
                          Hapus Foto
                        </button>
                      </div>
                    </div>
                  ) : (
                    <label className="flex flex-col items-center justify-center h-28 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-xl cursor-pointer bg-slate-50/50 dark:bg-slate-900/50 hover:bg-slate-100/50 transition-colors">
                      <div className="flex flex-col items-center justify-center text-center p-4">
                        <Upload className="h-6 w-6 text-slate-400 mb-1" />
                        <p className="text-[10px] text-slate-500 font-medium">Klik untuk pilih gambar atau seret di sini</p>
                        <p className="text-[9px] text-slate-400 mt-0.5">Mendukung format PNG, JPG, JPEG</p>
                      </div>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          if (e.target.files && e.target.files[0]) {
                            handleArticleImageUpload(e.target.files[0]);
                          }
                        }}
                      />
                    </label>
                  )}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  className="rounded-lg border border-slate-200 px-4 py-2 font-bold text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-400"
                  onClick={() => setShowArticleModal(false)}
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-blue-600 px-5 py-2 font-bold text-white hover:bg-blue-700 shadow-md"
                >
                  Simpan Kilas Berita
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: View Detail Kilas Berita */}
      {selectedArticleForView && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl bg-white shadow-2xl dark:bg-slate-950 border border-slate-100 dark:border-slate-800 overflow-hidden">
            <div className="p-5 border-b border-slate-100 dark:border-slate-800/80 flex items-center justify-between">
              <span className="inline-flex rounded-full bg-blue-100 px-2.5 py-0.5 text-[10px] font-bold text-blue-800 dark:bg-blue-950/60 dark:text-blue-300">
                {selectedArticleForView.category}
              </span>
              <button
                onClick={() => setSelectedArticleForView(null)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6 max-h-[70vh] overflow-y-auto space-y-4">
              <h2 className="text-base font-extrabold text-slate-900 dark:text-slate-100 leading-snug">
                {selectedArticleForView.title}
              </h2>

              <div className="flex items-center gap-2 text-[10px] text-slate-400 font-mono">
                <span className="font-bold text-slate-600 dark:text-slate-300">{selectedArticleForView.author}</span>
                <span>•</span>
                <span>{selectedArticleForView.date}</span>
              </div>

              {selectedArticleForView.imageUrl && (
                <div className="overflow-hidden rounded-xl border border-slate-100 dark:border-slate-800">
                  <img
                    src={selectedArticleForView.imageUrl}
                    alt={selectedArticleForView.title}
                    className="w-full h-auto max-h-64 object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>
              )}

              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-normal whitespace-pre-line">
                {selectedArticleForView.excerpt}
              </p>
            </div>

            <div className="p-4 bg-slate-50 dark:bg-slate-900/40 border-t border-slate-100 dark:border-slate-800 flex justify-end">
              <button
                className="rounded-lg bg-slate-800 hover:bg-slate-900 dark:bg-slate-800 dark:hover:bg-slate-700 text-white font-bold text-xs px-4 py-2 shadow-xs"
                onClick={() => setSelectedArticleForView(null)}
              >
                Tutup Pembaca
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
