import { ArrowRight, CheckCheck, CheckCircle2, Minus, Plus, RotateCcw, Sparkles, Trash2, Wallet, X } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { QUICK_ADD_PRESETS } from '../data/initialData';
import type {
  BudgetConfig,
  PageId,
  Priority,
  ShoppingItem,
  Store,
  StrategyResult,
  UnitType,
} from '../types';
import { formatNormalizedUnitPrice, formatRupiah } from '../utils/format';
import { computeStrategies, getCheapestStoreForItem } from '../utils/optimizer';

interface ShoppingListPageProps {
  items: ShoppingItem[];
  stores: Store[];
  budget: BudgetConfig;
  bestStrategy: StrategyResult | null;
  activeStrategy: StrategyResult | null;
  checklistCompleted: boolean;
  onlyUnchecked: boolean;
  includeTransport: boolean;
  onToggleCheck: (id: string) => void;
  onCheckAll: () => void;
  onFinalizeChecked: () => void;
  onUpdateQty: (id: string, delta: number) => void;
  onCyclePriority: (id: string) => void;
  onRemoveItem: (id: string) => void;
  onAddItem: (payload: {
    name: string;
    category: string;
    priority: Priority;
    unitSize: number;
    unitLabel: UnitType;
    prices: Record<string, number>;
  }) => void;
  onNavigate: (page: PageId) => void;
}

const FILTERS: Array<'Semua' | Priority> = ['Semua', 'Utama', 'Penting', 'Tambahan'];

const PRIORITY_STYLE: Record<Priority, string> = {
  Utama: 'bg-[#087E83] text-white',
  Penting: 'bg-[#FEF3C7] text-[#D97706]',
  Tambahan: 'bg-[#E2E8F0] text-[#475569]',
};

