import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Baby,
  Beef,
  Carrot,
  CheckCircle2,
  CookingPot,
  Home,
  Lock,
  Minus,
  Package,
  Plus,
  ShowerHead,
  Shirt,
  ShoppingBasket,
  Sparkles,
  SprayCan,
  Trash2,
  Utensils,
  Wallet,
  Wrench,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type { BudgetCategory, BudgetConfig, BudgetPeriod, PageId, ShoppingItem, Store, UnitType } from '../types';
import { formatRupiah } from '../utils/format';
import { getCatalogByCategory, type CatalogItem } from '../data/budgetCatalog';

interface BudgetInputPageProps {
  budget: BudgetConfig;
  budgetSaved: boolean;
  items: ShoppingItem[];
  stores: Store[];
  bestStrategy: { grandTotal: number } | null;
  onSaveBudget: (next: BudgetConfig) => void;
  onAddItem: (payload: {
    name: string;
    category: string;
    priority: 'Utama' | 'Penting' | 'Tambahan';
    unitSize: number;
    unitLabel: UnitType;
    prices: Record<string, number>;
  }) => void;
  onUpdateQty: (id: string, delta: number) => void;
  onRemoveItem: (id: string) => void;
  onNavigate: (page: PageId) => void;
}

const PRESETS = [
  { label: 'Rp100 rb', value: 100000 },
  { label: 'Rp150 rb', value: 150000 },
  { label: 'Rp250 rb', value: 250000 },
  { label: 'Rp500 rb', value: 500000 },
];

const PERIODS: BudgetPeriod[] = ['Harian', 'Mingguan', 'Bulanan', 'Sesuai Kebutuhan'];

const CATEGORIES: BudgetCategory[] = [
  'Sembako & Bahan Masak',
  'Bahan Segar & Lauk',
  'Minuman & Camilan',
  'Perawatan & Rumah Tangga',
];

const CATEGORY_ICON: Record<BudgetCategory, typeof Package> = {
  'Sembako & Bahan Masak': ShoppingBasket,
  'Bahan Segar & Lauk': Carrot,
  'Minuman & Camilan': Utensils,
  'Perawatan & Rumah Tangga': Sparkles,
};

function SubIcon({ name, className }: { name: string; className?: string }) {
  const cls = className ?? 'w-4 h-4';
  const map: Record<string, typeof Package> = {
    grain: Package,
    food: Utensils,
    personal: ShowerHead,
    laundry: Shirt,
    home: Home,
    clean: SprayCan,
    kitchen: CookingPot,
    baby: Baby,
    tools: Wrench,
    veggie: Carrot,
    protein: Beef,
  };
  const I = map[name] || Package;
  return <I className={cls} aria-hidden="true" />;
}

function buildPrices(basePrice: number, stores: Store[]): Record<string, number> {
  const factors = [1, 1.06, 0.94, 1.1, 0.9];
  const prices: Record<string, number> = {};
  stores.forEach((st, idx) => {
    const f = factors[idx % factors.length];
    prices[st.id] = Math.max(500, Math.round((basePrice * f) / 100) * 100);
  });
  return prices;
}

function estimateItemPrice(item: ShoppingItem): number {
  const vals = Object.values(item.prices).filter((v) => typeof v === 'number' && v > 0);
  if (vals.length > 0) return Math.min(...vals);
  return 0;
}

