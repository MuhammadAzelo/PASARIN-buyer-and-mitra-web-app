import {
  AlertTriangle,
  BarChart3,
  Bell,
  ClipboardList,
  Receipt,
  Scale,
  Sparkles,
  Wallet,
} from 'lucide-react';
import { DAILY_RECOMMENDATIONS } from '../data/initialData';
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <header className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate('profile')}
            aria-label="Buka profil pengguna"
            className="md:hidden flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#087E83] text-white text-sm font-bold"
          >
            {getInitials(user.name)}
          </button>
          <div>
            <p className="text-xs font-semibold text-slate-500">
              Selamat datang,
            </p>
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#183B56]">
              Halo, {firstName}!
            </h1>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('savings')}
          aria-label="Lihat Savings Tracker"
          className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white border border-[#C5E5DF] text-[#183B56] hover:bg-[#DDF3EF] transition-colors"
        >
          <Bell className="w-5 h-5" aria-hidden="true" />
        </button>
      </header>

      {isNearLimit && (
        <div
          role="status"
          className="flex items-center gap-3 rounded-2xl bg-[#E6F4F4] border border-[#F5B82E] px-4 py-3 text-sm text-[#8A5A00]"
        >
          <AlertTriangle
            className="w-5 h-5 shrink-0 text-[#087E83]"
            aria-hidden="true"
          />
          <span>
            Penggunaan budget Anda sudah mencapai{' '}
            <strong className="tabular-nums">{usedPercent}%</strong>. Pertimbangkan
            strategi hemat di Smart Optimizer.
          </span>
        </div>
      )}

      {/* Top Grid: Budget Hero + Optimizer Banner */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Dark Navy Budget Card */}
        <section
          aria-label="Ringkasan Anggaran"
          className="lg:col-span-7 rounded-3xl bg-[#087E83] text-white p-6 space-y-5 shadow-sm"
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-slate-300">
                Anggaran {budget.period} - {budget.category}
              </p>
              <p className="text-3xl font-extrabold mt-1 tabular-nums">
                {formatRupiah(budget.totalBudget)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('budget')}
              className="rounded-xl bg-white/15 hover:bg-white/25 px-4 py-2 text-xs font-bold text-white transition-colors min-h-[40px]"
            >
              Atur
            </button>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="text-slate-300">Penggunaan Budget</span>
              <span className="text-[#F5B82E] tabular-nums">
                {usedPercent}% terpakai
              </span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-white/15 overflow-hidden">
              <div
                className="h-full rounded-full bg-[#F5B82E] transition-all"
                style={{ width: `${usedPercent}%` }}
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 pt-2 border-t border-white/15">
            <div>
              <p className="text-[11px] text-slate-300">Pengeluaran</p>
              <p className="text-sm sm:text-base font-bold mt-0.5 tabular-nums">
                {formatRupiah(currentSpent)}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-slate-300">Sisa Uang</p>
              <p
                className={`text-sm sm:text-base font-bold mt-0.5 tabular-nums ${
                  remaining < 0 ? 'text-red-300' : 'text-white'
                }`}
              >
                {formatRupiah(remaining)}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-slate-300">Est. Hemat</p>
              <p className="text-sm sm:text-base font-bold text-[#F5B82E] mt-0.5 tabular-nums">
                +{formatRupiah(estSavings)}
              </p>
            </div>
          </div>
        </section>

        {/* Right Column: Quick Menu + Optimizer Banner */}
        <div className="lg:col-span-5 flex flex-col gap-5 justify-between">
          {/* Quick Actions */}
          <section
            aria-label="Menu Cepat"
            className="rounded-3xl bg-white border border-[#C5E5DF] p-5"
          >
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-extrabold text-[#183B56]">
                Menu Cepat
              </h2>
              <span className="text-xs font-semibold text-slate-500 tabular-nums">
                {itemCount} barang aktif
              </span>
            </div>
            <div className="grid grid-cols-4 gap-2">
              <button
                type="button"
                onClick={() => onNavigate('budget')}
                className="flex flex-col items-center gap-1.5 rounded-2xl p-2.5 hover:bg-[#DDF3EF] transition-colors min-h-[44px]"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#DDF3EF] border border-[#C5E5DF] text-[#183B56]">
                  <Wallet className="w-4 h-4" aria-hidden="true" />
                </span>
                <span className="text-[11px] font-bold text-[#183B56] text-center">
                  Atur Budget
                </span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('shopping-list')}
                className="flex flex-col items-center gap-1.5 rounded-2xl p-2.5 hover:bg-[#DDF3EF] transition-colors min-h-[44px]"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#DDF3EF] border border-[#C5E5DF] text-[#183B56]">
                  <ClipboardList className="w-4 h-4" aria-hidden="true" />
                </span>
                <span className="text-[11px] font-bold text-[#183B56] text-center">
                  Daftar Belanja
                </span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('price-comparison')}
                className="flex flex-col items-center gap-1.5 rounded-2xl p-2.5 hover:bg-[#DDF3EF] transition-colors min-h-[44px]"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#DDF3EF] border border-[#C5E5DF] text-[#183B56]">
                  <Scale className="w-4 h-4" aria-hidden="true" />
                </span>
                <span className="text-[11px] font-bold text-[#183B56] text-center">
                  Banding Harga
                </span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('savings')}
                className="flex flex-col items-center gap-1.5 rounded-2xl p-2.5 hover:bg-[#DDF3EF] transition-colors min-h-[44px]"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#DDF3EF] border border-[#C5E5DF] text-[#183B56]">
                  <BarChart3 className="w-4 h-4" aria-hidden="true" />
                </span>
                <span className="text-[11px] font-bold text-[#183B56] text-center">
                  Savings
                </span>
              </button>
            </div>
          </section>

          {/* Optimizer Highlight Banner */}
          <button
            type="button"
            onClick={() => onNavigate('optimizer')}
            className="w-full text-left rounded-3xl bg-[#E6F4F4] border border-[#E9D8A6] hover:border-[#087E83] p-5 transition-colors"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="space-y-1">
                <span className="inline-block rounded-lg bg-[#087E83] px-2.5 py-0.5 text-[11px] font-bold text-white">
                  Smart Shopping Optimizer
                </span>
                <p className="text-sm font-extrabold text-[#183B56]">
                  {bestStrategy
                    ? `Rekomendasi terbaik: ${formatRupiah(bestStrategy.grandTotal)} (${
                        user.includeTransportInOptimizer
                          ? 'termasuk transport'
                          : 'tanpa transport'
                      })`
                    : 'Tambahkan barang untuk mulai optimasi'}
                </p>
              </div>
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#087E83] text-white">
                <Sparkles className="w-5 h-5" aria-hidden="true" />
              </span>
            </div>
          </button>
        </div>
      </div>

      {/* Bottom Grid: Daily Recommendations + Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Recommendations */}
        <section
          aria-label="Rekomendasi Kebutuhan Harian"
          className="lg:col-span-7 rounded-3xl bg-white border border-[#C5E5DF] p-5 sm:p-6 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-[#183B56]">
              Rekomendasi Kebutuhan Harian
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('price-comparison')}
              className="text-xs font-bold text-[#087E83] hover:underline min-h-[36px]"
            >
              Bandingkan
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {DAILY_RECOMMENDATIONS.map((rec) => (
              <div
                key={rec.id}
                className="rounded-2xl border border-[#C5E5DF] bg-[#DDF3EF] p-4 flex flex-col justify-between gap-3"
              >
                <div>
                  <span className="inline-block rounded-lg bg-[#E6F4F4] text-[#055A5E] px-2.5 py-0.5 text-[11px] font-bold">
                    {rec.badge}
                  </span>
                  <h3 className="text-sm font-extrabold text-[#183B56] mt-2">
                    {rec.name}
                  </h3>
                  <p className="text-xs text-slate-500">{rec.store}</p>
                </div>

                <div className="flex items-end justify-between gap-2">
                  <div>
                    <p className="text-xs text-slate-400 line-through tabular-nums">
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
                    className="rounded-xl bg-white border border-[#C5E5DF] hover:border-[#183B56] px-3 py-2 text-xs font-bold text-[#183B56] transition-colors min-h-[36px]"
                  >
                    Lihat perbandingan
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Recent Activity */}
        <section
          aria-label="Aktivitas Belanja Terbaru"
          className="lg:col-span-5 rounded-3xl bg-white border border-[#C5E5DF] p-5 sm:p-6 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-[#183B56]">
              Aktivitas Belanja Terbaru
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('history')}
              className="text-xs font-bold text-[#087E83] hover:underline min-h-[36px]"
            >
              Semua
            </button>
          </div>

          {transactions.length === 0 ? (
            <div className="rounded-2xl bg-[#DDF3EF] border border-[#C5E5DF] p-6 text-center text-sm text-slate-500">
              Belum ada aktivitas transaksi tercatat.
            </div>
          ) : (
            <div className="space-y-3">
              {transactions.slice(0, 3).map((trx) => (
                <button
                  key={trx.id}
                  type="button"
                  onClick={() => onNavigate('history')}
                  className="w-full text-left rounded-2xl border border-[#C5E5DF] bg-[#DDF3EF] hover:border-[#183B56] p-4 transition-colors flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white border border-[#C5E5DF] text-[#183B56]">
                      <Receipt className="w-4 h-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#183B56] truncate">
                        {trx.storeSummary}
                      </p>
                      <p className="text-xs text-slate-500 truncate">
                        {trx.dateLabel}
                      </p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-extrabold text-[#183B56] tabular-nums">
                      {formatRupiah(trx.totalSpent)}
                    </p>
                    <p className="text-xs font-bold text-[#055A5E] tabular-nums">
                      Hemat {formatRupiah(trx.savedAmount)}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
