import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  Check,
  ClipboardList,
  MapPin,
  Plus,
  Receipt,
  Scale,
  Sparkles,
  Star,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { DAILY_RECOMMENDATIONS, STORES } from '../data/initialData';
import type {
  BudgetConfig,
  PageId,
  StrategyResult,
  Transaction,
  UserProfile,
} from '../types';
import { formatRupiah, getInitials } from '../utils/format';

interface DashboardPageProps {
  user: UserProfile;
  budget: BudgetConfig;
  currentSpent: number;
  itemCount: number;
  bestStrategy: StrategyResult | null;
  transactions: Transaction[];
  onNavigate: (page: PageId) => void;
  onSelectCompareItem: (itemId: string) => void;
}

const REC_ICONS = [ClipboardList, Sparkles, Scale, BarChart3];

function resolveStore(name: string) {
  return STORES.find(
    (s) =>
      s.shortName.toLowerCase() === name.toLowerCase() ||
      s.name.toLowerCase().includes(name.toLowerCase()) ||
      name.toLowerCase().includes(s.shortName.toLowerCase())
  );
}

export function DashboardPage({
  user,
  budget,
  currentSpent,
  itemCount,
  bestStrategy,
  transactions,
  onNavigate,
  onSelectCompareItem,
}: DashboardPageProps) {
  const firstName = user.name.split(' ')[0] || 'Pengguna';
  const remaining = budget.totalBudget - currentSpent;
  const usedPercent =
    budget.totalBudget > 0
      ? Math.min(100, Math.round((currentSpent / budget.totalBudget) * 100))
      : 0;
  const isNearLimit = user.budgetWarningEnabled && usedPercent >= 85;
  const estSavings = bestStrategy?.estimatedSavings ?? 0;
  const bestStores = bestStrategy?.storesUsed.map((s) => s.shortName).join(' + ') ?? '';
  const totalDistance = bestStrategy?.storesUsed.reduce((sum, s) => sum + s.distanceKm, 0) ?? 0;
  const segmentTag = user.segment.includes('-')
    ? user.segment.split('-').pop()?.trim() || ''
    : user.segment.trim();
  const budgetTitle = `ANGGARAN ${budget.period.toUpperCase()}${segmentTag ? ` (${segmentTag.toUpperCase()})` : ''}`;
  const barPercent = Math.min(100, Math.max(0, usedPercent));

  return (
    <div className="space-y-6">
      {/* Page header */}
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate('profile')}
            aria-label="Buka profil pengguna"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#087E83] text-sm font-extrabold text-white md:hidden"
          >
            {getInitials(user.name)}
          </button>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#526D82]">
              Selamat datang kembali
            </p>
            <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#183B56] sm:text-3xl">
              Halo, {firstName}
            </h1>
            <p className="mt-1 text-xs font-medium text-[#526D82] sm:text-sm">
              Pantau anggaran dan rencanakan belanja paling hemat hari ini.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigate('budget')}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#DCEEEB] bg-white px-4 py-2.5 text-xs font-bold text-[#183B56] shadow-[0_2px_8px_rgba(24,59,86,0.04)] transition-colors hover:border-[#087E83] hover:text-[#087E83]"
          >
            <Wallet className="h-4 w-4" aria-hidden="true" />
            Atur Anggaran
          </button>
          <button
            type="button"
            onClick={() => onNavigate('shopping-list')}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#087E83] px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#06666A]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Tambah Barang
          </button>
        </div>
      </header>

      {isNearLimit && (
        <div
          role="status"
          className="flex items-center gap-3 rounded-2xl border border-[#FEF3C7] bg-[#FEF3C7]/70 px-4 py-3 text-sm text-[#92400E]"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/70 text-[#D97706]">
            <AlertTriangle className="h-4 w-4" aria-hidden="true" />
          </span>
          <span>
            Penggunaan budget sudah <strong className="tabular-nums">{usedPercent}%</strong>. Pertimbangkan strategi hemat di Smart Optimizer.
          </span>
          <button
            type="button"
            onClick={() => onNavigate('optimizer')}
            className="ml-auto hidden shrink-0 rounded-lg bg-white px-3 py-1.5 text-xs font-bold text-[#92400E] sm:inline-flex"
          >
            Buka Optimizer
          </button>
        </div>
      )}

      {/* Two-column dashboard: left (budget + recommendations), right (optimizer + menu + history) */}
      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
        {/* LEFT COLUMN */}
        <div className="flex flex-col gap-5 lg:col-span-8">
          {/* Weekly budget hero — compact height */}
          <section
            aria-label="Ringkasan Anggaran Mingguan"
            className="relative h-fit self-start overflow-hidden rounded-2xl px-6 py-5 text-white shadow-[0_14px_34px_rgba(6,76,82,0.22)] sm:px-7 sm:py-6"
            style={{ background: 'linear-gradient(135deg, #0A6E75 0%, #064C52 100%)' }}
          >
            <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-white/5" />
            <div className="pointer-events-none absolute -bottom-24 right-16 h-48 w-48 rounded-full bg-white/5" />

            <div className="relative flex items-start justify-between gap-4">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-white/[0.75]">
                {budgetTitle}
              </p>
              <button
                type="button"
                onClick={() => onNavigate('budget')}
                className="shrink-0 rounded-xl border border-white/25 bg-white/[0.14] px-3.5 py-2 text-[11px] font-bold text-white transition-colors hover:bg-white/20 sm:px-4 sm:text-xs"
              >
                Atur Target
              </button>
            </div>

            <p className="relative mt-2 text-3xl font-extrabold tracking-tight text-white tabular-nums sm:text-4xl">
              {formatRupiah(budget.totalBudget)}
            </p>

            <div className="relative mt-4">
              <div className="relative h-2.5 w-full rounded-full bg-white/20">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#F59E0B] to-[#FBBF24] transition-all duration-500"
                  style={{ width: `${barPercent}%` }}
                />
                <span
                  className="absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white/70 bg-[#FBBF24] shadow-sm"
                  style={{ left: `${barPercent}%` }}
                  aria-hidden="true"
                />
              </div>
              <p className="mt-2 text-[11px] font-medium text-white/[0.75] tabular-nums">
                {usedPercent}% Terpakai <span className="text-white/40">•</span>{' '}
                {remaining < 0 ? 'Kurang' : 'Sisa'} {formatRupiah(Math.abs(remaining))}
              </p>
            </div>

            <div className="relative mt-4 grid grid-cols-3 gap-3 border-t border-white/15 pt-4">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wide text-white/[0.75] sm:text-[11px]">Terpakai</p>
                <p className="mt-1 text-sm font-extrabold text-white tabular-nums sm:text-base">{formatRupiah(currentSpent)}</p>
              </div>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wide text-white/[0.75] sm:text-[11px]">Sisa Saldo</p>
                <p className={`mt-1 text-sm font-extrabold tabular-nums sm:text-base ${remaining < 0 ? 'text-[#FCA5A5]' : 'text-white'}`}>
                  {formatRupiah(remaining)}
                </p>
              </div>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wide text-white/[0.75] sm:text-[11px]">Estimasi Hemat</p>
                <div className="mt-1 flex flex-wrap items-center gap-1.5">
                  <span className="text-sm font-extrabold text-white tabular-nums sm:text-base">+{formatRupiah(estSavings)}</span>
                  <span className="inline-flex items-center rounded-full bg-[#22C55E] px-2 py-0.5 text-[9px] font-bold leading-tight text-white">
                    Potensi Hemat
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* Daily recommendations — directly below the budget card */}
          <section aria-label="Rekomendasi Kebutuhan Harian" className="surface-card rounded-2xl p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-extrabold text-[#183B56]">Rekomendasi Kebutuhan Harian</h2>
                <p className="mt-0.5 text-xs text-[#526D82]">Pilihan harga terbaik dari toko sekitar Anda.</p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('price-comparison')}
                className="shrink-0 text-xs font-bold text-[#087E83] hover:underline"
              >
                Bandingkan
              </button>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {DAILY_RECOMMENDATIONS.map((rec, idx) => {
                const store = resolveStore(rec.store);
                const Icon = REC_ICONS[idx % REC_ICONS.length];
                const saving = Math.max(0, rec.originalPrice - rec.bestPrice);
                return (
                  <div
                    key={rec.id}
                    className="flex flex-col justify-between gap-3 rounded-xl border border-[#DCEEEB] bg-[#F4FAF9] p-3.5"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#087E83] shadow-[0_1px_3px_rgba(24,59,86,0.06)]">
                          <Icon className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <span className="rounded-full bg-[#DCFCE7] px-2 py-0.5 text-[10px] font-bold text-[#047857] tabular-nums">
                          Hemat {formatRupiah(saving)}
                        </span>
                      </div>
                      <h3 className="mt-2.5 text-sm font-extrabold leading-snug text-[#183B56]">{rec.name}</h3>
                      <p className="mt-0.5 text-[11px] font-medium text-[#526D82]">{store?.shortName ?? rec.store}</p>
                      <div className="mt-1.5 flex items-center gap-2 text-[10px] font-semibold text-[#526D82]">
                        <span className="inline-flex items-center gap-0.5">
                          <Star className="h-3 w-3 fill-[#F5B82E] text-[#F5B82E]" aria-hidden="true" />
                          <span className="tabular-nums">{(store?.rating ?? 4.8).toFixed(1)}</span>
                        </span>
                        <span className="text-[#C5D6E1]">•</span>
                        <span className="inline-flex items-center gap-0.5">
                          <MapPin className="h-3 w-3" aria-hidden="true" />
                          <span className="tabular-nums">{(store?.distanceKm ?? 1.2).toFixed(1)} km</span>
                        </span>
                      </div>
                    </div>

                    <div className="flex items-end justify-between gap-2">
                      <div>
                        <p className="text-[11px] font-medium text-[#8AA0B2] line-through tabular-nums">
                          {formatRupiah(rec.originalPrice)}
                        </p>
                        <p className="text-base font-extrabold text-[#183B56] tabular-nums">
                          {formatRupiah(rec.bestPrice)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          onSelectCompareItem(rec.itemId);
                          onNavigate('price-comparison');
                        }}
                        className="rounded-lg border border-[#DCEEEB] bg-white px-2.5 py-2 text-[10px] font-bold text-[#087E83] transition-colors hover:border-[#087E83]"
                      >
                        Bandingkan Toko
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        {/* RIGHT COLUMN */}
        <div className="flex flex-col gap-5 lg:col-span-4">
          {/* Smart optimizer card */}
          <section className="rounded-2xl border border-[#E2ECE9] bg-white p-5 shadow-[0_2px_8px_rgba(24,59,86,0.04)]">
            <h2 className="text-sm font-extrabold text-[#183B56]">Smart Shopping Optimizer</h2>

            <div className="mt-3 rounded-xl border border-[#DDF3EF] bg-[#F2FAF8] p-4">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#DDF3EF] px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-[#087E83]">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                Smart Optimizer
              </span>

              {bestStrategy ? (
                <>
                  <p className="mt-3 text-[11px] font-semibold text-[#526477]">Total terbaik termasuk transport</p>
                  <p className="mt-1 text-2xl font-extrabold text-[#183B56] tabular-nums">
                    {formatRupiah(bestStrategy.grandTotal)}
                  </p>
                  <p className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#526477]">
                    <MapPin className="h-3.5 w-3.5 text-[#087E83]" aria-hidden="true" />
                    Kos → {bestStores} ({totalDistance.toFixed(1)} km)
                  </p>
                  <div className="mt-3 flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#DCFCE7] px-2.5 py-1 text-[10px] font-bold text-[#047857] tabular-nums">
                      <TrendingUp className="h-3 w-3" aria-hidden="true" />
                      Hemat {formatRupiah(bestStrategy.estimatedSavings)}
                    </span>
                    {bestStrategy.fitsBudget ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#E6F4F4] px-2.5 py-1 text-[10px] font-bold text-[#087E83]">
                        <Check className="h-3 w-3" aria-hidden="true" /> Sesuai budget
                      </span>
                    ) : (
                      <span className="rounded-full bg-[#FEF2F2] px-2.5 py-1 text-[10px] font-bold text-[#D64545]">
                        Melebihi budget
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate('optimizer')}
                    className="mt-4 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#087E83] px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#06666A]"
                  >
                    Gunakan Strategi
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </>
              ) : (
                <>
                  <p className="mt-3 text-sm font-bold text-[#183B56]">Belum ada rekomendasi</p>
                  <p className="mt-1 text-xs leading-relaxed text-[#526477]">
                    Tambahkan barang ke daftar belanja agar optimizer bisa menghitung kombinasi toko paling hemat.
                  </p>
                  <button
                    type="button"
                    onClick={() => onNavigate('shopping-list')}
                    className="mt-4 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#087E83] px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#06666A]"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" /> Tambah Barang
                  </button>
                </>
              )}
            </div>
          </section>

          {/* Quick menu 2x2 */}
          <section className="surface-card rounded-2xl p-4">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-extrabold text-[#183B56]">Menu Cepat</h2>
              <span className="text-[11px] font-semibold text-[#526D82] tabular-nums">{itemCount} barang</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {[
                { page: 'budget' as PageId, label: 'Atur Budget', icon: Wallet },
                { page: 'shopping-list' as PageId, label: 'Daftar Belanja', icon: ClipboardList },
                { page: 'price-comparison' as PageId, label: 'Banding Harga', icon: Scale },
                { page: 'savings' as PageId, label: 'Analisis & Tabungan', icon: BarChart3 },
              ].map((action) => {
                const Icon = action.icon;
                return (
                  <button
                    key={action.page}
                    type="button"
                    onClick={() => onNavigate(action.page)}
                    className="flex min-h-[64px] flex-col items-start justify-between gap-2 rounded-xl border border-[#DCEEEB] bg-[#F4FAF9] p-3 text-left transition-colors hover:border-[#087E83] hover:bg-[#E6F4F4]"
                  >
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-[#087E83] shadow-[0_1px_3px_rgba(24,59,86,0.06)]">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="text-[11px] font-bold leading-tight text-[#183B56]">{action.label}</span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Recent transactions */}
          <section aria-label="Riwayat Belanja Terbaru" className="surface-card rounded-2xl p-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-sm font-extrabold text-[#183B56]">Riwayat Belanja Terbaru</h2>
              <button
                type="button"
                onClick={() => onNavigate('history')}
                className="text-xs font-bold text-[#087E83] hover:underline"
              >
                Semua
              </button>
            </div>

            {transactions.length === 0 ? (
              <div className="mt-4 rounded-xl border border-dashed border-[#DCEEEB] bg-[#F4FAF9] p-6 text-center">
                <Receipt className="mx-auto h-6 w-6 text-[#8AA0B2]" aria-hidden="true" />
                <p className="mt-2 text-xs font-semibold text-[#526D82]">Belum ada transaksi tercatat.</p>
              </div>
            ) : (
              <div className="mt-4 space-y-2.5">
                {transactions.slice(0, 3).map((trx) => (
                  <button
                    key={trx.id}
                    type="button"
                    onClick={() => onNavigate('history')}
                    className="flex w-full items-center justify-between gap-3 rounded-xl border border-[#DCEEEB] bg-white p-3 text-left transition-colors hover:border-[#087E83] hover:bg-[#F4FAF9]"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#E6F4F4] text-[#087E83]">
                        <Receipt className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-xs font-extrabold text-[#183B56]">{trx.strategyName}</p>
                        <p className="truncate text-[11px] text-[#526D82]">{trx.storeSummary}</p>
                        <p className="text-[10px] text-[#8AA0B2]">{trx.dateLabel}</p>
                      </div>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="text-xs font-extrabold text-[#183B56] tabular-nums">{formatRupiah(trx.totalSpent)}</p>
                      <span className="mt-1 inline-flex items-center gap-0.5 rounded-full bg-[#DCFCE7] px-1.5 py-0.5 text-[9px] font-bold text-[#047857] tabular-nums">
                        Hemat {formatRupiah(trx.savedAmount)}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
