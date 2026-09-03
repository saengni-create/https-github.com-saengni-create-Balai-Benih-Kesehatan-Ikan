/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { UserRole, Employee } from '../types';
import {
  LayoutDashboard,
  ShoppingBag,
  HeartPulse,
  FolderLock,
  Coins,
  TrendingUp,
  User,
  Settings,
  Sun,
  Moon,
  Menu,
  X,
  Fish,
  Users,
  LogOut,
  Upload,
  Waves
} from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  isOpen,
  setIsOpen,
}) => {
  const { currentUser, setCurrentUser, darkMode, setDarkMode, employees, setIsLoggedIn, uptdLogoUrl, setUptdLogoUrl, addNotification } = useApp();
  const [showRoleSelect, setShowRoleSelect] = useState(false);

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        alert('File yang diunggah harus berupa gambar.');
        return;
      }
      if (file.size > 2 * 1024 * 1024) {
        alert('Ukuran gambar maksimal adalah 2MB.');
        return;
      }

      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setUptdLogoUrl(event.target.result as string);
          if (addNotification) {
            addNotification('Logo UPTD BBKI berhasil diperbarui!');
          }
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'Kepala UPTD': return 'bg-red-500';
      case 'Kasubbag TU': return 'bg-orange-500';
      case 'Bendahara': return 'bg-emerald-500';
      case 'Staf': return 'bg-blue-500';
      case 'Ketua Tim Pokja': return 'bg-teal-500';
      case 'Teknisi': return 'bg-indigo-500';
      default: return 'bg-slate-500';
    }
  };

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['any'] },
    { id: 'seeds', label: 'Penyediaan Benih dan Pakan', icon: ShoppingBag, roles: ['any'] },
    { id: 'health', label: 'Kesehatan Ikan & Air', icon: HeartPulse, roles: ['any'] },
    { id: 'group_water', label: 'Air Kelompok Pembudidaya', icon: Waves, roles: ['any'] },
    { id: 'internal', label: 'Manajemen Internal', icon: FolderLock, roles: ['Kepala UPTD', 'Kasubbag TU', 'Staf', 'Ketua Tim Pokja', 'Teknisi'] },
    { id: 'finance', label: 'Akuntansi & Keuangan', icon: Coins, roles: ['Kepala UPTD', 'Kasubbag TU', 'Bendahara'] },
    { id: 'market', label: 'Informasi Pasar', icon: TrendingUp, roles: ['any'] },
  ];

  // Combine employees from state with a default public simulated user
  const publicUser: Employee = {
    id: 'user-public',
    nip: '-',
    name: 'Masyarakat / Pembudidaya',
    role: 'Publik' as const,
    position: 'Publik / Pembeli Benih',
    email: 'publik@gmail.com',
    phone: '-',
    status: 'Aktif',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=60'
  };

  const switchableUsers: Employee[] = [
    ...(employees || []),
    publicUser
  ];

  const handleUserSelect = (emp: Employee) => {
    setCurrentUser({
      id: emp.id,
      name: emp.name,
      role: emp.role,
      email: emp.email,
      phone: emp.phone,
      avatar: emp.avatar
    });

    // Reset view if the new role doesn't have access to active view
    const allowed = menuItems.find(item => item.id === activeTab)?.roles;
    if (allowed && !allowed.includes('any') && !allowed.includes(emp.role)) {
      setActiveTab('dashboard');
    }

    setShowRoleSelect(false);
  };

  const isAllowed = (itemRoles: string[]) => {
    if (itemRoles.includes('any')) return true;
    return itemRoles.includes(currentUser.role);
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          id="sidebar-backdrop"
          className="fixed inset-0 z-40 bg-slate-900/60 backdrop-blur-xs md:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      <aside
        id="app-sidebar"
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-slate-200 bg-white shadow-xl transition-transform duration-300 dark:border-slate-800 dark:bg-slate-950 md:sticky md:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Header */}
        <div className="flex h-16 items-center justify-between px-6 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <label className="relative flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-lg bg-blue-600 text-white shadow-sm shadow-blue-500/30 overflow-hidden group hover:opacity-95 transition-opacity" title="Klik untuk ganti logo UPTD">
              <input
                type="file"
                accept="image/*"
                onChange={handleLogoUpload}
                className="hidden"
              />
              {uptdLogoUrl ? (
                <img
                  src={uptdLogoUrl}
                  alt="Logo UPTD"
                  className="h-full w-full object-cover"
                />
              ) : (
                <Fish className="h-5 w-5 animate-pulse" />
              )}
              {/* Hover overlay indicator */}
              <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                <Upload className="h-4 w-4 text-white" />
              </div>
            </label>
            <div>
              <h1 className="text-xs font-extrabold tracking-tight text-slate-800 dark:text-slate-200">
                UPTD. BBKI KOTABARU
              </h1>
              <p className="text-[9px] font-bold text-emerald-600 dark:text-emerald-400 leading-none mt-0.5">
                Dinas Perikanan
              </p>
            </div>
          </div>
          <button
            id="close-sidebar-btn"
            className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-900 md:hidden"
            onClick={() => setIsOpen(false)}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 space-y-1.5 px-4 py-6 overflow-y-auto">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const allowed = isAllowed(item.roles);
            if (!allowed) return null;

            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                id={`sidebar-link-${item.id}`}
                className={`group flex w-full items-center gap-3.5 rounded-lg px-3.5 py-2.5 text-sm font-bold transition-all shadow-xs ${
                  isActive
                    ? 'bg-blue-800 text-white border-l-4 border-emerald-400 dark:bg-blue-900'
                    : 'bg-blue-600 text-white hover:bg-blue-500 dark:bg-blue-700 dark:hover:bg-blue-600'
                }`}
                onClick={() => {
                  setActiveTab(item.id);
                  setIsOpen(false);
                }}
              >
                <Icon className={`h-4.5 w-4.5 shrink-0 ${isActive ? 'text-white' : 'text-blue-100 group-hover:text-white'}`} />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* User Info / Role Simulator Area */}
        <div className="border-t border-slate-100 p-4 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/30">
          <div className="relative mb-3">
            <button
              id="role-simulator-trigger"
              className="flex w-full items-center justify-between gap-2.5 rounded-lg border border-slate-200 bg-white p-2.5 text-left text-xs transition-colors hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:hover:bg-slate-800"
              onClick={() => setShowRoleSelect(!showRoleSelect)}
            >
              <div className="flex items-center gap-2">
                <img
                  src={currentUser.avatar}
                  alt={currentUser.name}
                  className="h-7 w-7 rounded-full object-cover shadow-xs border border-slate-200 dark:border-slate-700"
                />
                <div className="overflow-hidden">
                  <h4 className="truncate font-semibold text-slate-800 dark:text-slate-200">
                    {currentUser.name}
                  </h4>
                  <span className="inline-flex items-center rounded-full bg-blue-100 px-1.5 py-0.5 text-[9px] font-bold text-blue-700 dark:bg-blue-950 dark:text-blue-400">
                    {currentUser.role}
                  </span>
                </div>
              </div>
              <Users className="h-3.5 w-3.5 text-slate-400" />
            </button>

            {/* Role List Dialog / Dropdown */}
            {showRoleSelect && (
              <div className="absolute bottom-full left-0 right-0 z-50 mb-1 max-h-64 overflow-y-auto rounded-lg border border-slate-200 bg-white p-1.5 shadow-xl dark:border-slate-800 dark:bg-slate-950">
                <div className="px-2 py-1 text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase border-b border-slate-100 dark:border-slate-800 mb-1.5">
                  Simulasikan Peran Karyawan
                </div>
                {switchableUsers.map((u) => (
                  <button
                    key={u.id}
                    id={`role-select-${u.id}`}
                    className={`flex w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-left text-xs transition-colors ${
                      currentUser.email === u.email
                        ? 'bg-blue-50 text-blue-600 dark:bg-blue-950/30 dark:text-blue-400'
                        : 'hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-700 dark:text-slate-300'
                    }`}
                    onClick={() => handleUserSelect(u)}
                  >
                    <img
                      src={u.avatar}
                      alt={u.name}
                      className="h-6 w-6 rounded-full object-cover border border-slate-200 dark:border-slate-800"
                      referrerPolicy="no-referrer"
                    />
                    <div className="overflow-hidden flex-1">
                      <div className="font-semibold truncate">{u.name}</div>
                      <div className="truncate text-[9px] text-slate-400 dark:text-slate-500 leading-none mt-0.5 flex items-center gap-1">
                        <span className={`h-1.5 w-1.5 rounded-full ${getRoleColor(u.role)}`} />
                        <span>{u.role}</span>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Cloud Persistence Badge */}
          <div className="flex items-center justify-between rounded-lg bg-slate-50 dark:bg-slate-900/80 px-2.5 py-1.5 border border-slate-100 dark:border-slate-800 text-[10px]">
            <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="font-semibold">Firebase Firestore</span>
            </div>
            <span className="font-mono text-emerald-600 dark:text-emerald-400 font-bold uppercase text-[9px]">Online</span>
          </div>

          {/* Quick Actions at Footer */}
          <div className="flex items-center justify-between pt-1">
            <button
              id="logout-btn"
              className="flex items-center gap-1 bg-rose-50 text-rose-700 dark:bg-rose-950/20 dark:text-rose-400 border border-rose-100 dark:border-rose-900/40 rounded-lg px-2 py-1 text-[11px] font-bold transition-all hover:bg-rose-100 dark:hover:bg-rose-950/40"
              onClick={() => setIsLoggedIn(false)}
              title="Keluar dari Aplikasi"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Keluar</span>
            </button>
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] font-medium text-slate-400">v1.2.0</span>
              <button
                id="theme-toggler"
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-900 dark:hover:text-slate-200"
                onClick={() => setDarkMode(!darkMode)}
                title={darkMode ? 'Ganti ke Mode Terang' : 'Ganti ke Mode Gelap'}
              >
                {darkMode ? <Sun className="h-4.5 w-4.5 text-amber-500" /> : <Moon className="h-4.5 w-4.5" />}
              </button>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};
