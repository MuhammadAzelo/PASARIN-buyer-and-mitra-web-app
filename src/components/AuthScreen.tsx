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

const inputClass =
  'w-full rounded-xl border border-[#DCEEEB] bg-[#F4FAF9] px-4 py-3 text-sm text-[#183B56] placeholder:text-[#8AA0B2] focus:border-[#087E83] focus:bg-white focus:outline-none';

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
    <div className="flex min-h-screen flex-col justify-center bg-[#F4FAF9] px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto grid w-full max-w-4xl grid-cols-1 items-center gap-6 lg:grid-cols-12">
        {/* Brand panel */}
        <div className="brand-gradient relative space-y-6 overflow-hidden rounded-2xl p-6 text-white shadow-[0_16px_40px_rgba(8,126,131,0.2)] sm:p-8 lg:col-span-5">
          <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-white/5" />
          <div className="relative">
            <Logo inverted />
          </div>
          <div className="relative space-y-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-[#FBBF24]">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Smart Budget Planning
            </span>
            <h1 className="text-2xl font-extrabold leading-snug sm:text-3xl">
              Belanja Cerdas, Hemat Sesuai Budget.
            </h1>
            <p className="text-sm leading-relaxed text-[#C9E9E6]">
              Rencanakan daftar belanja, bandingkan harga antar-toko beserta ongkos jalan, dan temukan strategi paling hemat dalam satu aplikasi web.
            </p>
          </div>

          <div className="relative space-y-2 border-t border-white/15 pt-4 text-xs text-[#C9E9E6]">
            <p className="font-semibold text-white">3 Langkah Utama:</p>
            <p>1. Atur batas budget dan prioritas barang kebutuhan.</p>
            <p>2. Bandingkan harga barang ditambah ongkos transportasi.</p>
            <p>3. Pilih strategi optimal dan pantau penghematan mingguan.</p>
          </div>

          <button
            type="button"
            onClick={() => nav('/mitra')}
            className="relative flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[#FBBF24]/50 bg-[#FBBF24]/10 px-4 py-3 text-sm font-semibold text-[#FDE68A] transition-colors hover:bg-[#FBBF24]/20"
          >
            <Store className="h-4 w-4" aria-hidden="true" />
            Saya Pemilik Toko (Mitra PASARIN)
          </button>
        </div>

        {/* Auth form panel */}
        <div className="rounded-2xl border border-[#DCEEEB] bg-white p-6 shadow-[0_2px_8px_rgba(24,59,86,0.04)] sm:p-8 lg:col-span-7">
          <div role="tablist" aria-label="Mode autentikasi" className="mb-6 grid grid-cols-2 gap-1 rounded-xl border border-[#DCEEEB] bg-[#F4FAF9] p-1">
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'login'}
              onClick={() => {
                setTab('login');
                setErrorMsg('');
              }}
              className={'min-h-[44px] rounded-lg py-2.5 text-sm font-bold transition-colors ' + (tab === 'login' ? 'bg-[#087E83] text-white' : 'text-[#526D82] hover:text-[#183B56]')}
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
              className={'min-h-[44px] rounded-lg py-2.5 text-sm font-bold transition-colors ' + (tab === 'register' ? 'bg-[#087E83] text-white' : 'text-[#526D82] hover:text-[#183B56]')}
            >
              Daftar
            </button>
          </div>

          {errorMsg && (
            <div role="alert" className="mb-4 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-sm font-medium text-[#B91C1C]">
              {errorMsg}
            </div>
          )}

          {tab === 'login' ? (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <h2 className="text-xl font-extrabold text-[#183B56]">Selamat Datang Kembali</h2>
                <p className="mt-1 text-sm text-[#526D82]">Masuk untuk mengelola anggaran dan strategi belanja hematmu.</p>
              </div>

              <div>
                <label htmlFor="login-email" className="mb-1.5 block text-sm font-semibold text-[#183B56]">
                  Email atau Nomor HP
                </label>
                <input
                  id="login-email"
                  type="text"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="nama@email.com"
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="login-password" className="mb-1.5 block text-sm font-semibold text-[#183B56]">
                  Kata Sandi
                </label>
                <div className="relative">
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    className={`${inputClass} pr-12`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-[#526D82] hover:text-[#183B56]"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="min-h-[44px] w-full rounded-xl bg-[#087E83] py-3.5 text-sm font-bold text-white transition-colors hover:bg-[#06666A]"
              >
                Masuk ke PASARIN
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegisterSubmit} className="space-y-4">
              <div>
                <h2 className="text-xl font-extrabold text-[#183B56]">Buat Akun PASARIN</h2>
                <p className="mt-1 text-sm text-[#526D82]">Mulai rencanakan belanja harian sesuai batas budget.</p>
              </div>

              <div>
                <label htmlFor="reg-name" className="mb-1.5 block text-sm font-semibold text-[#183B56]">
                  Nama Lengkap
                </label>
                <input id="reg-name" type="text" value={regName} onChange={(e) => setRegName(e.target.value)} className={inputClass} />
              </div>

              <div>
                <label htmlFor="reg-email" className="mb-1.5 block text-sm font-semibold text-[#183B56]">
                  Email atau Nomor HP
                </label>
                <input id="reg-email" type="text" value={regEmail} onChange={(e) => setRegEmail(e.target.value)} className={inputClass} />
              </div>

              <div>
                <label htmlFor="reg-password" className="mb-1.5 block text-sm font-semibold text-[#183B56]">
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
                    aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-[#526D82] hover:text-[#183B56]"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
                  </button>
                </div>
              </div>

              <div>
                <span className="mb-2 block text-sm font-semibold text-[#183B56]">Profil Pengguna</span>
                <div className="flex flex-wrap gap-2">
                  {SEGMENTS.map((seg) => (
                    <button
                      key={seg}
                      type="button"
                      onClick={() => setRegSegment(seg)}
                      className={'min-h-[40px] rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ' + (regSegment === seg ? 'border-[#087E83] bg-[#087E83] text-white' : 'border-[#DCEEEB] bg-[#F4FAF9] text-[#526D82] hover:border-[#087E83] hover:text-[#087E83]')}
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

          <p className="mt-5 text-center text-xs text-[#8AA0B2]">
            PASARIN fokus pada perencanaan budget belanja, bukan aplikasi pinjaman atau kredit.
          </p>
          <button
            type="button"
            onClick={() => nav('/mitra')}
            className="mt-3 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[#FDE68A] bg-[#FEF3C7] px-4 py-3 text-sm font-semibold text-[#92400E] transition-colors hover:bg-[#FDE68A]"
          >
            <Store className="h-4 w-4" aria-hidden="true" />
            Saya Pemilik Toko (Masuk Mitra)
          </button>
        </div>
      </div>
    </div>
  );
}
