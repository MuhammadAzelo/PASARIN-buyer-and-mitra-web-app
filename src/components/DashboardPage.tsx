import {
  AlertTriangle,
  ArrowRight,
  Bot,
  CalendarClock,
  CalendarDays,
  CircleDollarSign,
  ClipboardList,
  Crown,
  Lightbulb,
  Lock,
  Milk,
  PiggyBank,
  Plus,
  Scale,
  ShoppingBag,
  Sparkles,
  Star,
  Store,
  Target,
} from 'lucide-react';
import { DAILY_RECOMMENDATIONS } from '../data/initialData';
import type {
  BudgetConfig,
  PageId,
  ShoppingItem,
  Store as StoreType,
  StrategyResult,
  Transaction,
  UserProfile,
} from '../types';
import { formatRupiah } from '../utils/format';
import { isItemInStockAtStore } from '../utils/optimizer';
import { computeTimingRecommendation } from '../utils/premiumInsights';

interface DashboardPageProps {
  user: UserProfile;
  budget: BudgetConfig;
  currentSpent: number;
  itemCount: number;
  items: ShoppingItem[];
  stores: StoreType[];
  bestStrategy: StrategyResult | null;
  transactions: Transaction[];
  isPremium: boolean;
  onOpenUpgrade: () => void;
  onNavigate: (page: PageId) => void;
  onSelectCompareItem: (itemId: string) => void;
  onAskAi: (prompt: string) => void;
}

const REC_ICONS = [ShoppingBag, Milk, Sparkles, ClipboardList];

const QUICK_ACTIONS: Array<{ page: PageId; label: string; icon: typeof ShoppingBag }> = [
  { page: 'budget', label: 'Atur Budget', icon: CircleDollarSign },
  { page: 'optimizer', label: 'Smart Optimizer', icon: Sparkles },
  { page: 'price-comparison', label: 'Banding Harga', icon: Scale },
  { page: 'savings', label: 'Laporan Hemat', icon: PiggyBank },
];

function resolveStore(name: string, stores: StoreType[]) {
  return stores.find(
    (s) =>
      s.shortName.toLowerCase() === name.toLowerCase() ||
      s.name.toLowerCase().includes(name.toLowerCase()) ||
      name.toLowerCase().includes(s.shortName.toLowerCase())
  );
}

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 11) return 'Selamat pagi';
  if (hour < 15) return 'Selamat siang';
  if (hour < 18) return 'Selamat sore';
  return 'Selamat malam';
}

