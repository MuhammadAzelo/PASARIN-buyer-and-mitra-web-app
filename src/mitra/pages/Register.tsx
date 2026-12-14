import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, MapPin, Store, User, Mail, Lock, ChevronDown, ArrowLeft } from 'lucide-react';
import { useMitra } from '../MitraContext';
import { MitraGuestOnly } from '../layouts';
import { Logo } from '../../components/Logo';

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
  const set = (k: string, v: string) => {
    setF((p) => ({ ...p, [k]: v }));
    setErrors((p) => ({ ...p, [k]: '' }));
  };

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

  const handleNext = () => {
    if (validateStep0()) setStep(1);
  };
  const handleSubmit = (ev: React.FormEvent) => {
    ev.preventDefault();
    if (step === 0) {
      handleNext();
      return;
    }
    if (!validateStep0()) {
      setStep(0);
      return;
    }
    if (!validateStep1()) return;
    register({ ...f, contact: f.emailOrPhone });
    nav('/mitra/beranda');
  };

  return (
    <MitraGuestOnly>
      <div className="flex min-h-screen flex-col bg-[#F4FAF9]">
        <header className="border-b border-[#DCEEEB] bg-white/95 backdrop-blur">
          <div className="mx-auto flex h-16 max-w-[1180px] items-center justify-between px-4 sm:px-6 lg:px-8">
            <Link to="/mitra" className="flex items-center gap-2.5">
              <Logo />
              <span className="rounded-md bg-[#E6F4F4] px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#087E83]">
                Mitra
              </span>
            </Link>
            <Link
              to="/"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3 text-sm font-semibold text-[#526D82] transition-colors hover:bg-[#F4FAF9] hover:text-[#183B56]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Mode Pembeli</span>
            </Link>
          </div>
        </header>

        <main className="mx-auto grid w-full max-w-[1180px] flex-1 grid-cols-1 items-start gap-8 px-4 py-8 sm:px-6 sm:py-12 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-5">
            <span className="mb-4 inline-flex items-center rounded-full border border-[#C5E5DF] bg-[#E6F4F4] px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#087E83]">
              Daftar Mitra
            </span>
            <h1 className="text-3xl font-extrabold leading-tight text-[#183B56] sm:text-4xl">Daftarkan toko Anda di PASARIN.</h1>
            <p className="mt-3 leading-relaxed text-[#526D82]">
              Buat akun mitra untuk mengelola produk, harga, dan menjangkau pembeli yang mencari belanja hemat.
            </p>
            <div className="mt-6 space-y-3 text-sm text-[#526D82]">
              {['Isi data pemilik toko.', 'Lengkapi informasi toko.', 'Mulai tambah produk dan kelola harga.'].map((text, i) => (
                <div key={text} className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#E6F4F4] text-xs font-bold text-[#087E83]">
                    {i + 1}
                  </span>
                  <span>{text}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-[#DCEEEB] bg-white p-6 shadow-[0_8px_24px_rgba(24,59,86,0.06)] sm:p-8 lg:col-span-7">
            <div className="mb-6 flex rounded-xl bg-[#F4FAF9] p-1">
              {['Pemilik Toko', 'Informasi Toko'].map((label, i) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => {
                    if (i === 1) handleNext();
                    else setStep(0);
                  }}
                  className={
                    'flex-1 rounded-lg py-2.5 text-sm font-bold transition-colors ' +
                    (step === i ? 'bg-[#087E83] text-white shadow-sm' : 'text-[#526D82] hover:text-[#183B56]')
                  }
                >
                  {label}
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {step === 0 ? (
                <>
                  <Field label="Nama Pemilik Toko" required error={errors.ownerName}>
                    <div className="relative">
                      <User className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8AA0AE]" aria-hidden="true" />
                      <input
                        value={f.ownerName}
                        onChange={(e) => set('ownerName', e.target.value)}
                        placeholder="Masukkan nama lengkap"
                        className={inputCls(!!errors.ownerName)}
                      />
                    </div>
                  </Field>
                  <Field label="Email atau Nomor HP" required error={errors.emailOrPhone}>
                    <div className="relative">
                      <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8AA0AE]" aria-hidden="true" />
                      <input
                        value={f.emailOrPhone}
                        onChange={(e) => set('emailOrPhone', e.target.value)}
                        placeholder="contoh@email.com / 08xxxxxxxxxx"
                        className={inputCls(!!errors.emailOrPhone)}
                      />
                    </div>
                  </Field>
                  <Field label="Kata Sandi" required error={errors.password}>
                    <div className="relative">
                      <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8AA0AE]" aria-hidden="true" />
                      <input
                        type={showPass ? 'text' : 'password'}
                        value={f.password}
                        onChange={(e) => set('password', e.target.value)}
                        placeholder="Minimal 6 karakter"
                        className={inputCls(!!errors.password) + ' pr-11'}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPass((v) => !v)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-[#8AA0AE] hover:text-[#087E83]"
                        aria-label={showPass ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                      >
                        {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </Field>
                  <button
                    type="button"
                    onClick={handleNext}
                    className="mt-2 h-[50px] w-full rounded-xl bg-[#087E83] text-[15px] font-extrabold text-white transition-colors hover:bg-[#06666A]"
                  >
                    Lanjutkan
                  </button>
                </>
              ) : (
                <>
                  <Field label="Nama Toko" required error={errors.storeName}>
                    <div className="relative">
                      <Store className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8AA0AE]" aria-hidden="true" />
                      <input
                        value={f.storeName}
                        onChange={(e) => set('storeName', e.target.value)}
                        placeholder="Contoh: Toko Sukses Jaya"
                        className={inputCls(!!errors.storeName)}
                      />
                    </div>
                  </Field>
                  <Field label="Jenis Usaha" required error={errors.storeType}>
                    <div className="relative">
                      <Store className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8AA0AE]" aria-hidden="true" />
                      <select
                        value={f.storeType}
                        onChange={(e) => set('storeType', e.target.value)}
                        className={inputCls(!!errors.storeType) + ' appearance-none pr-10'}
                      >
                        {['Toko Kelontong', 'Warung', 'Minimarket', 'Toko Sembako', 'Toko Sayur & Buah', 'Lainnya'].map((o) => (
                          <option key={o} value={o}>
                            {o}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8AA0AE]" aria-hidden="true" />
                    </div>
                  </Field>
                  <Field label="Alamat Toko" required error={errors.address}>
                    <div className="relative">
                      <MapPin className="absolute left-3.5 top-3.5 h-4 w-4 text-[#8AA0AE]" aria-hidden="true" />
                      <textarea
                        value={f.address}
                        onChange={(e) => set('address', e.target.value)}
                        placeholder="Masukkan alamat lengkap toko"
                        rows={3}
                        className={inputCls(!!errors.address) + ' min-h-[84px] resize-none py-3'}
                      />
                    </div>
                  </Field>

                  <label className="flex cursor-pointer items-start gap-3 text-sm text-[#526D82]">
                    <input
                      type="checkbox"
                      checked={agree}
                      onChange={(e) => {
                        setAgree(e.target.checked);
                        setErrors((p) => ({ ...p, agree: '' }));
                      }}
                      className="mt-0.5 h-4 w-4 rounded border-[#C5E5DF] accent-[#087E83]"
                    />
                    <span>
                      Saya menyetujui{' '}
                      <span className="font-semibold text-[#183B56] underline underline-offset-2">syarat dan ketentuan</span> mitra
                      PASARIN
                    </span>
                  </label>
                  {errors.agree && <p className="-mt-2 text-xs text-red-500">{errors.agree}</p>}

                  <div className="flex gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => setStep(0)}
                      className="h-[50px] rounded-xl border border-[#DCEEEB] bg-white px-5 text-sm font-bold text-[#183B56] transition-colors hover:border-[#087E83] hover:text-[#087E83]"
                    >
                      Kembali
                    </button>
                    <button
                      type="submit"
                      className="h-[50px] flex-1 rounded-xl bg-[#087E83] text-[15px] font-extrabold text-white transition-colors hover:bg-[#06666A]"
                    >
                      Buat Akun Mitra
                    </button>
                  </div>
                </>
              )}
            </form>

            <p className="mt-6 text-center text-sm text-[#526D82]">
              Sudah punya akun?{' '}
              <Link to="/mitra/masuk" className="font-bold text-[#087E83] hover:underline">
                Masuk
              </Link>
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
      <label className="block text-sm font-bold text-[#183B56]">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      {children}
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
}
export function inputCls(err?: boolean) {
  return (
    'w-full h-12 pl-10 pr-4 rounded-xl bg-[#F4FAF9] border ' +
    (err ? 'border-red-400' : 'border-[#DCEEEB]') +
    ' text-sm text-[#183B56] placeholder:text-[#8AA0AE] focus:outline-none focus:ring-2 focus:ring-[#087E83]/25 focus:border-[#087E83] focus:bg-white'
  );
}
