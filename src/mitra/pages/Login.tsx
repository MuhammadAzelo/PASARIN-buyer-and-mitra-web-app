import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Mail, Lock, ArrowLeft } from 'lucide-react';
import { useMitra } from '../MitraContext';
import { MitraGuestOnly } from '../layouts';

export function MitraLogin() {
  const nav = useNavigate();
  const { login } = useMitra();
  const [emailOrPhone, setEmailOrPhone] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (!emailOrPhone.trim()) er.emailOrPhone = 'Email atau nomor HP wajib diisi.';
    if (!password) er.password = 'Kata sandi wajib diisi.';
    setErrors(er);
    if (Object.keys(er).length) return;
    const ok = login(emailOrPhone, password, remember);
    if (ok) nav('/mitra/beranda');
  };

  const inputCls = (err?: boolean) =>
    'w-full h-12 pl-10 pr-4 rounded-[12px] bg-[#F7F7F5] border ' + (err ? 'border-red-400' : 'border-[#C5E5DF]') + ' text-sm text-[#1F2937] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#F5B82E]/40 focus:border-[#F5B82E]';

  return (
    <MitraGuestOnly>
      <div className="min-h-screen bg-[#DDF3EF] flex flex-col">
        <header className="bg-white/95 border-b border-[#EBE3D5]">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
            <Link to="/mitra" className="flex items-center gap-2.5">
              <div className="h-9 w-9 rounded-xl bg-[#1E2A4A] flex items-center justify-center">
                <svg viewBox="0 0 24 24" className="w-[58%] h-[58%]" fill="none" aria-hidden="true">
                  <path d="M6 7V6a4 4 0 1 1 8 0v1" stroke="#F5B82E" strokeWidth="1.8" strokeLinecap="round" />
                  <path d="M3.5 7h13l-1 12.5a1 1 0 0 1-1 .9H5.5a1 1 0 0 1-1-.9L3.5 7Z" fill="#F5B82E" fillOpacity="0.25" stroke="#F5B82E" strokeWidth="1.5" />
                </svg>
              </div>
              <div className="text-lg font-extrabold tracking-tight"><span className="text-[#1E2A4A]">PASAR</span><span className="text-[#F5B82E]">IN</span> <span className="text-slate-400 text-sm font-semibold">Mitra</span></div>
            </Link>
            <Link to="/" className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold text-slate-600 hover:text-[#1E2A4A] hover:bg-[#DDF3EF]">
              <ArrowLeft className="w-4 h-4" /> <span className="hidden sm:inline">Mode Pembeli</span>
            </Link>
          </div>
        </header>

        <main className="flex-1 mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8 py-8 sm:py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5">
            <span className="inline-flex items-center rounded-full border border-[#F5B82E]/40 bg-[#FFF8E7] px-3 py-1 text-[11px] font-bold text-[#066A6E] mb-4">Masuk Mitra</span>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-[#1E2A4A] leading-tight">Selamat Datang, <span className="text-[#F5B82E]">Mitra PASARIN!</span></h1>
            <p className="mt-3 text-slate-600 leading-relaxed">Masuk untuk mengelola toko, produk, dan harga agar pembeli bisa belanja lebih hemat.</p>
            <div className="mt-6 rounded-2xl bg-white border border-[#EBE3D5] p-4 text-sm text-slate-600">
              <p className="font-semibold text-[#1E2A4A]">Akun demo</p>
              <p className="mt-1">Email: <span className="font-mono text-[#1E2A4A]">tokosuksesjaya@gmail.com</span></p>
              <p>Kata sandi: <span className="font-mono text-[#1E2A4A]">mitra123</span></p>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="bg-white rounded-3xl border border-[#EBE3D5] p-6 sm:p-8 shadow-sm max-w-xl lg:ml-auto">
              <h2 className="text-xl font-extrabold text-[#1E2A4A]">Masuk ke akun mitra</h2>
              <p className="text-sm text-slate-500 mt-1 mb-6">Gunakan email/nomor HP dan kata sandi Anda.</p>

              <form onSubmit={submit} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="block text-sm font-bold text-[#1F2937]">Email atau Nomor HP <span className="text-red-500">*</span></label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input value={emailOrPhone} onChange={(e) => { setEmailOrPhone(e.target.value); setErrors((p) => ({ ...p, emailOrPhone: '' })); }}
                      placeholder="contoh@email.com / 08xxxxxxxxxx" className={inputCls(!!errors.emailOrPhone)} />
                  </div>
                  {errors.emailOrPhone && <p className="text-xs text-red-500">{errors.emailOrPhone}</p>}
                </div>
                <div className="space-y-1.5">
                  <label className="block text-sm font-bold text-[#1F2937]">Kata Sandi <span className="text-red-500">*</span></label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input type={showPass ? 'text' : 'password'} value={password} onChange={(e) => { setPassword(e.target.value); setErrors((p) => ({ ...p, password: '' })); }}
                      placeholder="Masukkan kata sandi" className={inputCls(!!errors.password) + ' pr-11'} />
                    <button type="button" onClick={() => setShowPass((v) => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 p-1" aria-label={showPass ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}>
                      {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {errors.password && <p className="text-xs text-red-500">{errors.password}</p>}
                </div>

                <div className="flex items-center justify-between gap-3 text-sm">
                  <label className="flex items-center gap-2 text-slate-600 cursor-pointer">
                    <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="h-4 w-4 rounded border-slate-300 accent-[#F5B82E]" />
                    <span>Ingat saya</span>
                  </label>
                  <button type="button" onClick={() => { /* demo */ }} className="text-[#087E83] font-semibold hover:underline">Lupa kata sandi?</button>
                </div>

                <button type="submit" className="w-full h-[50px] rounded-[14px] bg-[#F5B82E] hover:bg-[#E9A23B] text-[#1E2A4A] font-extrabold text-[15px] mt-1">
                  Masuk
                </button>
              </form>

              <p className="mt-6 text-center text-sm text-slate-500">
                Belum punya akun? <Link to="/mitra/daftar" className="text-[#087E83] font-bold hover:underline">Daftar Sekarang</Link>
              </p>
            </div>
          </div>
        </main>
      </div>
    </MitraGuestOnly>
  );
}
