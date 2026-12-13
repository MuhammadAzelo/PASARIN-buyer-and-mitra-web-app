import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  PiggyBank,
  Receipt,
  ShieldCheck,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { useState } from 'react';
import type { BudgetConfig, PageId, Transaction, WeeklySavingPoint } from '../types';
import { formatRupiah } from '../utils/format';

interface SavingsPageProps {
  budget: BudgetConfig;
  currentSpent: number;
  weeklySavings: WeeklySavingPoint[];
  transactions: Transaction[];
  onNavigate: (page: PageId) => void;
}

export function SavingsPage({ budget, currentSpent, weeklySavings, transactions, onNavigate }: SavingsPageProps) {
  const [selectedWeekIndex, setSelectedWeekIndex] = useState(Math.max(0, weeklySavings.length - 1));

  const totalSaved = transactions.reduce((sum, t) => sum + t.savedAmount, 0);
  const remaining = budget.totalBudget - currentSpent;
  const isOverBudget = remaining < 0;
  const usagePercent = budget.totalBudget > 0 ? Math.round((currentSpent / budget.totalBudget) * 100) : 0;
  const barPercent = Math.min(100, usagePercent);
  const progressColor = isOverBudget ? 'bg-[#D64545]' : usagePercent >= 85 ? 'bg-[#F59E0B]' : 'bg-[#087E83]';
  const maxChartVal = Math.max(...weeklySavings.flatMap((w) => [w.budget, w.spent, w.saved]), 150000);
  const activeWeek = weeklySavings[selectedWeekIndex];

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex items-start gap-3">
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            aria-label="Kembali ke Beranda"
            className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#DCEEEB] bg-white text-[#183B56] hover:bg-[#F4FAF9] md:hidden"
          >
            <ArrowLeft className="h-5 w-5" aria-hidden="true" />
          </button>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#526D82]">Analisis & tabungan</p>
            <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#183B56] sm:text-3xl">Savings Tracker</h1>
            <p className="mt-1 max-w-2xl text-xs font-medium text-[#526D82] sm:text-sm">
              Akumulasi penghematan sesuai periode anggaran aktif ({budget.period}).
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigate('budget')}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#DCEEEB] bg-white px-4 py-2.5 text-xs font-bold text-[#183B56] transition-colors hover:border-[#087E83] hover:text-[#087E83]"
          >
            <Wallet className="h-4 w-4" aria-hidden="true" />
            Atur Budget
          </button>
          <button
            type="button"
            onClick={() => onNavigate('optimizer')}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#087E83] px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#06666A]"
          >
            Buka Optimizer
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </header>

      {/* KPI cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <section className="surface-card rounded-2xl p-5">
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs font-bold text-[#526D82]">Total Budget</p>
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#E6F4F4] text-[#087E83]">
              <Wallet className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-2 text-2xl font-extrabold tabular-nums text-[#183B56]">{formatRupiah(budget.totalBudget)}</p>
          <div className="mt-3 flex items-center justify-between text-[10px] font-semibold text-[#526D82]">
            <span>Terpakai</span>
            <span className="tabular-nums">{usagePercent}%</span>
          </div>
          <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-[#EEF9F7]">
            <div className={`h-full rounded-full ${progressColor}`} style={{ width: `${barPercent}%` }} />
          </div>
        </section>

        <section className="surface-card rounded-2xl p-5">
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs font-bold text-[#526D82]">Total Pengeluaran</p>
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#F4FAF9] text-[#526D82]">
              <Receipt className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
          <p className={`mt-2 text-2xl font-extrabold tabular-nums ${isOverBudget ? 'text-[#D64545]' : 'text-[#183B56]'}`}>
            {formatRupiah(currentSpent)}
          </p>
          <p className={`mt-3 text-[11px] font-semibold tabular-nums ${isOverBudget ? 'text-[#D64545]' : 'text-[#047857]'}`}>
            {isOverBudget ? `Kelebihan ${formatRupiah(Math.abs(remaining))}` : `Sisa ${formatRupiah(remaining)}`}
          </p>
        </section>

        <section className="brand-gradient rounded-2xl p-5 text-white shadow-[0_12px_30px_rgba(8,126,131,0.18)] sm:col-span-2 lg:col-span-1">
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs font-bold text-[#C9E9E6]">Total Dihemat</p>
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-[#FBBF24]">
              <PiggyBank className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-2 text-2xl font-extrabold tabular-nums text-[#FBBF24]">+{formatRupiah(totalSaved)}</p>
          <p className="mt-3 inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-bold text-[#E6FFFA]">
            <CalendarDays className="h-3 w-3" aria-hidden="true" />
            Periode {budget.period}
          </p>
        </section>
      </div>

      {/* Financial health */}
      <section
        aria-label="Kontrol kesehatan keuangan"
        className={`rounded-2xl border bg-white p-5 shadow-[0_2px_8px_rgba(24,59,86,0.04)] sm:p-6 ${
          isOverBudget ? 'border-[#FECACA]' : 'border-[#BBF7D0]'
        }`}
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <span
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                isOverBudget ? 'bg-[#FEF2F2] text-[#D64545]' : 'bg-[#F0FDF4] text-[#047857]'
              }`}
            >
              {isOverBudget ? <AlertTriangle className="h-5 w-5" aria-hidden="true" /> : <ShieldCheck className="h-5 w-5" aria-hidden="true" />}
            </span>
            <div>
              <p className={`text-[10px] font-extrabold uppercase tracking-wider ${isOverBudget ? 'text-[#D64545]' : 'text-[#047857]'}`}>
                Kontrol Kesehatan Keuangan
              </p>
              <h2 className="mt-1 text-base font-extrabold text-[#183B56] sm:text-lg">
                {isOverBudget ? 'Peringatan: Budget Melebihi Batas' : 'Aman: Keuangan Terkendali'}
              </h2>
              <p className="mt-1 max-w-2xl text-xs leading-relaxed text-[#526D82] sm:text-sm">
                {isOverBudget
                  ? 'Maaf, budget Anda melampaui batas. Silakan atur ulang budget agar pengeluaran kembali aman.'
                  : 'Budget Anda tidak melampaui batas. Keuangan dalam kondisi aman, Anda bisa melanjutkan perencanaan belanja.'}
              </p>
            </div>
          </div>

          <span
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-extrabold ${
              isOverBudget ? 'bg-[#FEF2F2] text-[#D64545]' : 'bg-[#DCFCE7] text-[#047857]'
            }`}
          >
            {isOverBudget ? <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" /> : <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />}
            {isOverBudget ? 'Melebihi Anggaran' : 'Aman'}
          </span>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 rounded-xl border border-[#DCEEEB] bg-[#F4FAF9] p-4 sm:grid-cols-3">
          <div>
            <p className="text-[10px] font-semibold text-[#526D82]">Total Budget</p>
            <p className="mt-0.5 text-sm font-extrabold tabular-nums text-[#183B56]">{formatRupiah(budget.totalBudget)}</p>
          </div>
          <div>
            <p className="text-[10px] font-semibold text-[#526D82]">Total Pengeluaran</p>
            <p className={`mt-0.5 text-sm font-extrabold tabular-nums ${isOverBudget ? 'text-[#D64545]' : 'text-[#183B56]'}`}>
              {formatRupiah(currentSpent)}
            </p>
          </div>
          <div>
            <p className="text-[10px] font-semibold text-[#526D82]">{isOverBudget ? 'Kelebihan' : 'Sisa Budget'}</p>
            <p className={`mt-0.5 text-sm font-extrabold tabular-nums ${isOverBudget ? 'text-[#D64545]' : 'text-[#047857]'}`}>
              {isOverBudget ? formatRupiah(Math.abs(remaining)) : formatRupiah(remaining)}
            </p>
          </div>
        </div>

        <div className="mt-4 space-y-1.5">
          <div className="flex items-center justify-between text-[11px] font-semibold text-[#526D82]">
            <span>Penggunaan budget</span>
            <span className="tabular-nums">{usagePercent}%</span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#EEF9F7]">
            <div className={`h-full rounded-full transition-all ${progressColor}`} style={{ width: `${barPercent}%` }} />
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {isOverBudget ? (
            <button
              type="button"
              onClick={() => onNavigate('budget')}
              className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#D64545] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#B91C1C]"
            >
              Atur Ulang Budget
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onNavigate('shopping-list')}
              className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#087E83] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#06666A]"
            >
              Lanjut Belanja
            </button>
          )}
          <button
            type="button"
            onClick={() => onNavigate('optimizer')}
            className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-[#DCEEEB] bg-white px-4 py-2.5 text-xs font-bold text-[#183B56] hover:border-[#087E83] hover:text-[#087E83]"
          >
            Buka Optimizer
          </button>
        </div>
      </section>

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
        {/* Weekly chart */}
        <section className="surface-card rounded-2xl p-5 sm:p-6 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-extrabold text-[#183B56]">Grafik Keuangan Mingguan</h2>
              <p className="mt-0.5 text-xs text-[#526D82]">Klik satu minggu untuk melihat rincian.</p>
            </div>
            <div className="flex items-center gap-3 text-[10px] font-semibold text-[#526D82]">
              <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-sm bg-[#E2E8F0]" /> Budget</span>
              <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-sm bg-[#087E83]" /> Keluar</span>
              <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-sm bg-[#F59E0B]" /> Hemat</span>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-4 gap-2 sm:gap-3">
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
                  aria-pressed={isSelected}
                  className={`flex flex-col items-center gap-2 rounded-xl border p-2.5 transition-colors sm:p-3 ${
                    isSelected ? 'border-[#087E83] bg-[#F4FAF9]' : 'border-transparent hover:bg-[#F4FAF9]'
                  }`}
                >
                  <div className="flex h-36 items-end gap-1 sm:gap-1.5">
                    <div className="w-2.5 rounded-t bg-[#E2E8F0] sm:w-3" style={{ height: `${hBudget}px` }} />
                    <div className="w-2.5 rounded-t bg-[#087E83] sm:w-3" style={{ height: `${hSpent}px` }} />
                    <div className="w-2.5 rounded-t bg-[#F59E0B] sm:w-3" style={{ height: `${hSaved}px` }} />
                  </div>
                  <span className="text-[11px] font-bold text-[#183B56]">{point.week}</span>
                </button>
              );
            })}
          </div>

          {activeWeek && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#DCEEEB] bg-[#F4FAF9] px-4 py-3 text-xs font-semibold text-[#183B56]">
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays className="h-3.5 w-3.5 text-[#087E83]" aria-hidden="true" />
                Detail {activeWeek.week}
              </span>
              <span className="tabular-nums text-[#526D82]">
                Keluar <strong className="text-[#183B56]">{formatRupiah(activeWeek.spent)}</strong>
                <span className="mx-1.5 text-[#C5D6E1]">·</span>
                Hemat <strong className="text-[#047857]">{formatRupiah(activeWeek.saved)}</strong>
              </span>
            </div>
          )}
        </section>

        {/* Savings history */}
        <section className="surface-card rounded-2xl p-5 sm:p-6 lg:col-span-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-extrabold text-[#183B56]">Riwayat Penghematan</h2>
            <span className="text-[10px] font-bold uppercase tracking-wide text-[#526D82]">{budget.period}</span>
          </div>
          {transactions.length === 0 ? (
            <div className="mt-4 rounded-xl border border-dashed border-[#DCEEEB] bg-[#F4FAF9] p-6 text-center">
              <TrendingUp className="mx-auto h-6 w-6 text-[#8AA0B2]" aria-hidden="true" />
              <p className="mt-2 text-xs font-semibold text-[#526D82]">Belum ada penghematan pada periode {budget.period}.</p>
            </div>
          ) : (
            <ul className="mt-4 space-y-2.5">
              {transactions.map((trx) => (
                <li key={trx.id} className="flex items-center justify-between gap-3 rounded-xl border border-[#DCEEEB] bg-[#F4FAF9] p-3.5">
                  <div className="min-w-0">
                    <p className="truncate text-xs font-extrabold text-[#183B56]">{trx.strategyName}</p>
                    <p className="truncate text-[11px] text-[#526D82]">{trx.dateLabel}</p>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#DCFCE7] px-2.5 py-1 text-[10px] font-extrabold tabular-nums text-[#047857]">
                    <TrendingUp className="h-3 w-3" aria-hidden="true" />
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
