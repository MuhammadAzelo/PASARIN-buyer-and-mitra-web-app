import { ArrowLeft, CheckCircle2, Plus, Minus, ShoppingBasket, Trash2, AlertTriangle, Package, Utensils, Sparkles, ShowerHead, Shirt, Home, SprayCan, CookingPot, Baby, Wrench, Carrot, Beef } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { BudgetCategory, BudgetConfig, BudgetPeriod, PageId, ShoppingItem, Store, UnitType } from '../types';
import { formatRupiah } from '../utils/format';
import { getCatalogByCategory, type CatalogItem } from '../data/budgetCatalog';

interface BudgetInputPageProps {
  budget: BudgetConfig;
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
  { label: '100 rb', value: 100000 },
  { label: '150 rb', value: 150000 },
  { label: '250 rb', value: 250000 },
  { label: '500 rb', value: 500000 },
];

const PERIODS: BudgetPeriod[] = ['Harian', 'Mingguan', 'Bulanan', 'Sesuai Kebutuhan'];

const CATEGORIES: BudgetCategory[] = [
  'Kebutuhan Pokok',
  'Kebutuhan Kos',
  'Kebutuhan Rumah Tangga',
  'Belanja Mingguan',
];

const CATEGORY_ICON: Record<BudgetCategory, typeof Package> = {
  'Kebutuhan Pokok': ShoppingBasket,
  'Kebutuhan Kos': Home,
  'Kebutuhan Rumah Tangga': Sparkles,
  'Belanja Mingguan': Carrot,
};

