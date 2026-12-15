import {
  ArrowLeft,
  ChevronDown,
  Eye,
  EyeOff,
  MapPin,
  ShieldCheck,
  Store,
  User,
} from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMitra } from '../mitra/MitraContext';
import type { UserSegment } from '../types';
import { Logo } from './Logo';

type AuthRole = 'pengguna' | 'mitra';

interface AuthScreenProps {
  defaultEmail: string;
  defaultName: string;
  defaultSegment: UserSegment;
  initialTab?: 'login' | 'register';
  initialRole?: AuthRole;
  onBackToLanding?: () => void;
  onLogin: (emailOrPhone: string) => void;
  onRegister: (payload: {
    name: string;
    email: string;
    segment: UserSegment;
  }) => void;
}

const SEGMENTS: UserSegment[] = [
  'Mahasiswa - Anak Kos',
  'Rumah Tangga',
  'Pekerja Kantoran',
  'Perencana Harian',
];

const STORE_TYPES = [
  'Toko Kelontong',
  'Warung',
  'Minimarket',
  'Toko Sembako',
  'Toko Sayur & Buah',
  'Lainnya',
];

const inputClass =
  'w-full rounded-xl border border-[#DCEEEB] bg-[#F4FAF9] px-4 py-3 text-sm text-[#183B56] placeholder:text-[#8AA0B2] focus:border-[#087E83] focus:bg-white focus:outline-none';

