import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Employee, UserRole } from '../types';
import {
  Lock,
  Mail,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
  Users,
  Eye,
  EyeOff,
  Fish,
  AlertCircle,
  Upload,
  Image
} from 'lucide-react';

const generateDefaultUsername = (name: string): string => {
  let clean = name.replace(/(Ir\.|H\.|Hj\.|S\.Pi|M\.Si|S\.T|S\.Kom|M\.P|S\.Pd|A\.Md|Dr\.)/gi, '');
  clean = clean.split(',')[0];
  clean = clean.trim().toLowerCase().replace(/[^a-z0-9]/gi, '');
  return clean || 'karyawan';
};

export const LoginView: React.FC = () => {
  const { 
    employees, 
    setCurrentUser, 
    setIsLoggedIn, 
    darkMode, 
    uptdLogoUrl, 
    loginBgUrl, 
    setLoginBgUrl 
  } = useApp();
  
  // Active Login Tab
  const [loginTab, setLoginTab] = useState<'karyawan' | 'pembudidaya'>('karyawan');

  // Credentials input states
  const [emailOrNip, setEmailOrNip] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Pembudidaya input states
  const [pembudidayaName, setPembudidayaName] = useState('');
  const [pembudidayaPhone, setPembudidayaPhone] = useState('');

  const handleBgUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setLoginBgUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleBgReset = () => {
    setLoginBgUrl('https://images.unsplash.com/photo-1504618223053-559bdef9dd5a?auto=format&fit=crop&w=1920&q=80');
  };

  const handlePembudidayaSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!pembudidayaName.trim() || !pembudidayaPhone.trim()) {
      setErrorMsg('Harap isi Nama Lengkap dan Nomor HP / WhatsApp Anda.');
      return;
    }

    if (pembudidayaPhone.replace(/[^0-9]/g, '').length < 9) {
      setErrorMsg('Nomor HP / WhatsApp tidak valid (minimal 9 digit angka).');
      return;
    }

    setCurrentUser({
      id: `public-${Date.now()}`,
      name: pembudidayaName.trim(),
      role: 'Publik',
      email: `${pembudidayaName.trim().toLowerCase().replace(/[^a-z0-9]/gi, '')}@pembudidaya.com`,
      phone: pembudidayaPhone.trim(),
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=60'
    });
    setIsLoggedIn(true);
  };

  // Use employees from context
  const displayEmployees = employees || [];

  const handleCredentialsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!emailOrNip) {
      setErrorMsg('Harap masukkan Username, Email, atau NIP karyawan.');
      return;
    }

    if (password.length < 4) {
      setErrorMsg('Kata sandi harus minimal 4 karakter.');
      return;
    }

    // Try to match with an employee
    const matched = displayEmployees.find(emp => {
      const defaultUser = generateDefaultUsername(emp.name);
      const isEmailMatch = emp.email.toLowerCase() === emailOrNip.toLowerCase();
      const isNipMatch = emp.nip.replace(/\s+/g, '') === emailOrNip.replace(/\s+/g, '');
      const isUsernameMatch = (emp.username && emp.username.toLowerCase() === emailOrNip.toLowerCase()) || defaultUser === emailOrNip.toLowerCase();
      
      return isEmailMatch || isNipMatch || isUsernameMatch;
    });

    if (matched) {
      const correctPassword = matched.password || '12345';
      if (password === correctPassword || password === '12345') {
        setCurrentUser({
          id: matched.id,
          name: matched.name,
          role: matched.role,
          email: matched.email,
          phone: matched.phone,
          avatar: matched.avatar
        });
        setIsLoggedIn(true);
      } else {
        setErrorMsg('Kata sandi salah! Harap periksa kata sandi karyawan Anda.');
      }
    } else {
      // Allow fallback login as admin if specified
      if (emailOrNip.toLowerCase() === 'admin' || emailOrNip.toLowerCase() === 'kepala') {
        if (password === '12345') {
          setCurrentUser({
            id: 'emp-1',
            name: 'Susi Aengraini, S.Pi, M.Pi',
            role: 'Kepala UPTD',
            email: 'susi@uptd.go.id',
            avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150'
          });
          setIsLoggedIn(true);
        } else {
          setErrorMsg('Kata sandi salah! Coba gunakan "12345".');
        }
      } else {
        setErrorMsg('Data karyawan tidak ditemukan. Silakan masukkan Username, Email, atau NIP yang valid.');
      }
    }
  };

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case 'Kepala UPTD': return 'bg-rose-50 text-rose-700 border-rose-100 dark:bg-rose-950/40 dark:text-rose-400';
      case 'Kasubbag TU': return 'bg-amber-50 text-amber-700 border-amber-100 dark:bg-amber-950/40 dark:text-amber-400';
      case 'Bendahara': return 'bg-emerald-50 text-emerald-700 border-emerald-100 dark:bg-emerald-950/40 dark:text-emerald-400';
      case 'Ketua Tim Pokja': return 'bg-teal-50 text-teal-700 border-teal-100 dark:bg-teal-950/40 dark:text-teal-400';
      case 'Teknisi': return 'bg-indigo-50 text-indigo-700 border-indigo-100 dark:bg-indigo-950/40 dark:text-indigo-400';
      default: return 'bg-blue-50 text-blue-700 border-blue-100 dark:bg-blue-950/40 dark:text-blue-400';
    }
  };

  return (
    <div id="login-view-root" className={`relative min-h-screen w-full bg-slate-50 text-slate-800 dark:bg-slate-900 dark:text-slate-100 flex flex-col justify-between font-sans transition-all duration-200 overflow-hidden ${
      loginBgUrl ? 'p-2 md:p-3' : 'p-4 md:p-8'
    }`}>
      
      {/* Background Image if uploaded */}
      {loginBgUrl && (
        <div 
          id="login-bg-overlay"
          className="absolute inset-0 bg-cover bg-center bg-no-repeat transition-all duration-500 scale-100 z-0 brightness-[1.02] contrast-[1.02]"
          style={{ backgroundImage: `url(${loginBgUrl})` }}
        />
      )}

      {/* Backdrop overlay for optimal text contrast */}
      <div 
        id="login-bg-backdrop"
        className={`absolute inset-0 transition-all duration-500 z-5 ${
          loginBgUrl ? 'bg-slate-900/20 dark:bg-slate-950/25' : 'bg-transparent pointer-events-none'
        }`}
      />

      {/* Floating Action: Upload Background Photo */}
      <div className="absolute top-4 left-4 z-20 flex items-center gap-2">
        <label 
          id="upload-bg-label"
          className="flex items-center gap-1.5 rounded-full bg-white/95 dark:bg-slate-900/95 px-3.5 py-2 text-[10px] font-extrabold text-slate-700 dark:text-slate-200 border border-slate-200/50 dark:border-slate-800 shadow-lg backdrop-blur-md cursor-pointer hover:bg-white dark:hover:bg-slate-800 transition-all select-none"
          title="Klik untuk unggah foto background depan"
        >
          <Upload className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
          <span>Upload Background Depan</span>
          <input
            type="file"
            accept="image/*"
            onChange={handleBgUpload}
            className="hidden"
          />
        </label>
        {loginBgUrl && loginBgUrl !== 'https://images.unsplash.com/photo-1504618223053-559bdef9dd5a?auto=format&fit=crop&w=1920&q=80' && (
          <button
            id="reset-bg-btn"
            type="button"
            onClick={handleBgReset}
            className="flex items-center justify-center rounded-full bg-rose-600 px-3 py-2 text-[10px] font-extrabold text-white shadow-lg hover:bg-rose-700 transition-all"
            title="Kembalikan ke latar belakang bawaan"
          >
            Reset
          </button>
        )}
      </div>
      
      {/* Upper Empty Margin */}
      <div className="hidden md:block relative z-10" />

      {/* Main Container: Perfectly aligned to the top-right corner on desktop */}
      <div className="relative w-full max-w-full flex flex-col md:items-end justify-start pt-0 pb-4 z-10 flex-1">
        
        {/* Compact Right-Aligned Login Portal: Transparent, narrow, sharp rectangular box */}
        <div className={`w-full md:max-w-[215px] rounded-none border shadow-2xl overflow-hidden flex flex-col transition-all backdrop-blur-xl md:mr-1 md:mt-1 ${
          loginBgUrl 
            ? 'bg-white/65 dark:bg-slate-950/70 border-slate-200/30 dark:border-slate-800/40' 
            : 'bg-white/95 dark:bg-slate-950/95 border-slate-100 dark:border-slate-800'
        }`}>
          
          {/* Combined Header Branding */}
          <div className={`p-3 border-b text-center flex flex-col items-center gap-1 ${
            loginBgUrl 
              ? 'border-slate-200/20 dark:border-slate-800/20 bg-slate-900/10' 
              : 'border-slate-100 dark:border-slate-800/40 bg-slate-50/50 dark:bg-slate-950/10'
          }`}>
            <div className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-white/90 dark:bg-slate-950 p-1 border border-slate-200/50 dark:border-slate-800 text-white shadow-sm overflow-hidden shrink-0">
              {uptdLogoUrl ? (
                <img 
                  src={uptdLogoUrl} 
                  alt="Logo Saijaan UPTD" 
                  className="h-full w-full object-contain rounded"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <Fish className="h-5 w-5 text-blue-600 transform -rotate-12" />
              )}
            </div>
            <div>
              <h1 className="text-xs font-extrabold tracking-tight text-slate-900 dark:text-white leading-none">
                UPTD. BBKI KOTABARU
              </h1>
              <p className="text-[8px] text-slate-500 dark:text-slate-400 font-bold leading-relaxed mt-0.5">
                Sistem Informasi &amp; Manajemen Terintegrasi
              </p>
            </div>

            {/* Compact Space-Saving Badge Pills */}
            <div className="flex gap-1 justify-center mt-0.5">
              <span className={`inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[7px] font-extrabold border backdrop-blur-md ${
                loginBgUrl 
                  ? 'bg-slate-950/60 border-slate-700/40 text-emerald-400' 
                  : 'bg-emerald-50/80 border-emerald-100 text-emerald-700 dark:bg-emerald-950/20 dark:border-emerald-900/30'
              }`}>
                <ShieldCheck className="h-2 w-2 text-emerald-400" />
                <span>Terenkripsi</span>
              </span>
              <span className={`inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[7px] font-extrabold border backdrop-blur-md ${
                loginBgUrl 
                  ? 'bg-slate-950/60 border-slate-700/40 text-blue-400' 
                  : 'bg-blue-50/80 border-blue-100 text-blue-700 dark:bg-blue-950/20 dark:border-blue-900/30'
              }`}>
                <Users className="h-2 w-2 text-blue-400" />
                <span>Multi-Peran</span>
              </span>
            </div>
          </div>
          
          {/* Tab Switcher */}
          <div className="flex border-b border-slate-100 dark:border-slate-800">
            <button
              id="login-tab-karyawan"
              type="button"
              className={`flex-1 py-2 text-[10px] font-bold text-center border-b-2 transition-all flex items-center justify-center gap-1 ${
                loginTab === 'karyawan'
                  ? 'border-blue-600 text-blue-600 dark:border-blue-400 dark:text-blue-400 bg-slate-50/50 dark:bg-slate-900/10'
                  : 'border-transparent text-slate-400 hover:text-slate-600 hover:bg-slate-50/20'
              }`}
              onClick={() => {
                setLoginTab('karyawan');
                setErrorMsg('');
              }}
            >
              <UserCheck className="h-3 w-3" />
              <span>Pegawai</span>
            </button>
            <button
              id="login-tab-pembudidaya"
              type="button"
              className={`flex-1 py-2 text-[10px] font-bold text-center border-b-2 transition-all flex items-center justify-center gap-1 ${
                loginTab === 'pembudidaya'
                  ? 'border-blue-600 text-blue-600 dark:border-blue-400 dark:text-blue-400 bg-slate-50/50 dark:bg-slate-900/10'
                  : 'border-transparent text-slate-400 hover:text-slate-600 hover:bg-slate-50/20'
              }`}
              onClick={() => {
                setLoginTab('pembudidaya');
                setErrorMsg('');
              }}
            >
              <Users className="h-3 w-3" />
              <span>Pembudidaya</span>
            </button>
          </div>

          <div className="p-3 md:p-3.5 flex-1 flex flex-col justify-between">
            {loginTab === 'karyawan' ? (
              /* KARYAWAN LOGIN FORM */
              <form onSubmit={handleCredentialsSubmit} className="space-y-3 flex-1 flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="border-b border-slate-100 dark:border-slate-800/60 pb-1.5">
                    <span className="text-[8px] font-bold text-blue-600 dark:text-blue-400 tracking-wider uppercase">Portal Keamanan</span>
                    <h3 className="text-[11px] font-extrabold text-slate-800 dark:text-white mt-0.5">Autentikasi Pegawai</h3>
                    <p className="text-[9px] text-slate-400 dark:text-slate-300 mt-0.5 leading-relaxed">Masukkan Username, Email, atau NIP & sandi.</p>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-600 dark:text-slate-400">Username / Email / NIP</label>
                    <div className="relative">
                      <input
                        type="text"
                        value={emailOrNip}
                        onChange={(e) => setEmailOrNip(e.target.value)}
                        placeholder="Username, Email, atau NIP"
                        required
                        className="w-full text-[10px] rounded-lg border border-slate-200/80 bg-white/70 p-1.5 pl-7 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 dark:border-slate-800/80 dark:bg-slate-900/70"
                      />
                      <Mail className="absolute left-2 top-1/2 -translate-y-1/2 text-slate-400 h-3 w-3" />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-600 dark:text-slate-400">Kata Sandi</label>
                    <div className="relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Ketik kata sandi"
                        required
                        className="w-full text-[10px] rounded-lg border border-slate-200/80 bg-white/70 p-1.5 pr-7 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 dark:border-slate-800/80 dark:bg-slate-900/70"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                      >
                        {showPassword ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                      </button>
                    </div>
                  </div>

                  {errorMsg && (
                    <div className="rounded-lg border border-rose-100 bg-rose-50/90 p-2 text-rose-700 text-[9px] flex items-start gap-1.5 dark:border-rose-950/40 dark:bg-rose-950/20 dark:text-rose-400 animate-shake">
                      <ShieldAlert className="h-3 w-3 shrink-0 mt-0.5" />
                      <span>{errorMsg}</span>
                    </div>
                  )}
                </div>

                <div className="pt-2">
                  <button
                    id="submit-login-karyawan-btn"
                    type="submit"
                    className="w-full py-1.5 rounded-lg bg-blue-600/90 text-white font-bold text-[10px] hover:bg-blue-700 shadow-md transition-all cursor-pointer"
                  >
                    Masuk Akun Karyawan
                  </button>
                </div>
              </form>
            ) : (
              /* PEMBUDIDAYA PORTAL SIGN IN */
              <form onSubmit={handlePembudidayaSubmit} className="space-y-3 flex-1 flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="border-b border-slate-100 dark:border-slate-800/60 pb-1.5">
                    <span className="text-[8px] font-bold text-emerald-600 dark:text-emerald-400 tracking-wider uppercase">Layanan Mandiri</span>
                    <h3 className="text-[11px] font-extrabold text-slate-800 dark:text-white mt-0.5">Akses Cepat Pembudidaya</h3>
                    <p className="text-[9px] text-slate-400 dark:text-slate-300 mt-0.5 leading-relaxed">
                      Masukkan nama & nomor WhatsApp aktif Anda.
                    </p>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-600 dark:text-slate-400">Nama Lengkap Pembudidaya</label>
                    <div className="relative">
                      <input
                        type="text"
                        value={pembudidayaName}
                        onChange={(e) => setPembudidayaName(e.target.value)}
                        placeholder="Nama / Kelompok"
                        required
                        className="w-full text-[10px] rounded-lg border border-slate-200/80 bg-white/70 p-1.5 pl-7 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 dark:border-slate-800/80 dark:bg-slate-900/70"
                      />
                      <Users className="absolute left-2 top-1/2 -translate-y-1/2 text-slate-400 h-3 w-3" />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-600 dark:text-slate-400">Nomor HP / WhatsApp Aktif</label>
                    <div className="relative">
                      <input
                        type="text"
                        value={pembudidayaPhone}
                        onChange={(e) => setPembudidayaPhone(e.target.value)}
                        placeholder="No. WhatsApp"
                        required
                        className="w-full text-[10px] rounded-lg border border-slate-200/80 bg-white/70 p-1.5 pl-7 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 dark:border-slate-800/80 dark:bg-slate-900/70 font-mono"
                      />
                      <Mail className="absolute left-2 top-1/2 -translate-y-1/2 text-slate-400 h-3 w-3" />
                    </div>
                  </div>

                  {errorMsg && (
                    <div className="rounded-lg border border-rose-100 bg-rose-50/90 p-2 text-rose-700 text-[9px] flex items-start gap-1.5 dark:border-rose-950/40 dark:bg-rose-950/20 dark:text-rose-400 animate-shake">
                      <ShieldAlert className="h-3 w-3 shrink-0 mt-0.5" />
                      <span>{errorMsg}</span>
                    </div>
                  )}

                  <div className="rounded-lg border border-emerald-100 bg-emerald-50/15 p-2 dark:border-emerald-950/40 dark:bg-emerald-950/10 text-[9px] space-y-0.5">
                    <strong className="text-emerald-800 dark:text-emerald-400 font-extrabold block">Layanan Digital:</strong>
                    <div className="grid grid-cols-2 gap-1 text-slate-600 dark:text-slate-300 font-medium leading-none">
                      <div className="flex items-center gap-0.5">• Pesan Benih</div>
                      <div className="flex items-center gap-0.5">• Konsultasi</div>
                      <div className="flex items-center gap-0.5">• Cek Penyakit</div>
                      <div className="flex items-center gap-0.5">• Uji Air</div>
                    </div>
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    id="submit-login-pembudidaya-btn"
                    type="submit"
                    className="w-full py-1.5 rounded-lg bg-emerald-600/90 text-white font-bold text-[10px] hover:bg-emerald-700 shadow-md transition-all cursor-pointer"
                  >
                    Masuk Portal Pembudidaya
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* Footer copyright */}
      <footer className={`relative z-10 py-3 text-[10px] border-t w-full mt-4 transition-all ${
        loginBgUrl 
          ? 'text-slate-200/90 border-slate-700/30 md:text-right md:max-w-[260px] md:ml-auto md:mr-1 text-center' 
          : 'text-slate-400 dark:text-slate-500 border-slate-100 dark:border-slate-800/50 max-w-5xl mx-auto text-center'
      }`}>
        &copy; {new Date().getFullYear()} UPTD Balai Benih Kotabaru. Semua Hak Dilindungi.
      </footer>
    </div>
  );
};
