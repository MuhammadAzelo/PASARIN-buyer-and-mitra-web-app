export type Priority = 'Utama' | 'Penting' | 'Tambahan';

export type BudgetPeriod = 'Harian' | 'Mingguan' | 'Bulanan' | 'Sesuai Kebutuhan';

export type BudgetCategory =
  | 'Sembako & Bahan Masak'
  | 'Bahan Segar & Lauk'
  | 'Minuman & Camilan'
  | 'Perawatan & Rumah Tangga';

export type UserSegment =
  | 'Mahasiswa - Anak Kos'
  | 'Rumah Tangga'
  | 'Pekerja Kantoran'
  | 'Perencana Harian';

export type UnitType = 'kg' | 'gr' | 'L' | 'ml' | 'pcs';

export type PageId =
  | 'landing'
  | 'auth'
  | 'dashboard'
  | 'budget'
  | 'shopping-list'
  | 'price-comparison'
  | 'optimizer'
  | 'savings'
  | 'history'
  | 'profile';

export interface Store {
  id: string;
  name: string;
  shortName: string;
  address: string;
  distanceKm: number;
  transportCost: number;
  transportMode: string;
  rating: number;
  reviewCount: number;
  photo?: string;
  promoSchedule?: string;
}

export interface StoreReview {
  id: string;
  storeId: string;
  author: string;
  rating: number;
  comment: string;
  photos?: string[];
  createdAt: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
}

export interface ShoppingItem {
  id: string;
  name: string;
  category: string;
  priority: Priority;
  quantity: number;
  checked: boolean;
  unitSize: number;
  unitLabel: UnitType;
  prices: Record<string, number>;
  stockByStore?: Record<string, number>;
}

export interface QuickAddPreset {
  id: string;
  name: string;
  category: string;
  priority: Priority;
  unitSize: number;
  unitLabel: UnitType;
  prices: Record<string, number>;
  stockByStore?: Record<string, number>;
}

export interface BudgetConfig {
  totalBudget: number;
  period: BudgetPeriod;
  category: BudgetCategory;
  transportReserve: number;
}

export interface TransactionItemDetail {
  name: string;
  quantity: number;
  storeName: string;
  unitPrice: number;
  subtotal: number;
}

export interface Transaction {
  id: string;
  strategyName: string;
  storeSummary: string;
  dateLabel: string;
  createdAt: number;
  totalSpent: number;
  savedAmount: number;
  items: TransactionItemDetail[];
}

export interface WeeklySavingPoint {
  week: string;
  budget: number;
  spent: number;
  saved: number;
}

export interface UserProfile {
  name: string;
  email: string;
  segment: UserSegment;
  monthlySavingsTarget: number;
  location: string;
  budgetWarningEnabled: boolean;
  includeTransportInOptimizer: boolean;
  onlyUncheckedInOptimizer: boolean;
  isPremium?: boolean;
}

export interface StrategyResult {
  id: 'hemat' | 'praktis' | 'prioritas';
  title: string;
  badge: string;
  description: string;
  storesUsed: Store[];
  itemsIncluded: Array<{
    item: ShoppingItem;
    store: Store;
    unitPrice: number;
    subtotal: number;
  }>;
  itemsTotal: number;
  transportTotal: number;
  grandTotal: number;
  remainingBudget: number;
  estimatedSavings: number;
  fitsBudget: boolean;
}