export function AuthScreen({
  defaultEmail,
  defaultName,
  defaultSegment,
  initialTab = 'login',
  initialRole = 'pengguna',
  onBackToLanding,
  onLogin,
  onRegister,
}: AuthScreenProps) {
  const nav = useNavigate();
  const mitra = useMitra();

  const [role, setRole] = useState<AuthRole>(initialRole);
  const [tab, setTab] = useState<'login' | 'register'>(initialTab);
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Buyer state
  const [loginEmail, setLoginEmail] = useState(defaultEmail);
  const [loginPassword, setLoginPassword] = useState('pasarin2026');
  const [regName, setRegName] = useState(defaultName);
  const [regEmail, setRegEmail] = useState(defaultEmail);
  const [regPassword, setRegPassword] = useState('pasarin2026');
  const [regSegment, setRegSegment] = useState<UserSegment>(defaultSegment);

  // Mitra login state
  const [mitraEmail, setMitraEmail] = useState('tokosuksesjaya@gmail.com');
  const [mitraPassword, setMitraPassword] = useState('mitra123');
  const [mitraRemember, setMitraRemember] = useState(true);

  // Mitra register state (2 steps)
  const [mitraRegStep, setMitraRegStep] = useState<0 | 1>(0);
  const [mitraOwnerName, setMitraOwnerName] = useState('');
  const [mitraRegEmail, setMitraRegEmail] = useState('');
  const [mitraRegPassword, setMitraRegPassword] = useState('');
  const [mitraStoreName, setMitraStoreName] = useState('');
  const [mitraStoreType, setMitraStoreType] = useState('Toko Kelontong');
  const [mitraAddress, setMitraAddress] = useState('');
  const [mitraAgree, setMitraAgree] = useState(false);

  const switchRole = (nextRole: AuthRole) => {
    setRole(nextRole);
    setErrorMsg('');
    setMitraRegStep(0);
  };

  const switchTab = (nextTab: 'login' | 'register') => {
    setTab(nextTab);
    setErrorMsg('');
    setMitraRegStep(0);
  };

  const handleBuyerLogin = (e: FormEvent) => {
    e.preventDefault();
    if (!loginEmail.trim() || !loginPassword.trim()) {
      setErrorMsg('Mohon isi email atau nomor HP dan kata sandi.');
      return;
    }
    setErrorMsg('');
    onLogin(loginEmail);
  };

  const handleBuyerRegister = (e: FormEvent) => {
    e.preventDefault();
    if (!regName.trim() || !regEmail.trim() || !regPassword.trim()) {
      setErrorMsg('Mohon lengkapi nama, email/nomor HP, dan kata sandi.');
      return;
    }
    setErrorMsg('');
    onRegister({
      name: regName,
      email: regEmail,
      segment: regSegment,
    });
  };

  const handleMitraLogin = (e: FormEvent) => {
    e.preventDefault();
    if (!mitraEmail.trim() || !mitraPassword.trim()) {
      setErrorMsg('Email atau nomor HP dan kata sandi mitra wajib diisi.');
      return;
    }
    const ok = mitra.login(mitraEmail, mitraPassword, mitraRemember);
    if (!ok) {
      setErrorMsg(
        'Email atau kata sandi mitra tidak sesuai. Coba akun demo: tokosuksesjaya@gmail.com / mitra123.'
      );
      return;
    }
    setErrorMsg('');
    nav('/mitra/beranda');
  };

  const handleMitraNextStep = () => {
    if (!mitraOwnerName.trim() || !mitraRegEmail.trim() || !mitraRegPassword) {
      setErrorMsg('Mohon lengkapi nama pemilik, email/HP, dan kata sandi.');
      return;
    }
    if (mitraRegPassword.length < 6) {
      setErrorMsg('Kata sandi minimal 6 karakter.');
      return;
    }
    setErrorMsg('');
    setMitraRegStep(1);
  };

  const handleMitraRegister = (e: FormEvent) => {
    e.preventDefault();
    if (mitraRegStep === 0) {
      handleMitraNextStep();
      return;
    }
    if (!mitraStoreName.trim() || !mitraAddress.trim()) {
      setErrorMsg('Mohon lengkapi nama toko dan alamat lengkap toko.');
      return;
    }
    if (!mitraAgree) {
      setErrorMsg('Anda harus menyetujui syarat dan ketentuan mitra PASARIN.');
      return;
    }
    setErrorMsg('');
    mitra.register({
      ownerName: mitraOwnerName,
      emailOrPhone: mitraRegEmail,
      password: mitraRegPassword,
      storeName: mitraStoreName,
      storeType: mitraStoreType,
      address: mitraAddress,
      contact: mitraRegEmail,
    });
    nav('/mitra/beranda');
  };

  const isMitra = role === 'mitra';

  return (
    <div className="flex min-h-screen flex-col justify-center bg-[#F4FAF9] px-4 py-8 sm:px-6 lg:px-8">
      {onBackToLanding && (
        <div className="mx-auto mb-5 w-full max-w-4xl">
          <button
            type="button"
            onClick={onBackToLanding}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-[#DCEEEB] bg-white px-4 py-2 text-xs font-bold text-[#183B56] transition-colors hover:border-[#087E83] hover:text-[#087E83]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Kembali ke Halaman Utama
          </button>
        </div>
      )}

      <div className="mx-auto grid w-full max-w-4xl grid-cols-1 items-center gap-6 lg:grid-cols-12">
        {/* Dynamic Brand Panel */}
        <div
          className={`relative space-y-6 overflow-hidden rounded-2xl p-6 text-white shadow-[0_16px_40px_rgba(8,126,131,0.2)] sm:p-8 lg:col-span-5 ${
            isMitra ? 'bg-[#0F273A]' : 'brand-gradient'
          }`}
        >
          <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-white/5" />
          <div className="relative flex items-center justify-between gap-2">
            <Logo inverted />
            <span className="rounded-lg bg-white/10 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-[#FBBF24]">
              {isMitra ? 'Portal Mitra' : 'Akun Pembeli'}
            </span>
          </div>

          {isMitra ? (
            <>
              <div className="relative space-y-3">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-[#FBBF24]">
                  <Store className="h-3.5 w-3.5" aria-hidden="true" />
                  Manajemen Toko &amp; Harga
                </span>
                <h1 className="text-2xl font-extrabold leading-snug sm:text-3xl">
                  Kelola Toko &amp; Harga Lebih Teratur.
                </h1>
                <p className="text-sm leading-relaxed text-slate-300">
                  Perbarui katalog produk, pantau riwayat harga, dan jangkau
                  pembeli sekitar yang sedang mencari belanja hemat.
                </p>
              </div>

              <div className="relative space-y-2 border-t border-white/15 pt-4 text-xs text-slate-300">
                <p className="font-semibold text-white">Akun Demo Pengujian (Mitra):</p>
                <p>
                  Email:{' '}
                  <span className="font-mono text-white">
                    tokosuksesjaya@gmail.com
                  </span>
                </p>
                <p>
                  Sandi: <span className="font-mono text-white">mitra123</span>
                </p>
                <button
                  type="button"
                  onClick={() => {
                    const ok = mitra.login('tokosuksesjaya@gmail.com', 'mitra123', true);
                    if (ok) nav('/mitra/beranda');
                  }}
                  className="mt-2 min-h-[40px] w-full rounded-xl border border-[#FBBF24]/50 bg-[#FBBF24]/15 px-3 py-2 text-xs font-bold text-[#FDE68A] transition-colors hover:bg-[#FBBF24]/25"
                >
                  Masuk Cepat Akun Demo Mitra
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="relative space-y-3">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-[#FBBF24]">
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  Smart Budget Planning
                </span>
                <h1 className="text-2xl font-extrabold leading-snug sm:text-3xl">
                  Belanja Cerdas, Hemat Sesuai Budget.
                </h1>
                <p className="text-sm leading-relaxed text-[#C9E9E6]">
                  Rencanakan daftar belanja, bandingkan harga antar-toko beserta
                  ongkos jalan, dan temukan strategi paling hemat dalam satu
                  aplikasi web.
                </p>
              </div>

              <div className="relative space-y-2 border-t border-white/15 pt-4 text-xs text-[#C9E9E6]">
                <p className="font-semibold text-white">Akun Demo Pengujian (Pengguna):</p>
                <p>
                  Email:{' '}
                  <span className="font-mono text-white">
                    raka.pratama@student.ac.id
                  </span>
                </p>
                <p>
                  Sandi: <span className="font-mono text-white">pasarin2026</span>
                </p>
                <button
                  type="button"
                  onClick={() => onLogin('raka.pratama@student.ac.id')}
                  className="mt-2 min-h-[40px] w-full rounded-xl border border-white/25 bg-white/10 px-3 py-2 text-xs font-bold text-white transition-colors hover:bg-white/20"
                >
                  Masuk Cepat Akun Demo Pengguna
                </button>
              </div>
            </>
          )}
        </div>

        {/* Unified Auth Form Panel */}
        <div className="rounded-2xl border border-[#DCEEEB] bg-white p-6 shadow-[0_2px_8px_rgba(24,59,86,0.04)] sm:p-8 lg:col-span-7">
          {/* Role Switcher: Pengguna vs Mitra */}
          <div className="mb-4">
            <p className="mb-2 text-xs font-bold uppercase tracking-wider text-[#526D82]">
              Pilih Jenis Akun
            </p>
            <div
              role="tablist"
              aria-label="Pilih jenis akun"
              className="grid grid-cols-2 gap-2"
            >
              <button
                type="button"
                role="tab"
                aria-selected={role === 'pengguna'}
                onClick={() => switchRole('pengguna')}
                className={`flex min-h-[48px] items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-bold transition-colors ${
                  role === 'pengguna'
                    ? 'border-[#087E83] bg-[#E6F4F4] text-[#087E83]'
                    : 'border-[#DCEEEB] bg-[#F4FAF9] text-[#526D82] hover:border-[#087E83]/50 hover:text-[#183B56]'
                }`}
              >
                <User className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Pengguna</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={role === 'mitra'}
                onClick={() => switchRole('mitra')}
                className={`flex min-h-[48px] items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-bold transition-colors ${
                  role === 'mitra'
                    ? 'border-[#183B56] bg-[#183B56] text-white'
                    : 'border-[#DCEEEB] bg-[#F4FAF9] text-[#526D82] hover:border-[#183B56]/50 hover:text-[#183B56]'
                }`}
              >
                <Store className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Mitra Toko</span>
              </button>
            </div>
          </div>

          {/* Mode Tabs: Masuk vs Daftar */}
          <div
            role="tablist"
            aria-label="Mode autentikasi"
            className="mb-6 grid grid-cols-2 gap-1 rounded-xl border border-[#DCEEEB] bg-[#F4FAF9] p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'login'}
              onClick={() => switchTab('login')}
              className={`min-h-[42px] rounded-lg py-2 text-sm font-bold transition-colors ${
                tab === 'login'
                  ? 'bg-[#087E83] text-white'
                  : 'text-[#526D82] hover:text-[#183B56]'
              }`}
            >
              Masuk
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'register'}
              onClick={() => switchTab('register')}
              className={`min-h-[42px] rounded-lg py-2 text-sm font-bold transition-colors ${
                tab === 'register'
                  ? 'bg-[#087E83] text-white'
                  : 'text-[#526D82] hover:text-[#183B56]'
              }`}
            >
              Daftar
            </button>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="mb-4 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-sm font-medium text-[#B91C1C]"
            >
              {errorMsg}
            </div>
          )}

          {/* BUYER FORMS */}
          {role === 'pengguna' && tab === 'login' && (
            <form onSubmit={handleBuyerLogin} className="space-y-4">
              <div>
                <h2 className="text-xl font-extrabold text-[#183B56]">
                  Masuk Akun Pengguna
                </h2>
                <p className="mt-1 text-sm text-[#526D82]">
                  Kelola anggaran, daftar belanja, dan strategi hemat harianmu.
                </p>
              </div>

              <div>
                <label
                  htmlFor="buyer-login-email"
                  className="mb-1.5 block text-sm font-semibold text-[#183B56]"
                >
                  Email atau Nomor HP
                </label>
                <input
                  id="buyer-login-email"
                  type="text"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="nama@email.com"
                  className={inputClass}
                />
              </div>

              <div>
                <label
                  htmlFor="buyer-login-password"
                  className="mb-1.5 block text-sm font-semibold text-[#183B56]"
                >
                  Kata Sandi
                </label>
                <div className="relative">
                  <input
                    id="buyer-login-password"
                    type={showPassword ? 'text' : 'password'}
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    className={`${inputClass} pr-12`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={
                      showPassword
                        ? 'Sembunyikan kata sandi'
                        : 'Tampilkan kata sandi'
                    }
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-[#526D82] hover:text-[#183B56]"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="min-h-[44px] w-full rounded-xl bg-[#087E83] py-3.5 text-sm font-bold text-white transition-colors hover:bg-[#06666A]"
              >
                Masuk sebagai Pengguna
              </button>
            </form>
          )}

          {role === 'pengguna' && tab === 'register' && (
            <form onSubmit={handleBuyerRegister} className="space-y-4">
              <div>
                <h2 className="text-xl font-extrabold text-[#183B56]">
                  Daftar Akun Pengguna
                </h2>
                <p className="mt-1 text-sm text-[#526D82]">
                  Mulai rencanakan belanja harian sesuai batas budget.
                </p>
              </div>

              <div>
                <label
                  htmlFor="reg-name"
                  className="mb-1.5 block text-sm font-semibold text-[#183B56]"
                >
                  Nama Lengkap
                </label>
                <input
                  id="reg-name"
                  type="text"
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  className={inputClass}
                />
              </div>

              <div>
                <label
                  htmlFor="reg-email"
                  className="mb-1.5 block text-sm font-semibold text-[#183B56]"
                >
                  Email atau Nomor HP
                </label>
                <input
                  id="reg-email"
                  type="text"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  className={inputClass}
                />
              </div>

              <div>
                <label
                  htmlFor="reg-password"
                  className="mb-1.5 block text-sm font-semibold text-[#183B56]"
                >
                  Kata Sandi
                </label>
                <div className="relative">
                  <input
                    id="reg-password"
                    type={showPassword ? 'text' : 'password'}
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    className={`${inputClass} pr-12`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={
                      showPassword
                        ? 'Sembunyikan kata sandi'
                        : 'Tampilkan kata sandi'
                    }
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-[#526D82] hover:text-[#183B56]"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>

              <div>
                <span className="mb-2 block text-sm font-semibold text-[#183B56]">
                  Profil Pengguna
                </span>
                <div className="flex flex-wrap gap-2">
                  {SEGMENTS.map((seg) => (
                    <button
                      key={seg}
                      type="button"
                      onClick={() => setRegSegment(seg)}
                      className={`min-h-[40px] rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                        regSegment === seg
                          ? 'border-[#087E83] bg-[#087E83] text-white'
                          : 'border-[#DCEEEB] bg-[#F4FAF9] text-[#526D82] hover:border-[#087E83] hover:text-[#087E83]'
                      }`}
                    >
                      {seg}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                className="min-h-[44px] w-full rounded-xl bg-[#087E83] py-3.5 text-sm font-bold text-white transition-colors hover:bg-[#06666A]"
              >
                Daftar &amp; Mulai Hemat
              </button>
            </form>
          )}

          {/* MITRA FORMS */}
          {role === 'mitra' && tab === 'login' && (
            <form onSubmit={handleMitraLogin} className="space-y-4">
              <div>
                <h2 className="text-xl font-extrabold text-[#183B56]">
                  Masuk Akun Mitra Toko
                </h2>
                <p className="mt-1 text-sm text-[#526D82]">
                  Kelola katalog produk, pembaruan harga, dan profil toko Anda.
                </p>
              </div>

              <div>
                <label
                  htmlFor="mitra-login-email"
                  className="mb-1.5 block text-sm font-semibold text-[#183B56]"
                >
                  Email atau Nomor HP Mitra
                </label>
                <input
                  id="mitra-login-email"
                  type="text"
                  value={mitraEmail}
                  onChange={(e) => setMitraEmail(e.target.value)}
                  placeholder="tokosuksesjaya@gmail.com"
                  className={inputClass}
                />
              </div>

              <div>
                <label
                  htmlFor="mitra-login-password"
                  className="mb-1.5 block text-sm font-semibold text-[#183B56]"
                >
                  Kata Sandi
                </label>
                <div className="relative">
                  <input
                    id="mitra-login-password"
                    type={showPassword ? 'text' : 'password'}
                    value={mitraPassword}
                    onChange={(e) => setMitraPassword(e.target.value)}
                    placeholder="Masukkan kata sandi mitra"
                    className={`${inputClass} pr-12`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={
                      showPassword
                        ? 'Sembunyikan kata sandi'
                        : 'Tampilkan kata sandi'
                    }
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-[#526D82] hover:text-[#183B56]"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>

              <label className="flex cursor-pointer items-center gap-2 text-sm text-[#526D82]">
                <input
                  type="checkbox"
                  checked={mitraRemember}
                  onChange={(e) => setMitraRemember(e.target.checked)}
                  className="h-4 w-4 rounded border-[#C5E5DF] accent-[#087E83]"
                />
                <span>Ingat sesi mitra saya</span>
              </label>

              <button
                type="submit"
                className="min-h-[44px] w-full rounded-xl bg-[#183B56] py-3.5 text-sm font-bold text-white transition-colors hover:bg-[#0F273A]"
              >
                Masuk ke Portal Mitra
              </button>
            </form>
          )}

          {role === 'mitra' && tab === 'register' && (
            <form onSubmit={handleMitraRegister} className="space-y-4">
              <div>
                <h2 className="text-xl font-extrabold text-[#183B56]">
                  Daftarkan Toko Mitra
                </h2>
                <p className="mt-1 text-sm text-[#526D82]">
                  Langkah {mitraRegStep + 1} dari 2:{' '}
                  {mitraRegStep === 0 ? 'Data Pemilik Toko' : 'Informasi Toko'}
                </p>
              </div>

              {mitraRegStep === 0 ? (
                <>
                  <div>
                    <label
                      htmlFor="mitra-owner"
                      className="mb-1.5 block text-sm font-semibold text-[#183B56]"
                    >
                      Nama Pemilik Toko
                    </label>
                    <input
                      id="mitra-owner"
                      type="text"
                      value={mitraOwnerName}
                      onChange={(e) => setMitraOwnerName(e.target.value)}
                      placeholder="Masukkan nama lengkap"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="mitra-reg-email"
                      className="mb-1.5 block text-sm font-semibold text-[#183B56]"
                    >
                      Email atau Nomor HP
                    </label>
                    <input
                      id="mitra-reg-email"
                      type="text"
                      value={mitraRegEmail}
                      onChange={(e) => setMitraRegEmail(e.target.value)}
                      placeholder="contoh@email.com / 08xxxxxxxxxx"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="mitra-reg-pass"
                      className="mb-1.5 block text-sm font-semibold text-[#183B56]"
                    >
                      Kata Sandi
                    </label>
                    <input
                      id="mitra-reg-pass"
                      type={showPassword ? 'text' : 'password'}
                      value={mitraRegPassword}
                      onChange={(e) => setMitraRegPassword(e.target.value)}
                      placeholder="Minimal 6 karakter"
                      className={inputClass}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleMitraNextStep}
                    className="min-h-[44px] w-full rounded-xl bg-[#183B56] py-3.5 text-sm font-bold text-white transition-colors hover:bg-[#0F273A]"
                  >
                    Lanjutkan ke Informasi Toko
                  </button>
                </>
              ) : (
                <>
                  <div>
                    <label
                      htmlFor="mitra-store-name"
                      className="mb-1.5 block text-sm font-semibold text-[#183B56]"
                    >
                      Nama Toko
                    </label>
                    <input
                      id="mitra-store-name"
                      type="text"
                      value={mitraStoreName}
                      onChange={(e) => setMitraStoreName(e.target.value)}
                      placeholder="Contoh: Toko Sukses Jaya"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="mitra-store-type"
                      className="mb-1.5 block text-sm font-semibold text-[#183B56]"
                    >
                      Jenis Usaha
                    </label>
                    <div className="relative">
                      <select
                        id="mitra-store-type"
                        value={mitraStoreType}
                        onChange={(e) => setMitraStoreType(e.target.value)}
                        className={`${inputClass} appearance-none pr-10`}
                      >
                        {STORE_TYPES.map((type) => (
                          <option key={type} value={type}>
                            {type}
                          </option>
                        ))}
                      </select>
                      <ChevronDown
                        className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8AA0B2]"
                        aria-hidden="true"
                      />
                    </div>
                  </div>
                  <div>
                    <label
                      htmlFor="mitra-address"
                      className="mb-1.5 block text-sm font-semibold text-[#183B56]"
                    >
                      Alamat Lengkap Toko
                    </label>
                    <div className="relative">
                      <MapPin
                        className="absolute left-3.5 top-3.5 h-4 w-4 text-[#8AA0B2]"
                        aria-hidden="true"
                      />
                      <textarea
                        id="mitra-address"
                        rows={2}
                        value={mitraAddress}
                        onChange={(e) => setMitraAddress(e.target.value)}
                        placeholder="Jl. Veteran No. 18, Malang"
                        className={`${inputClass} resize-none pl-10`}
                      />
                    </div>
                  </div>
                  <label className="flex cursor-pointer items-start gap-2.5 text-xs text-[#526D82]">
                    <input
                      type="checkbox"
                      checked={mitraAgree}
                      onChange={(e) => setMitraAgree(e.target.checked)}
                      className="mt-0.5 h-4 w-4 rounded border-[#C5E5DF] accent-[#087E83]"
                    />
                    <span>
                      Saya menyetujui syarat dan ketentuan mitra PASARIN.
                    </span>
                  </label>
                  <div className="flex gap-2.5">
                    <button
                      type="button"
                      onClick={() => setMitraRegStep(0)}
                      className="min-h-[44px] rounded-xl border border-[#DCEEEB] bg-white px-4 py-3 text-sm font-bold text-[#183B56] hover:border-[#087E83]"
                    >
                      Kembali
                    </button>
                    <button
                      type="submit"
                      className="min-h-[44px] flex-1 rounded-xl bg-[#183B56] py-3 text-sm font-bold text-white transition-colors hover:bg-[#0F273A]"
                    >
                      Buat Akun Mitra
                    </button>
                  </div>
                </>
              )}
            </form>
          )}

          <p className="mt-5 text-center text-xs text-[#8AA0B2]">
            PASARIN fokus pada perencanaan budget belanja, bukan aplikasi
            pinjaman atau kredit.
          </p>
        </div>
      </div>
    </div>
  );
}
