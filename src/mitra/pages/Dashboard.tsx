import { Link, useNavigate } from 'react-router-dom';
import { Box, Eye, TrendingUp, ChevronRight, Store, History, Megaphone, Plus, Sparkles } from 'lucide-react';
import { MitraTopBar } from '../components/shell';
import { useMitra } from '../MitraContext';
import { formatRupiah, formatViews, statusLabel } from '../utils';

export function MitraDashboard() {
  const nav = useNavigate();
  const { state, totalViews } = useMitra();
  const recent = state.products.slice(0, 4);
  const activeCount = state.products.filter((p) => p.status === 'Aktif').length;

  return (
    <div className="min-h-screen bg-[#F4FAF9]">
      <MitraTopBar title="Dashboard Mitra" subtitle={`Kelola toko ${state.profile.storeName}`} />

      <div className="mx-auto max-w-[1180px] space-y-5 px-4 py-5 sm:px-6 lg:px-8">
        {/* Store hero */}
        <section className="brand-gradient overflow-hidden rounded-2xl p-5 text-white shadow-[0_10px_30px_rgba(8,126,131,0.22)] sm:p-6">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.14em] text-white/90">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                Mode Mitra
              </span>
              <h2 className="mt-3 truncate text-2xl font-extrabold tracking-tight sm:text-[28px]">{state.profile.storeName}</h2>
              <p className="mt-1 text-sm text-white/75">
                {state.profile.storeType} · {activeCount} produk tersedia siap tampil ke pembeli
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap items-center gap-2.5">
              <div className="rounded-xl bg-white/12 px-4 py-2.5 backdrop-blur">
                <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-white/60">Total dilihat</p>
                <p className="tabular-nums text-lg font-extrabold leading-tight">{formatViews(totalViews)}</p>
              </div>
              <button
                type="button"
                onClick={() => nav('/mitra/produk/tambah')}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-white px-4 text-sm font-extrabold text-[#087E83] transition-colors hover:bg-[#E6F4F4]"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Tambah Produk
              </button>
            </div>
          </div>
        </section>

        {/* Stat cards */}
        <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
          <StatCard icon={<Box className="h-5 w-5" />} label="Total Produk" value={String(state.products.length)} note="produk terdaftar" />
          <StatCard icon={<Eye className="h-5 w-5" />} label="Dilihat Pembeli" value={formatViews(totalViews)} note="total tampilan" accent />
          <StatCard icon={<TrendingUp className="h-5 w-5" />} label="Produk Tersedia" value={String(activeCount)} note="siap tampil ke pembeli" />
          <StatCard icon={<Store className="h-5 w-5" />} label="Status Toko" value={state.profile.verified ? 'Terverifikasi' : 'Aktif'} note="toko mitra PASARIN" />
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-8">
            <div className="rounded-2xl border border-[#DCEEEB] bg-white p-5 shadow-[0_2px_8px_rgba(24,59,86,0.04)]">
              <div className="mb-4 flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-base font-extrabold text-[#183B56]">Produk Terbaru</h2>
                  <p className="mt-0.5 text-xs text-[#526D82]">Produk yang terakhir Anda kelola.</p>
                </div>
                <Link to="/mitra/produk" className="shrink-0 text-sm font-bold text-[#087E83] hover:underline">
                  Lihat semua
                </Link>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {recent.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => nav('/mitra/produk/' + p.id)}
                    className="flex items-center gap-3 rounded-xl border border-[#DCEEEB] bg-[#F4FAF9] p-3 text-left transition-colors hover:border-[#C5E5DF] hover:bg-white"
                  >
                    <img src={p.image} alt={p.name} className="h-16 w-16 shrink-0 rounded-lg border border-[#DCEEEB] bg-white object-cover" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold text-[#183B56]">{p.name}</p>
                      <p className="tabular-nums mt-0.5 text-sm font-extrabold text-[#087E83]">{formatRupiah(p.price)}</p>
                      <span
                        className={
                          'mt-1.5 inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold ' +
                          (p.status === 'Aktif' ? 'bg-[#DCFCE7] text-[#15803D]' : 'bg-[#E2E8F0] text-[#475569]')
                        }
                      >
                        {statusLabel(p.status)}
                      </span>
                    </div>
                  </button>
                ))}
                {recent.length === 0 && (
                  <div className="col-span-full rounded-xl border border-dashed border-[#C5E5DF] bg-[#F4FAF9] p-10 text-center">
                    <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-[#E6F4F4] text-[#087E83]">
                      <Box className="h-6 w-6" aria-hidden="true" />
                    </div>
                    <p className="text-sm font-bold text-[#183B56]">Belum ada produk</p>
                    <p className="mt-1 text-xs text-[#526D82]">Tambahkan produk pertama Anda.</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="space-y-4 lg:col-span-4">
            <div className="rounded-2xl border border-[#DCEEEB] bg-white p-5 shadow-[0_2px_8px_rgba(24,59,86,0.04)]">
              <h2 className="mb-3 text-base font-extrabold text-[#183B56]">Menu Cepat</h2>
              <div className="space-y-2">
                <QuickAction icon={<Box className="h-4 w-4" />} label="Kelola Produk" onClick={() => nav('/mitra/produk')} />
                <QuickAction icon={<History className="h-4 w-4" />} label="Riwayat Harga" onClick={() => nav('/mitra/riwayat-harga')} />
                <QuickAction icon={<Store className="h-4 w-4" />} label="Profil Toko" onClick={() => nav('/mitra/profil')} />
                <QuickAction icon={<Megaphone className="h-4 w-4" />} label="Promosi Toko (Segera)" onClick={() => {}} muted />
              </div>
            </div>

            <div className="rounded-2xl border border-[#DCEEEB] bg-[#EEF9F7] p-5">
              <span className="mb-2 flex h-9 w-9 items-center justify-center rounded-xl bg-[#E6F4F4] text-[#087E83]">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
              </span>
              <p className="text-sm font-extrabold text-[#183B56]">Toko makin terlihat</p>
              <p className="mt-2 text-xs leading-relaxed text-[#526D82]">
                Produk dengan harga jelas dan status tersedia membantu pembeli membandingkan dan memilih toko Anda.
              </p>
              <button
                type="button"
                onClick={() => nav('/mitra/produk/tambah')}
                className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-[#087E83] hover:underline"
              >
                Tambah produk <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  note,
  accent,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  note: string;
  accent?: boolean;
}) {
  return (
    <div className="rounded-2xl border border-[#DCEEEB] bg-white p-4 shadow-[0_2px_8px_rgba(24,59,86,0.04)] sm:p-5">
      <div className="mb-3 flex items-center justify-between gap-2">
        <p className="text-[11px] font-semibold text-[#526D82] sm:text-xs">{label}</p>
        <span
          className={
            'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ' +
            (accent ? 'bg-[#DCFCE7] text-[#15803D]' : 'bg-[#E6F4F4] text-[#087E83]')
          }
        >
          {icon}
        </span>
      </div>
      <p className="tabular-nums truncate text-xl font-extrabold text-[#183B56] sm:text-2xl">{value}</p>
      <p className="mt-1 text-[11px] text-[#8AA0AE]">{note}</p>
    </div>
  );
}

function QuickAction({
  icon,
  label,
  onClick,
  muted,
}: {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  muted?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={
        'flex w-full items-center gap-3 rounded-xl border px-3 py-3 text-left transition-colors ' +
        (muted
          ? 'border-[#DCEEEB] bg-[#F4FAF9] text-[#8AA0AE]'
          : 'border-[#DCEEEB] bg-white text-[#183B56] hover:border-[#087E83] hover:bg-[#F4FAF9]')
      }
    >
      <span
        className={
          'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ' +
          (muted ? 'bg-[#E2E8F0] text-[#8AA0AE]' : 'bg-[#E6F4F4] text-[#087E83]')
        }
      >
        {icon}
      </span>
      <span className="flex-1 text-sm font-semibold">{label}</span>
      <ChevronRight className="h-4 w-4 text-[#8AA0AE]" aria-hidden="true" />
    </button>
  );
}
