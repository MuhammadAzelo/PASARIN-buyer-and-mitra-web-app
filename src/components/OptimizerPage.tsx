import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Crown,
  Lock,
  MapPin,
  Package,
  RefreshCw,
  Sparkles,
  TrendingUp,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type { BudgetConfig, PageId, ShoppingItem, Store, StrategyResult } from '../types';
import { formatRupiah } from '../utils/format';
import {
  computeExtraSavingsSuggestions,
  type ExtraSavingSuggestion,
} from '../utils/premiumInsights';

interface OptimizerPageProps {
  strategies: StrategyResult[];
  items: ShoppingItem[];
  stores: Store[];
  budget: BudgetConfig;
  totalItemCount: number;
  checkedItemCount: number;
  includeTransport: boolean;
  onlyUnchecked: boolean;
  isPremium: boolean;
  onOpenUpgrade: () => void;
  onApplyExtraSuggestion: (suggestion: ExtraSavingSuggestion) => void;
  onToggleOnlyUnchecked: () => void;
  onApplyStrategy: (strategy: StrategyResult) => void;
  onNavigate: (page: PageId) => void;
}

export function OptimizerPage({
  strategies,
  items,
  stores,
  budget,
  totalItemCount,
  checkedItemCount,
  includeTransport,
  onlyUnchecked,
  isPremium,
  onOpenUpgrade,
  onApplyExtraSuggestion,
  onToggleOnlyUnchecked,
  onApplyStrategy,
  onNavigate,
}: OptimizerPageProps) {
  const [expandedId, setExpandedId] = useState<string | null>('hemat');
  const [overBudgetModal, setOverBudgetModal] = useState<{
    open: boolean;
    strategy: StrategyResult | null;
  }>({ open: false, strategy: null });

  useEffect(() => {
    if (!overBudgetModal.open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOverBudgetModal({ open: false, strategy: null });
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [overBudgetModal.open]);

  const bestStrategy = strategies[0] ?? null;
  const priorityStrategy = strategies.find((s) => s.id === 'prioritas') ?? null;
  const hasOverBudget = strategies.some((s) => !s.fitsBudget);
  const extraSuggestions = useMemo(
    () => computeExtraSavingsSuggestions(items, stores, budget.category),
    [items, stores, budget.category]
  );
  const totalExtraSavings = extraSuggestions.reduce((s, x) => s + x.savingsAmount, 0);

  const handleChoose = (strategy: StrategyResult) => {
    if (!strategy.fitsBudget) {
      setOverBudgetModal({ open: true, strategy });
      return;
    }
    onApplyStrategy(strategy);
  };

  const activeItemCount = onlyUnchecked ? totalItemCount - checkedItemCount : totalItemCount;

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#E6F4F4] px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-[#087E83]">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Fitur inovasi utama
          </span>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-[#183B56] sm:text-3xl">Smart Shopping Optimizer</h1>
          <p className="mt-1 max-w-2xl text-xs font-medium text-[#526D82] sm:text-sm">
            Kalkulasi kombinasi toko + ongkos jalan paling efisien sesuai batas anggaran Anda.
          </p>
        </div>

        <div className="rounded-2xl border border-[#DCEEEB] bg-white px-4 py-3 shadow-[0_2px_8px_rgba(24,59,86,0.04)] sm:text-right">
          <p className="text-[10px] font-bold uppercase tracking-wide text-[#526D82]">
            Budget aktif ({includeTransport ? 'termasuk ongkos' : 'tanpa ongkos'})
          </p>
          <p className="mt-0.5 text-lg font-extrabold tabular-nums text-[#183B56]">{formatRupiah(budget.totalBudget)}</p>
        </div>
      </header>

      {/* Coverage filter */}
      <div className="flex flex-col gap-3 rounded-2xl border border-[#DCEEEB] bg-white px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="text-xs">
          <p className="font-extrabold text-[#183B56]">Cakupan optimasi: {activeItemCount} barang dihitung</p>
          <p className="mt-0.5 text-[#526D82]">
            {onlyUnchecked && checkedItemCount > 0
              ? `${checkedItemCount} barang yang sudah diceklis dilewati otomatis.`
              : 'Menghitung seluruh barang di daftar belanja.'}
          </p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={onlyUnchecked}
          onClick={onToggleOnlyUnchecked}
          className={`min-h-[40px] shrink-0 rounded-xl border px-3.5 py-2 text-xs font-bold transition-colors ${
            onlyUnchecked
              ? 'border-[#087E83] bg-[#087E83] text-white'
              : 'border-[#DCEEEB] bg-[#F4FAF9] text-[#183B56] hover:border-[#087E83]'
          }`}
        >
          {onlyUnchecked ? 'Hanya Belum Dibeli: Aktif' : 'Hitung Semua Barang'}
        </button>
      </div>

      <div className="flex items-start gap-2.5 rounded-2xl border border-[#DCEEEB] bg-[#EEF9F7] px-4 py-3 text-xs text-[#526D82]">
        <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#087E83]" aria-hidden="true" />
        <p className="leading-relaxed">
          <strong className="font-extrabold text-[#183B56]">Langkah 2 dari 5:</strong> pilih strategi untuk lanjut ke
          Banding Harga (cek toko &amp; stok), lalu ceklis belanjaan di Daftar Belanja agar otomatis tercatat di Riwayat Belanja.
        </p>
      </div>

      {bestStrategy && !bestStrategy.fitsBudget && (
        <div
          role="alert"
          className="rounded-2xl border border-[#FECACA] bg-[#FEF2F2] p-4 sm:p-5 space-y-3"
        >
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#D64545]">
              <AlertTriangle className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-extrabold text-[#991B1B]">
                Peringatan Over-Budget: Total estimasi melebihi batas anggaran Anda
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[#B91C1C] tabular-nums">
                Strategi Paling Hemat membutuhkan {formatRupiah(bestStrategy.grandTotal)} (lebih{' '}
                {formatRupiah(Math.abs(bestStrategy.remainingBudget))} dari budget {formatRupiah(budget.totalBudget)}).
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {priorityStrategy && priorityStrategy.fitsBudget && (
              <button
                type="button"
                onClick={() => onApplyStrategy(priorityStrategy)}
                className="min-h-[40px] rounded-xl bg-[#087E83] px-4 py-2 text-xs font-bold text-white hover:bg-[#06666A]"
              >
                Terapkan Strategi Prioritas ({formatRupiah(priorityStrategy.grandTotal)})
              </button>
            )}
            {extraSuggestions.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  if (!isPremium) {
                    onOpenUpgrade();
                  } else {
                    document
                      .getElementById('optimasi-tambahan-plus')
                      ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                  }
                }}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#183B56] px-4 py-2 text-xs font-bold text-white hover:bg-[#0F273A]"
              >
                <Crown className="h-3.5 w-3.5 text-[#FBBF24]" aria-hidden="true" />
                {isPremium
                  ? `Lihat ${extraSuggestions.length} Saran Hemat (+${formatRupiah(totalExtraSavings)})`
                  : `Buka ${extraSuggestions.length} Auto-Substitusi (+${formatRupiah(totalExtraSavings)})`}
              </button>
            )}
            <button
              type="button"
              onClick={() => onNavigate('budget')}
              className="min-h-[40px] rounded-xl border border-[#FECACA] bg-white px-4 py-2 text-xs font-bold text-[#991B1B] hover:bg-[#FEE2E2]"
            >
              Sesuaikan Budget / Barang
            </button>
          </div>
        </div>
      )}

      {!bestStrategy?.fitsBudget ? null : hasOverBudget ? (
        <div className="rounded-2xl border border-[#FDE68A] bg-[#FEF3C7]/70 px-4 py-3 text-xs text-[#92400E]">
          Catatan: sebagian strategi melebihi budget Anda. Pilih kartu bertanda <strong>Sesuai Budget</strong> untuk melanjutkan.
        </div>
      ) : null}

      {/* Optimasi Tambahan (PASARIN Plus): Ganti Kemasan & Auto-Substitusi */}
      {items.length > 0 && (
        <section
          id="optimasi-tambahan-plus"
          aria-label="Optimasi Tambahan PASARIN Plus"
          className="rounded-2xl border border-[#DCEEEB] bg-white p-5 sm:p-6 shadow-[0_2px_8px_rgba(24,59,86,0.04)] space-y-4"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-[#FEF3C7] px-2.5 py-0.5 text-[10px] font-extrabold text-[#92400E]">
                  <Crown className="h-3 w-3" aria-hidden="true" />
                  Optimasi Tambahan (Plus)
                </span>
                <span className="rounded-full bg-[#E6F4F4] px-2.5 py-0.5 text-[10px] font-extrabold text-[#087E83]">
                  Kategori: {budget.category}
                </span>
                {extraSuggestions.length > 0 && (
                  <span className="rounded-full bg-[#DCFCE7] px-2.5 py-0.5 text-[10px] font-extrabold tabular-nums text-[#15803D]">
                    Potensi Hemat +{formatRupiah(totalExtraSavings)}
                  </span>
                )}
              </div>
              <h2 className="text-lg font-extrabold text-[#183B56]">
                Saran Hemat Tambahan: Ganti Kemasan &amp; Auto-Substitusi
              </h2>
              <p className="text-xs text-[#526D82]">
                Tekan total biaya belanja tanpa menghapus kebutuhan utama lewat pilihan ukuran kemasan lebih irit atau substitusi setara.
              </p>
            </div>

            {!isPremium && extraSuggestions.length > 0 && (
              <button
                type="button"
                onClick={onOpenUpgrade}
                className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl bg-[#183B56] px-4 py-2 text-xs font-bold text-white hover:bg-[#0F273A]"
              >
                <Lock className="h-3.5 w-3.5 text-[#FBBF24]" aria-hidden="true" />
                Aktifkan PASARIN Plus
              </button>
            )}
          </div>

          {extraSuggestions.length === 0 ? (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#DCEEEB] bg-[#F4FAF9] p-4 text-xs text-[#526D82]">
              <span className="flex items-center gap-2 font-semibold text-[#183B56]">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#087E83]" aria-hidden="true" />
                Belum ada saran tambahan untuk kategori <strong>{budget.category}</strong> (atau semua saran kategori ini sudah diterapkan).
              </span>
              <button
                type="button"
                onClick={() => onNavigate('budget')}
                className="rounded-lg border border-[#087E83] bg-white px-3 py-1.5 text-xs font-bold text-[#087E83] hover:bg-[#E6F4F4]"
              >
                Pilih Barang {budget.category}
              </button>
            </div>
          ) : (
            <div className="relative">
              <div
                className={`grid grid-cols-1 gap-3 md:grid-cols-2 ${
                  !isPremium ? 'pointer-events-none select-none opacity-45 blur-[2px]' : ''
                }`}
              >
                {extraSuggestions.map((sug) => (
                  <div
                    key={sug.id}
                    className="flex flex-col justify-between gap-3 rounded-2xl border border-[#DCEEEB] bg-[#F4FAF9] p-4"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-[10px] font-extrabold ${
                            sug.type === 'kemasan'
                              ? 'bg-[#E6F4F4] text-[#087E83]'
                              : 'bg-[#FEF3C7] text-[#92400E]'
                          }`}
                        >
                          {sug.type === 'kemasan' ? (
                            <Package className="h-3 w-3" aria-hidden="true" />
                          ) : (
                            <RefreshCw className="h-3 w-3" aria-hidden="true" />
                          )}
                          {sug.typeLabel}
                        </span>
                        <span className="rounded-md bg-[#DCFCE7] px-2 py-0.5 text-[11px] font-extrabold tabular-nums text-[#15803D]">
                          Hemat {formatRupiah(sug.savingsAmount)}
                        </span>
                      </div>
                      <p className="text-xs text-[#526D82] line-through">
                        {sug.currentName} ({formatRupiah(sug.currentPrice)})
                      </p>
                      <p className="text-sm font-extrabold text-[#183B56]">
                        {sug.suggestedName} ·{' '}
                        <span className="text-[#087E83] tabular-nums">
                          {formatRupiah(sug.suggestedPrice)}
                        </span>
                      </p>
                      <p className="text-[11px] leading-relaxed text-[#526D82]">
                        {sug.reason}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => onApplyExtraSuggestion(sug)}
                      className="inline-flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-xl bg-[#087E83] px-3 py-2 text-xs font-bold text-white transition-colors hover:bg-[#06666A]"
                    >
                      Terapkan Saran Ini
                    </button>
                  </div>
                ))}
              </div>

              {!isPremium && (
                <div className="absolute inset-0 flex items-center justify-center rounded-2xl bg-white/45 p-4">
                  <button
                    type="button"
                    onClick={onOpenUpgrade}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#0F273A] px-5 py-2.5 text-xs font-extrabold text-white shadow-lg hover:bg-[#183B56]"
                  >
                    <Crown className="h-4 w-4 text-[#FBBF24]" aria-hidden="true" />
                    Buka {extraSuggestions.length} Saran Hemat (+{formatRupiah(totalExtraSavings)}) dengan Plus
                  </button>
                </div>
              )}
            </div>
          )}
        </section>
      )}

      {strategies.length === 0 ? (
        <div className="surface-card rounded-2xl p-10 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E6F4F4] text-[#087E83]">
            <Sparkles className="h-6 w-6" aria-hidden="true" />
          </span>
          <p className="mt-3 text-sm font-bold text-[#183B56]">
            {totalItemCount > 0 && onlyUnchecked ? 'Semua barang di daftar belanja sudah diceklis.' : 'Belum ada barang untuk dioptimasi.'}
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {totalItemCount > 0 && onlyUnchecked && (
              <button
                type="button"
                onClick={onToggleOnlyUnchecked}
                className="min-h-[40px] rounded-xl bg-[#087E83] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#06666A]"
              >
                Hitung Semua Barang
              </button>
            )}
            <button
              type="button"
              onClick={() => onNavigate('shopping-list')}
              className="min-h-[40px] rounded-xl border border-[#DCEEEB] bg-white px-4 py-2.5 text-xs font-bold text-[#183B56] hover:border-[#087E83]"
            >
              Kelola Daftar Belanja
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-3">
          {strategies.map((strategy) => {
            const isPrimary = strategy.id === 'hemat';
            const isExpanded = expandedId === strategy.id;
            const distance = strategy.storesUsed.reduce((sum, s) => sum + s.distanceKm, 0);
            return (
              <section
                key={strategy.id}
                className={`relative flex flex-col rounded-2xl bg-white p-5 transition-shadow ${
                  isPrimary
                    ? 'border-2 border-[#087E83] shadow-[0_12px_32px_rgba(8,126,131,0.12)]'
                    : 'border border-[#DCEEEB] shadow-[0_2px_8px_rgba(24,59,86,0.04)]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-extrabold ${
                    isPrimary ? 'bg-[#087E83] text-white' : 'bg-[#E6F4F4] text-[#087E83]'
                  }`}>
                    {isPrimary && <CheckCircle2 className="h-3 w-3" aria-hidden="true" />}
                    {isPrimary ? 'Aktif · Rekomendasi' : strategy.badge}
                  </span>
                  {isPrimary && <span className="text-[10px] font-bold text-[#087E83]">#1 Hemat</span>}
                </div>

                <h2 className="mt-3 text-lg font-extrabold text-[#183B56]">{strategy.title}</h2>
                <p className="mt-1 min-h-[36px] text-xs leading-relaxed text-[#526D82]">{strategy.description}</p>

                <div className="mt-3 flex items-start gap-1.5 rounded-xl bg-[#F4FAF9] px-3 py-2 text-[11px] font-semibold text-[#526D82]">
                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#087E83]" aria-hidden="true" />
                  <span className="min-w-0">
                    Kos → <span className="font-bold text-[#183B56]">{strategy.storesUsed.map((s) => s.shortName).join(' + ')}</span> ({distance.toFixed(1)} km)
                  </span>
                </div>

                <div className="mt-3 rounded-xl border border-[#DCEEEB] bg-white p-3.5 text-xs">
                  <div className="flex justify-between py-0.5">
                    <span className="text-[#526D82]">Barang ({strategy.itemsIncluded.length} item)</span>
                    <span className="font-bold tabular-nums text-[#183B56]">{formatRupiah(strategy.itemsTotal)}</span>
                  </div>
                  <div className="flex justify-between py-0.5">
                    <span className="text-[#526D82]">Ongkos transport</span>
                    <span className="font-bold tabular-nums text-[#183B56]">{formatRupiah(strategy.transportTotal)}</span>
                  </div>
                  <div className="mt-2 flex justify-between border-t border-[#DCEEEB] pt-2 text-sm font-extrabold">
                    <span className="text-[#183B56]">Total akhir</span>
                    <span className="tabular-nums text-[#087E83]">{formatRupiah(strategy.grandTotal)}</span>
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#DCFCE7] px-2 py-0.5 text-[10px] font-bold tabular-nums text-[#047857]">
                      <TrendingUp className="h-3 w-3" aria-hidden="true" />
                      Hemat {formatRupiah(strategy.estimatedSavings)}
                    </span>
                    <span className={`text-[10px] font-bold tabular-nums ${strategy.fitsBudget ? 'text-[#047857]' : 'text-[#D64545]'}`}>
                      {strategy.fitsBudget
                        ? `Sisa ${formatRupiah(strategy.remainingBudget)}`
                        : `Lebih ${formatRupiah(Math.abs(strategy.remainingBudget))}`}
                    </span>
                  </div>
                </div>

                <div className="mt-2">
                  <button
                    type="button"
                    onClick={() => setExpandedId(isExpanded ? null : strategy.id)}
                    className="flex w-full items-center justify-between py-2 text-xs font-bold text-[#183B56]"
                  >
                    <span>{isExpanded ? 'Sembunyikan Rincian Barang' : 'Lihat Rincian per Barang'}</span>
                    {isExpanded ? <ChevronUp className="h-4 w-4" aria-hidden="true" /> : <ChevronDown className="h-4 w-4" aria-hidden="true" />}
                  </button>

                  {isExpanded && (
                    <ul className="mt-1 space-y-2 border-t border-[#DCEEEB] pt-3 text-xs">
                      {strategy.itemsIncluded.map((entry) => (
                        <li key={entry.item.id} className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="truncate font-bold text-[#183B56]">{entry.item.name} (x{entry.item.quantity})</p>
                            <p className="text-[11px] text-[#526D82]">{entry.store.shortName}</p>
                          </div>
                          <span className="shrink-0 font-bold tabular-nums text-[#183B56]">{formatRupiah(entry.subtotal)}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => handleChoose(strategy)}
                  className={`mt-4 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-xs font-bold transition-colors ${
                    isPrimary
                      ? 'bg-[#087E83] text-white hover:bg-[#06666A]'
                      : 'border border-[#087E83] bg-white text-[#087E83] hover:bg-[#E6F4F4]'
                  }`}
                >
                  {isPrimary ? 'Gunakan Strategi Ini' : 'Pilih Strategi Ini'}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </section>
            );
          })}
        </div>
      )}

      <button
        type="button"
        onClick={() => onNavigate('savings')}
        className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl border border-[#DCEEEB] bg-white px-5 py-4 text-sm font-bold text-[#183B56] transition-colors hover:border-[#087E83] hover:text-[#087E83]"
      >
        Lanjut ke Laporan Hemat
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </button>

      {/* Over-budget modal */}
      {overBudgetModal.open && overBudgetModal.strategy && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="overbudget-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#183B56]/45 p-4"
        >
          <div className="w-full max-w-md space-y-4 rounded-2xl border border-[#DCEEEB] bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#FEF2F2] text-[#D64545]">
                  <AlertTriangle className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h2 id="overbudget-title" className="text-base font-extrabold text-[#183B56]">Budget Melebihi Batas</h2>
                  <p className="text-xs text-[#526D82]">Pengeluaran tidak bisa dilanjutkan</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOverBudgetModal({ open: false, strategy: null })}
                aria-label="Tutup notifikasi"
                className="flex h-10 w-10 items-center justify-center rounded-xl text-[#526D82] hover:bg-[#F4FAF9]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] p-4 text-sm text-[#991B1B]">
              <p className="font-bold">Maaf, budget Anda melampaui batas. Silakan atur ulang budget.</p>
              <p className="mt-2 text-xs tabular-nums text-[#B91C1C]">
                Total strategi: {formatRupiah(overBudgetModal.strategy.grandTotal)} · Budget Anda: {formatRupiah(budget.totalBudget)} · Selisih lebih: {formatRupiah(Math.abs(overBudgetModal.strategy.remainingBudget))}
              </p>
            </div>

            <div className="flex flex-col gap-2">
              {priorityStrategy && priorityStrategy.fitsBudget && overBudgetModal.strategy.id !== 'prioritas' && (
                <button
                  type="button"
                  onClick={() => {
                    setOverBudgetModal({ open: false, strategy: null });
                    onApplyStrategy(priorityStrategy);
                  }}
                  className="min-h-[44px] w-full rounded-xl bg-[#087E83] py-3 text-xs font-bold text-white hover:bg-[#06666A]"
                >
                  Pakai Strategi Prioritas ({formatRupiah(priorityStrategy.grandTotal)} · Masuk Budget)
                </button>
              )}
              <div className="flex flex-col gap-2 sm:flex-row">
                <button
                  type="button"
                  onClick={() => {
                    setOverBudgetModal({ open: false, strategy: null });
                    onNavigate('budget');
                  }}
                  className="min-h-[44px] flex-1 rounded-xl border border-[#087E83] bg-white py-3 text-xs font-bold text-[#087E83] hover:bg-[#E6F4F4]"
                >
                  Atur Ulang Budget
                </button>
                <button
                  type="button"
                  onClick={() => setOverBudgetModal({ open: false, strategy: null })}
                  className="min-h-[44px] flex-1 rounded-xl border border-[#DCEEEB] bg-white py-3 text-xs font-bold text-[#183B56] hover:bg-[#F4FAF9]"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
