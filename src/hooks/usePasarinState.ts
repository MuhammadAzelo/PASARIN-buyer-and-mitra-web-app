import { useEffect, useMemo, useState } from 'react';
import {
  INITIAL_BUDGET,
  INITIAL_SHOPPING_ITEMS,
  INITIAL_STORE_REVIEWS,
  INITIAL_TRANSACTIONS,
  INITIAL_USER,
  INITIAL_WEEKLY_SAVINGS,
  STORES,
} from '../data/initialData';
import type {
  BudgetConfig,
  PageId,
  Priority,
  ShoppingItem,
  Store,
  StoreReview,
  StrategyResult,
  Transaction,
  UnitType,
  UserProfile,
  WeeklySavingPoint,
} from '../types';
import { filterTransactionsByPeriod, formatRupiah } from '../utils/format';
import { computeStrategies } from '../utils/optimizer';
import { fetchNearbyStores, getCurrentPosition } from '../utils/location';
import { getStorePhoto } from '../utils/storeBrand';

const STORAGE_KEY = 'pasarin_web_state_v6';

interface PersistedState {
  isAuthenticated: boolean;
  user: UserProfile;
  budget: BudgetConfig;
  items: ShoppingItem[];
  transactions: Transaction[];
  weeklySavings: WeeklySavingPoint[];
  storeReviews: StoreReview[];
  stores: Store[];
  userLocation: { lat: number; lon: number } | null;
  activeStrategy: StrategyResult | null;
  completedSignature: string | null;
  budgetSaved: boolean;
  strategyChosen: boolean;
  priceCompared: boolean;
  freeExploreMode: boolean;
}

interface CheckoutNotice {
  tone: 'info' | 'success';
  title: string;
  detail: string;
}

function getChecklistSignature(items: ShoppingItem[]): string {
  return items.map((item) => item.id).sort().join('|');
}

function getDefaultState(): PersistedState {
  return {
    isAuthenticated: false,
    user: INITIAL_USER,
    budget: INITIAL_BUDGET,
    items: INITIAL_SHOPPING_ITEMS,
    transactions: INITIAL_TRANSACTIONS,
    weeklySavings: INITIAL_WEEKLY_SAVINGS,
    storeReviews: INITIAL_STORE_REVIEWS,
    stores: STORES,
    userLocation: null,
    activeStrategy: null,
    completedSignature: null,
    budgetSaved: true,
    strategyChosen: false,
    priceCompared: false,
    freeExploreMode: false,
  };
}

function loadState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultState();
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      ...getDefaultState(),
      ...parsed,
      stores: (Array.isArray(parsed.stores) && parsed.stores.length > 0 ? (parsed.stores as Store[]) : getDefaultState().stores).map((s) => ({ ...s, photo: s.photo || getStorePhoto(s.name) })),
      storeReviews: Array.isArray(parsed.storeReviews) ? (parsed.storeReviews as StoreReview[]) : getDefaultState().storeReviews,
    };
  } catch {
    return getDefaultState();
  }
}