export function BudgetInputPage({
  budget,
  budgetSaved,
  items,
  stores,
  onSaveBudget,
  onAddItem,
  onUpdateQty,
  onRemoveItem,
  onNavigate,
}: BudgetInputPageProps) {
  const [totalBudget, setTotalBudget] = useState(budget.totalBudget);
  const [period, setPeriod] = useState<BudgetPeriod>(budget.period);
  const [budgetConfirmed, setBudgetConfirmed] = useState(budgetSaved);
  const [selectedCategory, setSelectedCategory] = useState<BudgetCategory | null>(() => {
    if (!budgetSaved) return null;
    return CATEGORIES.includes(budget.category) ? budget.category : null;
  });
  const [transportReserve, setTransportReserve] = useState(budget.transportReserve);
  const [showConfirmation, setShowConfirmation] = useState(false);

  const [activeSubId, setActiveSubId] = useState<string | null>(() => {
    if (!budgetSaved) return null;
    const cat = getCatalogByCategory(budget.category);
    if (!cat) return null;
    const matchedSub = cat.subCategories.find((sub) =>
      items.some(
        (it) =>
          it.category.toLowerCase() === sub.name.toLowerCase() ||
          sub.items.some((ci) => ci.name.toLowerCase() === it.name.toLowerCase())
      )
    );
    return matchedSub?.id ?? null;
  });
  const [flash, setFlash] = useState<string>('');

  useEffect(() => {
    if (!budgetSaved) {
      setBudgetConfirmed(false);
      setSelectedCategory(null);
      setActiveSubId(null);
    }
  }, [budgetSaved]);

  const catalog = selectedCategory ? getCatalogByCategory(selectedCategory) : undefined;
  const subCategories = catalog?.subCategories ?? [];
  const resolvedSub = subCategories.find((s) => s.id === activeSubId) ?? null;

  const handleConfirmBudget = () => {
    if (totalBudget <= 0) return;
    setBudgetConfirmed(true);
    onSaveBudget({
      totalBudget: Math.max(0, totalBudget),
      period,
      category: selectedCategory ?? budget.category,
      transportReserve: Math.max(0, transportReserve),
    });
  };

  const handleCategoryChange = (c: BudgetCategory) => {
    if (!budgetConfirmed) return;
    setSelectedCategory(c);
    setActiveSubId(null);
    onSaveBudget({
      totalBudget: Math.max(0, totalBudget),
      period,
      category: c,
      transportReserve: Math.max(0, transportReserve),
    });
  };

  const estimatedTotal = useMemo(() => items.reduce((sum, it) => sum + estimateItemPrice(it) * it.quantity, 0), [items]);

  const effectiveBudget = Math.max(0, totalBudget - (transportReserve || 0));
  const overBudget = estimatedTotal > effectiveBudget && effectiveBudget > 0;
  const remaining = effectiveBudget - estimatedTotal;
  const usagePercent = effectiveBudget > 0 ? Math.min(100, Math.round((estimatedTotal / effectiveBudget) * 100)) : 0;

  const findExisting = (name: string) => items.find((it) => it.name.toLowerCase() === name.toLowerCase());

  const handleAddCatalogItem = (ci: CatalogItem, subName: string) => {
    const existing = findExisting(ci.name);
    if (existing) {
      onUpdateQty(existing.id, 1);
      setFlash(`"${ci.name}" jumlahnya ditambah.`);
    } else {
      onAddItem({
        name: ci.name,
        category: subName,
        priority: 'Penting',
        unitSize: ci.unitSize,
        unitLabel: ci.unitLabel,
        prices: buildPrices(ci.basePrice, stores),
      });
      setFlash(`"${ci.name}" ditambahkan ke daftar belanja.`);
    }
    window.setTimeout(() => setFlash(''), 1800);
  };

  const handleDecOrRemove = (ci: CatalogItem) => {
    const existing = findExisting(ci.name);
    if (!existing) return;
    if (existing.quantity <= 1) {
      onRemoveItem(existing.id);
      setFlash(`"${ci.name}" dihapus dari daftar.`);
    } else {
      onUpdateQty(existing.id, -1);
    }
    window.setTimeout(() => setFlash(''), 1800);
  };

  const handleSave = () => {
    onSaveBudget({
      totalBudget: Math.max(0, totalBudget),
      period,
      category: selectedCategory ?? budget.category,
      transportReserve: Math.max(0, transportReserve),
    });
    if (totalBudget > 0) setBudgetConfirmed(true);
    setShowConfirmation(true);
  };

  const formatInputNumber = (n: number) => (n === 0 ? '' : n.toLocaleString('id-ID'));
  const parseInputNumber = (raw: string) => {
    const digits = raw.replace(/[^\d]/g, '').replace(/^0+(?=\d)/, '');
    return digits ? Number(digits) : 0;
  };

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
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#526D82]">Perencanaan anggaran</p>
            <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#183B56] sm:text-3xl">Atur Budget</h1>
            <p className="mt-1 max-w-2xl text-xs font-medium text-[#526D82] sm:text-sm">
              Tentukan batas aman belanja, pilih kebutuhan, dan siapkan daftar belanja Anda.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              handleSave();
              onNavigate('optimizer');
            }}
            disabled={items.length === 0 || totalBudget <= 0}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#DCEEEB] bg-white px-4 py-2.5 text-xs font-bold text-[#183B56] transition-colors hover:border-[#087E83] hover:text-[#087E83] disabled:cursor-not-allowed disabled:opacity-50"
          >
            Lanjut ke Smart Optimizer
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#087E83] px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#06666A]"
          >
            <Wallet className="h-4 w-4" aria-hidden="true" />
            Simpan Budget
          </button>
        </div>
      </header>

      {showConfirmation && (
        <div
          role="status"
          className="fade-in fixed left-1/2 top-20 z-50 flex w-[calc(100%-2rem)] max-w-md -translate-x-1/2 items-center gap-2.5 rounded-2xl border border-[#DCFCE7] bg-[#F0FDF4] px-4 py-3 text-sm font-semibold text-[#047857] shadow-[0_12px_32px_rgba(24,59,86,0.16)]"
        >
          <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
          <span className="flex-1">Perubahan budget disimpan.</span>
          <button
            type="button"
            onClick={() => setShowConfirmation(false)}
            aria-label="Tutup notifikasi"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[#047857] transition-colors hover:bg-[#DCFCE7]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <section className="space-y-5 lg:col-span-7">
          {/* Tahap 1: Budget settings */}
          <div className="surface-card rounded-2xl p-5 sm:p-6">
            <div className="mb-4 flex items-center justify-between gap-2 border-b border-[#DCEEEB] pb-3">
              <div className="flex items-center gap-2">
                <span
                  className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-extrabold ${
                    budgetConfirmed ? 'bg-[#15803D] text-white' : 'bg-[#087E83] text-white'
                  }`}
                >
                  {budgetConfirmed ? '✓' : '1'}
                </span>
                <h2 className="text-base font-extrabold text-[#183B56]">Atur Periode &amp; Nominal Budget</h2>
              </div>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                  budgetConfirmed
                    ? 'bg-[#DCFCE7] text-[#15803D]'
                    : 'bg-[#E6F4F4] text-[#087E83]'
                }`}
              >
                {budgetConfirmed ? 'Budget Ditetapkan' : 'Langkah Pertama'}
              </span>
            </div>

            <div>
              <span className="mb-2 block text-[10px] font-bold uppercase tracking-[0.14em] text-[#526D82]">Periode Belanja</span>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {PERIODS.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPeriod(p)}
                    className={`min-h-[44px] rounded-xl border px-3 py-3 text-xs font-bold transition-colors ${
                      period === p
                        ? 'border-[#087E83] bg-[#087E83] text-white'
                        : 'border-[#DCEEEB] bg-[#F4FAF9] text-[#526D82] hover:border-[#087E83] hover:text-[#183B56]'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-5">
              <label htmlFor="budget-amount" className="mb-2 block text-[10px] font-bold uppercase tracking-[0.14em] text-[#526D82]">
                Nominal Anggaran Belanja
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-bold text-[#8AA0B2]">Rp</span>
                <input
                  id="budget-amount"
                  type="text"
                  inputMode="numeric"
                  value={formatInputNumber(totalBudget)}
                  onChange={(e) => {
                    const nextVal = parseInputNumber(e.target.value);
                    setTotalBudget(nextVal);
                    if (nextVal <= 0) setBudgetConfirmed(false);
                  }}
                  placeholder="0"
                  className="w-full rounded-xl border border-[#DCEEEB] bg-[#F4FAF9] py-4 pl-11 pr-4 text-2xl font-extrabold tabular-nums text-[#183B56] focus:border-[#087E83] focus:bg-white sm:text-3xl"
                />
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {PRESETS.map((p) => (
                  <button
                    key={p.value}
                    type="button"
                    onClick={() => setTotalBudget(p.value)}
                    className={`min-h-[38px] rounded-full border px-3.5 py-2 text-xs font-bold transition-colors ${
                      totalBudget === p.value
                        ? 'border-[#087E83] bg-[#087E83] text-white'
                        : 'border-[#DCEEEB] bg-white text-[#183B56] hover:border-[#087E83]'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-5">
              <label htmlFor="transport-reserve" className="mb-2 block text-[10px] font-bold uppercase tracking-[0.14em] text-[#526D82]">
                Cadangan Ongkos Jalan (opsional)
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-bold text-[#8AA0B2]">Rp</span>
                <input
                  id="transport-reserve"
                  type="text"
                  inputMode="numeric"
                  value={formatInputNumber(transportReserve)}
                  onChange={(e) => setTransportReserve(parseInputNumber(e.target.value))}
                  placeholder="0"
                  className="w-full rounded-xl border border-[#DCEEEB] bg-[#F4FAF9] py-3 pl-11 pr-4 text-sm font-bold tabular-nums text-[#183B56] focus:border-[#087E83] focus:bg-white"
                />
              </div>
              <p className="mt-1.5 text-[11px] text-[#526D82]">Dana ini disisihkan agar total belanja + transport tetap aman.</p>
            </div>

            <div className="mt-5 border-t border-[#DCEEEB] pt-4">
              <button
                type="button"
                onClick={handleConfirmBudget}
                disabled={totalBudget <= 0}
                className={`inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-extrabold transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                  budgetConfirmed
                    ? 'border border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D] hover:bg-[#DCFCE7]'
                    : 'bg-[#087E83] text-white hover:bg-[#06666A]'
                }`}
              >
                {budgetConfirmed ? (
                  <>
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    Budget Ditetapkan ({formatRupiah(totalBudget)} · {period}) · Perbarui
                  </>
                ) : (
                  <>
                    Konfirmasi Budget &amp; Buka Kategori Kebutuhan
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Tahap 2-4: Categories, Subcategories & Items (Progressive Unlock) */}
          <div
            className={`surface-card rounded-2xl p-5 sm:p-6 transition-opacity ${
              !budgetConfirmed ? 'opacity-80' : ''
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <span
                  className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-extrabold ${
                    !budgetConfirmed
                      ? 'bg-[#E2E8F0] text-[#64748B]'
                      : selectedCategory
                      ? 'bg-[#15803D] text-white'
                      : 'bg-[#087E83] text-white'
                  }`}
                >
                  {!budgetConfirmed ? (
                    <Lock className="h-3 w-3" aria-hidden="true" />
                  ) : selectedCategory ? (
                    '✓'
                  ) : (
                    '2'
                  )}
                </span>
                <div>
                  <h2 className="text-base font-extrabold text-[#183B56]">Kategori Kebutuhan</h2>
                  <p className="mt-0.5 text-xs text-[#526D82]">
                    {budgetConfirmed
                      ? 'Pilih salah satu kategori kebutuhan untuk membuka daftar subkategori.'
                      : 'Konfirmasi periode & nominal budget di atas terlebih dahulu untuk membuka bagian ini.'}
                  </p>
                </div>
              </div>
              <span className="inline-flex shrink-0 items-center rounded-full bg-[#E6F4F4] px-3 py-1 text-[10px] font-bold text-[#087E83]">
                {items.length} barang dipilih
              </span>
            </div>

            {!budgetConfirmed ? (
              <div className="mt-4 flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-[#C5E5DF] bg-[#F4FAF9] px-4 py-8 text-center">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#526D82] shadow-sm">
                  <Lock className="h-5 w-5" aria-hidden="true" />
                </span>
                <p className="text-xs font-extrabold text-[#183B56]">
                  Kategori Kebutuhan Masih Terkunci
                </p>
                <p className="max-w-sm text-[11px] text-[#526D82]">
                  Tetapkan periode dan nominal budget di langkah pertama, lalu tekan tombol{' '}
                  <strong>Konfirmasi Budget &amp; Buka Kategori Kebutuhan</strong>.
                </p>
              </div>
            ) : (
              <>
                <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {CATEGORIES.map((c) => {
                    const Icon = CATEGORY_ICON[c];
                    const catDesc = getCatalogByCategory(c)?.description ?? '';
                    const active = selectedCategory === c;
                    return (
                      <button
                        key={c}
                        type="button"
                        onClick={() => handleCategoryChange(c)}
                        className={`flex min-h-[68px] items-start gap-3 rounded-xl border p-3.5 text-left transition-colors ${
                          active
                            ? 'border-[#087E83] bg-[#087E83] text-white'
                            : 'border-[#DCEEEB] bg-[#F4FAF9] text-[#183B56] hover:border-[#087E83]'
                        }`}
                      >
                        <span
                          className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${
                            active ? 'bg-white/15 text-white' : 'bg-white text-[#087E83] shadow-[0_1px_3px_rgba(24,59,86,0.06)]'
                          }`}
                        >
                          <Icon className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <span className="min-w-0">
                          <span className="block text-sm font-bold leading-snug">{c}</span>
                          {catDesc && (
                            <span
                              className={`mt-0.5 block text-[11px] leading-snug ${
                                active ? 'text-white/80' : 'text-[#526D82]'
                              }`}
                            >
                              {catDesc}
                            </span>
                          )}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Tahap 3: Subkategori */}
                <div className="mt-5 border-t border-[#DCEEEB] pt-4">
                  <div className="mb-3 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span
                        className={`flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-extrabold ${
                          !selectedCategory
                            ? 'bg-[#E2E8F0] text-[#64748B]'
                            : resolvedSub
                            ? 'bg-[#15803D] text-white'
                            : 'bg-[#087E83] text-white'
                        }`}
                      >
                        {!selectedCategory ? (
                          <Lock className="h-2.5 w-2.5" aria-hidden="true" />
                        ) : resolvedSub ? (
                          '✓'
                        ) : (
                          '3'
                        )}
                      </span>
                      <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#526D82]">
                        Subkategori
                      </p>
                    </div>
                    {selectedCategory && (
                      <span className="text-[11px] text-[#8AA0B2]">{subCategories.length} subkategori</span>
                    )}
                  </div>

                  {!selectedCategory ? (
                    <div className="flex items-center gap-2.5 rounded-xl border border-dashed border-[#C5E5DF] bg-[#F4FAF9] px-4 py-4 text-xs text-[#526D82]">
                      <Lock className="h-4 w-4 shrink-0 text-[#8AA0B2]" aria-hidden="true" />
                      <span>Pilih salah satu <strong>Kategori Kebutuhan</strong> di atas terlebih dahulu untuk membuka Subkategori.</span>
                    </div>
                  ) : (
                    <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
                      {subCategories.map((s) => {
                        const active = resolvedSub?.id === s.id;
                        return (
                          <button
                            key={s.id}
                            type="button"
                            onClick={() => setActiveSubId(s.id)}
                            className={`inline-flex min-h-[42px] shrink-0 items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-bold transition-colors ${
                              active
                                ? 'border-[#087E83] bg-[#087E83] text-white'
                                : 'border-[#DCEEEB] bg-white text-[#526D82] hover:border-[#087E83] hover:text-[#183B56]'
                            }`}
                          >
                            <span className={`flex h-6 w-6 items-center justify-center rounded-md ${active ? 'bg-white/15' : 'bg-[#F4FAF9]'}`}>
                              <SubIcon name={s.icon} className="h-3.5 w-3.5" />
                            </span>
                            {s.name}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Tahap 4: Barang */}
                <div className="mt-4 border-t border-[#DCEEEB] pt-4">
                  <div className="mb-3 flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-extrabold text-[#183B56]">
                        {resolvedSub ? resolvedSub.name : 'Daftar Barang Kebutuhan'}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#526D82]">
                        {resolvedSub
                          ? 'Pilih barang untuk dimasukkan ke daftar belanja.'
                          : 'Pilih salah satu subkategori di atas untuk melihat daftar barang.'}
                      </p>
                    </div>
                    {flash && (
                      <span className="shrink-0 rounded-lg bg-[#F0FDF4] px-2.5 py-1 text-[10px] font-semibold text-[#047857]">{flash}</span>
                    )}
                  </div>

                  {!resolvedSub ? (
                    <div className="flex items-center gap-2.5 rounded-xl border border-dashed border-[#C5E5DF] bg-[#F4FAF9] px-4 py-5 text-xs text-[#526D82]">
                      <Lock className="h-4 w-4 shrink-0 text-[#8AA0B2]" aria-hidden="true" />
                      <span>
                        {selectedCategory
                          ? 'Klik salah satu Subkategori di atas untuk membuka pilihan barang.'
                          : 'Selesaikan pemilihan Kategori Kebutuhan dan Subkategori untuk memilih barang.'}
                      </span>
                    </div>
                  ) : (
                    <div key={resolvedSub.id} className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      {resolvedSub.items.map((ci) => {
                        const existing = findExisting(ci.name);
                        const qty = existing?.quantity ?? 0;
                        const selected = qty > 0;
                        return (
                          <div
                            key={ci.name}
                            className={`rounded-xl border p-3.5 transition-colors ${
                              selected ? 'border-[#087E83] bg-[#F0FDFC]' : 'border-[#DCEEEB] bg-[#F4FAF9]'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div className="min-w-0">
                                <p className="text-sm font-bold leading-snug text-[#183B56]">{ci.name}</p>
                                <p className="mt-0.5 text-[11px] text-[#526D82]">
                                  {ci.unitSize} {ci.unitLabel} <span className="text-[#C5D6E1]">·</span>{' '}
                                  <span className="font-semibold tabular-nums text-[#087E83]">~{formatRupiah(ci.basePrice)}</span>
                                </p>
                              </div>
                              {!selected ? (
                                <button
                                  type="button"
                                  onClick={() => handleAddCatalogItem(ci, resolvedSub.name)}
                                  className="inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-lg bg-[#087E83] px-3 py-2 text-[11px] font-bold text-white hover:bg-[#06666A]"
                                >
                                  <Plus className="h-3.5 w-3.5" aria-hidden="true" /> Tambah
                                </button>
                              ) : (
                                <div className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-[#DCEEEB] bg-white p-0.5">
                                  <button
                                    type="button"
                                    onClick={() => handleDecOrRemove(ci)}
                                    aria-label={`Kurangi ${ci.name}`}
                                    className="flex h-8 w-8 items-center justify-center rounded-md text-[#183B56] hover:bg-[#F4FAF9]"
                                  >
                                    {qty === 1 ? <Trash2 className="h-3.5 w-3.5 text-[#D64545]" /> : <Minus className="h-3.5 w-3.5" />}
                                  </button>
                                  <span className="w-7 text-center text-xs font-extrabold tabular-nums text-[#183B56]">{qty}</span>
                                  <button
                                    type="button"
                                    onClick={() => handleAddCatalogItem(ci, resolvedSub.name)}
                                    aria-label={`Tambah ${ci.name}`}
                                    className="flex h-8 w-8 items-center justify-center rounded-md text-[#183B56] hover:bg-[#F4FAF9]"
                                  >
                                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                                  </button>
                                </div>
                              )}
                            </div>
                            {selected && <p className="mt-2 text-[10px] font-semibold text-[#047857]">✓ Ada di daftar belanja</p>}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </>
            )}
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={handleSave}
              className="min-h-[44px] flex-1 rounded-xl border border-[#DCEEEB] bg-white px-5 py-3.5 text-sm font-bold text-[#183B56] transition-colors hover:border-[#087E83] hover:text-[#087E83]"
            >
              Simpan Budget
            </button>
            <button
              type="button"
              onClick={() => {
                handleSave();
                onNavigate('optimizer');
              }}
              disabled={items.length === 0 || totalBudget <= 0}
              className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#087E83] px-5 py-3.5 text-sm font-bold text-white transition-colors hover:bg-[#06666A] disabled:cursor-not-allowed disabled:opacity-50"
            >
              Simpan &amp; Lanjut ke Smart Optimizer
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </section>

        {/* Sticky summary */}
        <aside className="lg:col-span-5">
          <div className="surface-card space-y-4 rounded-2xl p-5 sm:p-6 lg:sticky lg:top-24">
            <div className="flex items-center justify-between">
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#526D82]">Ringkasan Belanja</p>
              <span className="rounded-full bg-[#E6F4F4] px-2.5 py-1 text-[10px] font-bold text-[#087E83]">{period}</span>
            </div>

            <div>
              <p className="text-xs text-[#526D82]">Estimasi total belanja</p>
              <p className="mt-1 text-2xl font-extrabold tabular-nums text-[#183B56] sm:text-3xl">{formatRupiah(estimatedTotal)}</p>
              <p className="mt-1 text-[11px] text-[#526D82]">Dari {items.length} barang di daftar belanja</p>
            </div>

            <div className="space-y-2 border-t border-[#DCEEEB] pt-4 text-sm">
              <div className="flex justify-between gap-4">
                <span className="text-[#526D82]">Budget</span>
                <span className="font-bold tabular-nums text-[#183B56]">{formatRupiah(totalBudget)}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#526D82]">Cadangan ongkos</span>
                <span className="font-bold tabular-nums text-[#183B56]">-{formatRupiah(transportReserve || 0)}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#526D82]">Budget efektif</span>
                <span className="font-bold tabular-nums text-[#183B56]">{formatRupiah(effectiveBudget)}</span>
              </div>
              <div className="flex justify-between gap-4 border-t border-[#DCEEEB] pt-2">
                <span className="text-[#526D82]">Sisa estimasi</span>
                <span className={`font-extrabold tabular-nums ${remaining < 0 ? 'text-[#D64545]' : 'text-[#047857]'}`}>
                  {formatRupiah(remaining)}
                </span>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[10px] font-semibold text-[#526D82]">
                <span>Pemakaian budget efektif</span>
                <span className="tabular-nums">{usagePercent}%</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-[#EEF9F7]">
                <div
                  className={`h-full rounded-full ${overBudget ? 'bg-[#D64545]' : usagePercent >= 85 ? 'bg-[#F59E0B]' : 'bg-[#087E83]'}`}
                  style={{ width: `${usagePercent}%` }}
                />
              </div>
            </div>

            {overBudget ? (
              <div className="flex gap-2.5 rounded-xl border border-[#FECACA] bg-[#FEF2F2] p-3 text-xs text-[#B91C1C]">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Estimasi belanja melebihi anggaran. Kurangi jumlah/barang atau naikkan budget.</span>
              </div>
            ) : (
              <div className="rounded-xl border border-[#DCEEEB] bg-[#F4FAF9] p-3 text-xs text-[#526D82]">
                {items.length === 0
                  ? 'Pilih minimal 1 barang dari subkategori di sebelah kiri untuk membuka Langkah 2 (Smart Optimizer).'
                  : 'Budget masih aman. Lanjut ke Langkah 2: Smart Optimizer untuk memilih strategi terbaik.'}
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                handleSave();
                onNavigate('optimizer');
              }}
              disabled={items.length === 0 || totalBudget <= 0}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#087E83] px-4 py-3 text-sm font-extrabold text-white transition-colors hover:bg-[#06666A] disabled:cursor-not-allowed disabled:opacity-50"
            >
              Simpan &amp; Lanjut ke Smart Optimizer
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>

            <div className="border-t border-[#DCEEEB] pt-3">
              <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.14em] text-[#526D82]">Barang dipilih ({items.length})</p>
              {items.length === 0 ? (
                <p className="text-xs text-[#8AA0B2]">Belum ada barang. Pilih dari subkategori.</p>
              ) : (
                <ul className="max-h-56 space-y-2 overflow-auto pr-1">
                  {items.slice(0, 8).map((it) => (
                    <li key={it.id} className="flex items-center justify-between gap-2 text-xs">
                      <span className="truncate text-[#183B56]">
                        {it.name} <span className="text-[#8AA0B2]">x{it.quantity}</span>
                      </span>
                      <span className="shrink-0 font-semibold tabular-nums text-[#183B56]">{formatRupiah(estimateItemPrice(it) * it.quantity)}</span>
                    </li>
                  ))}
                  {items.length > 8 && <li className="text-[11px] text-[#8AA0B2]">+{items.length - 8} barang lainnya…</li>}
                </ul>
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
