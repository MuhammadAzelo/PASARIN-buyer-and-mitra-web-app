import { AlertTriangle, ArrowLeft, CheckCircle2, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import type {
  BudgetConfig,
  PageId,
  Transaction,
  WeeklySavingPoint,
} from '../types';
import { formatRupiah } from '../utils/format';

interface SavingsPageProps {
  budget: BudgetConfig;
  currentSpent: number;
  weeklySavings: WeeklySavingPoint[];
  transactions: Transaction[];
  onNavigate: (page: PageId) => void;
}

export function SavingsPage({
  budget,
  currentSpent,
  weeklySavings,
  transactions,
  onNavigate,
}: SavingsPageProps) {
  const [selectedWeekIndex, setSelectedWeekIndex] = useState(
    Math.max(0, weeklySavings.length - 1)
  );

  const totalSaved = transactions.reduce((sum, t) => sum + t.savedAmount, 0);
  const remaining = budget.totalBudget - currentSpent;
  const isOverBudget = remaining < 0;
  const usagePercent =
    budget.totalBudget > 0
      ? Math.round((currentSpent / budget.totalBudget) * 100)
      : 0;
  const maxChartVal = Math.max(
    ...weeklySavings.flatMap((w) => [w.budget, w.spent, w.saved]),
    150000
  );
  const activeWeek = weeklySavings[selectedWeekIndex];

  return (
    <div className="space-y-6">
      <header className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => onNavigate('dashboard')}
          aria-label="Kembali ke Beranda"
          className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white border border-[#C5E5DF] text-[#183B56] hover:bg-[#DDF3EF]"
        >
          <ArrowLeft className="w-5 h-5" aria-hidden="true" />
        </button>
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-[#183B56]">
            Savings Tracker
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Akumulasi penghematan sesuai periode anggaran aktif ({budget.period}
            ).
          </p>
        </div>
      </header>

      {/* Kontrol Kesehatan Keuangan */}
      <section
        aria-label="Kontrol kesehatan keuangan"
        className={`rounded-3xl border p-5 sm:p-6 space-y-4 ${
          isOverBudget
            ? 'bg-red-50 border-red-200'
            : 'bg-emerald-50 border-emerald-200'
        }`}
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <span
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${
                isOverBudget
                  ? 'bg-red-100 text-red-600'
                  : 'bg-emerald-100 text-emerald-600'
              }`}
            >
              {isOverBudget ? (
                <AlertTriangle className="w-5 h-5" aria-hidden="true" />
              ) : (
                <ShieldCheck className="w-5 h-5" aria-hidden="true" />
              )}
            </span>
            <div className="space-y-1">
              <p
                className={`text-xs font-bold uppercase tracking-wider ${
                  isOverBudget ? 'text-red-700' : 'text-emerald-700'
                }`}
              >
                Kontrol Kesehatan Keuangan
              </p>
              <h2
                className={`text-base sm:text-lg font-extrabold ${
                  isOverBudget ? 'text-red-900' : 'text-emerald-900'
                }`}
              >
                {isOverBudget
                  ? 'Peringatan: Budget Melebihi Batas'
                  : 'Aman: Keuangan Terkendali'}
              </h2>
              <p
                className={`text-xs sm:text-sm leading-relaxed ${
                  isOverBudget ? 'text-red-800' : 'text-emerald-800'
                }`}
              >
                {isOverBudget
                  ? 'Maaf, budget Anda melampaui batas. Silakan atur ulang budget agar pengeluaran kembali aman.'
                  : 'Budget Anda tidak melampaui batas. Keuangan dalam kondisi aman, Anda bisa melanjutkan perencanaan belanja.'}
              </p>
            </div>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-extrabold ${
              isOverBudget
                ? 'bg-red-600 text-white'
                : 'bg-emerald-600 text-white'
            }`}
          >
            {isOverBudget ? (
              <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            {isOverBudget ? 'Melebihi Anggaran' : 'Aman'}
          </span>
        </div>

        <div
          className={`grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-2xl p-4 border ${
            isOverBudget
              ? 'bg-white/70 border-red-200'
              : 'bg-white/70 border-emerald-200'
          }`}
        >
          <div>
            <p className="text-[11px] font-semibold text-slate-500">Total Budget</p>
            <p className="text-sm font-extrabold text-[#183B56] tabular-nums">
              {formatRupiah(budget.totalBudget)}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-semibold text-slate-500">Total Pengeluaran</p>
            <p className={`text-sm font-extrabold tabular-nums ${isOverBudget ? 'text-red-700' : 'text-[#183B56]'}`}>
              {formatRupiah(currentSpent)}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-semibold text-slate-500">
              {isOverBudget ? 'Kelebihan' : 'Sisa Budget'}
            </p>
            <p className={`text-sm font-extrabold tabular-nums ${isOverBudget ? 'text-red-700' : 'text-emerald-700'}`}>
              {isOverBudget ? formatRupiah(Math.abs(remaining)) : formatRupiah(remaining)}
            </p>
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[11px] font-semibold">
            <span className={isOverBudget ? 'text-red-700' : 'text-emerald-700'}>
              Penggunaan budget
            </span>
            <span className={`tabular-nums ${isOverBudget ? 'text-red-700' : 'text-emerald-700'}`}>
              {usagePercent}%
            </span>
          </div>
          <div className={`h-2.5 w-full rounded-full overflow-hidden ${isOverBudget ? 'bg-red-100' : 'bg-emerald-100'}`}>
            <div
              className={`h-full rounded-full transition-all ${isOverBudget ? 'bg-red-500' : 'bg-emerald-500'}`}
              style={{ width: `${Math.min(100, usagePercent)}%` }}
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {isOverBudget ? (
            <button
              type="button"
              onClick={() => onNavigate('budget')}
              className="inline-flex items-center justify-center rounded-xl bg-red-600 hover:bg-red-700 text-white px-4 py-2.5 text-xs font-bold min-h-[44px]"
            >
              Atur Ulang Budget
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onNavigate('shopping-list')}
              className="inline-flex items-center justify-center rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 text-xs font-bold min-h-[44px]"
            >
              Lanjut Belanja
            </button>
          )}
          <button
            type="button"
            onClick={() => onNavigate('optimizer')}
            className={`inline-flex items-center justify-center rounded-xl px-4 py-2.5 text-xs font-bold min-h-[44px] border ${
              isOverBudget
                ? 'bg-white border-red-200 text-red-700 hover:bg-red-50'
                : 'bg-white border-emerald-200 text-emerald-700 hover:bg-emerald-50'
            }`}
          >
            Buka Optimizer
          </button>
        </div>
      </section>

      {/* Hero Savings Card */}
      <section className="rounded-3xl bg-[#087E83] text-white p-6 space-y-4">
        <div>
          <p className="text-xs font-semibold text-slate-300">
            Akumulasi Penghematan (Periode {budget.period})
          </p>
          <p className="text-3xl font-extrabold text-[#F5B82E] mt-1 tabular-nums">
            {formatRupiah(totalSaved)}
          </p>
        </div>

        <div className="grid grid-cols-3 gap-3 pt-3 border-t border-white/15">
          <div>
            <p className="text-[11px] text-slate-300">Budget</p>
            <p className="text-sm font-bold tabular-nums">
              {formatRupiah(budget.totalBudget)}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-slate-300">Keluar</p>
            <p className="text-sm font-bold tabular-nums">
              {formatRupiah(currentSpent)}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-slate-300">Sisa</p>
            <p className={`text-sm font-bold tabular-nums ${remaining < 0 ? 'text-red-300' : 'text-white'}`}>
              {formatRupiah(remaining)}
            </p>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Weekly Chart */}
        <section className="lg:col-span-7 rounded-3xl bg-white border border-[#C5E5DF] p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-extrabold text-[#183B56]">
              Grafik Keuangan Mingguan
            </h2>
            <div className="flex items-center gap-3 text-[11px] font-semibold text-slate-600">
              <span className="flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-sm bg-slate-300" /> Budget
              </span>
              <span className="flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-sm bg-[#087E83]" /> Keluar
              </span>
              <span className="flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-sm bg-[#087E83]" /> Hemat
              </span>
            </div>
          </div>

          <div className="grid grid-cols-4 gap-3 pt-4">
            {weeklySavings.map((point, idx) => {
              const isSelected = idx === selectedWeekIndex;
              const hBudget = Math.max(8, Math.round((point.budget / maxChartVal) * 140));
              const hSpent = Math.max(8, Math.round((point.spent / maxChartVal) * 140));
              const hSaved = Math.max(8, Math.round((point.saved / maxChartVal) * 140));

              return (
                <button
                  key={point.week}
                  type="button"
                  onClick={() => setSelectedWeekIndex(idx)}
                  className={`flex flex-col items-center gap-2 rounded-2xl p-3 border transition-colors ${
                    isSelected
                      ? 'border-[#183B56] bg-[#DDF3EF]'
                      : 'border-transparent hover:bg-[#DDF3EF]'
                  }`}
                >
                  <div className="h-36 flex items-end gap-1.5">
                    <div
                      className="w-3 rounded-t bg-slate-300"
                      style={{ height: `${hBudget}px` }}
                    />
                    <div
                      className="w-3 rounded-t bg-[#087E83]"
                      style={{ height: `${hSpent}px` }}
                    />
                    <div
                      className="w-3 rounded-t bg-[#087E83]"
                      style={{ height: `${hSaved}px` }}
                    />
                  </div>
                  <span className="text-xs font-bold text-[#183B56]">
                    {point.week}
                  </span>
                </button>
              );
            })}
          </div>

          {activeWeek && (
            <div className="rounded-2xl bg-[#DDF3EF] border border-[#C5E5DF] px-4 py-3 text-xs font-bold text-[#183B56] flex flex-wrap justify-between gap-2 tabular-nums">
              <span>Detail {activeWeek.week}:</span>
              <span>
                Keluar {formatRupiah(activeWeek.spent)} | Hemat{' '}
                <strong className="text-[#055A5E]">
                  {formatRupiah(activeWeek.saved)}
                </strong>
              </span>
            </div>
          )}
        </section>

        {/* Savings History */}
        <section className="lg:col-span-5 rounded-3xl bg-white border border-[#C5E5DF] p-6 space-y-3">
          <h2 className="text-base font-extrabold text-[#183B56]">
            Riwayat Penghematan ({budget.period})
          </h2>
          {transactions.length === 0 ? (
            <p className="text-sm text-slate-500">
              Belum ada penghematan tercatat pada periode {budget.period}.
            </p>
          ) : (
            <ul className="space-y-2.5">
              {transactions.map((trx) => (
                <li
                  key={trx.id}
                  className="rounded-2xl bg-[#DDF3EF] border border-[#C5E5DF] p-3.5 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-extrabold text-[#183B56] truncate">
                      {trx.strategyName}
                    </p>
                    <p className="text-[11px] text-slate-500 truncate">
                      {trx.dateLabel}
                    </p>
                  </div>
                  <span className="text-sm font-extrabold text-[#055A5E] tabular-nums shrink-0">
                    +{formatRupiah(trx.savedAmount)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
