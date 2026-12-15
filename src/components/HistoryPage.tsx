import { BarChart3, CalendarDays, CheckCircle2, Receipt, TrendingUp, Wallet, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { BudgetPeriod, PageId, Transaction } from '../types';
import { formatRupiah } from '../utils/format';

interface HistoryPageProps {
  transactions: Transaction[];
  periodTransactions: Transaction[];
  budgetPeriod: BudgetPeriod;
  checkedItemsCount?: number;
  checkedItemsPreview?: string;
  onFinalizeChecked?: () => void;
  onNavigate: (page: PageId) => void;
}

export function HistoryPage({
  transactions,
  periodTransactions,
  budgetPeriod,
  checkedItemsCount = 0,
  checkedItemsPreview = '',
  onFinalizeChecked,
  onNavigate,
}: HistoryPageProps) {
  const [scope, setScope] = useState<'period' | 'all'>('period');
  const [selectedTrx, setSelectedTrx] = useState<Transaction | null>(null);

  useEffect(() => {
    if (!selectedTrx) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedTrx(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedTrx]);

  const visibleTransactions = scope === 'period' ? periodTransactions : transactions;
  const totalSpent = visibleTransactions.reduce((sum, t) => sum + t.totalSpent, 0);
  const totalSaved = visibleTransactions.reduce((sum, t) => sum + t.savedAmount, 0);

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#526D82]">Jejak belanja</p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#183B56] sm:text-3xl">Riwayat Transaksi</h1>
          <p className="mt-1 max-w-2xl text-xs font-medium text-[#526D82] sm:text-sm">
            Menampilkan transaksi sesuai periode anggaran ({budgetPeriod}) atau seluruh riwayat.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('savings')}
          className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl border border-[#DCEEEB] bg-white px-4 py-2.5 text-xs font-bold text-[#183B56] transition-colors hover:border-[#087E83] hover:text-[#087E83]"
        >
          <BarChart3 className="h-4 w-4" aria-hidden="true" />
          Savings Tracker
        </button>
      </header>

      {checkedItemsCount > 0 && onFinalizeChecked && (
        <section className="flex flex-col gap-3 rounded-2xl border border-[#86EFAC] bg-[#F0FDF4] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#047857] text-white">
              <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-extrabold text-[#14532D]">
                Ada {checkedItemsCount} barang diceklis di Daftar Belanja yang belum masuk riwayat
              </p>
              {checkedItemsPreview && (
                <p className="mt-0.5 text-[11px] font-medium text-[#166534]">{checkedItemsPreview}</p>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={onFinalizeChecked}
            className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-2 rounded-xl bg-[#047857] px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-[#065F46]"
          >
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            Catat Sekarang ({checkedItemsCount} barang)
          </button>
        </section>
      )}

      {/* Scope filter */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div role="tablist" aria-label="Filter rentang waktu riwayat" className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            role="tab"
            aria-selected={scope === 'period'}
            onClick={() => setScope('period')}
            className={`min-h-[38px] shrink-0 rounded-full px-4 py-2 text-xs font-bold transition-colors ${
              scope === 'period'
                ? 'bg-[#087E83] text-white'
                : 'border border-[#DCEEEB] bg-white text-[#526D82] hover:border-[#087E83] hover:text-[#087E83]'
            }`}
          >
            Periode Aktif: {budgetPeriod} ({periodTransactions.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={scope === 'all'}
            onClick={() => setScope('all')}
            className={`min-h-[38px] shrink-0 rounded-full px-4 py-2 text-xs font-bold transition-colors ${
              scope === 'all'
                ? 'bg-[#087E83] text-white'
                : 'border border-[#DCEEEB] bg-white text-[#526D82] hover:border-[#087E83] hover:text-[#087E83]'
            }`}
          >
            Semua Transaksi ({transactions.length})
          </button>
        </div>
        <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#526D82]">
          <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
          {visibleTransactions.length} transaksi ditampilkan
        </p>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <section className="surface-card rounded-2xl p-5">
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs font-bold text-[#526D82]">Total Pengeluaran</p>
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#E6F4F4] text-[#087E83]">
              <Wallet className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-2 text-2xl font-extrabold tabular-nums text-[#183B56] sm:text-3xl">{formatRupiah(totalSpent)}</p>
          <p className="mt-1 text-[11px] text-[#526D82]">Akumulasi dari {visibleTransactions.length} transaksi</p>
        </section>

        <section className="brand-gradient rounded-2xl p-5 text-white shadow-[0_12px_30px_rgba(8,126,131,0.18)]">
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs font-bold text-[#C9E9E6]">Total Dihemat</p>
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-[#FBBF24]">
              <TrendingUp className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-2 text-2xl font-extrabold tabular-nums text-[#FBBF24] sm:text-3xl">+{formatRupiah(totalSaved)}</p>
          <p className="mt-1 text-[11px] text-[#C9E9E6]">Selisih harga dari strategi belanja terbaik</p>
        </section>
      </div>

      {/* Transaction list */}
      {visibleTransactions.length === 0 ? (
        <div className="surface-card rounded-2xl p-10 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E6F4F4] text-[#087E83]">
            <Receipt className="h-6 w-6" aria-hidden="true" />
          </span>
          <p className="mt-3 text-sm font-bold text-[#183B56]">Belum ada transaksi pada periode {budgetPeriod}.</p>
          <p className="mt-1 text-xs text-[#526D82]">Pilih "Semua Transaksi" atau terapkan strategi baru di Smart Optimizer.</p>
          <button
            type="button"
            onClick={() => onNavigate('optimizer')}
            className="mt-4 min-h-[44px] rounded-xl bg-[#087E83] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#06666A]"
          >
            Buka Smart Optimizer
          </button>
        </div>
      ) : (
        <div className="space-y-2.5">
          {visibleTransactions.map((trx) => {
            const itemCount = trx.items.length;
            const totalQty = trx.items.reduce((sum, item) => sum + item.quantity, 0);
            const cleanStrategyName = trx.strategyName
              .replace(/\s*\(\d+\s+barang\)$/i, '')
              .trim();
            return (
              <button
                key={trx.id}
                type="button"
                onClick={() => setSelectedTrx(trx)}
                className="flex w-full flex-col gap-3 rounded-2xl border border-[#DCEEEB] bg-white p-4 text-left shadow-[0_2px_8px_rgba(24,59,86,0.04)] transition-colors hover:border-[#087E83] hover:bg-[#FAFDFC] sm:flex-row sm:items-center sm:justify-between sm:p-5"
              >
                <div className="flex min-w-0 items-center gap-3.5">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E6F4F4] text-[#087E83]">
                    <Receipt className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold text-[#087E83]">
                      {cleanStrategyName} ({itemCount} barang)
                    </p>
                    <p className="truncate text-sm font-extrabold text-[#183B56]">{trx.storeSummary}</p>
                    <p className="text-[11px] text-[#526D82]">
                      {trx.dateLabel}
                      {totalQty > itemCount ? ` · Total ${totalQty} pcs` : ''}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center justify-between gap-4 border-t border-[#F0F7F6] pt-3 sm:border-0 sm:pt-0">
                  <div className="text-left sm:text-right">
                    <p className="text-[10px] font-semibold uppercase tracking-wide text-[#8AA0B2]">Total belanja</p>
                    <p className="text-base font-extrabold tabular-nums text-[#183B56]">{formatRupiah(trx.totalSpent)}</p>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#DCFCE7] px-2.5 py-1 text-[10px] font-extrabold tabular-nums text-[#047857]">
                    <TrendingUp className="h-3 w-3" aria-hidden="true" />
                    Hemat {formatRupiah(trx.savedAmount)}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Detail modal */}
      {selectedTrx && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="trx-detail-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#183B56]/45 p-4"
        >
          <div className="max-h-[90vh] w-full max-w-md space-y-4 overflow-y-auto rounded-2xl border border-[#DCEEEB] bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold text-[#087E83]">{selectedTrx.id}</p>
                <h2 id="trx-detail-title" className="text-lg font-extrabold text-[#183B56]">Detail Transaksi</h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedTrx(null)}
                aria-label="Tutup detail transaksi"
                className="flex h-10 w-10 items-center justify-center rounded-xl text-[#526D82] hover:bg-[#F4FAF9]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-1 rounded-xl border border-[#DCEEEB] bg-[#F4FAF9] p-4 text-xs">
              <p className="font-bold text-[#183B56]">
                {selectedTrx.strategyName.replace(/\s*\(\d+\s+barang\)$/i, '').trim()} ({selectedTrx.items.length} barang)
              </p>
              <p className="text-[#526D82]">{selectedTrx.storeSummary}</p>
              <p className="text-[#8AA0B2]">{selectedTrx.dateLabel}</p>
            </div>

            <ul className="divide-y divide-[#DCEEEB] text-xs">
              {selectedTrx.items.map((item, idx) => (
                <li key={`${item.name}-${idx}`} className="flex items-start justify-between gap-3 py-2.5">
                  <div className="min-w-0">
                    <p className="font-bold text-[#183B56]">{item.name} (x{item.quantity})</p>
                    <p className="text-[#526D82]">{item.storeName}</p>
                  </div>
                  <span className="shrink-0 font-bold tabular-nums text-[#183B56]">{formatRupiah(item.subtotal)}</span>
                </li>
              ))}
            </ul>

            <div className="flex items-center justify-between border-t border-[#DCEEEB] pt-3 text-sm font-extrabold">
              <span className="text-[#183B56]">Total Belanja</span>
              <span className="tabular-nums text-[#087E83]">{formatRupiah(selectedTrx.totalSpent)}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
