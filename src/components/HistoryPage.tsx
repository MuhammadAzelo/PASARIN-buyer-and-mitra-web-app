import { BarChart3, Receipt, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { BudgetPeriod, PageId, Transaction } from '../types';
import { formatRupiah } from '../utils/format';

interface HistoryPageProps {
  transactions: Transaction[];
  periodTransactions: Transaction[];
  budgetPeriod: BudgetPeriod;
  onNavigate: (page: PageId) => void;
}

export function HistoryPage({
  transactions,
  periodTransactions,
  budgetPeriod,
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

  const visibleTransactions =
    scope === 'period' ? periodTransactions : transactions;

  const totalSpent = visibleTransactions.reduce(
    (sum, t) => sum + t.totalSpent,
    0
  );
  const totalSaved = visibleTransactions.reduce(
    (sum, t) => sum + t.savedAmount,
    0
  );

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-[#183B56]">
            Riwayat Transaksi
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Menampilkan transaksi sesuai periode anggaran ({budgetPeriod}) atau
            seluruh riwayat.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('savings')}
          className="inline-flex items-center gap-2 rounded-xl bg-white border border-[#C5E5DF] hover:border-[#087E83] px-4 py-2.5 text-xs font-bold text-[#183B56] min-h-[44px]"
        >
          <BarChart3 className="w-4 h-4" aria-hidden="true" />
          Savings
        </button>
      </header>

      {/* Period Filter */}
      <div
        role="tablist"
        aria-label="Filter rentang waktu riwayat"
        className="flex flex-wrap gap-2"
      >
        <button
          type="button"
          role="tab"
          aria-selected={scope === 'period'}
          onClick={() => setScope('period')}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors min-h-[40px] ${
            scope === 'period'
              ? 'bg-[#087E83] text-white border-[#183B56]'
              : 'bg-white text-slate-700 border-[#C5E5DF] hover:border-[#087E83]'
          }`}
        >
          Periode Aktif: {budgetPeriod} ({periodTransactions.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={scope === 'all'}
          onClick={() => setScope('all')}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors min-h-[40px] ${
            scope === 'all'
              ? 'bg-[#087E83] text-white border-[#183B56]'
              : 'bg-white text-slate-700 border-[#C5E5DF] hover:border-[#087E83]'
          }`}
        >
          Semua Transaksi ({transactions.length})
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="rounded-2xl bg-white border border-[#C5E5DF] p-5">
          <p className="text-xs font-semibold text-slate-500">
            Total Pengeluaran
          </p>
          <p className="text-2xl font-extrabold text-[#183B56] mt-1 tabular-nums">
            {formatRupiah(totalSpent)}
          </p>
        </div>
        <div className="rounded-2xl bg-[#087E83] text-white p-5">
          <p className="text-xs font-semibold text-slate-300">Total Dihemat</p>
          <p className="text-2xl font-extrabold text-[#F5B82E] mt-1 tabular-nums">
            +{formatRupiah(totalSaved)}
          </p>
        </div>
      </div>

      {visibleTransactions.length === 0 ? (
        <div className="rounded-3xl bg-white border border-[#C5E5DF] p-8 text-center text-sm text-slate-500">
          Belum ada transaksi pada periode {budgetPeriod}. Pilih "Semua
          Transaksi" atau terapkan strategi baru di Smart Optimizer.
        </div>
      ) : (
        <div className="space-y-3">
          {visibleTransactions.map((trx) => (
            <button
              key={trx.id}
              type="button"
              onClick={() => setSelectedTrx(trx)}
              className="w-full text-left rounded-2xl bg-white border border-[#C5E5DF] hover:border-[#087E83] p-4 sm:p-5 transition-colors flex flex-wrap items-center justify-between gap-4"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#DDF3EF] border border-[#C5E5DF] text-[#183B56]">
                  <Receipt className="w-5 h-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#087E83]">
                    {trx.strategyName}
                  </p>
                  <p className="text-sm font-extrabold text-[#183B56] truncate">
                    {trx.storeSummary}
                  </p>
                  <p className="text-xs text-slate-500">{trx.dateLabel}</p>
                </div>
              </div>

              <div className="text-right shrink-0">
                <p className="text-base font-extrabold text-[#183B56] tabular-nums">
                  {formatRupiah(trx.totalSpent)}
                </p>
                <p className="text-xs font-bold text-[#055A5E] tabular-nums">
                  +{formatRupiah(trx.savedAmount)}
                </p>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Detail Modal */}
      {selectedTrx && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="trx-detail-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <div className="w-full max-w-md rounded-3xl bg-white p-6 space-y-4 shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-[#087E83]">
                  {selectedTrx.id}
                </p>
                <h2
                  id="trx-detail-title"
                  className="text-lg font-extrabold text-[#183B56]"
                >
                  Detail Transaksi
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedTrx(null)}
                aria-label="Tutup detail transaksi"
                className="p-2 rounded-xl hover:bg-[#DDF3EF] text-slate-500"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <div className="rounded-2xl bg-[#DDF3EF] border border-[#C5E5DF] p-4 space-y-1 text-xs">
              <p className="font-bold text-[#183B56]">
                {selectedTrx.strategyName}
              </p>
              <p className="text-slate-600">{selectedTrx.storeSummary}</p>
              <p className="text-slate-500">{selectedTrx.dateLabel}</p>
            </div>

            <ul className="divide-y divide-[#C5E5DF] text-xs">
              {selectedTrx.items.map((item, idx) => (
                <li
                  key={`${item.name}-${idx}`}
                  className="py-2.5 flex items-start justify-between gap-3"
                >
                  <div>
                    <p className="font-bold text-[#183B56]">
                      {item.name} (x{item.quantity})
                    </p>
                    <p className="text-slate-500">{item.storeName}</p>
                  </div>
                  <span className="font-bold text-[#183B56] tabular-nums shrink-0">
                    {formatRupiah(item.subtotal)}
                  </span>
                </li>
              ))}
            </ul>

            <div className="pt-3 border-t border-[#C5E5DF] flex items-center justify-between text-sm font-extrabold">
              <span>Total Belanja</span>
              <span className="tabular-nums">
                {formatRupiah(selectedTrx.totalSpent)}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
