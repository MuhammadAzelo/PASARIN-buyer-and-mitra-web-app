import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CalendarClock,
  Camera,
  CheckCircle2,
  ChevronDown,
  ClipboardList,
  Clock3,
  Crown,
  LocateFixed,
  Lock,
  ImagePlus,
  MapPin,
  MessageSquarePlus,
  Navigation as NavIcon,
  Package,
  Pencil,
  Search,
  SlidersHorizontal,
  Sparkles,
  Star,
  Store as StoreIcon,
  ThumbsUp,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import type { PageId, ShoppingItem, Store, StoreReview } from '../types';
import { formatNormalizedUnitPrice, formatRupiah } from '../utils/format';
import { getStorePhoto } from '../utils/storeBrand';
import {
  getCheapestStoreForItem,
  getItemPriceAtStore,
  getItemStockAtStore,
  isItemInStockAtStore,
} from '../utils/optimizer';
import { computeTimingRecommendation } from '../utils/premiumInsights';

interface PriceComparisonPageProps {
  items: ShoppingItem[];
  stores: Store[];
  selectedItemId: string;
  onSelectItem: (id: string) => void;
  onNavigate: (page: PageId) => void;
  storeReviews: StoreReview[];
  onAddReview: (payload: { storeId: string; author: string; rating: number; comment: string; photos?: string[] }) => void;
  currentUserName: string;
  onDetectNearbyStores: () => void;
  isLoadingNearbyStores: boolean;
  locationError: string;
  hasUserLocation: boolean;
  isPremium: boolean;
  onOpenUpgrade: () => void;
}

type SortKey = 'recommended' | 'distance' | 'rating' | 'transport';
type QuickFilter = 'all' | 'nearest' | 'toprated' | 'cheapest_transport' | 'open_now';

function ratingLabel(avg: number): string {
  if (avg >= 4.5) return 'Luar Biasa';
  if (avg >= 4.0) return 'Sangat Bagus';
  if (avg >= 3.5) return 'Bagus';
  return 'Cukup';
}

function computeStoreScore(store: Store, items: ShoppingItem[]): number {
  if (items.length === 0) {
    return store.distanceKm * 10000 - store.rating * 1000 + store.transportCost;
  }
  const total = items.reduce((sum, item) => sum + getItemPriceAtStore(item, store) * item.quantity, 0);
  const avg = total / items.length;
  return avg + store.transportCost + store.distanceKm * 1500 - store.rating * 2000;
}

function etaMinutes(distanceKm: number): number {
  if (distanceKm <= 0.6) return 8;
  if (distanceKm <= 2) return 10;
  if (distanceKm <= 5) return 18;
  return 28;
}

function brandKind(name: string): string {
  const n = name.toLowerCase();
  if (n.includes('alfamart')) return 'Alfamart';
  if (n.includes('alfamidi')) return 'Alfamidi';
  if (n.includes('indomaret')) return 'Indomaret';
  if (n.includes('superindo')) return 'Superindo';
  if (n.includes('hypermart')) return 'Hypermart';
  return 'Lainnya';
}

function brandInitials(name: string): string {
  const words = name.replace(/[^a-zA-Z0-9\s]/g, ' ').trim().split(/\s+/).filter(Boolean);
  return words.slice(0, 2).map((w) => w[0]?.toUpperCase() ?? '').join('') || 'TK';
}