function SubIcon({ name, className }: { name: string; className?: string }) {
  const cls = className ?? 'w-4 h-4';
  const map: Record<string, typeof Package> = {
    grain: Package, food: Utensils, personal: ShowerHead, laundry: Shirt, home: Home,
    clean: SprayCan, kitchen: CookingPot, baby: Baby, tools: Wrench, veggie: Carrot, protein: Beef,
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
  const [category, setCategory] = useState<BudgetCategory>(budget.category);
  const [transportReserve, setTransportReserve] = useState(budget.transportReserve);
  const [showConfirmation, setShowConfirmation] = useState(false);

  const [activeSubId, setActiveSubId] = useState<string | null>(null);
  const [flash, setFlash] = useState<string>('');

  const catalog = getCatalogByCategory(category);
  const subCategories = catalog?.subCategories ?? [];
  const activeSub = subCategories.find((s) => s.id === activeSubId) ?? subCategories[0] ?? null;

  const handleCategoryChange = (c: BudgetCategory) => {
    setCategory(c);
    const cat = getCatalogByCategory(c);
    setActiveSubId(cat?.subCategories[0]?.id ?? null);
  };

  const resolvedSubId = activeSub && subCategories.some((s) => s.id === activeSubId) ? activeSubId : (subCategories[0]?.id ?? null);
  const resolvedSub = subCategories.find((s) => s.id === resolvedSubId) ?? null;

  const estimatedTotal = useMemo(() => {
    return items.reduce((sum, it) => sum + estimateItemPrice(it) * it.quantity, 0);
  }, [items]);

  const effectiveBudget = Math.max(0, totalBudget - (transportReserve || 0));
  const overBudget = estimatedTotal > effectiveBudget && effectiveBudget > 0;
  const remaining = effectiveBudget - estimatedTotal;

  const findExisting = (name: string) =>
    items.find((it) => it.name.toLowerCase() === name.toLowerCase());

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
      category,
      transportReserve: Math.max(0, transportReserve),
    });
    setShowConfirmation(true);
    window.setTimeout(() => setShowConfirmation(false), 2200);
  };

  const formatInputNumber = (n: number) => (n === 0 ? '' : n.toLocaleString('id-ID'));
  const parseInputNumber = (raw: string) => {
    const digits = raw.replace(/[^\d]/g, '').replace(/^0+(?=\d)/, '');
    return digits ? Number(digits) : 0;
  };

  const selectedCount = items.length;

  return (
    <div className="space-y-6">
      <header className="flex items-center gap-3">
        <button type="button" onClick={() => onNavigate('dashboard')} aria-label="Kembali ke Dashboard" className="md:hidden flex h-10 w-10 items-center justify-center rounded-xl bg-white border border-[#C5E5DF] text-[#183B56]">
          <ArrowLeft className="w-5 h-5" aria-hidden="true" />
        </button>
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-[#183B56]">Smart Budget Input</h1>
          <p className="text-xs sm:text-sm text-slate-500">Tentukan batas aman belanja, pilih kebutuhan, dan siapkan daftar belanja Anda.</p>
        </div>
      </header>

      {showConfirmation && (
        <div role="status" className="flex items-center gap-2 rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm font-semibold text-emerald-800">
          <CheckCircle2 className="w-5 h-5" aria-hidden="true" /> Perubahan budget disimpan.
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-7 space-y-5">
          <div className="rounded-3xl bg-white border border-[#C5E5DF] p-5 sm:p-6 space-y-5">
            <div>
              <span className="block text-xs font-bold uppercase tracking-wide text-slate-500 mb-2">Periode Belanja</span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {PERIODS.map((p) => (
                  <button key={p} type="button" onClick={() => setPeriod(p)}
                    className={'py-3 px-3 rounded-2xl border text-xs font-bold transition-colors min-h-[44px] ' + (period === p ? 'bg-[#087E83] text-white border-[#183B56]' : 'bg-[#DDF3EF] text-slate-600 border-[#C5E5DF] hover:border-[#087E83] hover:text-[#183B56]')}>
                    {p}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="budget-amount" className="block text-xs font-bold uppercase tracking-wide text-slate-500 mb-2">Nominal Anggaran Belanja</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-400">Rp</span>
                <input id="budget-amount" type="text" inputMode="numeric" value={formatInputNumber(totalBudget)}
                  onChange={(e) => setTotalBudget(parseInputNumber(e.target.value))}
                  placeholder="0"
                  className="w-full rounded-2xl border border-[#C5E5DF] bg-[#DDF3EF] pl-11 pr-4 py-4 text-2xl sm:text-3xl font-extrabold text-[#183B56] tabular-nums focus:bg-white focus:border-[#087E83]" />
              </div>
              <div className="flex flex-wrap gap-2 mt-3">
                {PRESETS.map((p) => (
                  <button key={p.value} type="button" onClick={() => setTotalBudget(p.value)}
                    className={'px-3.5 py-2 rounded-xl border text-xs font-bold transition-colors min-h-[40px] ' + (totalBudget === p.value ? 'bg-[#087E83] text-white border-[#183B56]' : 'bg-white text-[#183B56] border-[#C5E5DF] hover:border-[#087E83]')}>
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="transport-reserve" className="block text-xs font-bold uppercase tracking-wide text-slate-500 mb-2">Cadangan Ongkos Jalan (opsional)</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-400">Rp</span>
                <input id="transport-reserve" type="text" inputMode="numeric" value={formatInputNumber(transportReserve)}
                  onChange={(e) => setTransportReserve(parseInputNumber(e.target.value))}
                  placeholder="0"
                  className="w-full rounded-xl border border-[#C5E5DF] bg-[#DDF3EF] pl-11 pr-4 py-3 text-sm font-bold text-[#183B56] tabular-nums focus:bg-white focus:border-[#087E83]" />
              </div>
              <p className="text-[11px] text-slate-500 mt-1.5">Dana ini disisihkan agar total belanja + transport tetap aman.</p>
            </div>
          </div>

          <div className="rounded-3xl bg-white border border-[#C5E5DF] p-5 sm:p-6 space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-base font-extrabold text-[#183B56]">Kategori Kebutuhan</h2>
                <p className="text-xs text-slate-500 mt-0.5">Pilih kategori, lalu pilih subkategori dan barang yang ingin dibeli.</p>
              </div>
              <span className="shrink-0 inline-flex items-center rounded-full bg-[#FFF8E7] text-[#055A5E] px-3 py-1 text-[11px] font-bold">{selectedCount} barang dipilih</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {CATEGORIES.map((c) => {
                const Icon = CATEGORY_ICON[c];
                const active = category === c;
                return (
                  <button key={c} type="button" onClick={() => handleCategoryChange(c)}
                    className={'flex items-center gap-3 p-3.5 rounded-2xl border text-left transition-all min-h-[56px] ' + (active ? 'bg-[#087E83] text-white border-[#183B56] shadow-sm' : 'bg-[#DDF3EF] text-[#183B56] border-[#C5E5DF] hover:border-[#087E83]')}>
                    <span className={'flex h-10 w-10 items-center justify-center rounded-xl shrink-0 ' + (active ? 'bg-white/15 text-[#F5B82E]' : 'bg-white text-[#087E83] border border-[#C5E5DF]')}>
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </span>
                    <span className="text-sm font-bold leading-snug">{c}</span>
                  </button>
                );
              })}
            </div>

            <div className="border-t border-[#EEF9F7] pt-4">
              <div className="flex items-center justify-between mb-3">
                <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Subkategori</p>
                <span className="text-[11px] text-slate-400">{subCategories.length} subkategori</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {subCategories.map((s) => {
                  const active = resolvedSub?.id === s.id;
                  return (
                    <button key={s.id} type="button" onClick={() => setActiveSubId(s.id)}
                      className={'inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl border text-xs font-bold transition-all min-h-[42px] ' + (active ? 'bg-[#F5B82E] text-[#183B56] border-[#F5B82E] shadow-sm' : 'bg-white text-slate-700 border-[#C5E5DF] hover:border-[#F5B82E] hover:text-[#183B56]')}>
                      <span className={'flex h-6 w-6 items-center justify-center rounded-md ' + (active ? 'bg-[#087E83]/10' : 'bg-[#DDF3EF]')}>
                        <SubIcon name={s.icon} className="w-3.5 h-3.5" />
                      </span>
                      {s.name}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="border-t border-[#EEF9F7] pt-4">
              <div className="flex items-center justify-between gap-3 mb-3">
                <div>
                  <p className="text-sm font-extrabold text-[#183B56]">{resolvedSub ? resolvedSub.name : 'Pilih subkategori'}</p>
                  <p className="text-[11px] text-slate-500 mt-0.5">Pilih barang untuk dimasukkan ke daftar belanja.</p>
                </div>
                {flash && <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg animate-pulse">{flash}</span>}
              </div>

              <div key={resolvedSub?.id || 'none'} className="grid grid-cols-1 sm:grid-cols-2 gap-3" style={{ animation: 'fadeSlide .18s ease-out' }}>
                {(resolvedSub?.items ?? []).map((ci) => {
                  const existing = findExisting(ci.name);
                  const qty = existing?.quantity ?? 0;
                  const selected = qty > 0;
                  return (
                    <div key={ci.name} className={'rounded-2xl border p-3.5 transition-all ' + (selected ? 'bg-[#FFF8E7] border-[#F5B82E] shadow-sm' : 'bg-[#DDF3EF] border-[#C5E5DF] hover:border-[#C5E5DF]')}>
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-[#183B56] leading-snug">{ci.name}</p>
                          <p className="text-[11px] text-slate-500 mt-0.5">{ci.unitSize} {ci.unitLabel} · <span className="font-semibold text-[#055A5E]">~{formatRupiah(ci.basePrice)}</span></p>
                        </div>
                        {!selected ? (
                          <button type="button" onClick={() => handleAddCatalogItem(ci, resolvedSub?.name || category)}
                            className="shrink-0 inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-[#087E83] text-white text-[11px] font-bold hover:bg-[#245277] min-h-[36px]">
                            <Plus className="w-3.5 h-3.5" aria-hidden="true" /> Tambah
                          </button>
                        ) : (
                          <div className="shrink-0 inline-flex items-center gap-1 rounded-xl bg-white border border-[#F5B82E] p-0.5">
                            <button type="button" onClick={() => handleDecOrRemove(ci)} aria-label={`Kurangi ${ci.name}`} className="h-8 w-8 flex items-center justify-center rounded-lg hover:bg-[#DDF3EF] text-[#183B56]">
                              {qty === 1 ? <Trash2 className="w-3.5 h-3.5 text-red-500" /> : <Minus className="w-3.5 h-3.5" />}
                            </button>
                            <span className="w-7 text-center text-xs font-extrabold text-[#183B56] tabular-nums">{qty}</span>
                            <button type="button" onClick={() => handleAddCatalogItem(ci, resolvedSub?.name || category)} aria-label={`Tambah ${ci.name}`} className="h-8 w-8 flex items-center justify-center rounded-lg hover:bg-[#DDF3EF] text-[#183B56]">
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </div>
                      {selected && <p className="mt-2 text-[10px] font-semibold text-emerald-700">✓ Ada di daftar belanja</p>}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <button type="button" onClick={handleSave} className="flex-1 rounded-xl bg-[#087E83] hover:bg-[#066A6E] text-white font-bold py-3.5 px-5 text-sm transition-colors min-h-[44px]">Simpan Anggaran</button>
            <button type="button" onClick={() => onNavigate('shopping-list')} className="flex-1 rounded-xl border border-[#C5E5DF] bg-white hover:border-[#087E83] text-[#183B56] font-bold py-3.5 px-5 text-sm transition-colors min-h-[44px]">Lihat Daftar Belanja</button>
          </div>
        </section>

        <aside className="lg:col-span-5 space-y-4">
          <div className="rounded-3xl bg-[#087E83] text-white p-5 sm:p-6 space-y-4 sticky top-24">
            <p className="text-xs font-bold uppercase tracking-wide text-slate-300">Ringkasan Belanja</p>
            <div>
              <p className="text-xs text-slate-300">Estimasi total belanja</p>
              <p className="text-2xl font-extrabold mt-1 tabular-nums">{formatRupiah(estimatedTotal)}</p>
              <p className="text-[11px] text-slate-400 mt-1">Dari {selectedCount} barang di daftar belanja</p>
            </div>
            <div className="h-px bg-white/15" />
            <div className="space-y-2 text-sm">
              <div className="flex justify-between gap-4"><span className="text-slate-300">Budget</span><span className="font-bold tabular-nums">{formatRupiah(totalBudget)}</span></div>
              <div className="flex justify-between gap-4"><span className="text-slate-300">Cadangan ongkos</span><span className="font-bold tabular-nums">-{formatRupiah(transportReserve || 0)}</span></div>
              <div className="flex justify-between gap-4"><span className="text-slate-300">Budget efektif</span><span className="font-bold tabular-nums">{formatRupiah(effectiveBudget)}</span></div>
              <div className="h-px bg-white/10" />
              <div className="flex justify-between gap-4"><span className="text-slate-300">Sisa estimasi</span><span className={'font-extrabold tabular-nums ' + (remaining < 0 ? 'text-red-300' : 'text-emerald-300')}>{formatRupiah(remaining)}</span></div>
            </div>

            {overBudget ? (
              <div className="rounded-2xl bg-red-500/15 border border-red-400/30 p-3 flex gap-2.5 text-xs text-red-100">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>Estimasi belanja melebihi anggaran. Kurangi jumlah/barang atau naikkan budget.</span>
              </div>
            ) : (
              <div className="rounded-2xl bg-emerald-500/15 border border-emerald-400/30 p-3 text-xs text-emerald-100">
                Anggaran masih aman. Anda bisa lanjut ke daftar belanja.
              </div>
            )}

            <button type="button" onClick={() => { handleSave(); onNavigate('shopping-list'); }}
              className="w-full rounded-xl bg-[#F5B82E] hover:bg-[#E9A23B] text-[#183B56] font-extrabold py-3 px-4 text-sm transition-colors min-h-[44px]">
              Simpan &amp; Lanjut Belanja
            </button>

            <div className="pt-1">
              <p className="text-[11px] font-bold uppercase tracking-wide text-slate-300 mb-2">Barang dipilih ({selectedCount})</p>
              {items.length === 0 ? (
                <p className="text-xs text-slate-400">Belum ada barang. Pilih dari subkategori.</p>
              ) : (
                <ul className="space-y-2 max-h-56 overflow-auto pr-1">
                  {items.slice(0, 8).map((it) => (
                    <li key={it.id} className="flex items-center justify-between gap-2 text-xs">
                      <span className="text-slate-200 truncate">{it.name} <span className="text-slate-400">x{it.quantity}</span></span>
                      <span className="text-slate-300 tabular-nums shrink-0">{formatRupiah(estimateItemPrice(it) * it.quantity)}</span>
                    </li>
                  ))}
                  {items.length > 8 && <li className="text-[11px] text-slate-400">+{items.length - 8} barang lainnya…</li>}
                </ul>
              )}
            </div>
          </div>
        </aside>
      </div>

      <style>{`@keyframes fadeSlide{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:translateY(0)}}`}</style>
    </div>
  );
}

