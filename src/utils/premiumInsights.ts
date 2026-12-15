import { BUDGET_CATALOG, getCatalogByCategory } from '../data/budgetCatalog';
import type { BudgetCategory, ShoppingItem, Store, UnitType } from '../types';
import { getCheapestStoreForItem } from './optimizer';

export interface TimingItemEntry {
  item: ShoppingItem;
  bucket: 'today' | 'weekend';
  reason: string;
  promoWindow: string;
  storeName: string;
  estimatedDiscount: number;
}

export interface TimingRecommendation {
  buyToday: TimingItemEntry[];
  delayToWeekend: TimingItemEntry[];
  totalTimingSavings: number;
}

export interface ExtraSavingSuggestion {
  id: string;
  itemId: string;
  type: 'kemasan' | 'substitusi';
  typeLabel: string;
  currentName: string;
  suggestedName: string;
  currentPrice: number;
  suggestedPrice: number;
  savingsAmount: number;
  reason: string;
  newUnitSize: number;
  newUnitLabel: UnitType;
  discountFactor: number;
}

const URGENT_KEYWORDS = [
  'beras',
  'telur',
  'bayam',
  'kangkung',
  'ayam',
  'ikan',
  'daging',
  'tahu',
  'tempe',
  'roti',
  'tomat',
  'cabai',
  'bawang',
  'wortel',
  'kentang',
  'pisang',
  'apel',
  'makanan bayi',
];
const PROMO_JSM_KEYWORDS = [
  'minyak',
  'sabun',
  'deterjen',
  'detergen',
  'sampo',
  'mi instan',
  'mie instan',
  'kopi',
  'gula',
  'tisu',
  'pewangi',
  'pelembut',
  'pembersih',
  'popok',
  'susu',
  'biskuit',
  'snack',
];

export function computeTimingRecommendation(
  items: ShoppingItem[],
  stores: Store[]
): TimingRecommendation {
  const buyToday: TimingItemEntry[] = [];
  const delayToWeekend: TimingItemEntry[] = [];

  if (items.length === 0 || stores.length === 0) {
    return { buyToday, delayToWeekend, totalTimingSavings: 0 };
  }

  const jsmStore =
    stores.find((s) => (s.promoSchedule ?? '').toLowerCase().includes('jsm')) ?? stores[0];

  for (const item of items) {
    const lower = item.name.toLowerCase();
    const cheapest = getCheapestStoreForItem(item, stores);
    const isUrgentKeyword = URGENT_KEYWORDS.some((kw) => lower.includes(kw));
    const isPromoKeyword = PROMO_JSM_KEYWORDS.some((kw) => lower.includes(kw));

    const shouldDelay =
      item.priority !== 'Utama' && (isPromoKeyword || !isUrgentKeyword);

    if (shouldDelay) {
      const rate =
        lower.includes('minyak') ||
        lower.includes('sabun') ||
        lower.includes('deterjen') ||
        lower.includes('popok') ||
        lower.includes('susu')
          ? 0.14
          : 0.1;
      const estDiscount = Math.max(
        1000,
        Math.round((cheapest.price * item.quantity * rate) / 500) * 500
      );
      delayToWeekend.push({
        item,
        bucket: 'weekend',
        reason: 'Sering masuk katalog promo akhir pekan (JSM)',
        promoWindow: jsmStore.promoSchedule || 'JSM Jumat-Minggu',
        storeName: jsmStore.shortName,
        estimatedDiscount: estDiscount,
      });
    } else {
      buyToday.push({
        item,
        bucket: 'today',
        reason:
          item.priority === 'Utama'
            ? 'Kebutuhan Utama dan harga relatif stabil harian'
            : 'Bahan segar atau kebutuhan mendesak hari ini',
        promoWindow: cheapest.store.promoSchedule || 'Harga Harian Stabil',
        storeName: cheapest.store.shortName,
        estimatedDiscount: 0,
      });
    }
  }

  const totalTimingSavings = delayToWeekend.reduce((sum, e) => sum + e.estimatedDiscount, 0);

  return { buyToday, delayToWeekend, totalTimingSavings };
}