export function DashboardPage({
  user,
  budget,
  currentSpent,
  itemCount,
  items,
  stores,
  bestStrategy,
  transactions,
  isPremium,
  onOpenUpgrade,
  onNavigate,
  onSelectCompareItem,
  onAskAi,
}: DashboardPageProps) {
  const firstName = user.name.split(' ')[0] || 'Pengguna';
  const remaining = budget.totalBudget - currentSpent;
  const usedPercent =
    budget.totalBudget > 0
      ? Math.min(100, Math.round((currentSpent / budget.totalBudget) * 100))
      : 0;
  const isNearLimit = user.budgetWarningEnabled && usedPercent >= 85;
  const barPercent = Math.min(100, Math.max(0, usedPercent));
  const estSavings = bestStrategy?.estimatedSavings ?? 0;
  const bestStores = bestStrategy?.storesUsed.map((s) => s.shortName).join(' + ') ?? '';
  const totalDistance = bestStrategy?.storesUsed.reduce((sum, s) => sum + s.distanceKm, 0) ?? 0;
  const segmentTag = user.segment.includes('-')
    ? user.segment.split('-').pop()?.trim() || ''
    : user.segment.trim();
  const budgetTitle = `ANGGARAN ${budget.period.toUpperCase()}${segmentTag ? ` (${segmentTag.toUpperCase()})` : ''}`;
  const periodLabel = budget.period.toLowerCase();
  const today = new Date().toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  const totalSaved = transactions.reduce((sum, trx) => sum + trx.savedAmount, 0);
  const totalSpentAll = transactions.reduce((sum, trx) => sum + trx.totalSpent, 0);
  const avgSaved =
    transactions.length > 0 ? Math.round(totalSaved / transactions.length) : 0;
  const fullStockStore = stores.find(
    (st) => items.length > 0 && items.every((item) => isItemInStockAtStore(item, st))
  );
  const fullStockCount = stores.filter(
    (st) => items.length > 0 && items.every((item) => isItemInStockAtStore(item, st))
  ).length;
  const timingRec = computeTimingRecommendation(items, stores);

  return (
    <div className="space-y-6">
      {/* Greeting header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="mb-1 text-xs font-medium text-[#526477]">
            {getGreeting()}, {user.name}
          </p>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold tracking-tight text-[#183B56] md:text-[28px]">
            <span aria-hidden="true">👋</span> Halo, {firstName}!
          </h1>
          <p className="mt-1 text-sm text-[#526477]">
            {remaining >= 0
              ? `Anggaran belanja ${periodLabel}mu aman.`
              : `Anggaran belanja ${periodLabel}mu sudah melewati batas.`}{' '}
            {itemCount} barang di daftar belanja.
          </p>
        </div>

        <div className="hidden shrink-0 items-center gap-2.5 lg:flex">
          <div className="flex items-center gap-2.5 rounded-xl border border-[#E2ECE9] bg-white px-3.5 py-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EEF8F6] text-[#087E83]">
              <CalendarDays className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-[#526477]">
                Hari ini
              </p>
              <p className="text-xs font-bold text-[#183B56]">{today}</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 rounded-xl border border-[#E2ECE9] bg-white px-3.5 py-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EEF8F6] text-[#087E83]">
              <ClipboardList className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-[#526477]">
                Daftar Belanja
              </p>
              <p className="text-xs font-bold text-[#183B56]">
                {itemCount} barang aktif
              </p>
            </div>
          </div>
        </div>
      </div>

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

      {/* Two-column asymmetric grid (8 : 4) */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* LEFT COLUMN */}
        <div className="space-y-6 lg:col-span-8">
          {/* HERO CARD: ANGGARAN MINGGUAN */}
          <section
            aria-label="Ringkasan Anggaran Mingguan"
            className="brand-gradient w-full rounded-2xl p-6 text-white shadow-[0_12px_28px_-8px_rgba(8,126,131,0.35)] md:p-7"
          >
            {/* Top row */}
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-white/75">
                  {budgetTitle}
                </span>
                <div className="mt-1.5 flex items-center gap-2.5">
                  <h2 className="text-3xl font-extrabold leading-none tracking-tight tabular-nums md:text-[38px]">
                    {formatRupiah(budget.totalBudget)}
                  </h2>
                  <span
                    className="inline-block h-4 w-4 rounded-full border-2 border-white/30"
                    aria-hidden="true"
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={() => onNavigate('budget')}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-white/20 bg-white/15 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-white/25"
              >
                <Target className="h-3.5 w-3.5" aria-hidden="true" />
                Atur Budget
              </button>
            </div>

            {/* Full-width progress bar */}
            <div className="mt-6 w-full">
              <div className="relative h-2.5 w-full rounded-full bg-white/20">
                <div
                  style={{ width: `${barPercent}%` }}
                  className="relative h-full rounded-full bg-gradient-to-r from-[#F59E0B] to-[#FBBF24]"
                >
                  <span className="absolute -right-1.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 rounded-full border-2 border-white bg-[#FBBF24] shadow" />
                </div>
              </div>
              <p className="mt-2.5 text-xs font-medium text-white/85 tabular-nums">
                {usedPercent}% Terpakai &nbsp;•&nbsp; {remaining < 0 ? 'Kurang' : 'Sisa'}{' '}
                {formatRupiah(Math.abs(remaining))}
              </p>
            </div>

            {/* Bottom 3 metrics */}
            <div className="mt-6 grid grid-cols-1 gap-5 border-t border-white/15 pt-5 sm:grid-cols-3">
              <div>
                <p className="text-xs text-white/75">Terpakai</p>
                <p className="mt-1 text-lg font-bold tabular-nums">{formatRupiah(currentSpent)}</p>
              </div>
              <div>
                <p className="text-xs text-white/75">Sisa Saldo</p>
                <p
                  className={`mt-1 text-lg font-bold tabular-nums ${
                    remaining < 0 ? 'text-[#FECACA]' : 'text-white'
                  }`}
                >
                  {formatRupiah(remaining)}
                </p>
              </div>
              <div>
                <p className="text-xs text-white/75">Estimasi Hemat</p>
                <div className="mt-1 flex flex-wrap items-center gap-2">
                  <span className="text-lg font-bold tabular-nums">+{formatRupiah(estSavings)}</span>
                  <span className="rounded-full bg-[#4ADE80] px-2.5 py-0.5 text-[11px] font-bold text-[#064E3B]">
                    Potensi Hemat
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* REKOMENDASI KEBUTUHAN HARIAN */}
          <section aria-label="Rekomendasi Kebutuhan Harian">
            <h3 className="mb-3.5 text-base font-bold text-[#183B56]">
              Rekomendasi Kebutuhan Harian
            </h3>

            <div className="rounded-2xl border border-[#E2ECE9] bg-white p-5 shadow-[0_1px_2px_rgba(24,59,86,0.04)]">
              <div className="mb-4 flex items-center justify-between">
                <h4 className="text-sm font-bold text-[#183B56]">Rekomendasi Belanja Hemat Hari Ini</h4>
                <button
                  type="button"
                  onClick={() => onNavigate('price-comparison')}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#087E83] hover:underline"
                >
                  Lihat Semua <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {DAILY_RECOMMENDATIONS.map((rec, idx) => {
                  const store = resolveStore(rec.store, stores);
                  const Icon = REC_ICONS[idx % REC_ICONS.length];
                  const saving = Math.max(0, rec.originalPrice - rec.bestPrice);
                  return (
                    <div
                      key={rec.id}
                      className="flex flex-col justify-between gap-4 rounded-xl border border-[#E6EFEA] bg-[#FCFEFE] p-4 transition hover:border-[#B8DDD6]"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3">
                          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#DCEEEB] bg-[#F2FAF8] text-[#087E83]">
                            <Icon className="h-5 w-5" aria-hidden="true" />
                          </div>
                          <div>
                            <p className="text-sm font-bold text-[#183B56]">{rec.name}</p>
                            <p className="mt-0.5 text-xs text-[#64748B]">
                              {store?.shortName ?? rec.store}
                            </p>
                          </div>
                        </div>

                        <div className="shrink-0 text-right tabular-nums">
                          <p className="text-[11px] text-[#94A3B8] line-through">
                            {formatRupiah(rec.originalPrice)}
                          </p>
                          <p className="text-base font-extrabold text-[#183B56]">
                            {formatRupiah(rec.bestPrice)}
                          </p>
                          <span className="mt-1 inline-block rounded-md bg-[#DCFCE7] px-2 py-0.5 text-[10px] font-bold text-[#15803D]">
                            Hemat {formatRupiah(saving)}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between border-t border-[#F1F5F9] pt-2">
                        <div className="flex items-center gap-1 text-xs text-[#64748B]">
                          <Star className="h-3.5 w-3.5 fill-[#F59E0B] text-[#F59E0B]" aria-hidden="true" />
                          <span className="font-semibold text-[#183B56]">
                            {(store?.rating ?? 4.8).toFixed(1)}
                          </span>
                          <span>• {(store?.distanceKm ?? 1.2).toFixed(1)} km</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            onSelectCompareItem(rec.itemId);
                            onNavigate('price-comparison');
                          }}
                          className="rounded-lg border border-[#D4E6E2] bg-white px-3 py-1.5 text-xs font-semibold text-[#183B56] transition hover:bg-[#F2FAF8]"
                        >
                          Bandingkan Toko
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
          {/* REKOMENDASI WAKTU BELANJA (TIMING OPTIMIZER - PASARIN PLUS) */}
          <section
            aria-label="Rekomendasi Waktu Belanja"
            className="rounded-2xl border border-[#DCEEEB] bg-white p-5 shadow-[0_1px_2px_rgba(24,59,86,0.04)] space-y-4"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#FEF3C7] px-2.5 py-0.5 text-[10px] font-extrabold text-[#92400E]">
                    <Crown className="h-3 w-3" aria-hidden="true" />
                    PASARIN Plus
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#087E83]">
                    <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
                    Timing Optimizer
                  </span>
                </div>
                <h3 className="text-base font-extrabold text-[#183B56]">
                  Rekomendasi Waktu Belanja
                </h3>
                <p className="text-xs text-[#526D82]">
                  {timingRec.delayToWeekend.length > 0
                    ? `Pisahkan ${timingRec.buyToday.length} barang beli hari ini dan tunda ${timingRec.delayToWeekend.length} barang ke promo akhir pekan (JSM) untuk potensi hemat tambahan +${formatRupiah(timingRec.totalTimingSavings)}.`
                    : 'Tambahkan barang ke daftar belanja untuk melihat pembagian waktu beli paling hemat.'}
                </p>
              </div>
              {!isPremium ? (
                <button
                  type="button"
                  onClick={onOpenUpgrade}
                  className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-xl bg-[#183B56] px-3.5 py-2 text-xs font-bold text-white transition-colors hover:bg-[#0F273A]"
                >
                  <Lock className="h-3.5 w-3.5 text-[#FBBF24]" aria-hidden="true" />
                  Buka dengan Plus
                </button>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#DCFCE7] px-3 py-1 text-[11px] font-extrabold text-[#15803D] tabular-nums">
                  Est. Hemat +{formatRupiah(timingRec.totalTimingSavings)}
                </span>
              )}
            </div>

            {items.length > 0 && (
              <div className="relative">
                <div
                  className={`grid grid-cols-1 gap-3 md:grid-cols-2 ${
                    !isPremium ? 'pointer-events-none select-none opacity-45 blur-[2px]' : ''
                  }`}
                >
                  <div className="rounded-xl border border-[#DCEEEB] bg-[#F4FAF9] p-3.5 space-y-2">
                    <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#087E83]">
                      Beli Hari Ini ({timingRec.buyToday.length} barang)
                    </p>
                    <ul className="space-y-1.5 text-xs">
                      {timingRec.buyToday.slice(0, 3).map((entry) => (
                        <li key={entry.item.id} className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="truncate font-bold text-[#183B56]">{entry.item.name}</p>
                            <p className="text-[11px] text-[#526D82]">{entry.reason}</p>
                          </div>
                          <span className="shrink-0 rounded-md bg-white px-2 py-0.5 text-[10px] font-bold text-[#183B56]">
                            Segera
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-xl border border-[#FDE68A] bg-[#FEFCE8] p-3.5 space-y-2">
                    <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#92400E]">
                      Tunda ke Promo JSM ({timingRec.delayToWeekend.length} barang)
                    </p>
                    <ul className="space-y-1.5 text-xs">
                      {timingRec.delayToWeekend.slice(0, 3).map((entry) => (
                        <li key={entry.item.id} className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="truncate font-bold text-[#183B56]">{entry.item.name}</p>
                            <p className="text-[11px] text-[#92400E]">
                              {entry.storeName} · {entry.promoWindow}
                            </p>
                          </div>
                          <span className="shrink-0 rounded-md bg-[#DCFCE7] px-2 py-0.5 text-[10px] font-extrabold tabular-nums text-[#15803D]">
                            +{formatRupiah(entry.estimatedDiscount)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {!isPremium && (
                  <div className="absolute inset-0 flex items-center justify-center rounded-xl bg-white/40 p-4">
                    <button
                      type="button"
                      onClick={onOpenUpgrade}
                      className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#0F273A] px-4 py-2.5 text-xs font-extrabold text-white shadow-lg transition-colors hover:bg-[#183B56]"
                    >
                      <Crown className="h-4 w-4 text-[#FBBF24]" aria-hidden="true" />
                      Aktifkan PASARIN Plus untuk Lihat Jadwal Beli
                    </button>
                  </div>
                )}
              </div>
            )}
          </section>

          {/* INSIGHT BELANJA & ASISTEN AI */}
          <section aria-label="Insight dan Asisten AI" className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-[#E2ECE9] bg-white p-5 shadow-[0_1px_2px_rgba(24,59,86,0.04)] flex flex-col justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-1.5 rounded-lg bg-[#FEF3C7] px-2.5 py-1 text-[11px] font-bold text-[#92400E]">
                  <Lightbulb className="h-3.5 w-3.5" aria-hidden="true" />
                  Insight Belanja
                </div>
                <h3 className="mt-3 text-sm font-extrabold text-[#183B56]">
                  {fullStockStore
                    ? `${fullStockCount} toko menyediakan semua stok daftar Anda`
                    : 'Lengkapi daftar barang untuk melihat insight stok'}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#526D82]">
                  {fullStockStore
                    ? `${fullStockStore.name} memiliki seluruh ${items.length} barang dalam stok. Rata-rata penghematan Anda mencapai ${formatRupiah(avgSaved)} per transaksi.`
                    : 'Gunakan Banding Harga untuk menyaring toko berdasarkan ketersediaan stok barang yang dicentang.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('price-comparison')}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#087E83] hover:underline self-start"
              >
                Cek Ketersediaan Stok Toko
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            <div className="rounded-2xl border border-[#C6E6E0] bg-[#EEF9F7] p-5 shadow-[0_1px_2px_rgba(24,59,86,0.04)] flex flex-col justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-1.5 rounded-lg bg-white px-2.5 py-1 text-[11px] font-bold text-[#087E83]">
                  <Bot className="h-3.5 w-3.5" aria-hidden="true" />
                  Asisten AI PASARIN
                </div>
                <h3 className="mt-3 text-sm font-extrabold text-[#183B56]">
                  Butuh saran cepat sebelum belanja?
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#526D82]">
                  Tanyakan status budget, toko paling hemat, atau strategi prioritas langsung ke chatbot AI.
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {['Apakah budgetku aman?', 'Toko mana paling hemat?', 'Kasih tips hemat'].map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => onAskAi(q)}
                    className="rounded-xl border border-[#CBE7E2] bg-white px-2.5 py-1.5 text-[11px] font-bold text-[#183B56] transition-colors hover:border-[#087E83] hover:text-[#087E83]"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          </section>
        </div>

        {/* RIGHT COLUMN */}
        <aside className="space-y-6 lg:col-span-4">
          {/* SMART SHOPPING OPTIMIZER */}
          <section aria-label="Smart Shopping Optimizer">
            <h3 className="mb-3 text-base font-bold text-[#183B56]">Smart Shopping Optimizer</h3>

            <div
              style={{
                background:
                  'linear-gradient(135deg, #DDF3EF 0%, #EEF9F7 55%, #F8FCFB 100%)',
              }}
              className="rounded-2xl border border-[#C6E6E0] p-5 shadow-[0_1px_2px_rgba(24,59,86,0.04)]"
            >
              <div className="inline-flex items-center gap-1.5 rounded-lg border border-[#CBE7E2] bg-white/80 px-2.5 py-1 text-[11px] font-semibold text-[#087E83]">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  <strong className="font-extrabold">SMART OPTIMIZER</strong> rekomendasi
                </span>
              </div>

              {bestStrategy ? (
                <>
                  <div className="mt-3.5">
                    <div className="flex flex-wrap items-baseline gap-1.5">
                      <span className="text-2xl font-extrabold text-[#183B56] tabular-nums">
                        {formatRupiah(bestStrategy.grandTotal)}
                      </span>
                      <span className="text-xs font-medium text-[#526477]">(Termasuk Transport)</span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#475569]">
                      Rekomendasi Terbaik: Belanja {bestStrategy.itemsIncluded.length} barang di{' '}
                      {bestStores} hemat hingga {formatRupiah(bestStrategy.estimatedSavings)}.
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#CBE7E2]/70 pt-3">
                    <span className="min-w-0 truncate text-xs font-semibold text-[#183B56]">
                      Kos <span className="text-[#087E83]">→</span> {bestStores} ({totalDistance.toFixed(1)} km)
                    </span>
                    <button
                      type="button"
                      onClick={() => onNavigate('optimizer')}
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#087E83] px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#06686C]"
                    >
                      Gunakan Strategi
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <p className="mt-3 text-sm font-bold text-[#183B56]">Belum ada rekomendasi</p>
                  <p className="mt-1 text-xs leading-relaxed text-[#475569]">
                    Tambahkan barang ke daftar belanja agar optimizer bisa menghitung kombinasi toko paling hemat.
                  </p>
                  <button
                    type="button"
                    onClick={() => onNavigate('shopping-list')}
                    className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#087E83] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#06686C]"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" /> Tambah Barang
                  </button>
                </>
              )}
            </div>
          </section>

          {/* MENU CEPAT */}
          <section aria-label="Menu Cepat">
            <h3 className="mb-3 text-base font-bold text-[#183B56]">Menu Cepat</h3>

            <div className="grid grid-cols-2 gap-3">
              {QUICK_ACTIONS.map((action) => {
                const Icon = action.icon;
                return (
                  <button
                    key={action.page}
                    type="button"
                    onClick={() => onNavigate(action.page)}
                    className="flex items-center gap-2.5 rounded-xl border border-[#E2ECE9] bg-white p-3.5 text-left transition hover:border-[#087E83]/40 hover:bg-[#F8FCFB]"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EEF8F6] text-[#087E83]">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="text-xs font-bold text-[#183B56]">{action.label}</span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* RIWAYAT BELANJA TERBARU */}
          <section aria-label="Riwayat Belanja Terbaru">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-base font-bold text-[#183B56]">Riwayat Belanja Terbaru</h3>
              <button
                type="button"
                onClick={() => onNavigate('history')}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#087E83] hover:underline"
              >
                Semua <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            {transactions.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#DCEEEB] bg-white p-6 text-center">
                <Store className="mx-auto h-6 w-6 text-[#8AA0B2]" aria-hidden="true" />
                <p className="mt-2 text-xs font-semibold text-[#526D82]">Belum ada transaksi tercatat.</p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {transactions.slice(0, 3).map((trx) => (
                  <button
                    key={trx.id}
                    type="button"
                    onClick={() => onNavigate('history')}
                    className="flex w-full items-center justify-between gap-3 rounded-xl border border-[#E2ECE9] bg-white p-3.5 text-left transition hover:border-[#B8DDD6]"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#DCEEEB] bg-[#F2FAF8] text-[#087E83]">
                        <Store className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold text-[#183B56]">{trx.strategyName}</p>
                        <p className="mt-0.5 truncate text-[11px] text-[#64748B]">{trx.storeSummary}</p>
                        <p className="text-[10px] text-[#94A3B8]">{trx.dateLabel}</p>
                      </div>
                    </div>

                    <div className="shrink-0 text-right tabular-nums">
                      <p className="text-xs font-extrabold text-[#183B56]">{formatRupiah(trx.totalSpent)}</p>
                      <span className="mt-0.5 inline-block rounded bg-[#DCFCE7] px-2 py-0.5 text-[10px] font-bold text-[#15803D]">
                        +{formatRupiah(trx.savedAmount)} Hemat
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </section>
        </aside>
      </div>

      {/* LAPORAN HEMAT */}
      <section
        aria-label="Laporan Hemat"
        className="rounded-2xl border border-[#E2ECE9] bg-white p-5 shadow-[0_1px_2px_rgba(24,59,86,0.04)]"
      >
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:gap-8">
          <div className="flex items-center gap-3 lg:w-[240px] lg:shrink-0">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E6F4F4] text-[#087E83]">
              <PiggyBank className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h3 className="text-base font-bold text-[#183B56]">Laporan Hemat</h3>
              <p className="mt-0.5 text-xs text-[#526477]">
                {transactions.length > 0
                  ? `Akumulasi dari ${transactions.length} transaksi tercatat.`
                  : 'Belum ada transaksi tercatat.'}
              </p>
            </div>
          </div>

          <div className="grid flex-1 grid-cols-3 gap-0">
            <div className="py-0 pr-3 sm:pr-5">
              <p className="text-[9px] font-semibold uppercase tracking-wider text-[#526477] sm:text-[10px]">
                Total Hemat
              </p>
              <p className="mt-1 text-sm font-extrabold tabular-nums text-[#15803D] sm:text-lg">
                +{formatRupiah(totalSaved)}
              </p>
            </div>
            <div className="border-l border-[#ECF3F1] py-0 px-3 sm:px-5">
              <p className="text-[9px] font-semibold uppercase tracking-wider text-[#526477] sm:text-[10px]">
                Total Belanja
              </p>
              <p className="mt-1 text-sm font-extrabold tabular-nums text-[#183B56] sm:text-lg">
                {formatRupiah(totalSpentAll)}
              </p>
            </div>
            <div className="border-l border-[#ECF3F1] py-0 pl-3 sm:pl-5">
              <p className="text-[9px] font-semibold uppercase tracking-wider text-[#526477] sm:text-[10px]">
                Rata-rata Hemat
              </p>
              <p className="mt-1 text-sm font-extrabold tabular-nums text-[#087E83] sm:text-lg">
                {formatRupiah(avgSaved)}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('savings')}
            className="inline-flex shrink-0 items-center justify-center gap-1.5 self-start rounded-xl border border-[#DCEEEB] bg-[#F2FAF8] px-4 py-2.5 text-xs font-bold text-[#087E83] transition-colors hover:bg-[#E6F4F4] lg:self-auto"
          >
            Lihat Analisis
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </section>
    </div>
  );
}
