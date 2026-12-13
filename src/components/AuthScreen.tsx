import { Eye, EyeOff, ShieldCheck, Store } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import type { UserSegment } from '../types';
import { Logo } from './Logo';

interface AuthScreenProps {
  defaultEmail: string;
  defaultName: string;
  defaultSegment: UserSegment;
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

export function AuthScreen({
  defaultEmail,
  defaultName,
  defaultSegment,
  onLogin,
  onRegister,
}: AuthScreenProps) {
  const nav = useNavigate();
  const [tab, setTab] = useState<'login' | 'register'>('login');
  const [showPassword, setShowPassword] = useState(false);

  const [loginEmail, setLoginEmail] = useState(defaultEmail);
  const [loginPassword, setLoginPassword] = useState('pasarin2026');
  const [regName, setRegName] = useState(defaultName);
  const [regEmail, setRegEmail] = useState(defaultEmail);
  const [regPassword, setRegPassword] = useState('pasarin2026');
  const [regSegment, setRegSegment] = useState<UserSegment>(defaultSegment);
  const [errorMsg, setErrorMsg] = useState('');

  const handleLoginSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!loginEmail.trim() || !loginPassword.trim()) {
      setErrorMsg('Mohon isi email atau nomor HP dan kata sandi.');
      return;
    }
    setErrorMsg('');
    onLogin(loginEmail);
  };

  const handleRegisterSubmit = (e: FormEvent) => {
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

  return (
    <div className="min-h-screen bg-[#DDF3EF] flex flex-col justify-center py-10 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-4xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Brand Panel */}
        <div className="lg:col-span-5 bg-[#087E83] text-white rounded-3xl p-7 sm:p-8 space-y-6">
          <Logo inverted />
          <div className="space-y-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-[#F5B82E]">
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              Smart Budget Planning
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold leading-snug">
              Belanja Cerdas, Hemat Sesuai Budget.
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              Rencanakan daftar belanja, bandingkan harga antar-toko beserta
              ongkos jalan, dan temukan strategi paling hemat dalam satu
              aplikasi web.
            </p>
          </div>

          <div className="pt-4 border-t border-white/15 space-y-2 text-xs text-slate-300">
            <p className="font-semibold text-white">3 Langkah Utama:</p>
            <p>1. Atur batas budget dan prioritas barang kebutuhan.</p>
            <p>2. Bandingkan harga barang ditambah ongkos transportasi.</p>
            <p>3. Pilih strategi optimal dan pantau penghematan mingguan.</p>
          </div>

          <button
            type="button"
            onClick={() => nav('/mitra')}
            className="w-full mt-2 flex items-center justify-center gap-2 rounded-2xl border border-[#F5B82E]/60 bg-[#F5B82E]/10 hover:bg-[#F5B82E]/20 text-[#FBE7A1] font-semibold py-3 px-4 text-sm transition-colors min-h-[44px]"
          >
            <Store className="w-4 h-4" aria-hidden="true" />
            Saya Pemilik Toko (Mitra PASARIN)
          </button>
        </div>

        {/* Auth Form Panel */}
        <div className="lg:col-span-7 bg-white rounded-3xl border border-[#C5E5DF] p-6 sm:p-8 shadow-sm">
          <div
            role="tablist"
            aria-label="Mode autentikasi"
            className="grid grid-cols-2 gap-1 bg-[#DDF3EF] p-1 rounded-2xl border border-[#C5E5DF] mb-6"
          >
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'login'}
              onClick={() => {
                setTab('login');
                setErrorMsg('');
              }}
              className={'py-2.5 rounded-xl text-sm font-bold transition-colors min-h-[44px] ' + (tab === 'login' ? 'bg-[#087E83] text-white' : 'text-slate-600 hover:text-[#183B56]')}
            >
              Masuk
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'register'}
              onClick={() => {
                setTab('register');
                setErrorMsg('');
              }}
              className={'py-2.5 rounded-xl text-sm font-bold transition-colors min-h-[44px] ' + (tab === 'register' ? 'bg-[#087E83] text-white' : 'text-slate-600 hover:text-[#183B56]')}
            >
              Daftar
            </button>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="mb-4 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm font-medium text-red-700"
            >
              {errorMsg}
            </div>
          )}

          {tab === 'login' ? (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <h2 className="text-xl font-extrabold text-[#183B56]">
                  Selamat Datang Kembali
                </h2>
                <p className="text-sm text-slate-500 mt-1">
                  Masuk untuk mengelola anggaran dan strategi belanja hematmu.
                </p>
              </div>

              <div>
                <label
                  htmlFor="login-email"
                  className="block text-sm font-semibold text-[#183B56] mb-1.5"
                >
                  Email atau Nomor HP
                </label>
                <input
                  id="login-email"
                  type="text"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="nama@email.com"
                  className="w-full rounded-xl border border-[#C5E5DF] bg-[#DDF3EF] px-4 py-3 text-sm text-[#183B56] focus:bg-white focus:border-[#087E83]"
                />
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="block text-sm font-semibold text-[#183B56] mb-1.5"
                >
                  Kata Sandi
                </label>
                <div className="relative">
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    className="w-full rounded-xl border border-[#C5E5DF] bg-[#DDF3EF] px-4 py-3 pr-12 text-sm text-[#183B56] focus:bg-white focus:border-[#087E83]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-slate-500 hover:text-[#183B56]"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <Eye className="w-4 h-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="w-full rounded-xl bg-[#087E83] hover:bg-[#066A6E] text-white font-bold py-3.5 text-sm transition-colors min-h-[44px]"
              >
                Masuk ke PASARIN
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegisterSubmit} className="space-y-4">
              <div>
                <h2 className="text-xl font-extrabold text-[#183B56]">
                  Buat Akun PASARIN
                </h2>
                <p className="text-sm text-slate-500 mt-1">
                  Mulai rencanakan belanja harian sesuai batas budget.
                </p>
              </div>

              <div>
                <label
                  htmlFor="reg-name"
                  className="block text-sm font-semibold text-[#183B56] mb-1.5"
                >
                  Nama Lengkap
                </label>
                <input
                  id="reg-name"
                  type="text"
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  className="w-full rounded-xl border border-[#C5E5DF] bg-[#DDF3EF] px-4 py-3 text-sm text-[#183B56] focus:bg-white focus:border-[#087E83]"
                />
              </div>

              <div>
                <label
                  htmlFor="reg-email"
                  className="block text-sm font-semibold text-[#183B56] mb-1.5"
                >
                  Email atau Nomor HP
                </label>
                <input
                  id="reg-email"
                  type="text"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  className="w-full rounded-xl border border-[#C5E5DF] bg-[#DDF3EF] px-4 py-3 text-sm text-[#183B56] focus:bg-white focus:border-[#087E83]"
                />
              </div>

              <div>
                <label
                  htmlFor="reg-password"
                  className="block text-sm font-semibold text-[#183B56] mb-1.5"
                >
                  Kata Sandi
                </label>
                <div className="relative">
                  <input
                    id="reg-password"
                    type={showPassword ? 'text' : 'password'}
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    className="w-full rounded-xl border border-[#C5E5DF] bg-[#DDF3EF] px-4 py-3 pr-12 text-sm text-[#183B56] focus:bg-white focus:border-[#087E83]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-slate-500 hover:text-[#183B56]"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <Eye className="w-4 h-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>

              <div>
                <span className="block text-sm font-semibold text-[#183B56] mb-2">
                  Profil Pengguna
                </span>
                <div className="flex flex-wrap gap-2">
                  {SEGMENTS.map((seg) => (
                    <button
                      key={seg}
                      type="button"
                      onClick={() => setRegSegment(seg)}
                      className={'px-3 py-2 rounded-xl text-xs font-semibold border transition-colors min-h-[40px] ' + (regSegment === seg ? 'bg-[#087E83] text-white border-[#087E83]' : 'bg-[#DDF3EF] text-slate-700 border-[#C5E5DF] hover:border-[#087E83]')}
                    >
                      {seg}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                className="w-full rounded-xl bg-[#087E83] hover:bg-[#066A6E] text-white font-bold py-3.5 text-sm transition-colors min-h-[44px]"
              >
                Daftar &amp; Mulai Hemat
              </button>
            </form>
          )}

          <p className="mt-5 text-xs text-slate-500 text-center">
            PASARIN fokus pada perencanaan budget belanja, bukan aplikasi
            pinjaman atau kredit.
          </p>
          <button
            type="button"
            onClick={() => nav('/mitra')}
            className="mt-3 w-full flex items-center justify-center gap-2 rounded-xl border border-[var(--color-gold)]/50 bg-[#FFF8E7] hover:bg-[#FFF8E7] text-[#055A5E] font-semibold py-3 px-4 text-sm transition-colors min-h-[44px]"
          >
            <Store className="w-4 h-4" aria-hidden="true" />
            Saya Pemilik Toko (Masuk Mitra)
          </button>
        </div>
      </div>
    </div>
  );
}
