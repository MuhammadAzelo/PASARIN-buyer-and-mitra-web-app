import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, MapPin, Store, User, Mail, Lock, ChevronDown, ArrowLeft } from 'lucide-react';
import { useMitra } from '../MitraContext';
import { MitraGuestOnly } from '../layouts';

export function MitraRegister() {
  const nav = useNavigate();
  const { register } = useMitra();
  const [step, setStep] = useState<0 | 1>(0);
  const [showPass, setShowPass] = useState(false);
  const [agree, setAgree] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [f, setF] = useState({
    ownerName: '',
    emailOrPhone: '',
    password: '',
    storeType: 'Toko Kelontong',
    storeName: '',
    address: '',
  });
  const set = (k: string, v: string) => { setF((p) => ({ ...p, [k]: v })); setErrors((p) => ({ ...p, [k]: '' })); };

  const validateStep0 = () => {
    const e: Record<string, string> = {};
    if (!f.ownerName.trim()) e.ownerName = 'Nama pemilik toko wajib diisi.';
    if (!f.emailOrPhone.trim()) e.emailOrPhone = 'Email atau nomor HP wajib diisi.';
    else if (f.emailOrPhone.includes('@') && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.emailOrPhone)) e.emailOrPhone = 'Format email tidak valid.';
    if (!f.password) e.password = 'Kata sandi wajib diisi.';
    else if (f.password.length < 6) e.password = 'Kata sandi minimal 6 karakter.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };
  const validateStep1 = () => {
    const e: Record<string, string> = {};
    if (!f.storeName.trim()) e.storeName = 'Nama toko wajib diisi.';
    if (!f.storeType.trim()) e.storeType = 'Jenis usaha wajib dipilih.';
    if (!f.address.trim()) e.address = 'Alamat toko wajib diisi.';
    if (!agree) e.agree = 'Anda harus menyetujui syarat dan ketentuan.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleNext = () => { if (validateStep0()) setStep(1); };
  const handleSubmit = (ev: React.FormEvent) => {
    ev.preventDefault();
    if (step === 0) { handleNext(); return; }
    if (!validateStep0()) { setStep(0); return; }
    if (!validateStep1()) return;
    register({ ...f, contact: f.emailOrPhone });
    nav('/mitra/beranda');
  };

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

        <main className="flex-1 mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8 py-8 sm:py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5">
            <span className="inline-flex items-center rounded-full border border-[#F5B82E]/40 bg-[#FFF8E7] px-3 py-1 text-[11px] font-bold text-[#066A6E] mb-4">Daftar Mitra</span>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-[#1E2A4A] leading-tight">Daftarkan toko Anda di PASARIN.</h1>
            <p className="mt-3 text-slate-600 leading-relaxed">Buat akun mitra untuk mengelola produk, harga, dan menjangkau pembeli yang mencari belanja hemat.</p>
            <div className="mt-6 space-y-3 text-sm text-slate-600">
              <div className="flex items-start gap-3"><span className="mt-0.5 h-6 w-6 rounded-full bg-[#FFF8E7] text-[#087E83] flex items-center justify-center text-xs font-bold shrink-0">1</span><span>Isi data pemilik toko.</span></div>
              <div className="flex items-start gap-3"><span className="mt-0.5 h-6 w-6 rounded-full bg-[#FFF8E7] text-[#087E83] flex items-center justify-center text-xs font-bold shrink-0">2</span><span>Lengkapi informasi toko.</span></div>
              <div className="flex items-start gap-3"><span className="mt-0.5 h-6 w-6 rounded-full bg-[#FFF8E7] text-[#087E83] flex items-center justify-center text-xs font-bold shrink-0">3</span><span>Mulai tambah produk dan kelola harga.</span></div>
            </div>
          </div>

          <div className="lg:col-span-7 bg-white rounded-3xl border border-[#EBE3D5] p-6 sm:p-8 shadow-sm">
            <div className="flex bg-[#F3F1ED] rounded-xl p-1 mb-6">
              {['Pemilik Toko', 'Informasi Toko'].map((label, i) => (
                <button key={label} type="button" onClick={() => { if (i === 1) handleNext(); else setStep(0); }}
                  className={'flex-1 py-2.5 text-sm font-bold rounded-lg transition-colors ' + (step === i ? 'bg-[#1E2A4A] text-white shadow-sm' : 'text-slate-500')}>
                  {label}
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {step === 0 ? (
                <>
                  <Field label="Nama Pemilik Toko" required error={errors.ownerName}>
                    <div className="relative">
                      <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <input value={f.ownerName} onChange={(e) => set('ownerName', e.target.value)} placeholder="Masukkan nama lengkap" className={inputCls(!!errors.ownerName)} />
                    </div>
                  </Field>
                  <Field label="Email atau Nomor HP" required error={errors.emailOrPhone}>
                    <div className="relative">
                      <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <input value={f.emailOrPhone} onChange={(e) => set('emailOrPhone', e.target.value)} placeholder="contoh@email.com / 08xxxxxxxxxx" className={inputCls(!!errors.emailOrPhone)} />
                    </div>
                  </Field>
                  <Field label="Kata Sandi" required error={errors.password}>
                    <div className="relative">
                      <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <input type={showPass ? 'text' : 'password'} value={f.password} onChange={(e) => set('password', e.target.value)} placeholder="Minimal 6 karakter" className={inputCls(!!errors.password) + ' pr-11'} />
                      <button type="button" onClick={() => setShowPass((v) => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 p-1" aria-label={showPass ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}>
                        {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </Field>
                  <button type="button" onClick={handleNext} className="w-full h-[50px] rounded-[14px] bg-[#F5B82E] hover:bg-[#E9A23B] text-[#1E2A4A] font-extrabold text-[15px] mt-2">
                    Lanjutkan
                  </button>
                </>
              ) : (
                <>
                  <Field label="Nama Toko" required error={errors.storeName}>
                    <div className="relative">
                      <Store className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <input value={f.storeName} onChange={(e) => set('storeName', e.target.value)} placeholder="Contoh: Toko Sukses Jaya" className={inputCls(!!errors.storeName)} />
                    </div>
                  </Field>
                  <Field label="Jenis Usaha" required error={errors.storeType}>
                    <div className="relative">
                      <Store className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <select value={f.storeType} onChange={(e) => set('storeType', e.target.value)} className={inputCls(!!errors.storeType) + ' appearance-none pr-10'}>
                        {['Toko Kelontong','Warung','Minimarket','Toko Sembako','Toko Sayur & Buah','Lainnya'].map((o) => <option key={o} value={o}>{o}</option>)}
                      </select>
                      <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                    </div>
                  </Field>
                  <Field label="Alamat Toko" required error={errors.address}>
                    <div className="relative">
                      <MapPin className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
                      <textarea value={f.address} onChange={(e) => set('address', e.target.value)} placeholder="Masukkan alamat lengkap toko" rows={3} className={inputCls(!!errors.address) + ' py-3 min-h-[84px] resize-none'} />
                    </div>
                  </Field>

                  <label className="flex items-start gap-3 text-sm text-slate-600 cursor-pointer">
                    <input type="checkbox" checked={agree} onChange={(e) => { setAgree(e.target.checked); setErrors((p) => ({ ...p, agree: '' })); }} className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#F5B82E] accent-[#F5B82E]" />
                    <span>Saya menyetujui <span className="text-[#1E2A4A] font-semibold underline underline-offset-2">syarat dan ketentuan</span> mitra PASARIN</span>
                  </label>
                  {errors.agree && <p className="text-xs text-red-500 -mt-2">{errors.agree}</p>}

                  <div className="flex gap-3 pt-1">
                    <button type="button" onClick={() => setStep(0)} className="h-[50px] px-5 rounded-[14px] border border-[#D6D2CA] bg-white hover:bg-[#DDF3EF] text-[#1E2A4A] font-bold text-sm">Kembali</button>
                    <button type="submit" className="flex-1 h-[50px] rounded-[14px] bg-[#F5B82E] hover:bg-[#E9A23B] text-[#1E2A4A] font-extrabold text-[15px]">
                      Buat Akun Mitra
                    </button>
                  </div>
                </>
              )}
            </form>

            <p className="mt-6 text-center text-sm text-slate-500">
              Sudah punya akun? <Link to="/mitra/masuk" className="text-[#087E83] font-bold hover:underline">Masuk</Link>
            </p>
          </div>
        </main>
      </div>
    </MitraGuestOnly>
  );
}

export function Field({ label, required, error, children }: { label: string; required?: boolean; error?: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label className="block text-sm font-bold text-[#1F2937]">{label} {required && <span className="text-red-500">*</span>}</label>
      {children}
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
}
export function inputCls(err?: boolean) {
  return 'w-full h-12 pl-10 pr-4 rounded-[12px] bg-[#F7F7F5] border ' + (err ? 'border-red-400' : 'border-[#C5E5DF]') + ' text-sm text-[#1F2937] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#F5B82E]/40 focus:border-[#F5B82E]';
}
