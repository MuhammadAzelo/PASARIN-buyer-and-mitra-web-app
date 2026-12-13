import { Link, useNavigate } from 'react-router-dom';
import { Box, Eye, TrendingUp, ChevronRight, Store, History, Megaphone, Plus } from 'lucide-react';
import { MitraTopBar } from '../components/shell';
import { useMitra } from '../MitraContext';
import { formatRupiah, formatViews } from '../utils';

export function MitraDashboard() {
  const nav = useNavigate();
  const { state, totalViews } = useMitra();
  const recent = state.products.slice(0, 4);

  return (
    <div className="min-h-screen bg-[#DDF3EF]">
      <MitraTopBar title="Dashboard Mitra" subtitle={`Kelola toko ${state.profile.storeName}`} />

      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <StatCard icon={<Box className="w-5 h-5" />} label="Total Produk" value={String(state.products.length)} note="produk terdaftar" />
          <StatCard icon={<Eye className="w-5 h-5" />} label="Dilihat Pembeli" value={formatViews(totalViews)} note="total tampilan" accent />
          <StatCard icon={<TrendingUp className="w-5 h-5" />} label="Produk Aktif" value={String(state.products.filter((p) => p.status === 'Aktif').length)} note="siap tampil ke pembeli" />
          <div className="bg-[#1E2A4A] rounded-2xl p-5 text-white flex flex-col justify-between min-h-[120px]">
            <div>
              <p className="text-sm font-bold text-[#F5B82E]">Tambah Produk</p>
              <p className="text-xs text-slate-300 mt-1">Buat produk baru agar lebih mudah ditemukan pembeli.</p>
            </div>
            <button type="button" onClick={() => nav('/mitra/produk/tambah')} className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-white hover:text-[#F5B82E]">
              <Plus className="w-4 h-4" /> Tambah sekarang
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 space-y-6">
            <div className="bg-white rounded-2xl border border-[#EBE3D5] p-5">
              <div className="flex items-center justify-between gap-3 mb-4">
                <div>
                  <h2 className="text-base font-extrabold text-[#1E2A4A]">Produk Terbaru</h2>
                  <p className="text-xs text-slate-500 mt-0.5">Produk yang terakhir Anda kelola.</p>
                </div>
                <Link to="/mitra/produk" className="text-sm font-bold text-[#087E83] hover:underline">Lihat semua</Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {recent.map((p) => (
                  <button key={p.id} type="button" onClick={() => nav('/mitra/produk/' + p.id)} className="bg-[#DDF3EF] rounded-2xl p-3 flex items-center gap-3 border border-[#EEF9F7] text-left hover:border-[#F5B82E]/50 transition-colors">
                    <img src={p.image} alt={p.name} className="w-16 h-16 rounded-xl object-cover bg-[#F3F1ED] shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-[#1F2937] truncate">{p.name}</p>
                      <p className="text-sm font-extrabold text-[#1E2A4A] mt-0.5">{formatRupiah(p.price)}</p>
                      <span className={'inline-block mt-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold ' + (p.status === 'Aktif' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500')}>{p.status}</span>
                    </div>
                  </button>
                ))}
                {recent.length === 0 && (
                  <div className="col-span-full bg-[#DDF3EF] rounded-2xl p-10 text-center border border-dashed border-[#C5E5DF]">
                    <div className="mx-auto h-12 w-12 rounded-2xl bg-[#FFF8E7] flex items-center justify-center text-[#F5B82E] mb-3"><Box className="w-6 h-6" /></div>
                    <p className="text-sm font-bold text-[#1E2A4A]">Belum ada produk</p>
                    <p className="text-xs text-slate-500 mt-1">Tambahkan produk pertama Anda.</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 space-y-4">
            <div className="bg-white rounded-2xl border border-[#EBE3D5] p-5">
              <h2 className="text-base font-extrabold text-[#1E2A4A] mb-3">Menu Cepat</h2>
              <div className="space-y-2">
                <QuickAction icon={<Box className="w-4 h-4" />} label="Kelola Produk" onClick={() => nav('/mitra/produk')} />
                <QuickAction icon={<History className="w-4 h-4" />} label="Riwayat Harga" onClick={() => nav('/mitra/riwayat-harga')} />
                <QuickAction icon={<Store className="w-4 h-4" />} label="Profil Toko" onClick={() => nav('/mitra/profil')} />
                <QuickAction icon={<Megaphone className="w-4 h-4" />} label="Promosi Toko (Segera)" onClick={() => {}} muted />
              </div>
            </div>

            <div className="bg-[#FFF8E7] border border-[#F5E6C8] rounded-2xl p-5">
              <p className="text-sm font-extrabold text-[#1E2A4A]">Toko makin terlihat</p>
              <p className="text-xs text-[#6B5A3A] mt-2 leading-relaxed">Produk dengan harga jelas dan status aktif membantu pembeli membandingkan dan memilih toko Anda.</p>
              <button type="button" onClick={() => nav('/mitra/produk/tambah')} className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-[#087E83] hover:underline">
                Tambah produk <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, note, accent }: { icon: React.ReactNode; label: string; value: string; note: string; accent?: boolean }) {
  return (
    <div className="bg-white rounded-2xl border border-[#EBE3D5] p-5">
      <div className="flex items-center justify-between mb-3">
        <p className="text-xs font-semibold text-slate-500">{label}</p>
        <span className={'h-9 w-9 rounded-xl flex items-center justify-center ' + (accent ? 'bg-[#FFF8E7] text-[#F5B82E]' : 'bg-[#DDF3EF] text-[#1E2A4A]')}>{icon}</span>
      </div>
      <p className="text-2xl font-extrabold text-[#1E2A4A]">{value}</p>
      <p className="text-[11px] text-slate-500 mt-1">{note}</p>
    </div>
  );
}

function QuickAction({ icon, label, onClick, muted }: { icon: React.ReactNode; label: string; onClick: () => void; muted?: boolean }) {
  return (
    <button type="button" onClick={onClick} className={'w-full flex items-center gap-3 px-3 py-3 rounded-xl border text-left transition-colors ' + (muted ? 'bg-[#DDF3EF] border-[#EEF9F7] text-slate-500' : 'bg-white border-[#EEF9F7] hover:border-[#F5B82E]/50 text-[#1E2A4A]')}>
      <span className={'h-8 w-8 rounded-lg flex items-center justify-center shrink-0 ' + (muted ? 'bg-slate-100 text-slate-400' : 'bg-[#FFF8E7] text-[#F5B82E]')}>{icon}</span>
      <span className="text-sm font-semibold flex-1">{label}</span>
      <ChevronRight className="w-4 h-4 text-slate-400" />
    </button>
  );
}