function itemMatchesBudgetCategory(
  item: ShoppingItem,
  activeCategory: BudgetCategory
): boolean {
  const cat = getCatalogByCategory(activeCategory);
  if (!cat) return true;

  const itemCatLower = item.category.toLowerCase();
  const itemNameLower = item.name.toLowerCase();

  // If the item explicitly belongs to a known catalog subcategory, trust its owning BudgetCategory strictly
  const owningCatalog = BUDGET_CATALOG.find((c) =>
    c.subCategories.some((sub) => sub.name.toLowerCase() === itemCatLower)
  );
  if (owningCatalog) {
    return owningCatalog.id === activeCategory;
  }

  // Fallback for legacy/manual/demo items without a catalog subcategory name
  if (activeCategory === 'Sembako & Bahan Masak') {
    return (
      itemCatLower.includes('sembako') ||
      itemCatLower.includes('bumbu') ||
      itemNameLower.includes('mi instan') ||
      itemNameLower.includes('beras') ||
      itemNameLower.includes('minyak') ||
      itemNameLower.includes('gula')
    );
  }
  if (activeCategory === 'Bahan Segar & Lauk') {
    return (
      itemCatLower.includes('lauk') ||
      itemCatLower.includes('protein') ||
      itemCatLower.includes('sayur') ||
      itemNameLower.includes('telur')
    );
  }
  if (activeCategory === 'Perawatan & Rumah Tangga') {
    return (
      itemCatLower.includes('perawatan') ||
      itemCatLower.includes('kebersihan') ||
      itemCatLower.includes('cuci') ||
      itemCatLower.includes('anak') ||
      itemNameLower.includes('sabun') ||
      itemNameLower.includes('deterjen')
    );
  }
  if (activeCategory === 'Minuman & Camilan') {
    return (
      itemCatLower.includes('minuman') ||
      itemCatLower.includes('camilan') ||
      itemNameLower.includes('kopi') ||
      itemNameLower.includes('teh')
    );
  }

  return false;
}