export function ShoppingListPage({
  items,
  stores,
  budget,
  bestStrategy,
  activeStrategy,
  checklistCompleted,
  onlyUnchecked,
  includeTransport,
  onToggleCheck,
  onCheckAll,
  onFinalizeChecked,
  onUpdateQty,
  onCyclePriority,
  onRemoveItem,
  onAddItem,
  onNavigate,
}: ShoppingListPageProps) {
  const [filter, setFilter] = useState<'Semua' | Priority>('Semua');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [manualName, setManualName] = useState('');
  const [manualPrice, setManualPrice] = useState(15000);
  const [manualPriority, setManualPriority] = useState<Priority>('Penting');
  const [manualUnitSize, setManualUnitSize] = useState(1);
  const [manualUnitLabel, setManualUnitLabel] = useState<UnitType>('L');
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (!isModalOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsModalOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isModalOpen]);

  const checkedItems = items.filter((i) => i.checked);
  const checkedCount = checkedItems.length;
  const uncheckedCount = items.length - checkedCount;
  const checkedPlan =
    checkedCount > 0
      ? computeStrategies(checkedItems, stores, budget, includeTransport)[0] ?? null
      : null;
  const checkedSubtotal =
    checkedPlan?.grandTotal ??
    checkedItems.reduce((sum, item) => {
      const cheapest = getCheapestStoreForItem(item, stores);
      return sum + cheapest.price * item.quantity;
    }, 0);
  const filteredItems = filter === 'Semua' ? items : items.filter((i) => i.priority === filter);

  const estimatedBest = activeStrategy?.grandTotal ?? bestStrategy?.grandTotal ?? 0;
  const summaryLabel = activeStrategy
    ? 'Total rencana aktif'
    : checklistCompleted
      ? 'Total belanja selesai'
      : 'Estimasi total terbaik';
  const remaining = budget.totalBudget - estimatedBest;
  const usagePercent =
    budget.totalBudget > 0 ? Math.min(100, Math.round((estimatedBest / budget.totalBudget) * 100)) : 0;

  const handleManualAdd = (e: FormEvent) => {
    e.preventDefault();
    if (!manualName.trim()) {
      setFormError('Nama barang tidak boleh kosong.');
      return;
    }
    const base = Math.max(1000, manualPrice || 10000);
    const prices: Record<string, number> = {};
    const multipliers = [1, 1.08, 0.95, 1.03, 0.97, 1.05];
    stores.forEach((store, idx) => {
      prices[store.id] = Math.round((base * (multipliers[idx % multipliers.length])) / 500) * 500;
    });
    if (Object.keys(prices).length === 0) prices['estimasi'] = base;
    onAddItem({
      name: manualName,
      category: 'Kebutuhan Harian',
      priority: manualPriority,
      unitSize: Math.max(0.1, manualUnitSize || 1),
      unitLabel: manualUnitLabel,
      prices,
    });
    setManualName('');
    setManualPrice(15000);
    setManualUnitSize(1);
    setManualUnitLabel('L');
    setFormError('');
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-5">
      {/* Page header */}
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#526D82]">Rencana belanja</p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#183B56] sm:text-3xl">Daftar Belanja Pintar</h1>
          <p className="mt-1 text-xs font-medium text-[#526D82] sm:text-sm">
            {checkedCount} dari {items.length} barang selesai diceklis
            {items.length > 0 && !checklistCompleted
              ? ' · catat 1 atau beberapa barang ke riwayat, atau ceklis semua untuk langsung selesai.'
              : '.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {checkedCount > 0 && !checklistCompleted && (
            <button
              type="button"
              onClick={onFinalizeChecked}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#047857] px-4 py-2.5 text-xs font-bold text-white shadow-[0_6px_16px_rgba(4,120,87,0.22)] transition-colors hover:bg-[#065F46]"
            >
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              Catat ke Riwayat ({checkedCount})
            </button>
          )}
          <button
            type="button"
            onClick={onCheckAll}
            disabled={items.length === 0}
            title={
              checklistCompleted
                ? 'Batalkan ceklis semua barang'
                : 'Tandai semua barang sudah dibeli dan selesaikan belanja'
            }
            className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
              checklistCompleted
                ? 'border-[#DCEEEB] bg-white text-[#526D82] hover:border-[#087E83] hover:text-[#087E83]'
                : 'border-[#087E83] bg-[#E6F4F4] text-[#087E83] hover:bg-[#DDF3EF]'
            }`}
          >
            {checklistCompleted ? (
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
            ) : (
              <CheckCheck className="h-4 w-4" aria-hidden="true" />
            )}
            {checklistCompleted ? 'Batal Ceklis' : 'Ceklis Semua'}
          </button>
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
            onClick={() => setIsModalOpen(true)}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#087E83] px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#06666A]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Tambah Barang
          </button>
        </div>
      </header>

      {checkedCount > 0 && !checklistCompleted && (
        <section className="flex flex-col gap-3 rounded-2xl border border-[#86EFAC] bg-[#F0FDF4] p-4 shadow-[0_6px_18px_rgba(4,120,87,0.08)] sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#047857] text-white">
              <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-extrabold text-[#14532D]">
                {checkedCount} barang sudah diceklis · Subtotal {formatRupiah(checkedSubtotal)}
              </p>
              <p className="mt-0.5 text-[11px] font-medium leading-snug text-[#166534]">
                Langsung catat ke Riwayat Belanja tanpa menunggu semua barang diceklis.
                {uncheckedCount > 0
                  ? ` Sisa ${uncheckedCount} barang tetap aman tersimpan di Daftar Belanja.`
                  : ''}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onFinalizeChecked}
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl bg-[#047857] px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#065F46]"
          >
            Catat {checkedCount} Barang ke Riwayat
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </section>
      )}

      {checklistCompleted ? (
        <section className="flex flex-col gap-3 rounded-2xl border border-[#BBF7D0] bg-[#F0FDF4] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#DCFCE7] text-[#15803D]">
              <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-extrabold text-[#14532D]">Belanja selesai</p>
              <p className="mt-0.5 text-[11px] font-medium leading-snug text-[#15803D]">
                Semua barang sudah diceklis dan transaksinya sudah tercatat di riwayat.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('history')}
            className="inline-flex min-h-[40px] shrink-0 items-center justify-center gap-2 rounded-xl border border-[#15803D] bg-white px-3.5 py-2 text-xs font-bold text-[#15803D] transition-colors hover:bg-[#DCFCE7]"
          >
            Lihat Riwayat
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </section>
      ) : activeStrategy ? (
        <section className="rounded-2xl border border-[#B9E6DD] bg-[#EEF9F7] p-4 sm:p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#087E83] text-white">
                <Sparkles className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#087E83]">Rencana aktif</p>
                <p className="mt-0.5 text-sm font-extrabold text-[#183B56]">{activeStrategy.title}</p>
                <p className="mt-0.5 text-[11px] font-medium text-[#526D82]">
                  {activeStrategy.storesUsed.map((s) => s.shortName).join(' + ')} · Estimasi{' '}
                  <span className="font-bold tabular-nums text-[#183B56]">{formatRupiah(activeStrategy.grandTotal)}</span> · Hemat{' '}
                  <span className="font-bold tabular-nums text-[#15803D]">{formatRupiah(activeStrategy.estimatedSavings)}</span>
                </p>
                <p className="mt-1 text-[11px] leading-snug text-[#526D82]">
                  Ceklis barang saat dibeli. Anda bisa mencatat 1 atau beberapa barang ke riwayat kapan saja, atau ceklis semua agar langsung selesai otomatis.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('optimizer')}
              className="inline-flex min-h-[40px] shrink-0 items-center justify-center gap-2 rounded-xl border border-[#087E83] bg-white px-3.5 py-2 text-xs font-bold text-[#087E83] transition-colors hover:bg-[#E6F4F4]"
            >
              Ubah Rencana
            </button>
          </div>
        </section>
      ) : null}

      {/* Sticky summary bar */}
      <section className="sticky top-16 z-20 rounded-2xl border border-[#DCEEEB] bg-white/95 p-4 shadow-[0_6px_20px_rgba(24,59,86,0.06)] backdrop-blur sm:p-5 md:static md:z-auto">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E6F4F4] text-[#087E83]">
              <Sparkles className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-[11px] font-semibold text-[#526D82]">
                {summaryLabel}
                {!checklistCompleted && onlyUnchecked && checkedCount > 0
                  ? ` · ${items.length - checkedCount} belum dibeli`
                  : ''}
              </p>
              <p className="text-xl font-extrabold tabular-nums text-[#183B56] sm:text-2xl">{formatRupiah(estimatedBest)}</p>
            </div>
          </div>

          <div className="flex flex-1 flex-col gap-2 sm:max-w-xs sm:items-end">
            <div className="flex items-center justify-between gap-4 sm:justify-end">
              <span className="text-[11px] font-semibold text-[#526D82]">Budget {formatRupiah(budget.totalBudget)}</span>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-extrabold tabular-nums ${
                  remaining < 0 ? 'bg-[#FEF2F2] text-[#D64545]' : 'bg-[#DCFCE7] text-[#047857]'
                }`}
              >
                {remaining >= 0 ? `Sisa ${formatRupiah(remaining)}` : `Kurang ${formatRupiah(Math.abs(remaining))}`}
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-[#EEF9F7]">
              <div
                className={`h-full rounded-full transition-all ${remaining < 0 ? 'bg-[#D64545]' : 'bg-[#087E83]'}`}
                style={{ width: `${usagePercent}%` }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Filters + add */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div role="tablist" aria-label="Filter prioritas belanja" className="no-scrollbar flex overflow-x-auto pb-1">
          <div className="flex gap-2">
            {FILTERS.map((f) => (
              <button
                key={f}
                type="button"
                role="tab"
                aria-selected={filter === f}
                onClick={() => setFilter(f)}
                className={`min-h-[38px] shrink-0 rounded-full px-4 py-2 text-xs font-bold transition-colors ${
                  filter === f
                    ? 'bg-[#087E83] text-white shadow-[0_4px_12px_rgba(8,126,131,0.2)]'
                    : 'border border-[#DCEEEB] bg-white text-[#526D82] hover:border-[#087E83] hover:text-[#087E83]'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl border border-[#087E83] bg-white px-4 py-2.5 text-xs font-bold text-[#087E83] transition-colors hover:bg-[#E6F4F4]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Tambah Barang Kebutuhan
        </button>
      </div>

      {/* Item list */}
      {filteredItems.length === 0 ? (
        <div className="surface-card rounded-2xl p-10 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E6F4F4] text-[#087E83]">
            <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
          </span>
          <p className="mt-3 text-sm font-bold text-[#183B56]">
            {items.length === 0
              ? checklistCompleted
                ? 'Daftar belanja sudah bersih dan selesai.'
                : 'Daftar belanja masih kosong.'
              : 'Tidak ada barang pada kategori ini.'}
          </p>
          <p className="mt-1 text-xs text-[#526D82]">
            {items.length === 0
              ? checklistCompleted
                ? 'Belanjaan sebelumnya sudah dicatat di Riwayat Belanja. Siap untuk rencana belanja berikutnya.'
                : 'Pilih barang dari Atur Budget atau tambahkan barang baru ke daftar.'
              : 'Tambahkan barang kebutuhan atau ubah filter ke Semua.'}
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {items.length === 0 && (
              <button
                type="button"
                onClick={() => onNavigate('budget')}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#087E83] bg-white px-4 py-2.5 text-xs font-bold text-[#087E83] hover:bg-[#E6F4F4]"
              >
                <Wallet className="h-4 w-4" aria-hidden="true" /> Mulai Rencana di Atur Budget
              </button>
            )}
            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#087E83] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#06666A]"
            >
              <Plus className="h-4 w-4" aria-hidden="true" /> Tambah Barang
            </button>
          </div>
        </div>
      ) : (
        <ul className="space-y-2.5">
          {filteredItems.map((item) => {
            const cheapest = getCheapestStoreForItem(item, stores);
            const lineSubtotal = cheapest.price * item.quantity;
            const unitText = formatNormalizedUnitPrice(cheapest.price, item.unitSize, item.unitLabel);
            return (
              <li
                key={item.id}
                className={`rounded-2xl border bg-white p-4 transition-colors ${
                  item.checked ? 'border-[#DCEEEB] bg-[#FAFDFC]' : 'border-[#DCEEEB] hover:border-[#B9DED9]'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex min-w-0 flex-1 items-start gap-3">
                    <input
                      type="checkbox"
                      checked={item.checked}
                      onChange={() => onToggleCheck(item.id)}
                      aria-label={`Ceklis ${item.name}`}
                      className="mt-0.5 h-6 w-6 shrink-0 rounded-md border-[#C5D6E1] accent-[#087E83]"
                    />
                    <div className="min-w-0 space-y-1.5">
                      <p
                        className={`text-sm font-extrabold leading-snug ${
                          item.checked ? 'text-[#8AA0B2] line-through' : 'text-[#183B56]'
                        }`}
                      >
                        {item.name}
                      </p>
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onCyclePriority(item.id)}
                          title="Klik untuk ubah prioritas"
                          className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${PRIORITY_STYLE[item.priority]}`}
                        >
                          {item.priority}
                        </button>
                        <span className="text-[11px] font-medium text-[#526D82]">
                          {formatRupiah(cheapest.price)} <span className="text-[#8AA0B2]">·</span>{' '}
                          <span className="tabular-nums">{unitText}</span>
                        </span>
                      </div>
                      <p className="text-[11px] font-medium text-[#8AA0B2]">
                        Termurah di <span className="font-bold text-[#526D82]">{cheapest.store.shortName}</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex w-full items-center justify-between gap-2 sm:w-auto sm:justify-end">
                    <div className="mr-auto text-left sm:mr-3 sm:text-right">
                      <p className="text-[10px] font-semibold uppercase tracking-wide text-[#8AA0B2]">Subtotal</p>
                      <p className="text-sm font-extrabold tabular-nums text-[#183B56]">{formatRupiah(lineSubtotal)}</p>
                    </div>
                    <div className="flex items-center rounded-xl border border-[#DCEEEB] bg-[#F4FAF9]">
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.id, -1)}
                        aria-label={`Kurangi jumlah ${item.name}`}
                        className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-l-xl text-[#183B56] hover:bg-white"
                      >
                        <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <span className="min-w-[30px] px-1 text-center text-xs font-extrabold tabular-nums text-[#183B56]">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.id, 1)}
                        aria-label={`Tambah jumlah ${item.name}`}
                        className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-r-xl text-[#183B56] hover:bg-white"
                      >
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemoveItem(item.id)}
                      aria-label={`Hapus ${item.name}`}
                      className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border border-[#DCEEEB] text-[#526D82] transition-colors hover:border-[#FCA5A5] hover:bg-[#FEF2F2] hover:text-[#D64545]"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {/* Continue CTA */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {checkedCount > 0 && !checklistCompleted ? (
          <button
            type="button"
            onClick={onFinalizeChecked}
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#047857] px-5 py-3.5 text-sm font-bold text-white transition-colors hover:bg-[#065F46]"
          >
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            Catat {checkedCount} Barang ke Riwayat
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onNavigate('history')}
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#087E83] px-5 py-3.5 text-sm font-bold text-white transition-colors hover:bg-[#06666A]"
          >
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            Lihat Riwayat Belanja
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
        <button
          type="button"
          onClick={() => onNavigate('optimizer')}
          className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[#DCEEEB] bg-white px-5 py-3.5 text-sm font-bold text-[#183B56] transition-colors hover:border-[#087E83] hover:text-[#087E83]"
        >
          <Sparkles className="h-4 w-4 text-[#087E83]" aria-hidden="true" />
          Buka Smart Optimizer
        </button>
      </div>

      {/* Add item modal */}
      {isModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-item-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#183B56]/45 p-4"
        >
          <div className="max-h-[90vh] w-full max-w-lg space-y-5 overflow-y-auto rounded-2xl border border-[#DCEEEB] bg-white p-5 shadow-2xl sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 id="add-item-title" className="text-lg font-extrabold text-[#183B56]">Tambah ke Daftar Belanja</h2>
                <p className="mt-0.5 text-xs text-[#526D82]">Pilih kebutuhan cepat atau isi manual.</p>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                aria-label="Tutup dialog"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#DCEEEB] text-[#526D82] hover:bg-[#F4FAF9]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-2">
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#526D82]">Pilihan cepat kebutuhan harian</p>
              <div className="space-y-2">
                {QUICK_ADD_PRESETS.map((preset) => {
                  const minPrice = Math.min(...Object.values(preset.prices));
                  return (
                    <div
                      key={preset.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-[#DCEEEB] bg-[#F4FAF9] p-3"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-[#183B56]">{preset.name}</p>
                        <p className="text-[11px] text-[#526D82]">
                          <span className="tabular-nums">{formatRupiah(minPrice)}</span> · {preset.priority}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          onAddItem(preset);
                          setIsModalOpen(false);
                        }}
                        className="shrink-0 rounded-lg bg-[#087E83] px-3 py-2 text-[11px] font-bold text-white hover:bg-[#06666A]"
                      >
                        + Tambah
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            <form onSubmit={handleManualAdd} className="space-y-3 border-t border-[#DCEEEB] pt-4">
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#526D82]">Atau tambah manual</p>

              {formError && <p className="text-xs font-semibold text-[#D64545]">{formError}</p>}

              <div>
                <label htmlFor="manual-name" className="mb-1 block text-xs font-bold text-[#183B56]">Nama Barang</label>
                <input
                  id="manual-name"
                  type="text"
                  value={manualName}
                  onChange={(e) => setManualName(e.target.value)}
                  placeholder="Contoh: Susu UHT 1L"
                  className="w-full rounded-xl border border-[#DCEEEB] bg-[#F4FAF9] px-3.5 py-2.5 text-sm text-[#183B56] focus:border-[#087E83] focus:bg-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="manual-price" className="mb-1 block text-xs font-bold text-[#183B56]">Est. Harga (Rp)</label>
                  <input
                    id="manual-price"
                    type="number"
                    min={500}
                    step={500}
                    value={manualPrice}
                    onChange={(e) => setManualPrice(Number(e.target.value))}
                    className="w-full rounded-xl border border-[#DCEEEB] bg-[#F4FAF9] px-3.5 py-2.5 text-sm tabular-nums text-[#183B56] focus:border-[#087E83] focus:bg-white"
                  />
                </div>
                <div>
                  <label htmlFor="manual-priority" className="mb-1 block text-xs font-bold text-[#183B56]">Prioritas</label>
                  <select
                    id="manual-priority"
                    value={manualPriority}
                    onChange={(e) => setManualPriority(e.target.value as Priority)}
                    className="w-full rounded-xl border border-[#DCEEEB] bg-[#F4FAF9] px-3.5 py-2.5 text-sm text-[#183B56] focus:border-[#087E83]"
                  >
                    <option value="Utama">Utama</option>
                    <option value="Penting">Penting</option>
                    <option value="Tambahan">Tambahan</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="manual-unit-size" className="mb-1 block text-xs font-bold text-[#183B56]">Ukuran Kemasan</label>
                  <input
                    id="manual-unit-size"
                    type="number"
                    min={0.1}
                    step="any"
                    value={manualUnitSize}
                    onChange={(e) => setManualUnitSize(Number(e.target.value))}
                    className="w-full rounded-xl border border-[#DCEEEB] bg-[#F4FAF9] px-3.5 py-2.5 text-sm tabular-nums text-[#183B56] focus:border-[#087E83] focus:bg-white"
                  />
                </div>
                <div>
                  <label htmlFor="manual-unit-label" className="mb-1 block text-xs font-bold text-[#183B56]">Satuan</label>
                  <select
                    id="manual-unit-label"
                    value={manualUnitLabel}
                    onChange={(e) => setManualUnitLabel(e.target.value as UnitType)}
                    className="w-full rounded-xl border border-[#DCEEEB] bg-[#F4FAF9] px-3.5 py-2.5 text-sm text-[#183B56] focus:border-[#087E83]"
                  >
                    <option value="kg">kg</option>
                    <option value="gr">gr</option>
                    <option value="L">L</option>
                    <option value="ml">ml</option>
                    <option value="pcs">pcs</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="min-h-[44px] w-full rounded-xl bg-[#087E83] py-3 text-sm font-bold text-white transition-colors hover:bg-[#06666A]"
              >
                Simpan ke Daftar
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
