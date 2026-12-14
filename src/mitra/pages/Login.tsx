import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Mail, Lock, ArrowLeft } from 'lucide-react';
import { useMitra } from '../MitraContext';
import { MitraGuestOnly } from '../layouts';
import { Logo } from '../../components/Logo';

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
    'w-full h-12 pl-10 pr-4 rounded-xl bg-[#F4FAF9] border ' +
    (err ? 'border-red-400' : 'border-[#DCEEEB]') +
    ' text-sm text-[#183B56] placeholder:text-[#8AA0AE] focus:outline-none focus:ring-2 focus:ring-[#087E83]/25 focus:border-[#087E83] focus:bg-white';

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

        <main className="mx-auto grid w-full max-w-[1180px] flex-1 grid-cols-1 items-center gap-8 px-4 py-8 sm:px-6 sm:py-12 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-5">
            <span className="mb-4 inline-flex items-center rounded-full border border-[#C5E5DF] bg-[#E6F4F4] px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#087E83]">
              Masuk Mitra
            </span>
            <h1 className="text-3xl font-extrabold leading-tight text-[#183B56] sm:text-4xl">
              Selamat Datang, <span className="text-[#087E83]">Mitra PASARIN!</span>
            </h1>
            <p className="mt-3 leading-relaxed text-[#526D82]">
              Masuk untuk mengelola toko, produk, dan harga agar pembeli bisa belanja lebih hemat.
            </p>
            <div className="mt-6 rounded-2xl border border-[#DCEEEB] bg-white p-4 text-sm text-[#526D82] shadow-[0_2px_8px_rgba(24,59,86,0.04)]">
              <p className="font-bold text-[#183B56]">Akun demo</p>
              <p className="mt-1">
                Email: <span className="font-mono text-[#183B56]">tokosuksesjaya@gmail.com</span>
              </p>
              <p>
                Kata sandi: <span className="font-mono text-[#183B56]">mitra123</span>
              </p>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="max-w-xl rounded-2xl border border-[#DCEEEB] bg-white p-6 shadow-[0_8px_24px_rgba(24,59,86,0.06)] sm:p-8 lg:ml-auto">
              <h2 className="text-xl font-extrabold text-[#183B56]">Masuk ke akun mitra</h2>
              <p className="mb-6 mt-1 text-sm text-[#526D82]">Gunakan email/nomor HP dan kata sandi Anda.</p>

              <form onSubmit={submit} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="block text-sm font-bold text-[#183B56]">
                    Email atau Nomor HP <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8AA0AE]" aria-hidden="true" />
                    <input
                      value={emailOrPhone}
                      onChange={(e) => {
                        setEmailOrPhone(e.target.value);
                        setErrors((p) => ({ ...p, emailOrPhone: '' }));
                      }}
                      placeholder="contoh@email.com / 08xxxxxxxxxx"
                      className={inputCls(!!errors.emailOrPhone)}
                    />
                  </div>
                  {errors.emailOrPhone && <p className="text-xs text-red-500">{errors.emailOrPhone}</p>}
                </div>
                <div className="space-y-1.5">
                  <label className="block text-sm font-bold text-[#183B56]">
                    Kata Sandi <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8AA0AE]" aria-hidden="true" />
                    <input
                      type={showPass ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        setErrors((p) => ({ ...p, password: '' }));
                      }}
                      placeholder="Masukkan kata sandi"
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
                  {errors.password && <p className="text-xs text-red-500">{errors.password}</p>}
                </div>

                <div className="flex items-center justify-between gap-3 text-sm">
                  <label className="flex cursor-pointer items-center gap-2 text-[#526D82]">
                    <input
                      type="checkbox"
                      checked={remember}
                      onChange={(e) => setRemember(e.target.checked)}
                      className="h-4 w-4 rounded border-[#C5E5DF] accent-[#087E83]"
                    />
                    <span>Ingat saya</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      /* demo */
                    }}
                    className="font-semibold text-[#087E83] hover:underline"
                  >
                    Lupa kata sandi?
                  </button>
                </div>

                <button
                  type="submit"
                  className="mt-1 h-[50px] w-full rounded-xl bg-[#087E83] text-[15px] font-extrabold text-white transition-colors hover:bg-[#06666A]"
                >
                  Masuk
                </button>
              </form>

              <p className="mt-6 text-center text-sm text-[#526D82]">
                Belum punya akun?{' '}
                <Link to="/mitra/daftar" className="font-bold text-[#087E83] hover:underline">
                  Daftar Sekarang
                </Link>
              </p>
            </div>
          </div>
        </main>
      </div>
    </MitraGuestOnly>
  );
}
