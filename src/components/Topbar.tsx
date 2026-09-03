/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Bell, Menu, Clock, CheckCircle2, ChevronRight, Volume2, Database } from 'lucide-react';
import { FirebaseStatusModal } from './FirebaseStatusModal';

interface TopbarProps {
  activeTab: string;
  setSidebarOpen: (open: boolean) => void;
}

export const Topbar: React.FC<TopbarProps> = ({ activeTab, setSidebarOpen }) => {
  const { currentUser, notifications, clearNotifications, uptdLogoUrl, firebaseStatus } = useApp();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showFirebaseModal, setShowFirebaseModal] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const getBreadcrumbTitle = () => {
    switch (activeTab) {
      case 'dashboard':
        return 'Dashboard & Analitik';
      case 'seeds':
        return 'Penyediaan Benih dan Pakan';
      case 'health':
        return 'Kesehatan Ikan & Air';
      case 'group_water':
        return 'Monitoring Kualitas Air Kelompok Pembudidaya';
      case 'internal':
        return 'Kinerja & Manajemen Internal';
      case 'finance':
        return 'Akuntansi & Keuangan UPTD';
      case 'market':
        return 'Informasi Pasar';
      default:
        return 'Sistem Informasi UPTD';
    }
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }) + ' WITA';
  };

  const formatDateStr = (date: Date) => {
    return date.toLocaleDateString('id-ID', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  return (
    <header
      id="app-topbar"
      className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-slate-100 bg-white/90 px-6 shadow-xs backdrop-blur-md dark:border-slate-800/60 dark:bg-slate-950/95"
    >
      {/* Left side: Hamburger & Screen Name */}
      <div className="flex items-center gap-3">
        <button
          id="sidebar-toggle-btn"
          className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-900 md:hidden"
          onClick={() => setSidebarOpen(true)}
        >
          <Menu className="h-5 w-5" />
        </button>

        {/* Breadcrumb */}
        <div className="flex items-center gap-1.5 text-xs text-slate-400 dark:text-slate-500">
          {uptdLogoUrl ? (
            <img
              src={uptdLogoUrl}
              alt="Logo UPTD"
              className="h-5 w-5 rounded-sm object-cover border border-slate-100 dark:border-slate-800"
            />
          ) : null}
          <span className="font-medium">UPTD. BBKI Kotabaru</span>
          <ChevronRight className="h-3 w-3" />
          <span className="font-semibold text-slate-800 dark:text-slate-200">
            {getBreadcrumbTitle()}
          </span>
        </div>
      </div>

      {/* Right side: Time, Notifications, Profile Card */}
      <div className="flex items-center gap-4">
        {/* Date and Time (Indonesian Format) */}
        <div className="hidden items-center gap-2 rounded-lg bg-slate-50 px-3 py-1.5 font-mono text-xs text-slate-600 dark:bg-slate-900 dark:text-slate-400 sm:flex">
          <Clock className="h-3.5 w-3.5 text-blue-500" />
          <span>{formatDateStr(currentTime)}</span>
          <span className="font-semibold border-l border-slate-200 pl-2 dark:border-slate-700">
            {formatTime(currentTime)}
          </span>
        </div>

        {/* Notifications Dropdown */}
        <div className="relative">
          <button
            id="notifications-btn"
            className="relative rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-900"
            onClick={() => setShowNotifications(!showNotifications)}
          >
            <Bell className="h-5 w-5" />
            {notifications.length > 0 && (
              <span className="absolute top-1 right-1 flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500"></span>
              </span>
            )}
          </button>

          {showNotifications && (
            <div
              id="notifications-dropdown"
              className="absolute right-0 mt-2 z-50 w-80 rounded-xl border border-slate-200 bg-white p-2 shadow-2xl dark:border-slate-800 dark:bg-slate-950"
            >
              <div className="flex items-center justify-between border-b border-slate-100 px-3 py-2 dark:border-slate-800">
                <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  Notifikasi Log ({notifications.length})
                </span>
                {notifications.length > 0 && (
                  <button
                    id="clear-notifications-btn"
                    className="text-[10px] font-semibold text-blue-600 hover:underline dark:text-blue-400"
                    onClick={clearNotifications}
                  >
                    Hapus Semua
                  </button>
                )}
              </div>
              <div className="max-h-64 overflow-y-auto py-1">
                {notifications.length === 0 ? (
                  <div className="py-8 text-center text-xs text-slate-400">
                    <CheckCircle2 className="mx-auto mb-2 h-8 w-8 text-slate-200 dark:text-slate-800" />
                    Belum ada aktivitas baru harian.
                  </div>
                ) : (
                  notifications.map((notif, index) => (
                    <div
                      key={index}
                      className="flex items-start gap-2 rounded-lg p-2.5 text-xs text-slate-600 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-900"
                    >
                      <Volume2 className="h-4 w-4 shrink-0 text-blue-500 mt-0.5" />
                      <div className="leading-relaxed">{notif}</div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Firebase Cloud DB Status Indicator & Action */}
        <button
          id="firebase-status-trigger"
          onClick={() => setShowFirebaseModal(true)}
          className="flex items-center gap-1.5 rounded-lg border border-orange-200/90 bg-orange-50/70 px-2.5 py-1.5 text-xs font-semibold text-orange-800 hover:bg-orange-100 hover:border-orange-300 dark:border-orange-900/50 dark:bg-orange-950/30 dark:text-orange-300 dark:hover:bg-orange-900/40 transition-all shadow-2xs"
          title="Buka Pusat Pengelolaan & Status Database Firebase Firestore"
        >
          <span className="flex h-2 w-2 relative">
            <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
              firebaseStatus === 'connected' ? 'bg-emerald-400' : firebaseStatus === 'syncing' ? 'bg-blue-400' : 'bg-amber-400'
            }`}></span>
            <span className={`relative inline-flex rounded-full h-2 w-2 ${
              firebaseStatus === 'connected' ? 'bg-emerald-500' : firebaseStatus === 'syncing' ? 'bg-blue-500' : 'bg-amber-500'
            }`}></span>
          </span>
          <Database className="h-3.5 w-3.5 text-orange-600 dark:text-orange-400" />
          <span className="hidden sm:inline font-bold">Firebase</span>
          <span className="text-[10px] font-extrabold uppercase px-1.5 py-0.2 rounded-sm bg-white dark:bg-slate-900 border border-orange-200 dark:border-orange-900/50 text-emerald-600 dark:text-emerald-400">
            {firebaseStatus === 'connected' ? 'Aktif' : firebaseStatus === 'syncing' ? 'Sync' : 'Cloud'}
          </span>
        </button>

        {/* Offline status badge */}
        <div className="flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
          <span>REALTIME</span>
        </div>
      </div>

      {/* Firebase Database Status & Management Modal */}
      <FirebaseStatusModal
        isOpen={showFirebaseModal}
        onClose={() => setShowFirebaseModal(false)}
      />
    </header>
  );
};
