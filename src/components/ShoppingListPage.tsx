import { Minus, Plus, Scale, Trash2, X } from 'lucide-react';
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
import { getCheapestStoreForItem } from '../utils/optimizer';

interface ShoppingListPageProps {
  items: ShoppingItem[];
  stores: Store[];
  budget: BudgetConfig;
  bestStrategy: StrategyResult | null;
  onlyUnchecked: boolean;
  onToggleCheck: (id: string) => void;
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

const FILTERS: Array<'Semua' | Priority> = [
  'Semua',
  'Utama',
  'Penting',
  'Tambahan',
];

const PRIORITY_STYLE: Record<Priority, string> = {
  Utama: 'bg-[#087E83] text-white',
  Penting: 'bg-[#FFF8E7] text-[#8A5A00]',
  Tambahan: 'bg-slate-200 text-slate-700',
};

export function ShoppingListPage({
  items,
  stores,
  budget,
  bestStrategy,
  onlyUnchecked,
  onToggleCheck,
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

  const checkedCount = items.filter((i) => i.checked).length;
  const filteredItems =
    filter === 'Semua' ? items : items.filter((i) => i.priority === filter);

  const estimatedBest = bestStrategy?.grandTotal ?? 0;
  const remaining = budget.totalBudget - estimatedBest;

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
    if (Object.keys(prices).length === 0) {
      prices['estimasi'] = base;
    }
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
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-[#183B56]">
            Daftar Belanja Pintar
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 tabular-nums">
            {checkedCount} dari {items.length} barang selesai diceklis
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('price-comparison')}
          className="inline-flex items-center gap-2 rounded-xl bg-white border border-[#C5E5DF] hover:border-[#087E83] px-4 py-2.5 text-xs font-bold text-[#183B56] transition-colors min-h-[44px]"
        >
          <Scale className="w-4 h-4" aria-hidden="true" />
          Banding Harga
        </button>
      </header>

      {/* Summary Banner */}
      <section className="rounded-3xl bg-[#087E83] text-white p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs text-slate-300">
            Estimasi Total Terbaik (+Transport)
            {onlyUnchecked && checkedCount > 0
              ? ` - ${items.length - checkedCount} belum dibeli`
              : ''}
          </p>
          <p className="text-2xl font-extrabold tabular-nums mt-0.5">
            {formatRupiah(estimatedBest)}
          </p>
        </div>
        <div className="text-left sm:text-right">
          <p
            className={`text-sm font-extrabold tabular-nums ${
              remaining < 0 ? 'text-red-300' : 'text-[#F5B82E]'
            }`}
          >
            {remaining >= 0
              ? `Sisa ${formatRupiah(remaining)}`
              : `Kurang ${formatRupiah(Math.abs(remaining))}`}
          </p>
          <p className="text-xs text-slate-300 tabular-nums">
            Budget: {formatRupiah(budget.totalBudget)}
          </p>
        </div>
      </section>

      {/* Filter & Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Filter prioritas belanja"
          className="flex flex-wrap gap-2"
        >
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              role="tab"
              aria-selected={filter === f}
              onClick={() => setFilter(f)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors min-h-[40px] ${
                filter === f
                  ? 'bg-[#087E83] text-white border-[#183B56]'
                  : 'bg-white text-slate-700 border-[#C5E5DF] hover:border-[#087E83]'
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-[#087E83] hover:bg-[#066A6E] px-4 py-2.5 text-xs font-bold text-white transition-colors min-h-[44px]"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          Tambah Barang Kebutuhan
        </button>
      </div>

      {/* Item List */}
      {filteredItems.length === 0 ? (
        <div className="rounded-3xl bg-white border border-[#C5E5DF] p-8 text-center space-y-3">
          <p className="text-sm font-bold text-[#183B56]">
            Tidak ada barang pada kategori ini.
          </p>
          <p className="text-xs text-slate-500">
            Tambahkan barang kebutuhan atau ubah filter ke Semua.
          </p>
        </div>
      ) : (
        <ul className="space-y-3">
          {filteredItems.map((item) => {
            const cheapest = getCheapestStoreForItem(item, stores);
            const lineSubtotal = cheapest.price * item.quantity;
            const unitText = formatNormalizedUnitPrice(
              cheapest.price,
              item.unitSize,
              item.unitLabel
            );
            return (
              <li
                key={item.id}
                className="rounded-2xl bg-white border border-[#C5E5DF] p-4 flex flex-wrap items-center justify-between gap-4"
              >
                <div className="flex items-start gap-3 min-w-0 flex-1">
                  <input
                    type="checkbox"
                    checked={item.checked}
                    onChange={() => onToggleCheck(item.id)}
                    aria-label={`Ceklis ${item.name}`}
                    className="mt-1 h-5 w-5 rounded border-slate-300 accent-[#183B56]"
                  />
                  <div className="min-w-0 space-y-1">
                    <p
                      className={`text-sm font-extrabold ${
                        item.checked
                          ? 'line-through text-slate-400'
                          : 'text-[#183B56]'
                      }`}
                    >
                      {item.name}
                    </p>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onCyclePriority(item.id)}
                        title="Klik untuk ubah prioritas"
                        className={`px-2.5 py-0.5 rounded-lg text-[11px] font-bold ${PRIORITY_STYLE[item.priority]}`}
                      >
                        {item.priority}
                      </button>
                      <span className="text-xs text-slate-500 tabular-nums">
                        mulai {formatRupiah(cheapest.price)} ({unitText}) -
                        subtotal{' '}
                        <strong className="text-[#183B56]">
                          {formatRupiah(lineSubtotal)}
                        </strong>
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <div className="flex items-center rounded-xl border border-[#C5E5DF] bg-[#DDF3EF]">
                    <button
                      type="button"
                      onClick={() => onUpdateQty(item.id, -1)}
                      aria-label={`Kurangi jumlah ${item.name}`}
                      className="p-2 text-[#183B56] hover:bg-white rounded-l-xl min-h-[40px] min-w-[40px] flex items-center justify-center"
                    >
                      <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                    <span className="px-2.5 text-xs font-extrabold tabular-nums">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => onUpdateQty(item.id, 1)}
                      aria-label={`Tambah jumlah ${item.name}`}
                      className="p-2 text-[#183B56] hover:bg-white rounded-r-xl min-h-[40px] min-w-[40px] flex items-center justify-center"
                    >
                      <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => onRemoveItem(item.id)}
                    aria-label={`Hapus ${item.name}`}
                    className="p-2 rounded-xl border border-[#C5E5DF] text-slate-500 hover:text-red-600 hover:border-red-200 min-h-[40px] min-w-[40px] flex items-center justify-center"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {/* CTA: Banding Harga dulu, lalu Optimizer */}
      <button
        type="button"
        onClick={() => onNavigate('price-comparison')}
        className="w-full rounded-2xl bg-[#087E83] hover:bg-[#066A6E] text-white font-bold py-4 text-sm inline-flex items-center justify-center gap-2 transition-colors min-h-[48px]"
      >
        <Scale className="w-4 h-4 text-[#F5B82E]" aria-hidden="true" />
        Lanjut ke Banding Harga (Lalu Optimizer)
      </button>

      {/* Add Item Modal */}
      {isModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-item-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <div className="w-full max-w-lg rounded-3xl bg-white p-6 space-y-5 shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h2
                id="add-item-title"
                className="text-lg font-extrabold text-[#183B56]"
              >
                Tambah ke Daftar Belanja
              </h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                aria-label="Tutup dialog"
                className="p-2 rounded-xl hover:bg-[#DDF3EF] text-slate-500"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            {/* Quick Presets */}
            <div className="space-y-2">
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                Pilihan Cepat Kebutuhan Harian
              </p>
              <div className="space-y-2">
                {QUICK_ADD_PRESETS.map((preset) => {
                  const minPrice = Math.min(...Object.values(preset.prices));
                  return (
                    <div
                      key={preset.id}
                      className="flex items-center justify-between gap-3 rounded-2xl border border-[#C5E5DF] bg-[#DDF3EF] p-3"
                    >
                      <div>
                        <p className="text-sm font-bold text-[#183B56]">
                          {preset.name}
                        </p>
                        <p className="text-xs text-slate-500 tabular-nums">
                          {formatRupiah(minPrice)} - {preset.priority}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          onAddItem(preset);
                          setIsModalOpen(false);
                        }}
                        className="rounded-xl bg-[#087E83] text-white px-3 py-2 text-xs font-bold min-h-[38px]"
                      >
                        + Tambah
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Manual Form */}
            <form
              onSubmit={handleManualAdd}
              className="space-y-3 pt-3 border-t border-[#C5E5DF]"
            >
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                Atau Tambah Manual
              </p>

              {formError && (
                <p className="text-xs font-semibold text-red-600">{formError}</p>
              )}

              <div>
                <label
                  htmlFor="manual-name"
                  className="block text-xs font-bold text-[#183B56] mb-1"
                >
                  Nama Barang
                </label>
                <input
                  id="manual-name"
                  type="text"
                  value={manualName}
                  onChange={(e) => setManualName(e.target.value)}
                  placeholder="Contoh: Susu UHT 1L"
                  className="w-full rounded-xl border border-[#C5E5DF] bg-[#DDF3EF] px-3.5 py-2.5 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="manual-price"
                    className="block text-xs font-bold text-[#183B56] mb-1"
                  >
                    Est. Harga (Rp)
                  </label>
                  <input
                    id="manual-price"
                    type="number"
                    min={500}
                    step={500}
                    value={manualPrice}
                    onChange={(e) => setManualPrice(Number(e.target.value))}
                    className="w-full rounded-xl border border-[#C5E5DF] bg-[#DDF3EF] px-3.5 py-2.5 text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label
                    htmlFor="manual-priority"
                    className="block text-xs font-bold text-[#183B56] mb-1"
                  >
                    Prioritas
                  </label>
                  <select
                    id="manual-priority"
                    value={manualPriority}
                    onChange={(e) =>
                      setManualPriority(e.target.value as Priority)
                    }
                    className="w-full rounded-xl border border-[#C5E5DF] bg-[#DDF3EF] px-3.5 py-2.5 text-sm"
                  >
                    <option value="Utama">Utama</option>
                    <option value="Penting">Penting</option>
                    <option value="Tambahan">Tambahan</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="manual-unit-size"
                    className="block text-xs font-bold text-[#183B56] mb-1"
                  >
                    Ukuran Kemasan
                  </label>
                  <input
                    id="manual-unit-size"
                    type="number"
                    min={0.1}
                    step="any"
                    value={manualUnitSize}
                    onChange={(e) => setManualUnitSize(Number(e.target.value))}
                    className="w-full rounded-xl border border-[#C5E5DF] bg-[#DDF3EF] px-3.5 py-2.5 text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label
                    htmlFor="manual-unit-label"
                    className="block text-xs font-bold text-[#183B56] mb-1"
                  >
                    Satuan
                  </label>
                  <select
                    id="manual-unit-label"
                    value={manualUnitLabel}
                    onChange={(e) =>
                      setManualUnitLabel(e.target.value as UnitType)
                    }
                    className="w-full rounded-xl border border-[#C5E5DF] bg-[#DDF3EF] px-3.5 py-2.5 text-sm"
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
                className="w-full rounded-xl bg-[#087E83] hover:bg-[#066A6E] text-white font-bold py-3 text-sm min-h-[44px]"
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
