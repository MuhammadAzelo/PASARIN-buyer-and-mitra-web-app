import type { BudgetConfig, ShoppingItem, Store, StrategyResult } from '../types';

function hashNum(seed: string): number {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  return h;
}

export function getItemPriceAtStore(item: ShoppingItem, store: Store): number {
  const direct = item.prices[store.id];
  if (typeof direct === 'number' && Number.isFinite(direct)) return direct;

  const known = Object.values(item.prices).filter(
    (v): v is number => typeof v === 'number' && Number.isFinite(v)
  );
  const base = known.length > 0 ? known.reduce((a, b) => a + b, 0) / known.length : 15000;

  const h = hashNum(`${item.id}|${store.id}`);
  const factor = 0.92 + (h % 17) / 100;
  const step = 500;
  return Math.max(step, Math.round((base * factor) / step) * step);
}

export function getItemStockAtStore(item: ShoppingItem, store: Store): number {
  const direct = item.stockByStore?.[store.id];
  if (typeof direct === 'number' && Number.isFinite(direct)) {
    return Math.max(0, Math.round(direct));
  }
  const h = hashNum(`stock|${item.name.toLowerCase()}|${store.id}`);
  // ~20% chance out of stock for realism, otherwise 3..22
  if (h % 5 === 0) return 0;
  return 3 + (h % 20);
}

export function isItemInStockAtStore(item: ShoppingItem, store: Store): boolean {
  return getItemStockAtStore(item, store) >= item.quantity;
}

