import type { BudgetConfig, ShoppingItem, Store, StrategyResult } from '../types';

// deterministic per-item/store price when real price not available
function hashNum(seed: string): number {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  return h;
}

export function getItemPriceAtStore(item: ShoppingItem, store: Store): number {
  const direct = item.prices[store.id];
  if (typeof direct === 'number' && Number.isFinite(direct)) return direct;

  const known = Object.values(item.prices).filter((v): v is number => typeof v === 'number' && Number.isFinite(v));
  const base = known.length > 0 ? known.reduce((a, b) => a + b, 0) / known.length : 15000;

  // small stable variation per store+item (±8%) so comparisons still work for real nearby stores
  const h = hashNum(`${item.id}|${store.id}`);
  const factor = 0.92 + (h % 17) / 100; // 0.92 .. 1.08
  const step = 500;
  return Math.max(step, Math.round((base * factor) / step) * step);
}

export function getCheapestStoreForItem(
  item: ShoppingItem,
  stores: Store[]
): { store: Store; price: number } {
  let bestStore = stores[0];
  let bestPrice = getItemPriceAtStore(item, bestStore);

  for (const store of stores) {
    const price = getItemPriceAtStore(item, store);
    if (price < bestPrice) {
      bestPrice = price;
      bestStore = store;
    }
  }
  return { store: bestStore, price: bestPrice };
}

export function getPriceSpreadForItem(item: ShoppingItem, stores: Store[]): number {
  const prices = stores.map((s) => getItemPriceAtStore(item, s));
  return Math.max(...prices) - Math.min(...prices);
}

function getStoreTransport(store: Store, includeTransport: boolean): number {
  return includeTransport ? store.transportCost : 0;
}

