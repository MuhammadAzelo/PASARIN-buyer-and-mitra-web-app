import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Store, BarChart3, Package, ArrowLeft } from 'lucide-react';
import { MitraGuestOnly } from '../layouts';
import { Logo } from '../../components/Logo';

export function MitraLanding() {
  const nav = useNavigate();
  return (
    <MitraGuestOnly>
      <div className="min-h-screen bg-[#F4FAF9]">
        <header className="sticky top-0 z-30 border-b border-[#DCEEEB] bg-white/95 backdrop-blur">
          <div className="mx-auto flex h-16 max-w-[1180px] items-center justify-between px-4 sm:px-6 lg:px-8">
            <Link to="/mitra" className="flex items-center gap-2.5">
              <Logo />
              <span className="rounded-md bg-[#E6F4F4] px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#087E83]">
                Mitra
              </span>
            </Link>
            <div className="flex items-center gap-1.5 sm:gap-2.5">
              <Link
                to="/"
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3 text-sm font-semibold text-[#526D82] transition-colors hover:bg-[#F4FAF9] hover:text-[#183B56]"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span className="hidden sm:inline">Ke Mode Pembeli</span>
                <span className="sm:hidden">Pembeli</span>
              </Link>
              <Link
                to="/mitra/masuk"
                className="inline-flex min-h-[40px] items-center rounded-xl bg-[#087E83] px-4 text-sm font-bold text-white transition-colors hover:bg-[#06666A]"
              >
                Masuk
              </Link>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-[1180px] px-4 py-10 sm:px-6 sm:py-16 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2">
            <div>
              <span className="mb-5 inline-flex items-center rounded-full border border-[#C5E5DF] bg-[#E6F4F4] px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#087E83]">
                Untuk Pemilik Toko
              </span>
              <h1 className="text-3xl font-extrabold leading-[1.15] tracking-tight text-[#183B56] sm:text-4xl lg:text-5xl">
                Kembangkan Toko, <span className="text-[#087E83]">Jangkau Lebih Banyak</span> Pembeli.
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-[#526D82]">
                Kelola produk, atur harga, dan bantu pembeli belanja lebih hemat bersama PASARIN. Toko Anda tampil ke pengguna yang sedang mencari harga terbaik.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => nav('/mitra/daftar')}
                  className="inline-flex h-[50px] items-center gap-2 rounded-xl bg-[#087E83] px-6 text-[15px] font-extrabold text-white transition-colors hover:bg-[#06666A]"
                >
                  Daftar Sebagai Mitra
                  <ArrowRight className="h-5 w-5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => nav('/mitra/masuk')}
                  className="h-[50px] rounded-xl border border-[#DCEEEB] bg-white px-6 text-[15px] font-bold text-[#183B56] transition-colors hover:border-[#087E83] hover:text-[#087E83]"
                >
                  Masuk
                </button>
              </div>
              <p className="mt-5 text-sm text-[#526D82]">
                Hanya ingin belanja?{' '}
                <Link to="/" className="font-semibold text-[#087E83] hover:underline">
                  Kembali ke mode pembeli
                </Link>
              </p>
            </div>

            <div className="rounded-2xl border border-[#DCEEEB] bg-white p-6 shadow-[0_8px_24px_rgba(24,59,86,0.06)] sm:p-8">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Feature icon={<Package className="h-5 w-5" />} title="Kelola Produk" desc="Tambah, edit, dan atur ketersediaan produk dengan mudah." />
                <Feature icon={<BarChart3 className="h-5 w-5" />} title="Pantau Harga" desc="Riwayat perubahan harga tercatat otomatis." />
                <Feature icon={<Store className="h-5 w-5" />} title="Profil Toko" desc="Tampilkan info toko yang jelas dan terpercaya." />
                <Feature icon={<ArrowRight className="h-5 w-5" />} title="Jangkau Pembeli" desc="Produk tersedia tampil ke pembeli PASARIN." />
              </div>
              <div className="brand-gradient mt-6 rounded-2xl p-5 text-white">
                <p className="text-sm font-extrabold text-white/90">Tips</p>
                <p className="mt-1 text-sm leading-relaxed text-white/80">
                  Harga yang kompetitif dan stok yang rapi membuat toko Anda lebih sering dipilih pembeli.
                </p>
              </div>
            </div>
          </div>
        </main>
      </div>
    </MitraGuestOnly>
  );
}

function Feature({ icon, title, desc }: { icon: React.ReactNode; title: string; desc: string }) {
  return (
    <div className="rounded-2xl border border-[#DCEEEB] bg-[#F4FAF9] p-4">
      <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-[#E6F4F4] text-[#087E83]">
        {icon}
      </div>
      <p className="text-sm font-bold text-[#183B56]">{title}</p>
      <p className="mt-1 text-xs leading-relaxed text-[#526D82]">{desc}</p>
    </div>
  );
}