export function getCheapestStoreForItem(
  item: ShoppingItem,
  stores: Store[]
): { store: Store; price: number } {
  const inStockStores = stores.filter((s) => getItemStockAtStore(item, s) > 0);
  const pool = inStockStores.length > 0 ? inStockStores : stores;
  let bestStore = pool[0];
  let bestPrice = getItemPriceAtStore(item, bestStore);

  for (const store of pool) {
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

  const maxBaselineTotal = items.reduce((sum, item) => {
    const maxPrice = Math.max(...stores.map((s) => getItemPriceAtStore(item, s)));
    return sum + maxPrice * item.quantity;
  }, 0);

  const maxStoresForSubset = Math.min(stores.length, 6);
  const subsetStores = stores.slice(0, maxStoresForSubset);
  const subsetCount = 1 << subsetStores.length;

  const findBestCombination = (targetItems: ShoppingItem[]) => {
    let best: {
      assigned: StrategyResult['itemsIncluded'];
      storesUsed: Store[];
      itemsTotal: number;
      transportTotal: number;
      grandTotal: number;
    } | null = null;

    for (let mask = 1; mask < subsetCount; mask++) {
      const activeStores = subsetStores.filter((_, idx) => (mask & (1 << idx)) !== 0);

      // Ensure every target item is available in at least one store in this subset (if any store globally has it)
      const feasible = targetItems.every((item) => {
        const hasGlobalStock = subsetStores.some((s) => getItemStockAtStore(item, s) > 0);
        if (!hasGlobalStock) return true;
        return activeStores.some((s) => getItemStockAtStore(item, s) > 0);
      });
      if (!feasible) continue;

      let itemsTotal = 0;
      const assigned = targetItems.map((item) => {
        const inStockInSubset = activeStores.filter((s) => getItemStockAtStore(item, s) > 0);
        const candidates = inStockInSubset.length > 0 ? inStockInSubset : activeStores;
        let chosenStore = candidates[0];
        let chosenPrice = getItemPriceAtStore(item, chosenStore);
        for (const s of candidates) {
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

      const usedStoreIds = new Set(assigned.map((a) => a.store.id));
      const storesUsed = activeStores.filter((s) => usedStoreIds.has(s.id));
      const transportTotal = storesUsed.reduce(
        (sum, s) => sum + getStoreTransport(s, includeTransport),
        0
      );
      const grandTotal = itemsTotal + transportTotal;

      if (!best || grandTotal < best.grandTotal) {
        best = { assigned, storesUsed, itemsTotal, transportTotal, grandTotal };
      }
    }

    return best;
  };

  // 1. Strategi Paling Hemat (split-store respecting stock)
  const hematCombo = findBestCombination(items);
  const bestHemat: StrategyResult | null = hematCombo
    ? (() => {
        const remaining = budget.totalBudget - hematCombo.grandTotal;
        return {
          id: 'hemat',
          title: 'Strategi Paling Hemat',
          badge:
            remaining >= 0
              ? 'Rekomendasi Terbaik - Sesuai Budget'
              : 'Melebihi Budget - Perlu Penyesuaian',
          description:
            hematCombo.storesUsed.length > 1
              ? `Kombinasi ${hematCombo.storesUsed.map((s) => s.shortName).join(' & ')} dengan stok tersedia dan total terendah.`
              : `Belanja di ${hematCombo.storesUsed[0]?.shortName ?? '1 toko'} sudah memberikan total paling hemat.`,
          storesUsed: hematCombo.storesUsed,
          itemsIncluded: hematCombo.assigned,
          itemsTotal: hematCombo.itemsTotal,
          transportTotal: hematCombo.transportTotal,
          grandTotal: hematCombo.grandTotal,
          remainingBudget: remaining,
          estimatedSavings: Math.max(
            0,
            Math.max(budget.totalBudget - hematCombo.grandTotal, maxBaselineTotal - hematCombo.grandTotal)
          ),
          fitsBudget: remaining >= 0,
        };
      })()
    : null;

  // 2. Strategi Paling Praktis (single store that stocks all items, fallback to any single store)
  const fullStockStores = stores.filter((store) =>
    items.every((item) => getItemStockAtStore(item, store) > 0)
  );
  const praktisPool = fullStockStores.length > 0 ? fullStockStores : stores;
  let bestPraktis: StrategyResult | null = null;
  for (const store of praktisPool) {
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
        badge: remaining >= 0 ? '1 Toko - Lengkap - Sesuai Budget' : '1 Toko - Melebihi Budget',
        description: `Seluruh daftar belanja tersedia dalam 1 kali kunjungan ke ${store.name}.`,
        storesUsed: [store],
        itemsIncluded: assigned,
        itemsTotal,
        transportTotal,
        grandTotal,
        remainingBudget: remaining,
        estimatedSavings: Math.max(
          0,
          Math.max(budget.totalBudget - grandTotal, maxBaselineTotal - grandTotal)
        ),
        fitsBudget: remaining >= 0,
      };
    }
  }

  // 3. Strategi Sesuai Prioritas (Utama & Penting; if still over budget, Utama only)
  const coreItems = items.filter((item) => item.priority !== 'Tambahan');
  const utamaItems = items.filter((item) => item.priority === 'Utama');
  let targetPriorityItems = coreItems.length > 0 ? coreItems : items;
  let prioritasCombo = findBestCombination(targetPriorityItems);
  let droppedNote =
    items.length - targetPriorityItems.length > 0
      ? `${items.length - targetPriorityItems.length} barang Tambahan ditunda.`
      : 'Semua barang bertipe Utama/Penting.';

  if (
    prioritasCombo &&
    prioritasCombo.grandTotal > budget.totalBudget &&
    utamaItems.length > 0 &&
    utamaItems.length < targetPriorityItems.length
  ) {
    targetPriorityItems = utamaItems;
    prioritasCombo = findBestCombination(utamaItems);
    droppedNote = `Fokus ${utamaItems.length} barang Utama agar tetap masuk batas budget (${items.length - utamaItems.length} barang Penting/Tambahan ditunda).`;
  }

  const bestPrioritas: StrategyResult | null = prioritasCombo
    ? (() => {
        const remaining = budget.totalBudget - prioritasCombo.grandTotal;
        return {
          id: 'prioritas',
          title: 'Strategi Sesuai Prioritas',
          badge:
            remaining >= 0
              ? 'Fokus Kebutuhan Utama - Sesuai Budget'
              : 'Fokus Kebutuhan Utama - Melebihi Budget',
          description: `Memprioritaskan ${targetPriorityItems.length} barang penting. ${droppedNote}`,
          storesUsed: prioritasCombo.storesUsed,
          itemsIncluded: prioritasCombo.assigned,
          itemsTotal: prioritasCombo.itemsTotal,
          transportTotal: prioritasCombo.transportTotal,
          grandTotal: prioritasCombo.grandTotal,
          remainingBudget: remaining,
          estimatedSavings: Math.max(
            0,
            Math.max(budget.totalBudget - prioritasCombo.grandTotal, maxBaselineTotal - prioritasCombo.grandTotal)
          ),
          fitsBudget: remaining >= 0,
        };
      })()
    : null;

  return [bestHemat, bestPraktis, bestPrioritas].filter(
    (s): s is StrategyResult => s !== null
  );
}
