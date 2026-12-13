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
import { filterTransactionsByPeriod } from '../utils/format';
import { computeStrategies } from '../utils/optimizer';
import { fetchNearbyStores, getCurrentPosition } from '../utils/location';
import { getStorePhoto } from '../utils/storeBrand';

const STORAGE_KEY = 'pasarin_web_state_v4';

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
}

function getDefaultState(): PersistedState {
  return {
    isAuthenticated: true,
    user: INITIAL_USER,
    budget: INITIAL_BUDGET,
    items: INITIAL_SHOPPING_ITEMS,
    transactions: INITIAL_TRANSACTIONS,
    weeklySavings: INITIAL_WEEKLY_SAVINGS,
    storeReviews: INITIAL_STORE_REVIEWS,
    stores: STORES,
    userLocation: null,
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
    state.isAuthenticated ? 'dashboard' : 'auth'
  );
  const [selectedCompareItemId, setSelectedCompareItemId] = useState<string>(
    () => state.items[0]?.id ?? ''
  );
  const [isLoadingNearbyStores, setIsLoadingNearbyStores] = useState(false);
  const [locationError, setLocationError] = useState<string>('');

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
    }));
    setActivePage('dashboard');
  };

  const logout = () => {
    setState((prev) => ({ ...prev, isAuthenticated: false }));
    setActivePage('auth');
  };

  const updateBudget = (nextBudget: BudgetConfig) => {
    setState((prev) => ({
      ...prev,
      budget: nextBudget,
      weeklySavings: prev.weeklySavings.map((w, idx) =>
        idx === prev.weeklySavings.length - 1
          ? { ...w, budget: nextBudget.totalBudget }
          : w
      ),
    }));
  };

  const toggleItemChecked = (id: string) => {
    setState((prev) => ({
      ...prev,
      items: prev.items.map((item) =>
        item.id === id ? { ...item, checked: !item.checked } : item
      ),
    }));
  };

  const updateItemQuantity = (id: string, delta: number) => {
    setState((prev) => ({
      ...prev,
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
      return { ...prev, items: nextItems };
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
    }));
    setSelectedCompareItemId(newItem.id);
  };

  const applyStrategy = (strategy: StrategyResult) => {
    const randomCode = Math.floor(500 + Math.random() * 499);
    const now = new Date();
    const timeStr = now.toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
    });

    const newTransaction: Transaction = {
      id: `TRX-2026-${randomCode}`,
      strategyName: strategy.title,
      storeSummary: strategy.storesUsed.map((s) => s.shortName).join(' & '),
      dateLabel: `Hari ini - ${timeStr}`,
      createdAt: Date.now(),
      totalSpent: strategy.grandTotal,
      savedAmount: strategy.estimatedSavings,
      items: strategy.itemsIncluded.map((entry) => ({
        name: entry.item.name,
        quantity: entry.item.quantity,
        storeName: entry.store.name,
        unitPrice: entry.unitPrice,
        subtotal: entry.subtotal,
      })),
    };

    setState((prev) => ({
      ...prev,
      transactions: [newTransaction, ...prev.transactions],
      weeklySavings: prev.weeklySavings.map((w, idx) =>
        idx === prev.weeklySavings.length - 1
          ? {
              ...w,
              spent: strategy.grandTotal,
              saved: strategy.estimatedSavings,
            }
          : w
      ),
    }));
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
    const fresh = getDefaultState();
    setState(fresh);
    setSelectedCompareItemId(fresh.items[0]?.id ?? '');
    setActivePage('dashboard');
    setLocationError('');
  };

  return {
    state,
    activePage,
    setActivePage,
    selectedCompareItemId,
    setSelectedCompareItemId,
    optimizerItems,
    strategies,
    bestStrategy,
    periodTransactions,
    periodSpent,
    isLoadingNearbyStores,
    locationError,
    login,
    register,
    logout,
    updateBudget,
    toggleItemChecked,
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