export function computeExtraSavingsSuggestions(
  items: ShoppingItem[],
  stores: Store[],
  activeCategory?: BudgetCategory
): ExtraSavingSuggestion[] {
  if (items.length === 0 || stores.length === 0) return [];

  const suggestions: ExtraSavingSuggestion[] = [];

  // Strictly match the currently selected Kategori Kebutuhan so old-category items never linger
  const scopedItems = activeCategory
    ? items.filter((item) => itemMatchesBudgetCategory(item, activeCategory))
    : items;

  // Process newest items first so items just added from the active category appear first
  const orderedItems = [...scopedItems].reverse();

  for (const item of orderedItems) {
    const lower = item.name.toLowerCase();
    if (lower.includes('(hemat)') || lower.includes('ekonomis') || lower.includes('2 l')) {
      continue;
    }

    const cheapest = getCheapestStoreForItem(item, stores);
    const currentLineTotal = cheapest.price * item.quantity;

    if (lower.includes('popok')) {
      const factor = 0.88;
      const suggestedLine = Math.round((currentLineTotal * factor) / 500) * 500;
      const savings = Math.max(2500, currentLineTotal - suggestedLine);
      suggestions.push({
        id: `sug-${item.id}`,
        itemId: item.id,
        type: 'kemasan',
        typeLabel: 'Ganti Kemasan',
        currentName: item.name,
        suggestedName: 'Popok Bayi Paket Jumbo Ekonomis (Hemat)',
        currentPrice: currentLineTotal,
        suggestedPrice: currentLineTotal - savings,
        savingsAmount: savings,
        reason: 'Kemasan jumbo menurunkan biaya per lembar popok hingga 12%.',
        newUnitSize: item.unitSize,
        newUnitLabel: item.unitLabel,
        discountFactor: factor,
      });
    } else if (lower.includes('susu')) {
      const factor = 0.9;
      const suggestedLine = Math.round((currentLineTotal * factor) / 500) * 500;
      const savings = Math.max(2000, currentLineTotal - suggestedLine);
      suggestions.push({
        id: `sug-${item.id}`,
        itemId: item.id,
        type: 'kemasan',
        typeLabel: 'Ganti Kemasan',
        currentName: item.name,
        suggestedName: `${item.name} Box Refill Ekonomis (Hemat)`,
        currentPrice: currentLineTotal,
        suggestedPrice: currentLineTotal - savings,
        savingsAmount: savings,
        reason: 'Kemasan box isi ulang lebih hemat dibanding kemasan kaleng/kecil.',
        newUnitSize: item.unitSize,
        newUnitLabel: item.unitLabel,
        discountFactor: factor,
      });
    } else if (lower.includes('tisu')) {
      const factor = 0.86;
      const suggestedLine = Math.round((currentLineTotal * factor) / 500) * 500;
      const savings = Math.max(1500, currentLineTotal - suggestedLine);
      suggestions.push({
        id: `sug-${item.id}`,
        itemId: item.id,
        type: 'kemasan',
        typeLabel: 'Ganti Kemasan',
        currentName: item.name,
        suggestedName: `${item.name} Multi-Pack Ekonomis (Hemat)`,
        currentPrice: currentLineTotal,
        suggestedPrice: currentLineTotal - savings,
        savingsAmount: savings,
        reason: 'Paket multi-pack lebih irit hingga 14% per bungkus.',
        newUnitSize: item.unitSize,
        newUnitLabel: item.unitLabel,
        discountFactor: factor,
      });
    } else if (lower.includes('minyak')) {
      const factor = item.quantity >= 2 ? 0.88 : 0.9;
      const suggestedLine = Math.round((currentLineTotal * factor) / 500) * 500;
      const savings = Math.max(1500, currentLineTotal - suggestedLine);
      suggestions.push({
        id: `sug-${item.id}`,
        itemId: item.id,
        type: 'kemasan',
        typeLabel: 'Ganti Kemasan',
        currentName: item.name,
        suggestedName:
          item.quantity >= 2
            ? 'Minyak Goreng Pouch 2 L (Hemat)'
            : 'Minyak Goreng Kemasan Ekonomis 1 L (Hemat)',
        currentPrice: currentLineTotal,
        suggestedPrice: currentLineTotal - savings,
        savingsAmount: savings,
        reason:
          item.quantity >= 2
            ? 'Beli 1 kemasan 2 L lebih murah per liter dibanding 2 kemasan 1 L.'
            : 'Varian kemasan ekonomis menurunkan harga per liter hingga 10%.',
        newUnitSize: item.quantity >= 2 ? 2 : item.unitSize,
        newUnitLabel: 'L',
        discountFactor: factor,
      });
    } else if (lower.includes('beras')) {
      const factor = 0.89;
      const suggestedLine = Math.round((currentLineTotal * factor) / 500) * 500;
      const savings = Math.max(3500, currentLineTotal - suggestedLine);
      suggestions.push({
        id: `sug-${item.id}`,
        itemId: item.id,
        type: 'substitusi',
        typeLabel: 'Auto-Substitusi',
        currentName: item.name,
        suggestedName: `Beras Medium Lokal ${item.unitSize} ${item.unitLabel} (Hemat)`,
        currentPrice: currentLineTotal,
        suggestedPrice: currentLineTotal - savings,
        savingsAmount: savings,
        reason: 'Alternatif beras lokal berkualitas setara dengan selisih harga lebih ringan.',
        newUnitSize: item.unitSize,
        newUnitLabel: item.unitLabel,
        discountFactor: factor,
      });
    } else if (lower.includes('sabun') || lower.includes('deterjen') || lower.includes('sampo')) {
      const factor = 0.84;
      const suggestedLine = Math.round((currentLineTotal * factor) / 500) * 500;
      const savings = Math.max(2000, currentLineTotal - suggestedLine);
      suggestions.push({
        id: `sug-${item.id}`,
        itemId: item.id,
        type: 'kemasan',
        typeLabel: 'Ganti Kemasan',
        currentName: item.name,
        suggestedName: `${item.name.replace(/refill/i, '').trim()} Pouch Ekonomis (Hemat)`,
        currentPrice: currentLineTotal,
        suggestedPrice: currentLineTotal - savings,
        savingsAmount: savings,
        reason: 'Kemasan isi ulang ekonomis memangkas biaya hingga 16% untuk volume sama.',
        newUnitSize: item.unitSize,
        newUnitLabel: item.unitLabel,
        discountFactor: factor,
      });
    } else if (lower.includes('mi instan') || lower.includes('mie instan')) {
      const factor = 0.88;
      const suggestedLine = Math.round((currentLineTotal * factor) / 500) * 500;
      const savings = Math.max(1500, currentLineTotal - suggestedLine);
      suggestions.push({
        id: `sug-${item.id}`,
        itemId: item.id,
        type: 'substitusi',
        typeLabel: 'Auto-Substitusi',
        currentName: item.name,
        suggestedName: 'Mi Instan Paket Bundling 5 pcs (Hemat)',
        currentPrice: currentLineTotal,
        suggestedPrice: currentLineTotal - savings,
        savingsAmount: savings,
        reason: 'Paket bundling lebih ekonomis per bungkus dibanding beli satuan.',
        newUnitSize: item.unitSize,
        newUnitLabel: item.unitLabel,
        discountFactor: factor,
      });
    } else if (currentLineTotal >= 10000) {
      // Dynamic suggestion for any other item from any category/subcategory
      const isPackFriendly = item.unitLabel === 'ml' || item.unitLabel === 'L' || item.unitLabel === 'gr';
      const factor = 0.9;
      const suggestedLine = Math.round((currentLineTotal * factor) / 500) * 500;
      const savings = Math.max(1000, currentLineTotal - suggestedLine);
      suggestions.push({
        id: `sug-${item.id}`,
        itemId: item.id,
        type: isPackFriendly ? 'kemasan' : 'substitusi',
        typeLabel: isPackFriendly ? 'Ganti Kemasan' : 'Auto-Substitusi',
        currentName: item.name,
        suggestedName: isPackFriendly
          ? `${item.name} Kemasan Ekonomis (Hemat)`
          : `${item.name} Varian Lokal Ekonomis (Hemat)`,
        currentPrice: currentLineTotal,
        suggestedPrice: currentLineTotal - savings,
        savingsAmount: savings,
        reason: isPackFriendly
          ? `Kemasan ekonomis untuk ${item.category} menekan biaya per satuan hingga 10%.`
          : `Alternatif setara pada kategori ${item.category} dengan harga lebih ringan.`,
        newUnitSize: item.unitSize,
        newUnitLabel: item.unitLabel,
        discountFactor: factor,
      });
    }
  }

  return suggestions.slice(0, 6);
}