export function usePasarinState() {
  const [state, setState] = useState<PersistedState>(loadState);
  const [activePage, setActivePage] = useState<PageId>(() =>
    state.isAuthenticated ? 'dashboard' : 'landing'
  );
  const [selectedCompareItemId, setSelectedCompareItemId] = useState<string>(
    () => state.items[0]?.id ?? ''
  );
  const [isLoadingNearbyStores, setIsLoadingNearbyStores] = useState(false);
  const [locationError, setLocationError] = useState<string>('');
  const [checkoutNotice, setCheckoutNotice] = useState<CheckoutNotice | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors in private browsing
    }
  }, [state]);

  const optimizerItems = useMemo(
    () =>
      state.user.onlyUncheckedInOptimizer
        ? state.items.filter((item) => !item.checked)
        : state.items,
    [state.items, state.user.onlyUncheckedInOptimizer]
  );

  const strategies = useMemo(
    () =>
      computeStrategies(
        optimizerItems,
        state.stores,
        state.budget,
        state.user.includeTransportInOptimizer
      ),
    [optimizerItems, state.stores, state.budget, state.user.includeTransportInOptimizer]
  );

  const bestStrategy = strategies[0] ?? null;

  // Stable estimate for the shopping list: always computed from the full list,
  // not just the unchecked items used by the optimizer.
  const overallBestStrategy = useMemo(
    () =>
      computeStrategies(
        state.items,
        state.stores,
        state.budget,
        state.user.includeTransportInOptimizer
      )[0] ?? null,
    [state.items, state.stores, state.budget, state.user.includeTransportInOptimizer]
  );

  const checklistCompleted =
    state.items.length > 0 &&
    state.items.every((item) => item.checked) &&
    getChecklistSignature(state.items) === state.completedSignature;

  const periodTransactions = useMemo(
    () => filterTransactionsByPeriod(state.transactions, state.budget.period),
    [state.transactions, state.budget.period]
  );

  const periodSpent = useMemo(
    () => periodTransactions.reduce((sum, t) => sum + t.totalSpent, 0),
    [periodTransactions]
  );

  const login = (emailOrPhone: string) => {
    setState((prev) => ({
      ...prev,
      isAuthenticated: true,
      user: {
        ...prev.user,
        email: emailOrPhone.trim() || prev.user.email,
      },
    }));
    setActivePage('dashboard');
  };

  const register = (payload: {
    name: string;
    email: string;
    segment: UserProfile['segment'];
  }) => {
    setState((prev) => ({
      ...prev,
      isAuthenticated: true,
      user: {
        ...prev.user,
        name: payload.name.trim() || prev.user.name,
        email: payload.email.trim() || prev.user.email,
        segment: payload.segment,
      },
      items: [],
      activeStrategy: null,
      completedSignature: null,
      budgetSaved: false,
      strategyChosen: false,
      priceCompared: false,
      freeExploreMode: false,
    }));
    setActivePage('budget');
    setCheckoutNotice({
      tone: 'info',
      title: 'Mulai dari Langkah 1: Atur Budget',
      detail: 'Tentukan nominal budget dan pilih barang kebutuhan Anda untuk membuka Smart Optimizer.',
    });
  };

  const startDemo = (segment?: UserProfile['segment']) => {
    const fresh = getDefaultState();
    setState({
      ...fresh,
      isAuthenticated: true,
      user: segment ? { ...fresh.user, segment } : fresh.user,
    });
    setActivePage('dashboard');
  };

  const logout = () => {
    setState((prev) => ({ ...prev, isAuthenticated: false }));
    setActivePage('landing');
  };

  const updateBudget = (nextBudget: BudgetConfig) => {
    setState((prev) => ({
      ...prev,
      budget: nextBudget,
      budgetSaved: nextBudget.totalBudget > 0,
      weeklySavings: prev.weeklySavings.map((w, idx) =>
        idx === prev.weeklySavings.length - 1
          ? { ...w, budget: nextBudget.totalBudget }
          : w
      ),
    }));
  };

  const finalizeShopping = (itemsSnapshot: ShoppingItem[]) => {
    const signature = getChecklistSignature(itemsSnapshot);
    const computedPlan =
      computeStrategies(
        itemsSnapshot,
        state.stores,
        state.budget,
        state.user.includeTransportInOptimizer
      )[0] ?? null;
    const active = state.activeStrategy;
    const plan =
      active && active.itemsIncluded.every((entry) => itemsSnapshot.some((item) => item.id === entry.item.id))
        ? active
        : computedPlan;

    setState((prev) => {
      if (!plan) {
        return {
          ...prev,
          items: itemsSnapshot,
          activeStrategy: null,
          completedSignature: signature,
        };
      }

      const randomCode = Math.floor(500 + Math.random() * 499);
      const now = new Date();
      const timeStr = now.toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
      });

      const newTransaction: Transaction = {
        id: `TRX-2026-${randomCode}`,
        strategyName: plan.title,
        storeSummary: plan.storesUsed.map((s) => s.shortName).join(' & '),
        dateLabel: `Hari ini - ${timeStr}`,
        createdAt: now.getTime(),
        totalSpent: plan.grandTotal,
        savedAmount: plan.estimatedSavings,
        items: plan.itemsIncluded.map((entry) => ({
          name: entry.item.name,
          quantity: entry.item.quantity,
          storeName: entry.store.name,
          unitPrice: entry.unitPrice,
          subtotal: entry.subtotal,
        })),
      };

      return {
        ...prev,
        items: itemsSnapshot,
        transactions: [newTransaction, ...prev.transactions],
        weeklySavings: prev.weeklySavings.map((w, idx) =>
          idx === prev.weeklySavings.length - 1
            ? {
                ...w,
                spent: plan.grandTotal,
                saved: plan.estimatedSavings,
              }
            : w
        ),
        activeStrategy: null,
        completedSignature: signature,
      };
    });

    if (plan) {
      setCheckoutNotice({
        tone: 'success',
        title: 'Belanja selesai!',
        detail: `${plan.itemsIncluded.length} barang · ${formatRupiah(plan.grandTotal)} tercatat di riwayat${
          plan.estimatedSavings > 0 ? ` · hemat ${formatRupiah(plan.estimatedSavings)}` : ''
        }.`,
      });
    } else {
      setCheckoutNotice({
        tone: 'success',
        title: 'Belanja selesai!',
        detail: 'Semua barang sudah diceklis dan daftar belanja ditandai selesai.',
      });
    }
    setActivePage('history');
  };

  const toggleItemChecked = (id: string) => {
    const nextItems = state.items.map((item) =>
      item.id === id ? { ...item, checked: !item.checked } : item
    );
    const allChecked = nextItems.length > 0 && nextItems.every((item) => item.checked);

    // Ceklis terakhir sekaligus menyelesaikan belanja dan mencatatnya ke riwayat.
    if (allChecked && getChecklistSignature(nextItems) !== state.completedSignature) {
      finalizeShopping(nextItems);
      return;
    }

    setState((prev) => {
      const nextStateItems = prev.items.map((item) =>
        item.id === id ? { ...item, checked: !item.checked } : item
      );
      const allUnchecked =
        nextStateItems.length > 0 && nextStateItems.every((item) => !item.checked);
      return {
        ...prev,
        items: nextStateItems,
        // Unchecking the whole list starts a fresh trip, so the next full
        // checklist can be recorded again. Unchecking one item keeps the
        // guard so an accidental re-check does not duplicate a transaction.
        completedSignature: allUnchecked ? null : prev.completedSignature,
      };
    });
  };

  const checkAllItems = () => {
    if (state.items.length === 0) return;

    // When the trip is already recorded, the shortcut turns into "Batal Ceklis".
    if (checklistCompleted) {
      setState((prev) => ({
        ...prev,
        items: prev.items.map((item) => (item.checked ? { ...item, checked: false } : item)),
        completedSignature: null,
      }));
      return;
    }

    const nextItems = state.items.map((item) => ({ ...item, checked: true }));
    finalizeShopping(nextItems);
  };

  const updateItemQuantity = (id: string, delta: number) => {
    setState((prev) => ({
      ...prev,
      activeStrategy: null,
      items: prev.items.map((item) =>
        item.id === id
          ? { ...item, quantity: Math.max(1, item.quantity + delta) }
          : item
      ),
    }));
  };

  const cycleItemPriority = (id: string) => {
    const order: Priority[] = ['Utama', 'Penting', 'Tambahan'];
    setState((prev) => ({
      ...prev,
      activeStrategy: null,
      items: prev.items.map((item) => {
        if (item.id !== id) return item;
        const nextPriority = order[(order.indexOf(item.priority) + 1) % order.length];
        return { ...item, priority: nextPriority };
      }),
    }));
  };

  const removeItem = (id: string) => {
    setState((prev) => {
      const nextItems = prev.items.filter((item) => item.id !== id);
      if (selectedCompareItemId === id) {
        setSelectedCompareItemId(nextItems[0]?.id ?? '');
      }
      return { ...prev, items: nextItems, activeStrategy: null };
    });
  };

  const addItem = (payload: {
    name: string;
    category: string;
    priority: Priority;
    unitSize: number;
    unitLabel: UnitType;
    prices: Record<string, number>;
  }) => {
    const newItem: ShoppingItem = {
      id: `item-${Date.now()}`,
      name: payload.name.trim(),
      category: payload.category,
      priority: payload.priority,
      quantity: 1,
      checked: false,
      unitSize: Math.max(0.1, payload.unitSize || 1),
      unitLabel: payload.unitLabel,
      prices: payload.prices,
    };
    setState((prev) => ({
      ...prev,
      items: [...prev.items, newItem],
      activeStrategy: null,
    }));
    setSelectedCompareItemId(newItem.id);
  };

  /**
   * Applying a strategy no longer books the transaction immediately.
   * It starts a shopping plan: the checklist is reset and the transaction
   * is recorded automatically once every item has been checked off.
   */
  const applyStrategy = (strategy: StrategyResult) => {
    const plannedIds = new Set(strategy.itemsIncluded.map((entry) => entry.item.id));
    setState((prev) => ({
      ...prev,
      activeStrategy: strategy,
      strategyChosen: true,
      completedSignature: null,
      items: prev.items.map((item) =>
        plannedIds.has(item.id) ? { ...item, checked: false } : item
      ),
    }));
    setCheckoutNotice({
      tone: 'info',
      title: 'Rencana belanja diterapkan',
      detail: `${strategy.title} · ${formatRupiah(strategy.grandTotal)}. Daftar Belanja sekarang terbuka; ceklis barang saat dibeli.`,
    });
  };

  const markPriceCompared = () => {
    setState((prev) => (prev.priceCompared ? prev : { ...prev, priceCompared: true }));
  };

  const toggleFreeExploreMode = () => {
    setState((prev) => ({
      ...prev,
      freeExploreMode: !prev.freeExploreMode,
    }));
  };

  const step1Ready = state.budgetSaved && state.budget.totalBudget > 0 && state.items.length > 0;
  const step2Ready = state.strategyChosen || state.activeStrategy !== null;

  const isPageUnlocked = (page: PageId): boolean => {
    if (state.freeExploreMode) return true;
    if (page === 'optimizer') return step1Ready;
    if (page === 'shopping-list') return step1Ready && step2Ready;
    if (page === 'price-comparison') return step1Ready;
    return true;
  };

  const getLockedReason = (page: PageId): string | null => {
    if (isPageUnlocked(page)) return null;
    if (page === 'optimizer') {
      return 'Selesaikan Langkah 1 (Atur Budget & pilih minimal 1 barang) terlebih dahulu untuk membuka Smart Optimizer.';
    }
    if (page === 'shopping-list') {
      return step1Ready
        ? 'Pilih salah satu strategi di Langkah 2 (Smart Optimizer) terlebih dahulu untuk membuka Daftar Belanja.'
        : 'Selesaikan Langkah 1 (Atur Budget) dan Langkah 2 (Smart Optimizer) terlebih dahulu.';
    }
    if (page === 'price-comparison') {
      return 'Pilih minimal 1 barang di Langkah 1 (Atur Budget) agar toko dan stok dapat dibandingkan.';
    }
    return null;
  };

  const updateUserPreferences = (patch: Partial<UserProfile>) => {
    setState((prev) => ({
      ...prev,
      user: { ...prev.user, ...patch },
    }));
  };

  const addStoreReview = (payload: {
    storeId: string;
    author: string;
    rating: number;
    comment: string;
    photos?: string[];
  }) => {
    const author = payload.author.trim() || state.user.name || 'Pengguna';
    const comment = payload.comment.trim();
    if (!comment) return;
    const photos = (payload.photos ?? []).filter(Boolean).slice(0, 3);
    setState((prev) => {
      const mineIdx = prev.storeReviews.findIndex(
        (r) => r.storeId === payload.storeId && r.author.trim().toLowerCase() === author.toLowerCase()
      );
      if (mineIdx >= 0) {
        const next = [...prev.storeReviews];
        next[mineIdx] = {
          ...next[mineIdx],
          rating: Math.min(5, Math.max(1, Math.round(payload.rating))),
          comment,
          photos,
          createdAt: Date.now(),
        };
        return { ...prev, storeReviews: next };
      }
      const review: StoreReview = {
        id: `rv-${Date.now()}`,
        storeId: payload.storeId,
        author,
        rating: Math.min(5, Math.max(1, Math.round(payload.rating))),
        comment,
        photos: photos.length > 0 ? photos : undefined,
        createdAt: Date.now(),
      };
      return { ...prev, storeReviews: [review, ...prev.storeReviews] };
    });
  };

  const detectNearbyStores = async () => {
    setIsLoadingNearbyStores(true);
    setLocationError('');
    try {
      const pos = await getCurrentPosition();
      const nearby = await fetchNearbyStores(pos, 4000);
      if (nearby.length === 0) {
        setLocationError('Tidak ditemukan toko/supermarket terdekat di radius 4 km. Coba lagi di area lain.');
        return;
      }
      const mappedStores: Store[] = nearby.map((s, idx) => ({
        id: s.id,
        name: s.name,
        shortName: s.shortName,
        address: s.address,
        distanceKm: s.distanceKm,
        transportCost: s.transportCost,
        transportMode: s.transportMode,
        rating: Number((4.6 - idx * 0.15).toFixed(1)),
        reviewCount: Math.max(8, 60 - idx * 7),
        photo: getStorePhoto(s.name),
      }));
      setState((prev) => ({
        ...prev,
        stores: mappedStores,
        userLocation: pos,
        user: { ...prev.user, location: 'Sekitar lokasi Anda (GPS)' },
      }));
    } catch (e) {
      setLocationError(e instanceof Error ? e.message : 'Gagal mendeteksi lokasi.');
    } finally {
      setIsLoadingNearbyStores(false);
    }
  };

  const resetDemoData = () => {
    const fresh: PersistedState = {
      ...getDefaultState(),
      isAuthenticated: true,
    };
    setState(fresh);
    setSelectedCompareItemId(fresh.items[0]?.id ?? '');
    setActivePage('dashboard');
    setLocationError('');
    setCheckoutNotice(null);
  };

  const dismissCheckoutNotice = () => setCheckoutNotice(null);

  return {
    state,
    activePage,
    setActivePage,
    selectedCompareItemId,
    setSelectedCompareItemId,
    optimizerItems,
    strategies,
    bestStrategy,
    overallBestStrategy,
    checklistCompleted,
    periodTransactions,
    periodSpent,
    isLoadingNearbyStores,
    locationError,
    checkoutNotice,
    dismissCheckoutNotice,
    step1Ready,
    step2Ready,
    isPageUnlocked,
    getLockedReason,
    markPriceCompared,
    toggleFreeExploreMode,
    startDemo,
    login,
    register,
    logout,
    updateBudget,
    toggleItemChecked,
    checkAllItems,
    updateItemQuantity,
    cycleItemPriority,
    removeItem,
    addItem,
    applyStrategy,
    updateUserPreferences,
    addStoreReview,
    detectNearbyStores,
    resetDemoData,
  };
}
