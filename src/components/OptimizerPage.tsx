import { AlertTriangle, CheckCircle2, ChevronDown, ChevronUp, Sparkles, X } from 'lucide-react';
import { useState } from 'react';
import type { BudgetConfig, PageId, StrategyResult } from '../types';
import { formatRupiah } from '../utils/format';

interface OptimizerPageProps {
  strategies: StrategyResult[];
  budget: BudgetConfig;
  totalItemCount: number;
  checkedItemCount: number;
  includeTransport: boolean;
  onlyUnchecked: boolean;
  onToggleOnlyUnchecked: () => void;
  onApplyStrategy: (strategy: StrategyResult) => void;
  onNavigate: (page: PageId) => void;
}

export function OptimizerPage({
  strategies,
  budget,
  totalItemCount,
  checkedItemCount,
  includeTransport,
  onlyUnchecked,
  onToggleOnlyUnchecked,
  onApplyStrategy,
  onNavigate,
}: OptimizerPageProps) {
  const [expandedId, setExpandedId] = useState<string | null>('hemat');
  const [appliedMessage, setAppliedMessage] = useState<string>('');
  const [overBudgetModal, setOverBudgetModal] = useState<{
    open: boolean;
    strategy: StrategyResult | null;
  }>({ open: false, strategy: null });

  const handleChoose = (strategy: StrategyResult) => {
    // Kontrol budget: jika melebihi batas, tampilkan notif dan minta atur ulang
    if (!strategy.fitsBudget) {
      setOverBudgetModal({ open: true, strategy });
      return;
    }
    onApplyStrategy(strategy);
    setAppliedMessage(
      `${strategy.title} diterapkan dan dicatat ke riwayat transaksi.`
    );
  };

  const activeItemCount = onlyUnchecked
    ? totalItemCount - checkedItemCount
    : totalItemCount;

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#087E83] px-2.5 py-1 text-[11px] font-bold text-[#F5B82E]">
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            Fitur Inovasi Utama
          </span>
          <h1 className="text-xl sm:text-2xl font-extrabold text-[#183B56]">
            Smart Shopping Optimizer
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Kalkulasi kombinasi toko + ongkos jalan paling efisien sesuai batas
            anggaran Anda.
          </p>
        </div>

        <div className="rounded-2xl bg-white border border-[#C5E5DF] px-4 py-3 text-right">
          <p className="text-[11px] font-semibold text-slate-500">
            Budget Aktif ({includeTransport ? 'Termasuk Ongkos' : 'Tanpa Ongkos'})
          </p>
          <p className="text-lg font-extrabold text-[#183B56] tabular-nums">
            {formatRupiah(budget.totalBudget)}
          </p>
        </div>
      </header>

      {/* Filter Checked vs Unchecked */}
      <div className="rounded-2xl bg-white border border-[#C5E5DF] px-4 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="text-xs">
          <p className="font-extrabold text-[#183B56]">
            Cakupan Optimasi: {activeItemCount} barang dihitung
          </p>
          <p className="text-slate-500">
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
          className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors min-h-[40px] ${
            onlyUnchecked
              ? 'bg-[#087E83] text-white border-[#183B56]'
              : 'bg-[#DDF3EF] text-[#183B56] border-[#C5E5DF]'
          }`}
        >
          {onlyUnchecked ? 'Hanya Belum Dibeli: Aktif' : 'Hitung Semua Barang'}
        </button>
      </div>

      {appliedMessage && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-900"
        >
          <span className="flex items-center gap-2 font-semibold">
            <CheckCircle2 className="w-5 h-5 text-emerald-600" aria-hidden="true" />
            {appliedMessage}
          </span>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('savings')}
              className="text-xs font-bold text-emerald-800 underline"
            >
              Lihat Savings Tracker
            </button>
            <button
              type="button"
              onClick={() => onNavigate('history')}
              className="text-xs font-bold text-emerald-800 underline"
            >
              Lihat Riwayat
            </button>
          </div>
        </div>
      )}

      {strategies.length === 0 ? (
        <div className="rounded-3xl bg-white border border-[#C5E5DF] p-8 text-center space-y-3">
          <p className="text-sm font-bold text-[#183B56]">
            {totalItemCount > 0 && onlyUnchecked
              ? 'Semua barang di daftar belanja sudah diceklis.'
              : 'Belum ada barang untuk dioptimasi.'}
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            {totalItemCount > 0 && onlyUnchecked && (
              <button
                type="button"
                onClick={onToggleOnlyUnchecked}
                className="rounded-xl bg-[#087E83] text-white px-4 py-2.5 text-xs font-bold min-h-[40px]"
              >
                Hitung Semua Barang
              </button>
            )}
            <button
              type="button"
              onClick={() => onNavigate('shopping-list')}
              className="rounded-xl bg-[#087E83] text-white px-4 py-2.5 text-xs font-bold min-h-[40px]"
            >
              Kelola Daftar Belanja
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
          {strategies.map((strategy) => {
            const isPrimary = strategy.id === 'hemat';
            const isExpanded = expandedId === strategy.id;

            return (
              <section
                key={strategy.id}
                className={`rounded-3xl p-6 space-y-4 border transition-colors ${
                  isPrimary
                    ? 'bg-[#087E83] text-white border-[#183B56]'
                    : 'bg-white text-[#183B56] border-[#C5E5DF]'
                }`}
              >
                <div className="space-y-2">
                  <span
                    className={`inline-block rounded-lg px-2.5 py-1 text-[11px] font-bold ${
                      isPrimary
                        ? 'bg-[#087E83] text-white'
                        : strategy.fitsBudget
                        ? 'bg-[#E6F4F4] text-[#055A5E]'
                        : 'bg-red-100 text-red-700'
                    }`}
                  >
                    {strategy.badge}
                  </span>
                  <h2 className="text-lg font-extrabold">{strategy.title}</h2>
                  <p
                    className={`text-xs leading-relaxed ${
                      isPrimary ? 'text-slate-300' : 'text-slate-500'
                    }`}
                  >
                    {strategy.description}
                  </p>
                </div>

                {/* Totals */}
                <div
                  className={`rounded-2xl p-4 space-y-2 text-xs ${
                    isPrimary
                      ? 'bg-white/10'
                      : 'bg-[#DDF3EF] border border-[#C5E5DF]'
                  }`}
                >
                  <div className="flex justify-between">
                    <span className={isPrimary ? 'text-slate-300' : 'text-slate-500'}>
                      Barang ({strategy.itemsIncluded.length} item)
                    </span>
                    <span className="font-bold tabular-nums">
                      {formatRupiah(strategy.itemsTotal)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className={isPrimary ? 'text-slate-300' : 'text-slate-500'}>
                      Ongkos Transport
                    </span>
                    <span className="font-bold tabular-nums">
                      {formatRupiah(strategy.transportTotal)}
                    </span>
                  </div>
                  <div
                    className={`flex justify-between pt-2 border-t text-sm font-extrabold ${
                      isPrimary ? 'border-white/15' : 'border-[#C5E5DF]'
                    }`}
                  >
                    <span>Total Akhir</span>
                    <span
                      className={`tabular-nums ${
                        isPrimary ? 'text-[#F5B82E]' : 'text-[#183B56]'
                      }`}
                    >
                      {formatRupiah(strategy.grandTotal)}
                    </span>
                  </div>
                  <p
                    className={`text-[11px] font-bold tabular-nums ${
                      strategy.fitsBudget
                        ? isPrimary
                          ? 'text-emerald-300'
                          : 'text-emerald-700'
                        : 'text-red-400'
                    }`}
                  >
                    {strategy.fitsBudget
                      ? `Sisa Anggaran: ${formatRupiah(strategy.remainingBudget)}`
                      : `Melebihi Anggaran: ${formatRupiah(
                          Math.abs(strategy.remainingBudget)
                        )}`}
                  </p>
                </div>

                {/* Expand/Collapse Rincian */}
                <div>
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedId(isExpanded ? null : strategy.id)
                    }
                    className={`w-full flex items-center justify-between py-2 text-xs font-bold ${
                      isPrimary ? 'text-[#F5B82E]' : 'text-[#183B56]'
                    }`}
                  >
                    <span>
                      {isExpanded
                        ? 'Sembunyikan Rincian Barang'
                        : 'Lihat Rincian per Barang'}
                    </span>
                    {isExpanded ? (
                      <ChevronUp className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="w-4 h-4" aria-hidden="true" />
                    )}
                  </button>

                  {isExpanded && (
                    <ul
                      className={`mt-2 space-y-2 text-xs border-t pt-3 ${
                        isPrimary ? 'border-white/15' : 'border-[#C5E5DF]'
                      }`}
                    >
                      {strategy.itemsIncluded.map((entry) => (
                        <li
                          key={entry.item.id}
                          className="flex items-start justify-between gap-2"
                        >
                          <div>
                            <p className="font-bold">
                              {entry.item.name} (x{entry.item.quantity})
                            </p>
                            <p
                              className={
                                isPrimary ? 'text-slate-300' : 'text-slate-500'
                              }
                            >
                              {entry.store.shortName}
                            </p>
                          </div>
                          <span className="font-bold tabular-nums shrink-0">
                            {formatRupiah(entry.subtotal)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => handleChoose(strategy)}
                  className={`w-full rounded-xl py-3.5 text-xs font-bold transition-colors min-h-[44px] ${
                    isPrimary
                      ? 'bg-[#087E83] hover:bg-[#066A6E] text-white'
                      : 'bg-[#087E83] hover:bg-[#066A6E] text-white'
                  }`}
                >
                  {isPrimary
                    ? 'Pilih Rekomendasi Terbaik'
                    : 'Gunakan Strategi Ini'}
                </button>
              </section>
            );
          })}
        </div>
      )}

      <button
        type="button"
        onClick={() => onNavigate('savings')}
        className="w-full rounded-2xl bg-white border border-[#C5E5DF] hover:border-[#087E83] text-[#183B56] font-bold py-4 text-sm transition-colors min-h-[48px]"
      >
        Lanjut ke Savings Tracker
      </button>

      {/* Over-budget modal */}
      {overBudgetModal.open && overBudgetModal.strategy && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="overbudget-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <div className="w-full max-w-md rounded-3xl bg-white p-6 space-y-4 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-red-100 text-red-600">
                  <AlertTriangle className="w-5 h-5" aria-hidden="true" />
                </span>
                <div>
                  <h2 id="overbudget-title" className="text-base font-extrabold text-[#183B56]">
                    Budget Melebihi Batas
                  </h2>
                  <p className="text-xs text-slate-500">Pengeluaran tidak bisa dilanjutkan</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOverBudgetModal({ open: false, strategy: null })}
                aria-label="Tutup notifikasi"
                className="p-2 rounded-xl hover:bg-[#DDF3EF] text-slate-500"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <div className="rounded-2xl bg-red-50 border border-red-200 p-4 text-sm text-red-800">
              <p className="font-bold">Maaf, budget Anda melampaui batas. Silakan atur ulang budget.</p>
              <p className="text-xs mt-2 text-red-700 tabular-nums">
                Total strategi: {formatRupiah(overBudgetModal.strategy.grandTotal)} � Budget Anda: {formatRupiah(budget.totalBudget)} � Selisih lebih: {formatRupiah(Math.abs(overBudgetModal.strategy.remainingBudget))}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-2">
              <button
                type="button"
                onClick={() => {
                  setOverBudgetModal({ open: false, strategy: null });
                  onNavigate('budget');
                }}
                className="flex-1 rounded-xl bg-[#087E83] hover:bg-[#066A6E] text-white py-3 text-xs font-bold min-h-[44px]"
              >
                Atur Ulang Budget
              </button>
              <button
                type="button"
                onClick={() => setOverBudgetModal({ open: false, strategy: null })}
                className="flex-1 rounded-xl bg-white border border-[#C5E5DF] text-[#183B56] py-3 text-xs font-bold min-h-[44px]"
              >
                Kembali
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
