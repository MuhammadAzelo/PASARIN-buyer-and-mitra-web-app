import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Store, BarChart3, Package, ArrowLeft } from 'lucide-react';
import { MitraGuestOnly } from '../layouts';

export function MitraLanding() {
  const nav = useNavigate();
  return (
    <MitraGuestOnly>
      <div className="min-h-screen bg-[#DDF3EF]">
        <header className="bg-white/95 backdrop-blur-sm border-b border-[#EBE3D5]">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="h-9 w-9 rounded-xl bg-[#1E2A4A] flex items-center justify-center">
                <svg viewBox="0 0 24 24" className="w-[58%] h-[58%]" fill="none" aria-hidden="true">
                  <path d="M6 7V6a4 4 0 1 1 8 0v1" stroke="#F5B82E" strokeWidth="1.8" strokeLinecap="round" />
                  <path d="M3.5 7h13l-1 12.5a1 1 0 0 1-1 .9H5.5a1 1 0 0 1-1-.9L3.5 7Z" fill="#F5B82E" fillOpacity="0.25" stroke="#F5B82E" strokeWidth="1.5" />
                </svg>
              </div>
              <div className="leading-tight">
                <div className="text-lg font-extrabold tracking-tight"><span className="text-[#1E2A4A]">PASAR</span><span className="text-[#F5B82E]">IN</span></div>
                <div className="text-[9px] font-semibold tracking-wider uppercase text-slate-500">Mode Mitra Toko</div>
              </div>
            </div>
            <div className="flex items-center gap-2 sm:gap-3">
              <Link to="/" className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold text-slate-600 hover:text-[#1E2A4A] hover:bg-[#DDF3EF]">
                <ArrowLeft className="w-4 h-4" />
                <span className="hidden sm:inline">Ke Mode Pembeli</span>
                <span className="sm:hidden">Pembeli</span>
              </Link>
              <Link to="/mitra/masuk" className="px-4 py-2 rounded-xl text-sm font-bold text-[#1E2A4A] hover:bg-[#DDF3EF]">Masuk</Link>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-10 sm:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
            <div>
              <span className="inline-flex items-center rounded-full border border-[#F5B82E]/40 bg-[#FFF8E7] px-4 py-1.5 text-[11px] font-bold text-[#066A6E] mb-5">
                Untuk Pemilik Toko
              </span>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-[#1E2A4A] leading-[1.15]">
                Kembangkan Toko, <span className="text-[#F5B82E]">Jangkau Lebih Banyak</span> Pembeli.
              </h1>
              <p className="mt-5 text-base text-slate-600 leading-relaxed max-w-xl">
                Kelola produk, atur harga, dan bantu pembeli belanja lebih hemat bersama PASARIN. Toko Anda tampil ke pengguna yang sedang mencari harga terbaik.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <button type="button" onClick={() => nav('/mitra/daftar')} className="h-[50px] px-6 rounded-[14px] bg-[#F5B82E] hover:bg-[#E9A23B] text-[#1E2A4A] font-extrabold text-[15px] inline-flex items-center gap-2 transition-colors">
                  Daftar Sebagai Mitra
                  <ArrowRight className="w-5 h-5" />
                </button>
                <button type="button" onClick={() => nav('/mitra/masuk')} className="h-[50px] px-6 rounded-[14px] border border-[#D6D2CA] bg-white hover:bg-[#DDF3EF] text-[#1E2A4A] font-bold text-[15px]">
                  Masuk
                </button>
              </div>
              <p className="mt-5 text-sm text-slate-500">
                Hanya ingin belanja? <Link to="/" className="text-[#087E83] font-semibold hover:underline">Kembali ke mode pembeli</Link>
              </p>
            </div>

            <div className="bg-white rounded-3xl border border-[#EBE3D5] p-6 sm:p-8 shadow-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Feature icon={<Package className="w-5 h-5" />} title="Kelola Produk" desc="Tambah, edit, aktif/nonaktifkan produk dengan mudah." />
                <Feature icon={<BarChart3 className="w-5 h-5" />} title="Pantau Harga" desc="Riwayat perubahan harga tercatat otomatis." />
                <Feature icon={<Store className="w-5 h-5" />} title="Profil Toko" desc="Tampilkan info toko yang jelas dan terpercaya." />
                <Feature icon={<ArrowRight className="w-5 h-5" />} title="Jangkau Pembeli" desc="Produk aktif tampil ke pembeli PASARIN." />
              </div>
              <div className="mt-6 rounded-2xl bg-[#1E2A4A] p-5 text-white">
                <p className="text-sm font-bold text-[#F5B82E]">Tips</p>
                <p className="text-sm text-slate-200 mt-1 leading-relaxed">Harga yang kompetitif dan stok yang rapi membuat toko Anda lebih sering dipilih pembeli.</p>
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
    <div className="rounded-2xl bg-[#DDF3EF] border border-[#EEF9F7] p-4">
      <div className="h-10 w-10 rounded-xl bg-[#FFF8E7] text-[#F5B82E] flex items-center justify-center mb-3">{icon}</div>
      <p className="text-sm font-bold text-[#1E2A4A]">{title}</p>
      <p className="text-xs text-slate-500 mt-1 leading-relaxed">{desc}</p>
    </div>
  );
}