export function computeStrategies(
  items: ShoppingItem[],
  stores: Store[],
  budget: BudgetConfig,
  includeTransport: boolean
): StrategyResult[] {
  if (items.length === 0 || stores.length === 0) {
    return [];
  }

  // Baseline worst-case single-item sum (highest price per item) for savings calculation
  const maxBaselineTotal = items.reduce((sum, item) => {
    const maxPrice = Math.max(...stores.map((s) => getItemPriceAtStore(item, s)));
    return sum + maxPrice * item.quantity;
  }, 0);

  // 1. Strategi Paling Hemat: try all non-empty subsets of stores (cap combinations)
  let bestHemat: StrategyResult | null = null;
  const maxStoresForSubset = Math.min(stores.length, 6); // cap to avoid 2^n blowup
  const subsetStores = stores.slice(0, maxStoresForSubset);
  const subsetCount = 1 << subsetStores.length;

  for (let mask = 1; mask < subsetCount; mask++) {
    const activeStores = subsetStores.filter((_, idx) => (mask & (1 << idx)) !== 0);
    const transportTotal = activeStores.reduce(
      (sum, s) => sum + getStoreTransport(s, includeTransport),
      0
    );

    let itemsTotal = 0;
    const assigned = items.map((item) => {
      let chosenStore = activeStores[0];
      let chosenPrice = getItemPriceAtStore(item, chosenStore);
      for (const s of activeStores) {
        const p = getItemPriceAtStore(item, s);
        if (p < chosenPrice) {
          chosenPrice = p;
          chosenStore = s;
        }
      }
      const subtotal = chosenPrice * item.quantity;
      itemsTotal += subtotal;
      return { item, store: chosenStore, unitPrice: chosenPrice, subtotal };
    });

    const grandTotal = itemsTotal + transportTotal;
    const usedStoreIds = new Set(assigned.map((a) => a.store.id));
    const storesUsed = activeStores.filter((s) => usedStoreIds.has(s.id));

    if (!bestHemat || grandTotal < bestHemat.grandTotal) {
      const remaining = budget.totalBudget - grandTotal;
      bestHemat = {
        id: 'hemat',
        title: 'Strategi Paling Hemat',
        badge: remaining >= 0 ? 'Rekomendasi Terbaik - Sesuai Budget' : 'Rekomendasi Terbaik - Perlu Penyesuaian',
        description:
          storesUsed.length > 1
            ? `Kombinasi ${storesUsed.map((s) => s.shortName).join(' & ')} untuk total barang + transport terendah.`
            : `Belanja di ${storesUsed[0]?.shortName ?? '1 toko'} sudah memberikan total paling hemat.`,
        storesUsed,
        itemsIncluded: assigned,
        itemsTotal,
        transportTotal,
        grandTotal,
        remainingBudget: remaining,
        estimatedSavings: Math.max(0, Math.max(budget.totalBudget - grandTotal, maxBaselineTotal - grandTotal)),
        fitsBudget: remaining >= 0,
      };
    }
  }

  // 2. Strategi Paling Praktis: single store with lowest (itemsTotal + transport)
  let bestPraktis: StrategyResult | null = null;
  for (const store of stores) {
    const transportTotal = getStoreTransport(store, includeTransport);
    let itemsTotal = 0;
    const assigned = items.map((item) => {
      const unitPrice = getItemPriceAtStore(item, store);
      const subtotal = unitPrice * item.quantity;
      itemsTotal += subtotal;
      return { item, store, unitPrice, subtotal };
    });
    const grandTotal = itemsTotal + transportTotal;
    if (!bestPraktis || grandTotal < bestPraktis.grandTotal) {
      const remaining = budget.totalBudget - grandTotal;
      bestPraktis = {
        id: 'praktis',
        title: 'Strategi Paling Praktis',
        badge: remaining >= 0 ? '1 Toko - Cepat - Sesuai Budget' : '1 Toko - Cepat - Melebihi Budget',
        description: `Seluruh daftar belanja diselesaikan dalam 1 kali kunjungan ke ${store.name}.`,
        storesUsed: [store],
        itemsIncluded: assigned,
        itemsTotal,
        transportTotal,
        grandTotal,
        remainingBudget: remaining,
        estimatedSavings: Math.max(0, Math.max(budget.totalBudget - grandTotal, maxBaselineTotal - grandTotal)),
        fitsBudget: remaining >= 0,
      };
    }
  }

  // 3. Strategi Sesuai Prioritas: focus on Utama & Penting (exclude Tambahan)
  const priorityItems = items.filter((item) => item.priority !== 'Tambahan');
  const effectivePriorityItems = priorityItems.length > 0 ? priorityItems : items;
  let bestPrioritas: StrategyResult | null = null;

  for (let mask = 1; mask < subsetCount; mask++) {
    const activeStores = subsetStores.filter((_, idx) => (mask & (1 << idx)) !== 0);
    const transportTotal = activeStores.reduce(
      (sum, s) => sum + getStoreTransport(s, includeTransport),
      0
    );

    let itemsTotal = 0;
    const assigned = effectivePriorityItems.map((item) => {
      let chosenStore = activeStores[0];
      let chosenPrice = getItemPriceAtStore(item, chosenStore);
      for (const s of activeStores) {
        const p = getItemPriceAtStore(item, s);
        if (p < chosenPrice) {
          chosenPrice = p;
          chosenStore = s;
        }
      }
      const subtotal = chosenPrice * item.quantity;
      itemsTotal += subtotal;
      return { item, store: chosenStore, unitPrice: chosenPrice, subtotal };
    });

    const grandTotal = itemsTotal + transportTotal;
    const usedStoreIds = new Set(assigned.map((a) => a.store.id));
    const storesUsed = activeStores.filter((s) => usedStoreIds.has(s.id));

    if (!bestPrioritas || grandTotal < bestPrioritas.grandTotal) {
      const remaining = budget.totalBudget - grandTotal;
      const droppedCount = items.length - effectivePriorityItems.length;
      bestPrioritas = {
        id: 'prioritas',
        title: 'Strategi Sesuai Prioritas',
        badge: remaining >= 0 ? 'Fokus Kebutuhan Utama - Sesuai Budget' : 'Fokus Kebutuhan Utama - Melebihi Budget',
        description:
          droppedCount > 0
            ? `Memprioritaskan ${effectivePriorityItems.length} barang Utama & Penting (${droppedCount} barang Tambahan ditunda).`
            : 'Semua barang Anda bertipe Utama/Penting sehingga seluruhnya diprioritaskan.',
        storesUsed,
        itemsIncluded: assigned,
        itemsTotal,
        transportTotal,
        grandTotal,
        remainingBudget: remaining,
        estimatedSavings: Math.max(0, Math.max(budget.totalBudget - grandTotal, maxBaselineTotal - grandTotal)),
        fitsBudget: remaining >= 0,
      };
    }
  }

  return [bestHemat!, bestPraktis!, bestPrioritas!];
}