function Stars({ value, size = 'sm' }: { value: number; size?: 'sm' | 'md' }) {
  const cls = size === 'md' ? 'h-5 w-5' : 'h-3.5 w-3.5';
  return (
    <div className="flex items-center gap-0.5" aria-label={`Rating ${value.toFixed(1)} dari 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          className={`${cls} ${n <= Math.round(value) ? 'fill-[#F5B82E] text-[#F5B82E]' : 'text-[#C5D6E1]'}`}
          aria-hidden="true"
        />
      ))}
    </div>
  );
}

function RatingBadge({ value, count }: { value: number; count: number }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="inline-flex h-7 min-w-[38px] items-center justify-center rounded-md bg-[#087E83] px-2 text-sm font-bold tabular-nums text-white">
        {value.toFixed(1)}
      </span>
      <span className="text-sm font-semibold text-[#183B56]">{ratingLabel(value)}</span>
      <span className="text-xs text-[#526D82]">({count} ulasan)</span>
    </div>
  );
}

const QUICK_CHIPS: { text: string }[] = [
  { text: 'Harga murah' },
  { text: 'Pelayanan ramah' },
  { text: 'Bersih' },
  { text: 'Lengkap' },
];

const QUICK_FILTERS: { id: QuickFilter; label: string }[] = [
  { id: 'all', label: 'Semua' },
  { id: 'nearest', label: 'Terdekat' },
  { id: 'toprated', label: 'Rating Tertinggi' },
  { id: 'cheapest_transport', label: 'Ongkos Termurah' },
  { id: 'open_now', label: 'Buka Sekarang' },
];

export function PriceComparisonPage({
  items,
  stores,
  selectedItemId,
  onSelectItem,
  onNavigate,
  storeReviews,
  onAddReview,
  currentUserName,
  onDetectNearbyStores,
  isLoadingNearbyStores,
  locationError,
  hasUserLocation,
  isPremium,
  onOpenUpgrade,
}: PriceComparisonPageProps) {
  void onSelectItem;
  const [storeQuery, setStoreQuery] = useState('');
  const [checkedItemIds, setCheckedItemIds] = useState<string[]>(() =>
    selectedItemId && items.some((i) => i.id === selectedItemId) ? [selectedItemId] : []
  );
  const [storeType, setStoreType] = useState('Semua');
  const [maxDistance, setMaxDistance] = useState('Semua');
  const [quickFilter, setQuickFilter] = useState<QuickFilter>('all');
  const [sortBy, setSortBy] = useState<SortKey>('recommended');
  const [activeStoreId, setActiveStoreId] = useState<string | null>(null);
  const [detailTab, setDetailTab] = useState<'ringkasan' | 'ulasan'>('ringkasan');
  const [reviewModalStoreId, setReviewModalStoreId] = useState<string | null>(null);
  const [toast, setToast] = useState('');

  const [draftRating, setDraftRating] = useState(5);
  const [draftComment, setDraftComment] = useState('');
  const [draftPhotos, setDraftPhotos] = useState<string[]>([]);
  const [draftHover, setDraftHover] = useState(0);
  const [reviewError, setReviewError] = useState('');
  const [photoError, setPhotoError] = useState('');
  const [lightbox, setLightbox] = useState<{ photos: string[]; index: number } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(''), 2200);
    return () => window.clearTimeout(t);
  }, [toast]);

  const typeOptions = useMemo(() => {
    const kinds = Array.from(new Set(stores.map((s) => brandKind(s.name))));
    const ordered = ['Alfamart', 'Indomaret', 'Alfamidi', 'Superindo', 'Hypermart', 'Lainnya'].filter((k) => kinds.includes(k));
    return ['Semua', ...ordered];
  }, [stores]);

  const storeStats = useMemo(() => {
    const map = new Map<string, { avg: number; count: number; reviews: StoreReview[] }>();
    for (const store of stores) {
      const reviews = storeReviews
        .filter((r) => r.storeId === store.id)
        .sort((a, b) => b.createdAt - a.createdAt);
      const avg = reviews.length > 0 ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : store.rating;
      map.set(store.id, { avg, count: reviews.length, reviews });
    }
    return map;
  }, [stores, storeReviews]);

  const toggleFilterItem = (id: string) => {
    setCheckedItemIds((prev) =>
      prev.includes(id) ? prev.filter((itemId) => itemId !== id) : [...prev, id]
    );
  };

  const checkedItems = useMemo(
    () => items.filter((item) => checkedItemIds.includes(item.id)),
    [items, checkedItemIds]
  );

  const ranked = useMemo(() => {
    const evalItems = checkedItems.length > 0 ? checkedItems : items;
    const base = stores.map((store) => {
      const availableCount = items.filter((item) => isItemInStockAtStore(item, store)).length;
      const checkedTotal = evalItems.reduce(
        (sum, item) =>
          isItemInStockAtStore(item, store)
            ? sum + getItemPriceAtStore(item, store) * item.quantity
            : sum,
        0
      );
      return {
        store,
        score: computeStoreScore(store, evalItems),
        availableCount,
        checkedTotal,
        ...storeStats.get(store.id)!,
      };
    });

    const queryLower = storeQuery.trim().toLowerCase();
    let filtered = base.filter(({ store }) => {
      if (
        queryLower &&
        !store.name.toLowerCase().includes(queryLower) &&
        !store.address.toLowerCase().includes(queryLower)
      ) {
        return false;
      }
      if (storeType !== 'Semua' && brandKind(store.name) !== storeType) return false;
      if (maxDistance !== 'Semua' && store.distanceKm > Number(maxDistance)) return false;
      // Narrow down stores: every checked item must be in stock at this store
      if (checkedItems.length > 0) {
        const hasAllChecked = checkedItems.every((item) => isItemInStockAtStore(item, store));
        if (!hasAllChecked) return false;
      }
      return true;
    });

    if (quickFilter === 'nearest') filtered = filtered.filter(({ store }) => store.distanceKm <= 3);
    if (quickFilter === 'toprated') filtered = filtered.filter(({ avg }) => avg >= 4);
    if (quickFilter === 'cheapest_transport') filtered = filtered.filter(({ store }) => store.transportCost <= 10000);

    const sorted = [...filtered].sort((a, b) => {
      if (sortBy === 'distance') return a.store.distanceKm - b.store.distanceKm;
      if (sortBy === 'rating') return b.avg - a.avg || a.store.distanceKm - b.store.distanceKm;
      if (sortBy === 'transport') return a.store.transportCost - b.store.transportCost || a.store.distanceKm - b.store.distanceKm;
      return a.score - b.score;
    });

    const scoreRank = new Map<string, number>();
    [...base].sort((a, b) => a.score - b.score).forEach((entry, idx) => scoreRank.set(entry.store.id, idx + 1));

    return sorted.map((entry) => ({ ...entry, rank: scoreRank.get(entry.store.id) ?? 99 }));
  }, [stores, items, checkedItems, storeStats, storeQuery, storeType, maxDistance, quickFilter, sortBy]);

  const activeStoreEntry = useMemo(() => ranked.find((r) => r.store.id === activeStoreId) ?? null, [ranked, activeStoreId]);

  const openReviewModal = (storeId: string) => {
    const mine = storeReviews.find((r) => r.storeId === storeId && r.author.trim().toLowerCase() === currentUserName.trim().toLowerCase());
    setDraftRating(mine?.rating ?? 5);
    setDraftComment(mine?.comment ?? '');
    setDraftPhotos(mine?.photos ?? []);
    setReviewError('');
    setPhotoError('');
    setReviewModalStoreId(storeId);
  };

  const readPhotoAsDataUrl = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const maxSide = 1280;
          const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
          const canvas = document.createElement('canvas');
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          const ctx = canvas.getContext('2d');
          if (!ctx) { reject(new Error('no-ctx')); return; }
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL('image/jpeg', 0.82));
        };
        img.onerror = () => reject(new Error('img-load'));
        img.src = String(reader.result || '');
      };
      reader.onerror = () => reject(new Error('read'));
      reader.readAsDataURL(file);
    });

  const handlePhotoPick = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = '';
    if (files.length === 0) return;
    const remaining = Math.max(0, 3 - draftPhotos.length);
    const picked = files.slice(0, remaining);
    if (files.length > remaining) setPhotoError('Maksimal 3 foto per ulasan.');
    const next: string[] = [];
    for (const file of picked) {
      if (!file.type.startsWith('image/')) { setPhotoError('File harus berupa gambar.'); continue; }
      if (file.size > 5 * 1024 * 1024) { setPhotoError('Ukuran foto maksimal 5MB per file.'); continue; }
      try {
        next.push(await readPhotoAsDataUrl(file));
      } catch {
        setPhotoError('Gagal memproses foto. Coba gambar lain.');
      }
    }
    if (next.length > 0) {
      setPhotoError('');
      setDraftPhotos((prev) => [...prev, ...next].slice(0, 3));
    }
  };

  const removeDraftPhoto = (idx: number) => {
    setDraftPhotos((prev) => prev.filter((_, i) => i !== idx));
  };

  const submitReview = (e: FormEvent) => {
    e.preventDefault();
    if (!reviewModalStoreId) return;
    const comment = draftComment.trim();
    if (!comment) { setReviewError('Tulis ulasan singkat dulu ya.'); return; }
    if (comment.length < 5) { setReviewError('Ulasan terlalu singkat (min. 5 karakter).'); return; }
    onAddReview({ storeId: reviewModalStoreId, author: currentUserName || 'Pengguna', rating: draftRating, comment, photos: draftPhotos });
    setReviewModalStoreId(null);
    setToast('Ulasan berhasil dikirim. Terima kasih!');
  };

  const activeItem = items[0] ?? null;
  const cheapestForActive = activeItem ? getCheapestStoreForItem(activeItem, stores) : null;
  const timingRec = useMemo(() => computeTimingRecommendation(items, stores), [items, stores]);
  const fieldClass =
    'w-full h-11 rounded-xl border border-[#DCEEEB] bg-[#F4FAF9] px-3 text-sm font-semibold text-[#183B56] focus:border-[#087E83] focus:bg-white focus:outline-none';

  return (
    <div className="space-y-5">
      {/* Page header */}
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#526D82]">Banding harga</p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#183B56] sm:text-3xl">Banding Harga Toko</h1>
          <p className="mt-1 max-w-2xl text-xs font-medium text-[#526D82] sm:text-sm">
            Temukan toko terdekat dengan total belanja paling hemat, sudah termasuk ongkos perjalanan.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#DCEEEB] bg-white px-4 py-2.5 text-xs font-bold text-[#183B56] transition-colors hover:border-[#087E83] hover:text-[#087E83]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Beranda
          </button>
          <button
            type="button"
            onClick={onDetectNearbyStores}
            disabled={isLoadingNearbyStores}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#087E83] px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#06666A] disabled:opacity-60"
          >
            <LocateFixed className="h-4 w-4" aria-hidden="true" />
            {isLoadingNearbyStores ? 'Mencari toko...' : 'Perbarui Lokasi'}
          </button>
        </div>
      </header>

      {/* Search & filter card */}
      <section aria-label="Pencarian toko" className="surface-card rounded-2xl p-4 sm:p-5">
        <div className="grid grid-cols-1 items-end gap-3 md:grid-cols-12">
          <div className="md:col-span-5">
            <label htmlFor="store-search-input" className="mb-1.5 block text-xs font-bold text-[#183B56]">
              Cari Nama / Lokasi Toko
            </label>
            <div className="flex h-11 items-center gap-2 rounded-xl border border-[#DCEEEB] bg-[#F4FAF9] px-3 focus-within:border-[#087E83] focus-within:bg-white">
              <Search className="h-4 w-4 shrink-0 text-[#087E83]" aria-hidden="true" />
              <input
                id="store-search-input"
                type="text"
                value={storeQuery}
                onChange={(e) => setStoreQuery(e.target.value)}
                placeholder="Cari Indomaret, Alfamart, Pasar, alamat..."
                className="w-full bg-transparent text-sm font-semibold text-[#183B56] placeholder:font-normal placeholder:text-[#8AA0B2] focus:outline-none"
              />
              <button
                type="button"
                onClick={onDetectNearbyStores}
                disabled={isLoadingNearbyStores}
                className="inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-lg bg-white px-2 text-[11px] font-bold text-[#087E83] hover:bg-[#E6F4F4] disabled:opacity-60"
                aria-label="Perbarui lokasi GPS"
              >
                <LocateFixed className="h-3.5 w-3.5" aria-hidden="true" />
                {hasUserLocation ? 'GPS Aktif' : 'GPS'}
              </button>
            </div>
          </div>

          <div className="md:col-span-3">
            <label htmlFor="store-type" className="mb-1.5 block text-xs font-bold text-[#183B56]">Jenis Toko</label>
            <div className="relative">
              <select
                id="store-type"
                value={storeType}
                onChange={(e) => setStoreType(e.target.value)}
                className={`${fieldClass} appearance-none pr-9`}
              >
                {typeOptions.map((t) => (
                  <option key={t} value={t}>{t === 'Semua' ? 'Semua Toko' : t}</option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#526D82]" aria-hidden="true" />
            </div>
          </div>

          <div className="md:col-span-2">
            <label htmlFor="max-distance" className="mb-1.5 block text-xs font-bold text-[#183B56]">Jarak Maks.</label>
            <div className="relative">
              <select
                id="max-distance"
                value={maxDistance}
                onChange={(e) => setMaxDistance(e.target.value)}
                className={`${fieldClass} appearance-none pr-9`}
              >
                <option value="Semua">Semua</option>
                <option value="1">1 km</option>
                <option value="3">3 km</option>
                <option value="5">5 km</option>
              </select>
              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#526D82]" aria-hidden="true" />
            </div>
          </div>

          <div className="md:col-span-2">
            <button
              type="button"
              onClick={onDetectNearbyStores}
              disabled={isLoadingNearbyStores}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#087E83] text-sm font-bold text-white transition-colors hover:bg-[#06666A] disabled:opacity-60"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
              {isLoadingNearbyStores ? 'Mencari...' : 'Cari Toko'}
            </button>
          </div>
        </div>

        <p className="mt-3 flex items-center gap-1.5 text-[11px] text-[#526D82]">
          <NavIcon className="h-3.5 w-3.5" aria-hidden="true" />
          Data toko dari OpenStreetMap berdasarkan lokasi GPS Anda. Harga barang untuk toko terdeteksi adalah estimasi perbandingan.
        </p>

        {locationError && (
          <div className="mt-3 flex items-start gap-2 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-3 py-2.5 text-xs text-[#B91C1C]">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <div className="flex-1">
              <p>{locationError}</p>
              <button type="button" onClick={onDetectNearbyStores} className="mt-1 font-bold underline underline-offset-2">Coba lagi</button>
            </div>
          </div>
        )}
      </section>

      {/* Multi-item availability & stock narrowing filter */}
      {items.length > 0 && (
        <section
          aria-label="Filter ketersediaan barang dan stok"
          className="surface-card rounded-2xl p-4 sm:p-5 space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-extrabold text-[#183B56] flex items-center gap-2">
                <Package className="h-4 w-4 text-[#087E83]" aria-hidden="true" />
                Filter Ketersediaan Barang di Toko
              </h2>
              <p className="mt-0.5 text-xs text-[#526D82]">
                Centang barang yang ingin dibeli sekaligus. Semakin banyak barang dicentang, daftar toko makin mengerucut ke toko yang stoknya lengkap.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-[#E6F4F4] px-3 py-1 text-xs font-bold tabular-nums text-[#087E83]">
                {checkedItems.length > 0
                  ? `${checkedItems.length} dicentang · ${ranked.length}/${stores.length} toko cocok`
                  : `Semua toko (${ranked.length})`}
              </span>
              {checkedItems.length > 0 ? (
                <button
                  type="button"
                  onClick={() => setCheckedItemIds([])}
                  className="rounded-lg border border-[#DCEEEB] bg-white px-2.5 py-1 text-xs font-bold text-[#526D82] hover:border-[#087E83] hover:text-[#183B56]"
                >
                  Reset
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setCheckedItemIds(items.map((i) => i.id))}
                  className="rounded-lg border border-[#DCEEEB] bg-white px-2.5 py-1 text-xs font-bold text-[#087E83] hover:bg-[#E6F4F4]"
                >
                  Centang Semua
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {items.map((item) => {
              const isChecked = checkedItemIds.includes(item.id);
              const inStockStoreCount = stores.filter((s) => isItemInStockAtStore(item, s)).length;
              return (
                <label
                  key={item.id}
                  className={`inline-flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-xs font-bold transition-colors ${
                    isChecked
                      ? 'border-[#087E83] bg-[#E6F4F4] text-[#087E83]'
                      : 'border-[#DCEEEB] bg-[#F4FAF9] text-[#183B56] hover:border-[#087E83]'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => toggleFilterItem(item.id)}
                    className="h-4 w-4 rounded border-[#C5E5DF] accent-[#087E83]"
                  />
                  <span>{item.name}</span>
                  <span className="rounded-md bg-white px-1.5 py-0.5 text-[10px] font-semibold tabular-nums text-[#526D82]">
                    {inStockStoreCount} toko
                  </span>
                </label>
              );
            })}
          </div>
        </section>
      )}

      {/* Timing Optimizer Banner on Banding Harga */}
      {items.length > 0 && timingRec.delayToWeekend.length > 0 && (
        <section
          aria-label="Jadwal promo dan waktu belanja"
          className="flex flex-col gap-3 rounded-2xl border border-[#FDE68A] bg-[#FEFCE8] p-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#D97706]">
              <CalendarClock className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="space-y-0.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-[#FEF3C7] px-2 py-0.5 text-[10px] font-extrabold text-[#92400E]">
                  <Crown className="h-3 w-3" aria-hidden="true" />
                  PASARIN Plus · Timing Optimizer
                </span>
              </div>
              <p className="text-xs font-extrabold text-[#183B56]">
                {isPremium
                  ? `Beli ${timingRec.buyToday.length} barang hari ini · Tunda ${timingRec.delayToWeekend.length} barang ke jadwal promo JSM (est. hemat +${formatRupiah(timingRec.totalTimingSavings)}).`
                  : `Ada ${timingRec.delayToWeekend.length} barang yang berpeluang lebih murah saat jadwal promo akhir pekan (est. +${formatRupiah(timingRec.totalTimingSavings)}).`}
              </p>
              {isPremium && (
                <p className="text-[11px] text-[#92400E]">
                  Disarankan tunda ke JSM:{' '}
                  <strong>
                    {timingRec.delayToWeekend.map((e) => e.item.name).join(', ')}
                  </strong>
                  .
                </p>
              )}
            </div>
          </div>
          {!isPremium && (
            <button
              type="button"
              onClick={onOpenUpgrade}
              className="inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#183B56] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#0F273A]"
            >
              <Lock className="h-3.5 w-3.5 text-[#FBBF24]" aria-hidden="true" />
              Lihat Rincian (Plus)
            </button>
          )}
        </section>
      )}

      {/* Filter bar */}
      <section aria-label="Filter toko" className="surface-card rounded-2xl p-3 sm:p-4">
        <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
          <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
            <SlidersHorizontal className="h-4 w-4 shrink-0 text-[#087E83]" aria-hidden="true" />
            {QUICK_FILTERS.map((chip) => {
              const active = quickFilter === chip.id;
              return (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => setQuickFilter(chip.id)}
                  aria-pressed={active}
                  className={`min-h-[38px] shrink-0 rounded-full border px-3.5 py-2 text-xs font-bold transition-colors ${
                    active
                      ? 'border-[#087E83] bg-[#087E83] text-white'
                      : 'border-[#DCEEEB] bg-white text-[#526D82] hover:border-[#087E83] hover:text-[#087E83]'
                  }`}
                >
                  {chip.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between gap-3 sm:justify-end">
            <p className="text-xs text-[#526D82]">
              Menampilkan <span className="font-bold tabular-nums text-[#183B56]">{ranked.length}</span> toko
            </p>
            <div className="relative">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortKey)}
                aria-label="Urutkan hasil"
                className="h-10 appearance-none rounded-xl border border-[#DCEEEB] bg-white pl-3 pr-9 text-xs font-semibold text-[#183B56] focus:border-[#087E83]"
              >
                <option value="recommended">Paling Direkomendasikan</option>
                <option value="distance">Jarak Terdekat</option>
                <option value="rating">Rating Tertinggi</option>
                <option value="transport">Ongkos Termurah</option>
              </select>
              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#526D82]" aria-hidden="true" />
            </div>
          </div>
        </div>
        {quickFilter === 'open_now' && (
          <p className="mt-2 text-[11px] text-[#526D82]">Info jam buka belum tersedia dari sumber peta. Semua toko ditampilkan.</p>
        )}
      </section>

      {/* Results */}
      {ranked.length === 0 ? (
        <div className="surface-card rounded-2xl p-10 text-center">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E6F4F4]">
            <StoreIcon className="h-7 w-7 text-[#087E83]" aria-hidden="true" />
          </div>
          <p className="text-base font-bold text-[#183B56]">Belum ada toko yang cocok</p>
          <p className="mt-1 text-sm text-[#526D82]">Coba perbarui lokasi GPS, perluas jarak, atau ubah filter.</p>
          <button
            type="button"
            onClick={onDetectNearbyStores}
            className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#087E83] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#06666A]"
          >
            <LocateFixed className="h-4 w-4" aria-hidden="true" /> Perbarui Lokasi
          </button>
        </div>
      ) : (
        <div className="space-y-3.5">
          {ranked.map(({ store, avg, count, rank, availableCount, checkedTotal }, idx) => {
            const isTop = rank === 1;
            const previewItems = checkedItems.length > 0 ? checkedItems : items.slice(0, 4);
            return (
              <article
                key={store.id}
                className={`overflow-hidden rounded-2xl bg-white shadow-[0_2px_8px_rgba(24,59,86,0.04)] transition-shadow hover:shadow-[0_8px_24px_rgba(24,59,86,0.08)] fade-slide-up ${
                  isTop ? 'border-2 border-[#087E83]' : 'border border-[#DCEEEB]'
                }`}
                style={{ animationDelay: `${Math.min(idx * 30, 200)}ms` }}
              >
                <div className="flex flex-col gap-4 p-4 sm:p-5 md:flex-row">
                  <div className="flex items-start gap-4 md:contents">
                    <div className="relative shrink-0">
                      <div
                        className={`flex h-20 w-20 items-center justify-center overflow-hidden rounded-xl border sm:h-24 sm:w-24 ${
                          isTop ? 'border-[#9FD3CC] bg-[#E6F4F4]' : 'border-[#DCEEEB] bg-[#F4FAF9]'
                        }`}
                      >
                        {(store.photo || getStorePhoto(store.name)) ? (
                          <img
                            src={store.photo || getStorePhoto(store.name)}
                            alt={`Foto ${store.name}`}
                            className="h-full w-full object-cover"
                            loading="lazy"
                          />
                        ) : (
                          <span className="text-lg font-extrabold text-[#087E83] sm:text-xl">{brandInitials(store.name)}</span>
                        )}
                      </div>
                      <span
                        className={`absolute -left-2 -top-2 flex h-6 min-w-[24px] items-center justify-center rounded-lg px-1.5 text-[10px] font-extrabold text-white shadow ${
                          isTop ? 'bg-[#087E83]' : 'bg-[#183B56]'
                        }`}
                      >
                        #{rank}
                      </span>
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="mb-1 flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-bold ${
                            isTop ? 'bg-[#087E83] text-white' : 'bg-[#E2E8F0] text-[#475569]'
                          }`}
                        >
                          {isTop && <Sparkles className="h-3 w-3" aria-hidden="true" />}
                          Peringkat #{rank}
                          {isTop ? ' · Paling Direkomendasikan' : ''}
                        </span>
                      </div>
                      <h3 className="text-base font-extrabold leading-snug text-[#183B56] sm:text-lg">{store.name}</h3>
                      <p className="mt-1 flex items-start gap-1.5 text-sm text-[#526D82]">
                        <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#8AA0B2]" aria-hidden="true" />
                        <span className="line-clamp-2">{store.address}</span>
                      </p>

                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1 rounded-full border border-[#DCEEEB] bg-[#F4FAF9] px-2.5 py-1 text-xs font-semibold text-[#183B56]">
                          <NavIcon className="h-3.5 w-3.5 text-[#087E83]" aria-hidden="true" /> <span className="tabular-nums">{store.distanceKm} km</span>
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full border border-[#DCEEEB] bg-[#F4FAF9] px-2.5 py-1 text-xs font-semibold text-[#526D82]">
                          <Clock3 className="h-3.5 w-3.5" aria-hidden="true" /> <span className="tabular-nums">~{etaMinutes(store.distanceKm)} mnt</span>
                        </span>
                        <div className="inline-flex items-center gap-2 rounded-full border border-[#DCEEEB] bg-white px-2.5 py-1">
                          <span className="inline-flex h-5 min-w-[30px] items-center justify-center rounded bg-[#087E83] px-1.5 text-[11px] font-bold tabular-nums text-white">
                            {avg.toFixed(1)}
                          </span>
                          <span className="text-[11px] font-semibold text-[#183B56]">{ratingLabel(avg)}</span>
                          <span className="text-[11px] text-[#526D82]">({count} ulasan)</span>
                        </div>
                        {items.length > 0 && (
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold tabular-nums ${
                              availableCount === items.length
                                ? 'bg-[#DCFCE7] text-[#15803D]'
                                : 'bg-[#FEF3C7] text-[#B45309]'
                            }`}
                          >
                            <Package className="h-3.5 w-3.5" aria-hidden="true" />
                            Stok {availableCount}/{items.length} barang
                          </span>
                        )}
                        {store.promoSchedule && (
                          <span className="inline-flex items-center gap-1 rounded-full border border-[#FDE68A] bg-[#FEFCE8] px-2.5 py-1 text-xs font-bold text-[#92400E]">
                            <CalendarClock className="h-3.5 w-3.5 text-[#D97706]" aria-hidden="true" />
                            Jadwal promo: {store.promoSchedule}
                          </span>
                        )}
                      </div>

                      {/* Stock status pills per item */}
                      {previewItems.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {previewItems.map((item) => {
                            const stock = getItemStockAtStore(item, store);
                            const price = getItemPriceAtStore(item, store);
                            const statusCls =
                              stock <= 0
                                ? 'border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C]'
                                : stock <= 5
                                ? 'border-[#FDE68A] bg-[#FEF3C7] text-[#92400E]'
                                : 'border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D]';
                            const statusText =
                              stock <= 0 ? 'Habis' : stock <= 5 ? `Terbatas (${stock})` : `Stok ${stock}`;
                            return (
                              <span
                                key={item.id}
                                className={`inline-flex items-center gap-1.5 rounded-lg border px-2 py-1 text-[11px] font-semibold ${statusCls}`}
                              >
                                <span className="max-w-[140px] truncate">{item.name}</span>
                                <span className="tabular-nums opacity-80">· {formatRupiah(price)}</span>
                                <span className="font-extrabold tabular-nums">· {statusText}</span>
                              </span>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex shrink-0 justify-between gap-3 md:w-[240px] md:flex-col md:border-l md:border-[#DCEEEB] md:pl-5">
                    <div className="text-left md:text-right">
                      <p className="text-[10px] font-semibold uppercase tracking-wide text-[#8AA0B2]">
                        {checkedItems.length > 0 ? 'Est. barang dicentang + ongkos' : 'Ongkos perjalanan'}
                      </p>
                      <p className="mt-0.5 text-2xl font-extrabold tabular-nums text-[#087E83]">
                        {formatRupiah(
                          checkedItems.length > 0 ? checkedTotal + store.transportCost : store.transportCost
                        )}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#526D82]">
                        Ongkos {formatRupiah(store.transportCost)} ({store.transportMode})
                      </p>
                    </div>
                    <div className="flex items-stretch justify-end gap-2 md:flex-col">
                      <button
                        type="button"
                        onClick={() => { setActiveStoreId(store.id); setDetailTab('ringkasan'); }}
                        className="min-h-[40px] rounded-xl border border-[#087E83] bg-white px-4 text-sm font-bold text-[#087E83] transition-colors hover:bg-[#E6F4F4]"
                      >
                        Lihat Detail
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setToast(`Toko dipilih: ${store.name}`);
                          onNavigate('shopping-list');
                        }}
                        className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl bg-[#087E83] px-4 text-sm font-bold text-white transition-colors hover:bg-[#06666A]"
                      >
                        Pilih &amp; Ceklis Belanja
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {cheapestForActive && activeItem && (
        <div className="flex flex-col gap-3 rounded-2xl border border-[#DCEEEB] bg-[#F0FDFC] p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <ThumbsUp className="mt-0.5 h-5 w-5 shrink-0 text-[#087E83]" aria-hidden="true" />
            <p className="text-sm text-[#183B56]">
              <span className="font-bold">Tips hemat:</span> Untuk <span className="font-semibold">{activeItem.name}</span>, harga termurah saat ini ada di{' '}
              <span className="font-semibold">{cheapestForActive.store.name}</span> ({formatRupiah(cheapestForActive.price)}).
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('shopping-list')}
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl bg-[#087E83] px-5 py-2.5 text-xs font-extrabold text-white transition-colors hover:bg-[#06666A]"
          >
            <ClipboardList className="h-4 w-4" aria-hidden="true" />
            Lanjut ke Daftar Belanja (Ceklis)
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {activeStoreEntry && (
        <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label={`Detail ${activeStoreEntry.store.name}`}>
          <button type="button" className="absolute inset-0 bg-[#183B56]/35" aria-label="Tutup detail" onClick={() => setActiveStoreId(null)} />
          <div className="absolute bottom-0 right-0 top-0 flex w-full max-w-[560px] flex-col border-l border-[#DCEEEB] bg-white shadow-2xl fade-in">
            <div className="flex items-start justify-between gap-3 border-b border-[#DCEEEB] px-5 py-4">
              <div className="flex min-w-0 gap-3">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#DCEEEB] bg-[#F4FAF9]">
                  {(activeStoreEntry.store.photo || getStorePhoto(activeStoreEntry.store.name)) ? (
                    <img src={activeStoreEntry.store.photo || getStorePhoto(activeStoreEntry.store.name)} alt={`Foto ${activeStoreEntry.store.name}`} className="h-full w-full object-cover" />
                  ) : (
                    <span className="text-sm font-extrabold text-[#087E83]">{brandInitials(activeStoreEntry.store.name)}</span>
                  )}
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#087E83]">Detail Toko</p>
                  <h2 className="mt-1 text-xl font-extrabold leading-snug text-[#183B56]">{activeStoreEntry.store.name}</h2>
                  <p className="mt-1 flex items-start gap-1.5 text-sm text-[#526D82]">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" /><span>{activeStoreEntry.store.address}</span>
                  </p>
                </div>
              </div>
              <button type="button" onClick={() => setActiveStoreId(null)} aria-label="Tutup" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#DCEEEB] text-[#526D82] hover:bg-[#F4FAF9]">
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-3 border-b border-[#DCEEEB] px-5 py-4">
              <RatingBadge value={activeStoreEntry.avg} count={activeStoreEntry.count} />
              <div className="flex flex-wrap gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DCEEEB] bg-[#F4FAF9] px-3 py-1.5 text-xs font-semibold text-[#183B56]">
                  <NavIcon className="h-3.5 w-3.5 text-[#087E83]" aria-hidden="true" /> {activeStoreEntry.store.distanceKm} km
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FEF3C7] px-3 py-1.5 text-xs font-bold tabular-nums text-[#D97706]">
                  Ongkos {formatRupiah(activeStoreEntry.store.transportCost)}
                </span>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(activeStoreEntry.store.name + ' ' + activeStoreEntry.store.address)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#087E83] bg-white px-3 py-1.5 text-xs font-bold text-[#087E83] hover:bg-[#E6F4F4]"
                >
                  <MapPin className="h-3.5 w-3.5" aria-hidden="true" /> Buka di Peta
                </a>
              </div>
            </div>

            <div className="flex gap-1 border-b border-[#DCEEEB] px-5">
              {(['ringkasan', 'ulasan'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setDetailTab(tab)}
                  className={`border-b-2 px-4 py-3 text-sm font-bold transition-colors ${
                    detailTab === tab ? 'border-[#087E83] text-[#087E83]' : 'border-transparent text-[#526D82] hover:text-[#087E83]'
                  }`}
                >
                  {tab === 'ringkasan' ? 'Ringkasan' : `Ulasan (${activeStoreEntry.count})`}
                </button>
              ))}
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-5">
              {detailTab === 'ringkasan' ? (
                <div className="space-y-4">
                  <div className="space-y-3 rounded-2xl border border-[#DCEEEB] bg-[#F4FAF9] p-4">
                    <h3 className="text-sm font-bold text-[#183B56]">Info Toko</h3>
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div>
                        <p className="text-xs text-[#526D82]">Jarak</p>
                        <p className="font-bold tabular-nums text-[#183B56]">{activeStoreEntry.store.distanceKm} km</p>
                      </div>
                      <div>
                        <p className="text-xs text-[#526D82]">Estimasi waktu</p>
                        <p className="font-bold tabular-nums text-[#183B56]">~{etaMinutes(activeStoreEntry.store.distanceKm)} menit</p>
                      </div>
                      <div>
                        <p className="text-xs text-[#526D82]">Ongkos ojek</p>
                        <p className="font-bold tabular-nums text-[#087E83]">{formatRupiah(activeStoreEntry.store.transportCost)}</p>
                      </div>
                      <div>
                        <p className="text-xs text-[#526D82]">Transport</p>
                        <p className="font-bold text-[#183B56]">{activeStoreEntry.store.transportMode}</p>
                      </div>
                      {activeStoreEntry.store.promoSchedule && (
                        <div className="col-span-2 border-t border-[#DCEEEB] pt-2">
                          <p className="text-xs text-[#526D82]">Jadwal promo toko</p>
                          <p className="font-bold text-[#92400E]">{activeStoreEntry.store.promoSchedule}</p>
                        </div>
                      )}
                    </div>
                  </div>
                  {items.length > 0 && (
                    <div className="rounded-2xl border border-[#DCEEEB] p-4 space-y-2.5">
                      <h3 className="text-sm font-bold text-[#183B56]">
                        Ketersediaan Stok &amp; Harga di Toko Ini
                      </h3>
                      <ul className="divide-y divide-[#DCEEEB] text-xs">
                        {items.map((item) => {
                          const stock = getItemStockAtStore(item, activeStoreEntry.store);
                          const price = getItemPriceAtStore(item, activeStoreEntry.store);
                          const unitNorm = formatNormalizedUnitPrice(price, item.unitSize, item.unitLabel);
                          return (
                            <li key={item.id} className="flex items-center justify-between gap-3 py-2">
                              <div className="min-w-0">
                                <p className="truncate font-bold text-[#183B56]">{item.name}</p>
                                <p className="text-[11px] text-[#526D82] tabular-nums">
                                  {formatRupiah(price)} ({unitNorm})
                                </p>
                              </div>
                              <span
                                className={`shrink-0 rounded-lg px-2 py-1 text-[10px] font-extrabold tabular-nums ${
                                  stock <= 0
                                    ? 'bg-[#FEF2F2] text-[#B91C1C]'
                                    : stock <= 5
                                    ? 'bg-[#FEF3C7] text-[#92400E]'
                                    : 'bg-[#DCFCE7] text-[#15803D]'
                                }`}
                              >
                                {stock <= 0 ? 'Stok Habis' : stock <= 5 ? `Terbatas (${stock})` : `Tersedia (${stock})`}
                              </span>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  )}
                  <div className="rounded-2xl border border-[#DCEEEB] p-4">
                    <h3 className="mb-2 text-sm font-bold text-[#183B56]">Catatan harga</h3>
                    <p className="text-sm leading-relaxed text-[#526D82]">
                      Harga produk untuk toko yang terdeteksi dari peta ditampilkan sebagai{' '}
                      <span className="font-semibold text-[#183B56]">estimasi perbandingan</span>. Untuk harga real, gunakan toko mitra/data harga resmi.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDetailTab('ulasan')}
                    className="min-h-[44px] w-full rounded-xl bg-[#087E83] text-sm font-bold text-white hover:bg-[#06666A]"
                  >
                    Lihat Ulasan
                  </button>
                </div>
              ) : (
                <div className="space-y-5">
                  <div className="rounded-2xl border border-[#DCEEEB] p-4 sm:p-5">
                    <div className="flex flex-col gap-5 sm:flex-row">
                      <div className="shrink-0 text-center sm:w-40 sm:text-left">
                        <p className="text-4xl font-extrabold tabular-nums text-[#183B56]">{activeStoreEntry.avg.toFixed(1)}</p>
                        <div className="mt-1 flex justify-center sm:justify-start"><Stars value={activeStoreEntry.avg} size="md" /></div>
                        <p className="mt-1 text-sm font-semibold text-[#183B56]">{ratingLabel(activeStoreEntry.avg)}</p>
                        <p className="text-xs text-[#526D82]">dari {activeStoreEntry.count} ulasan</p>
                      </div>
                      <div className="flex-1 space-y-1.5">
                        {[5, 4, 3, 2, 1].map((star) => {
                          const n = activeStoreEntry.reviews.filter((r) => r.rating === star).length;
                          const pct = activeStoreEntry.count > 0 ? (n / activeStoreEntry.count) * 100 : 0;
                          return (
                            <div key={star} className="flex items-center gap-2 text-xs">
                              <span className="w-8 font-medium tabular-nums text-[#526D82]">{star}★</span>
                              <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#F4FAF9]">
                                <div className="h-full rounded-full bg-[#F5B82E]" style={{ width: `${pct}%` }} />
                              </div>
                              <span className="w-6 text-right tabular-nums text-[#526D82]">{n}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => openReviewModal(activeStoreEntry.store.id)}
                      className="mt-4 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#087E83] text-sm font-bold text-white hover:bg-[#06666A]"
                    >
                      <MessageSquarePlus className="h-4 w-4" aria-hidden="true" />
                      {activeStoreEntry.reviews.some((r) => r.author.trim().toLowerCase() === currentUserName.trim().toLowerCase()) ? 'Edit Ulasan Anda' : 'Tulis Ulasan'}
                    </button>
                  </div>

                  <div className="space-y-3">
                    {activeStoreEntry.reviews.length === 0 ? (
                      <div className="rounded-2xl border border-dashed border-[#DCEEEB] bg-[#F4FAF9] p-8 text-center">
                        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E6F4F4]">
                          <Star className="h-6 w-6 text-[#087E83]" aria-hidden="true" />
                        </div>
                        <p className="text-sm font-bold text-[#183B56]">Belum ada ulasan</p>
                        <p className="mt-1 text-xs text-[#526D82]">Jadilah yang pertama berbagi pengalaman belanja Anda!</p>
                      </div>
                    ) : (
                      activeStoreEntry.reviews.map((r) => {
                        const mine = r.author.trim().toLowerCase() === currentUserName.trim().toLowerCase();
                        return (
                          <div key={r.id} className="rounded-2xl border border-[#DCEEEB] bg-white p-4">
                            <div className="flex items-start gap-3">
                              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#E6F4F4] text-xs font-bold text-[#087E83]">
                                {brandInitials(r.author)}
                              </div>
                              <div className="min-w-0 flex-1">
                                <div className="flex items-start justify-between gap-2">
                                  <div>
                                    <p className="text-sm font-bold text-[#183B56]">
                                      {r.author} {mine && <span className="text-[10px] font-semibold text-[#087E83]">(Anda)</span>}
                                    </p>
                                    <div className="mt-0.5 flex items-center gap-2">
                                      <Stars value={r.rating} />
                                      <span className="text-[11px] text-[#526D82]">
                                        {new Date(r.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                                      </span>
                                    </div>
                                  </div>
                                  {mine && (
                                    <button
                                      type="button"
                                      onClick={() => openReviewModal(activeStoreEntry.store.id)}
                                      className="inline-flex min-h-[44px] items-center gap-1 px-1 text-[11px] font-bold text-[#087E83] hover:underline"
                                    >
                                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" /> Edit
                                    </button>
                                  )}
                                </div>
                                <p className="mt-2 text-sm leading-relaxed text-[#526D82]">{r.comment}</p>
                                {r.photos && r.photos.length > 0 && (
                                  <div className="mt-3 flex flex-wrap gap-2">
                                    {r.photos.map((photo, photoIdx) => (
                                      <button
                                        key={photoIdx}
                                        type="button"
                                        onClick={() => setLightbox({ photos: r.photos ?? [], index: photoIdx })}
                                        className="relative h-20 w-20 overflow-hidden rounded-xl border border-[#DCEEEB] bg-[#F4FAF9] hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-[#087E83] sm:h-24 sm:w-24"
                                        aria-label={`Lihat foto ulasan ${photoIdx + 1}`}
                                      >
                                        <img src={photo} alt={`Foto ulasan ${photoIdx + 1} dari ${r.author}`} className="h-full w-full object-cover" loading="lazy" />
                                      </button>
                                    ))}
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {reviewModalStoreId && (
        <div className="fixed inset-0 z-[60] flex items-end justify-center p-0 sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-label="Tulis ulasan">
          <button type="button" className="absolute inset-0 bg-[#183B56]/35" aria-label="Tutup modal ulasan" onClick={() => setReviewModalStoreId(null)} />
          <div className="relative max-h-[90vh] w-full overflow-y-auto rounded-t-2xl border border-[#DCEEEB] bg-white p-5 shadow-xl fade-slide-up sm:max-w-lg sm:rounded-2xl sm:p-6">
            <div className="mb-4 flex items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-extrabold text-[#183B56]">Tulis Ulasan</h3>
                <p className="mt-0.5 text-sm text-[#526D82]">Bagikan pengalaman belanja Anda untuk membantu pengguna lain.</p>
              </div>
              <button type="button" onClick={() => setReviewModalStoreId(null)} aria-label="Tutup" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#DCEEEB] text-[#526D82] hover:bg-[#F4FAF9]">
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={submitReview} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-bold text-[#183B56]">Nama pengguna</label>
                <input type="text" value={currentUserName} readOnly className="h-11 w-full rounded-xl border border-[#DCEEEB] bg-[#F4FAF9] px-3 text-sm text-[#526D82]" />
              </div>

              <div>
                <p className="mb-1.5 block text-xs font-bold text-[#183B56]">Rating</p>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onMouseEnter={() => setDraftHover(n)}
                      onMouseLeave={() => setDraftHover(0)}
                      onClick={() => setDraftRating(n)}
                      aria-label={`Beri rating ${n} bintang`}
                      className="flex min-h-[44px] min-w-[44px] items-center justify-center p-1"
                    >
                      <Star className={`h-7 w-7 ${(draftHover || draftRating) >= n ? 'fill-[#F5B82E] text-[#F5B82E]' : 'text-[#C5D6E1]'}`} />
                    </button>
                  ))}
                  <span className="ml-2 text-sm font-semibold tabular-nums text-[#183B56]">{draftRating}/5</span>
                </div>
              </div>

              <div>
                <label htmlFor="review-comment" className="mb-1.5 block text-xs font-bold text-[#183B56]">Ulasan</label>
                <textarea
                  id="review-comment"
                  value={draftComment}
                  onChange={(e) => { setDraftComment(e.target.value.slice(0, 300)); setReviewError(''); }}
                  rows={4}
                  placeholder="Ceritakan pengalaman belanja Anda..."
                  className="w-full resize-none rounded-xl border border-[#DCEEEB] bg-[#F4FAF9] px-3 py-3 text-sm text-[#183B56] placeholder:text-[#8AA0B2] focus:border-[#087E83] focus:bg-white focus:outline-none"
                />
                <div className="mt-2 flex flex-wrap gap-2">
                  {QUICK_CHIPS.map((c) => (
                    <button
                      key={c.text}
                      type="button"
                      onClick={() => setDraftComment((prev) => (prev ? `${prev} ${c.text}.` : `${c.text}.`).slice(0, 300))}
                      className="rounded-full border border-[#DCEEEB] bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#526D82] hover:border-[#087E83] hover:text-[#087E83]"
                    >
                      + {c.text}
                    </button>
                  ))}
                </div>
                <div className="mt-1.5 flex justify-between text-[11px]">
                  <span className="font-medium text-[#D64545]">{reviewError || ' '}</span>
                  <span className="tabular-nums text-[#8AA0B2]">{draftComment.length}/300</span>
                </div>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <p className="block text-xs font-bold text-[#183B56]">Foto ulasan (opsional)</p>
                  <span className="text-[11px] tabular-nums text-[#526D82]">{draftPhotos.length}/3</span>
                </div>
                <input ref={fileInputRef} type="file" accept="image/*" multiple onChange={handlePhotoPick} className="hidden" aria-label="Pilih foto ulasan" />
                <div className="flex flex-wrap gap-2">
                  {draftPhotos.map((photo, idx) => (
                    <div key={idx} className="relative h-20 w-20 overflow-hidden rounded-xl border border-[#DCEEEB] bg-[#F4FAF9]">
                      <img src={photo} alt={`Foto ulasan dipilih ${idx + 1}`} className="h-full w-full object-cover" />
                      <button
                        type="button"
                        onClick={() => removeDraftPhoto(idx)}
                        className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-[#183B56]/75 text-white hover:bg-[#183B56]"
                        aria-label={`Hapus foto ${idx + 1}`}
                      >
                        <X className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  ))}
                  {draftPhotos.length < 3 && (
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="flex h-20 w-20 flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-[#9FD3CC] bg-[#F4FAF9] text-[#087E83] transition-colors hover:bg-[#E6F4F4]"
                    >
                      <ImagePlus className="h-5 w-5" aria-hidden="true" />
                      <span className="text-[10px] font-semibold">Tambah</span>
                    </button>
                  )}
                </div>
                <p className="mt-2 flex items-center gap-1.5 text-[11px] text-[#526D82]">
                  <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                  JPG/PNG, maks. 3 foto (maks 5MB/foto).
                </p>
                {photoError && <p className="mt-1 text-[11px] font-medium text-[#D64545]">{photoError}</p>}
              </div>

              <button type="submit" className="min-h-[44px] w-full rounded-xl bg-[#087E83] text-sm font-bold text-white transition-colors hover:bg-[#06666A]">
                Kirim Ulasan
              </button>
            </form>
          </div>
        </div>
      )}

      {lightbox && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-[#183B56]/80 p-4" role="dialog" aria-modal="true" aria-label="Foto ulasan">
          <button type="button" className="absolute inset-0" aria-label="Tutup foto" onClick={() => setLightbox(null)} />
          <div className="relative z-10 w-full max-w-3xl">
            <div className="mb-3 flex items-center justify-between gap-3 text-white">
              <p className="text-sm font-semibold">Foto ulasan {lightbox.index + 1} / {lightbox.photos.length}</p>
              <button type="button" onClick={() => setLightbox(null)} className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 hover:bg-white/20" aria-label="Tutup">
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <div className="overflow-hidden rounded-2xl border border-white/10 bg-black/20">
              <img src={lightbox.photos[lightbox.index]} alt={`Foto ulasan ukuran penuh ${lightbox.index + 1}`} className="max-h-[75vh] w-full bg-black/30 object-contain" />
            </div>
            {lightbox.photos.length > 1 && (
              <div className="mt-3 flex items-center justify-center gap-2">
                <button type="button" onClick={() => setLightbox((p) => p ? { ...p, index: (p.index - 1 + p.photos.length) % p.photos.length } : p)} className="h-10 min-h-[40px] rounded-xl bg-white/10 px-4 text-sm font-semibold text-white hover:bg-white/20">Sebelumnya</button>
                <button type="button" onClick={() => setLightbox((p) => p ? { ...p, index: (p.index + 1) % p.photos.length } : p)} className="h-10 min-h-[40px] rounded-xl bg-white px-4 text-sm font-semibold text-[#183B56]">Berikutnya</button>
              </div>
            )}
          </div>
        </div>
      )}

      {toast && (
        <div className="fixed bottom-24 left-1/2 z-[70] -translate-x-1/2 fade-slide-up md:bottom-6">
          <div className="inline-flex items-center gap-2 rounded-xl bg-[#183B56] px-4 py-3 text-sm font-semibold text-white shadow-lg">
            <CheckCircle2 className="h-4 w-4 text-[#7DD3A8]" aria-hidden="true" />
            {toast}
          </div>
        </div>
      )}
    </div>
  );
}
