import {
  AlertTriangle,
  ArrowLeft,
  Camera,
  CheckCircle2,
  ChevronDown,
  Clock3,
  LocateFixed,
  ImagePlus,
  MapPin,
  MessageSquarePlus,
  Navigation as NavIcon,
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
import { formatRupiah } from '../utils/format';
import { getStorePhoto } from '../utils/storeBrand';
import { getCheapestStoreForItem, getItemPriceAtStore } from '../utils/optimizer';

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
  const cls = size === 'md' ? 'w-5 h-5' : 'w-3.5 h-3.5';
  return (
    <div className="flex items-center gap-0.5" aria-label={`Rating ${value.toFixed(1)} dari 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} className={`${cls} ${n <= Math.round(value) ? 'fill-[#F5B82E] text-[#F5B82E]' : 'text-slate-300'}`} aria-hidden="true" />
      ))}
    </div>
  );
}

function RatingBadge({ value, count }: { value: number; count: number }) {
  return (
    <div className="flex items-center gap-2 flex-wrap">
      <span className="inline-flex items-center justify-center min-w-[38px] h-7 px-2 rounded-md bg-[#087E83] text-white text-sm font-bold tabular-nums">
        {value.toFixed(1)}
      </span>
      <span className="text-sm font-semibold text-[#183B56]">{ratingLabel(value)}</span>
      <span className="text-xs text-slate-500">({count} ulasan)</span>
    </div>
  );
}

const QUICK_CHIPS: { text: string }[] = [
  { text: 'Harga murah' },
  { text: 'Pelayanan ramah' },
  { text: 'Bersih' },
  { text: 'Lengkap' },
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
}: PriceComparisonPageProps) {
  void onSelectItem;
  void selectedItemId;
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

  const ranked = useMemo(() => {
    const base = stores.map((store) => ({
      store,
      score: computeStoreScore(store, items),
      ...storeStats.get(store.id)!,
    }));

    let filtered = base.filter(({ store }) => {
      if (storeType !== 'Semua' && brandKind(store.name) !== storeType) return false;
      if (maxDistance !== 'Semua' && store.distanceKm > Number(maxDistance)) return false;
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
  }, [stores, items, storeStats, storeType, maxDistance, quickFilter, sortBy]);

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

  return (
    <div className="space-y-5">
      {/* Hero */}
      <section className="rounded-2xl overflow-hidden bg-gradient-to-r from-[#087E83] to-[#066A6E] text-white px-5 sm:px-8 py-7 sm:py-8 shadow-sm">
        <button type="button" onClick={() => onNavigate('dashboard')} className="inline-flex items-center gap-2 text-sm text-[#D7F0ED] hover:text-white mb-4 min-h-[44px]">
          <ArrowLeft className="w-4 h-4" aria-hidden="true" /> Kembali ke Beranda
        </button>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Banding Harga</h1>
        <p className="mt-2 text-sm sm:text-base text-[#D7F0ED] max-w-2xl">Temukan toko terdekat dengan total belanja paling hemat.</p>
      </section>

      {/* Search card */}
      <section className="bg-white rounded-2xl border border-[#C5E5DF] shadow-sm p-4 sm:p-5 -mt-2">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
          <div className="md:col-span-5">
            <label className="block text-xs font-bold text-[#183B56] mb-1.5">Lokasi saat ini</label>
            <div className="flex items-center gap-2 h-11 px-3 rounded-xl border border-[#C5E5DF] bg-[#EEF9F7]">
              <MapPin className="w-4 h-4 text-[#087E83] shrink-0" aria-hidden="true" />
              <span className="text-sm text-slate-700 truncate flex-1">
                {hasUserLocation ? 'Sekitar lokasi Anda (GPS aktif)' : 'Lokasi belum diaktifkan'}
              </span>
              <button
                type="button"
                onClick={onDetectNearbyStores}
                disabled={isLoadingNearbyStores}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#087E83] hover:text-[#066A6E] disabled:opacity-60 shrink-0 min-h-[44px] px-1"
                aria-label="Perbarui lokasi"
              >
                <LocateFixed className="w-4 h-4" aria-hidden="true" />
                {isLoadingNearbyStores ? 'Mencari...' : hasUserLocation ? 'Perbarui' : 'Gunakan GPS'}
              </button>
            </div>
          </div>

          <div className="md:col-span-3">
            <label htmlFor="store-type" className="block text-xs font-bold text-[#183B56] mb-1.5">Jenis Toko</label>
            <div className="relative">
              <select id="store-type" value={storeType} onChange={(e) => setStoreType(e.target.value)} className="w-full h-11 rounded-xl border border-[#C5E5DF] bg-white px-3 pr-9 text-sm text-[#183B56] appearance-none focus:border-[#087E83]">
                {typeOptions.map((t) => <option key={t} value={t}>{t === 'Semua' ? 'Semua Toko' : t}</option>)}
              </select>
              <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
            </div>
          </div>

          <div className="md:col-span-2">
            <label htmlFor="max-distance" className="block text-xs font-bold text-[#183B56] mb-1.5">Jarak Maks.</label>
            <div className="relative">
              <select id="max-distance" value={maxDistance} onChange={(e) => setMaxDistance(e.target.value)} className="w-full h-11 rounded-xl border border-[#C5E5DF] bg-white px-3 pr-9 text-sm text-[#183B56] appearance-none focus:border-[#087E83]">
                <option value="Semua">Semua</option>
                <option value="1">1 km</option>
                <option value="3">3 km</option>
                <option value="5">5 km</option>
              </select>
              <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
            </div>
          </div>

          <div className="md:col-span-2">
            <button type="button" onClick={onDetectNearbyStores} disabled={isLoadingNearbyStores} className="w-full h-11 rounded-xl bg-[#087E83] hover:bg-[#066A6E] disabled:opacity-60 text-white text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors">
              <Search className="w-4 h-4" aria-hidden="true" />
              {isLoadingNearbyStores ? 'Mencari...' : 'Cari Toko'}
            </button>
          </div>
        </div>

        <p className="mt-3 text-[11px] text-slate-500 flex items-center gap-1.5">
          <NavIcon className="w-3.5 h-3.5" aria-hidden="true" />
          Data toko dari OpenStreetMap berdasarkan lokasi GPS Anda. Harga barang untuk toko terdeteksi adalah estimasi perbandingan.
        </p>

        {locationError && (
          <div className="mt-3 flex items-start gap-2 rounded-xl bg-red-50 border border-red-200 px-3 py-2.5 text-xs text-red-700">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="flex-1">
              <p>{locationError}</p>
              <button type="button" onClick={onDetectNearbyStores} className="mt-1 font-bold underline underline-offset-2">Coba lagi</button>
            </div>
          </div>
        )}
      </section>

      {/* Filter bar */}
      <section className="bg-white rounded-2xl border border-[#C5E5DF] p-3 sm:p-4 space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center gap-3 justify-between">
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <SlidersHorizontal className="w-4 h-4 text-[#087E83] shrink-0" aria-hidden="true" />
            {([
              { id: 'all', label: 'Semua' },
              { id: 'nearest', label: 'Terdekat' },
              { id: 'toprated', label: 'Rating Tertinggi' },
              { id: 'cheapest_transport', label: 'Ongkos Termurah' },
              { id: 'open_now', label: 'Buka Sekarang' },
            ] as const).map((chip) => {
              const active = quickFilter === chip.id;
              return (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => setQuickFilter(chip.id)}
                  className={`shrink-0 px-3 py-2 rounded-full text-xs font-bold border transition-colors min-h-[36px] ${
                    active ? 'bg-[#087E83] text-white border-[#087E83]' : 'bg-white text-slate-600 border-[#C5E5DF] hover:border-[#087E83] hover:text-[#087E83]'
                  }`}
                >
                  {chip.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3 justify-between sm:justify-end">
            <p className="text-xs text-slate-500">Menampilkan <span className="font-bold text-[#183B56]">{ranked.length}</span> toko</p>
            <div className="relative">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortKey)}
                aria-label="Urutkan hasil"
                className="h-10 pl-3 pr-9 rounded-xl border border-[#C5E5DF] bg-white text-xs font-semibold text-[#183B56] appearance-none"
              >
                <option value="recommended">Paling Direkomendasikan</option>
                <option value="distance">Jarak Terdekat</option>
                <option value="rating">Rating Tertinggi</option>
                <option value="transport">Ongkos Termurah</option>
              </select>
              <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
            </div>
          </div>
        </div>
        {quickFilter === 'open_now' && (
          <p className="text-[11px] text-slate-500">Info jam buka belum tersedia dari sumber peta. Semua toko ditampilkan.</p>
        )}
      </section>

      {/* Results */}
      {ranked.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#C5E5DF] p-10 text-center">
          <div className="mx-auto w-14 h-14 rounded-2xl bg-[#E6F4F4] flex items-center justify-center mb-3">
            <StoreIcon className="w-7 h-7 text-[#087E83]" aria-hidden="true" />
          </div>
          <p className="text-base font-bold text-[#183B56]">Belum ada toko yang cocok</p>
          <p className="text-sm text-slate-500 mt-1">Coba perbarui lokasi GPS, perluas jarak, atau ubah filter.</p>
          <button type="button" onClick={onDetectNearbyStores} className="mt-4 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#087E83] text-white text-sm font-bold">
            <LocateFixed className="w-4 h-4" aria-hidden="true" /> Perbarui Lokasi
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {ranked.map(({ store, avg, count, rank }, idx) => {
            const isTop = rank === 1;
            return (
              <article
                key={store.id}
                className={`bg-white rounded-2xl border shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 overflow-hidden fade-slide-up ${isTop ? 'border-[#087E83] bg-gradient-to-r from-[#EEF9F7] to-white' : 'border-[#C5E5DF]'}`}
                style={{ animationDelay: `${Math.min(idx * 30, 200)}ms` }}
              >
                {isTop && (
                  <div className="bg-[#087E83] text-white text-[11px] font-bold px-4 py-1.5 inline-flex items-center gap-1.5 rounded-br-xl">
                    <Sparkles className="w-3.5 h-3.5" aria-hidden="true" /> Rekomendasi PASARIN
                  </div>
                )}
                <div className="p-4 sm:p-5 flex flex-col md:flex-row gap-4">
                  <div className="flex items-start gap-4 md:contents">
                    <div className="relative shrink-0">
                      <div className={`w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden flex items-center justify-center border ${isTop ? 'bg-[#E6F4F4] border-[#9FD3CC]' : 'bg-[#DDF3EF] border-[#C5E5DF]'}`}>
                        {(store.photo || getStorePhoto(store.name)) ? (
                          <img src={store.photo || getStorePhoto(store.name)} alt={`Foto ${store.name}`} className="h-full w-full object-cover" loading="lazy" />
                        ) : (
                          <span className="text-lg sm:text-xl font-extrabold text-[#087E83]">{brandInitials(store.name)}</span>
                        )}
                      </div>
                      <span className="absolute -top-2 -left-2 min-w-[24px] h-6 px-1.5 rounded-lg bg-[#183B56] text-white text-[10px] font-bold flex items-center justify-center shadow">
                        #{rank}
                      </span>
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold ${isTop ? 'bg-[#087E83]/10 text-[#055A5E]' : 'bg-[#DDF3EF] text-slate-600 border border-[#C5E5DF]'}`}>
                          Peringkat #{rank}{isTop ? ' ? Paling Direkomendasikan' : ''}
                        </span>
                      </div>
                      <h3 className="text-base sm:text-lg font-extrabold text-[#183B56] leading-snug">{store.name}</h3>
                      <p className="mt-1 text-sm text-slate-500 flex items-start gap-1.5">
                        <MapPin className="w-4 h-4 shrink-0 mt-0.5 text-slate-400" aria-hidden="true" />
                        <span className="line-clamp-2">{store.address}</span>
                      </p>

                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#DDF3EF] border border-[#C5E5DF] text-xs font-semibold text-[#183B56]">
                          <NavIcon className="w-3.5 h-3.5 text-[#087E83]" aria-hidden="true" /> {store.distanceKm} km
                        </span>
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#DDF3EF] border border-[#C5E5DF] text-xs font-semibold text-slate-600">
                          <Clock3 className="w-3.5 h-3.5" aria-hidden="true" /> ?{etaMinutes(store.distanceKm)} mnt
                        </span>
                        <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-white border border-[#C5E5DF]">
                          <span className="inline-flex items-center justify-center min-w-[30px] h-5 px-1.5 rounded bg-[#087E83] text-white text-[11px] font-bold tabular-nums">{avg.toFixed(1)}</span>
                          <span className="text-[11px] font-semibold text-[#183B56]">{ratingLabel(avg)}</span>
                          <span className="text-[11px] text-slate-500">({count} ulasan)</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="md:w-[240px] shrink-0 md:border-l md:border-[#C5E5DF] md:pl-5 flex md:flex-col justify-between gap-3">
                    <div className="text-left md:text-right">
                      <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">Ongkos ojek online</p>
                      <p className="text-2xl font-extrabold text-[#087E83] tabular-nums mt-0.5">{formatRupiah(store.transportCost)}</p>
                      <p className="text-[11px] text-slate-500 mt-0.5">{store.transportMode}</p>
                    </div>
                    <div className="flex md:flex-col gap-2 items-stretch justify-end">
                      <button type="button" onClick={() => { setActiveStoreId(store.id); setDetailTab('ringkasan'); }} className="h-10 px-4 rounded-xl border border-[#087E83] text-[#087E83] bg-white hover:bg-[#E6F4F4] text-sm font-bold transition-colors">
                        Lihat Detail
                      </button>
                      <button type="button" onClick={() => { setActiveStoreId(store.id); setDetailTab('ringkasan'); setToast(`Toko dipilih: ${store.name}`); }} className="h-10 px-4 rounded-xl bg-[#087E83] hover:bg-[#066A6E] text-white text-sm font-bold transition-colors">
                        Pilih Toko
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
        <div className="rounded-2xl bg-[#E6F4F4] border border-[#C5E5DF] p-4 flex items-start gap-3">
          <ThumbsUp className="w-5 h-5 text-[#087E83] shrink-0 mt-0.5" aria-hidden="true" />
          <p className="text-sm text-[#183B56]">
            <span className="font-bold">Tips hemat:</span> Untuk <span className="font-semibold">{activeItem.name}</span>, harga termurah saat ini ada di <span className="font-semibold">{cheapestForActive.store.name}</span> ({formatRupiah(cheapestForActive.price)}).
          </p>
        </div>
      )}

      {activeStoreEntry && (
        <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label={`Detail ${activeStoreEntry.store.name}`}>
          <button type="button" className="absolute inset-0 bg-[#183B56]/30" aria-label="Tutup detail" onClick={() => setActiveStoreId(null)} />
          <div className="absolute right-0 top-0 bottom-0 w-full max-w-[560px] bg-white shadow-2xl border-l border-[#C5E5DF] flex flex-col fade-in">
            <div className="px-5 py-4 border-b border-[#C5E5DF] flex items-start justify-between gap-3">
              <div className="min-w-0 flex gap-3">
                <div className="w-14 h-14 rounded-xl overflow-hidden border border-[#C5E5DF] bg-[#EEF9F7] shrink-0 flex items-center justify-center">
                  {(activeStoreEntry.store.photo || getStorePhoto(activeStoreEntry.store.name)) ? (
                    <img src={activeStoreEntry.store.photo || getStorePhoto(activeStoreEntry.store.name)} alt={`Foto ${activeStoreEntry.store.name}`} className="h-full w-full object-cover" />
                  ) : (
                    <span className="text-sm font-extrabold text-[#087E83]">{brandInitials(activeStoreEntry.store.name)}</span>
                  )}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#087E83] uppercase tracking-wide">Detail Toko</p>
                  <h2 className="text-xl font-extrabold text-[#183B56] mt-1 leading-snug">{activeStoreEntry.store.name}</h2>
                  <p className="text-sm text-slate-500 mt-1 flex items-start gap-1.5"><MapPin className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" /><span>{activeStoreEntry.store.address}</span></p>
                </div>
              </div>
              <button type="button" onClick={() => setActiveStoreId(null)} aria-label="Tutup" className="h-10 w-10 rounded-xl border border-[#C5E5DF] flex items-center justify-center text-slate-500 hover:bg-[#DDF3EF]">
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <div className="px-5 py-4 border-b border-[#C5E5DF] space-y-3">
              <RatingBadge value={activeStoreEntry.avg} count={activeStoreEntry.count} />
              <div className="flex flex-wrap gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#DDF3EF] text-xs font-semibold text-[#183B56]"><NavIcon className="w-3.5 h-3.5 text-[#087E83]" aria-hidden="true" /> {activeStoreEntry.store.distanceKm} km</span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FFF8E7] text-xs font-bold text-[#055A5E]">Ongkos {formatRupiah(activeStoreEntry.store.transportCost)}</span>
                <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(activeStoreEntry.store.name + ' ' + activeStoreEntry.store.address)}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-[#087E83] text-xs font-bold text-[#087E83] hover:bg-[#E6F4F4]">
                  <MapPin className="w-3.5 h-3.5" aria-hidden="true" /> Buka di Peta
                </a>
              </div>
            </div>

            <div className="px-5 border-b border-[#C5E5DF] flex gap-1">
              {(['ringkasan', 'ulasan'] as const).map((tab) => (
                <button key={tab} type="button" onClick={() => setDetailTab(tab)} className={`px-4 py-3 text-sm font-bold border-b-2 transition-colors ${detailTab === tab ? 'border-[#087E83] text-[#087E83]' : 'border-transparent text-slate-500 hover:text-[#087E83]'}`}>
                  {tab === 'ringkasan' ? 'Ringkasan' : `Ulasan (${activeStoreEntry.count})`}
                </button>
              ))}
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-5">
              {detailTab === 'ringkasan' ? (
                <div className="space-y-4">
                  <div className="rounded-2xl border border-[#C5E5DF] bg-[#EEF9F7] p-4 space-y-3">
                    <h3 className="text-sm font-bold text-[#183B56]">Info Toko</h3>
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div><p className="text-slate-500 text-xs">Jarak</p><p className="font-bold text-[#183B56] tabular-nums">{activeStoreEntry.store.distanceKm} km</p></div>
                      <div><p className="text-slate-500 text-xs">Estimasi waktu</p><p className="font-bold text-[#183B56]">?{etaMinutes(activeStoreEntry.store.distanceKm)} menit</p></div>
                      <div><p className="text-slate-500 text-xs">Ongkos ojek</p><p className="font-bold text-[#087E83] tabular-nums">{formatRupiah(activeStoreEntry.store.transportCost)}</p></div>
                      <div><p className="text-slate-500 text-xs">Transport</p><p className="font-bold text-[#183B56]">{activeStoreEntry.store.transportMode}</p></div>
                    </div>
                  </div>
                  <div className="rounded-2xl border border-[#C5E5DF] p-4">
                    <h3 className="text-sm font-bold text-[#183B56] mb-2">Catatan harga</h3>
                    <p className="text-sm text-slate-600 leading-relaxed">Harga produk untuk toko yang terdeteksi dari peta ditampilkan sebagai <span className="font-semibold text-[#183B56]">estimasi perbandingan</span>. Untuk harga real, gunakan toko mitra/data harga resmi.</p>
                  </div>
                  <button type="button" onClick={() => { setDetailTab('ulasan'); }} className="w-full h-11 rounded-xl bg-[#087E83] text-white text-sm font-bold hover:bg-[#066A6E]">Lihat Ulasan</button>
                </div>
              ) : (
                <div className="space-y-5">
                  <div className="rounded-2xl border border-[#C5E5DF] p-4 sm:p-5">
                    <div className="flex flex-col sm:flex-row gap-5">
                      <div className="text-center sm:text-left sm:w-40 shrink-0">
                        <p className="text-4xl font-extrabold text-[#183B56] tabular-nums">{activeStoreEntry.avg.toFixed(1)}</p>
                        <div className="mt-1 flex justify-center sm:justify-start"><Stars value={activeStoreEntry.avg} size="md" /></div>
                        <p className="text-sm font-semibold text-[#183B56] mt-1">{ratingLabel(activeStoreEntry.avg)}</p>
                        <p className="text-xs text-slate-500">dari {activeStoreEntry.count} ulasan</p>
                      </div>
                      <div className="flex-1 space-y-1.5">
                        {[5, 4, 3, 2, 1].map((star) => {
                          const n = activeStoreEntry.reviews.filter((r) => r.rating === star).length;
                          const pct = activeStoreEntry.count > 0 ? (n / activeStoreEntry.count) * 100 : 0;
                          return (
                            <div key={star} className="flex items-center gap-2 text-xs">
                              <span className="w-8 text-slate-600 font-medium tabular-nums">{star}?</span>
                              <div className="flex-1 h-2 rounded-full bg-[#EEF9F7] overflow-hidden">
                                <div className="h-full rounded-full bg-[#F5B82E]" style={{ width: `${pct}%` }} />
                              </div>
                              <span className="w-6 text-right text-slate-500 tabular-nums">{n}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                    <button type="button" onClick={() => openReviewModal(activeStoreEntry.store.id)} className="mt-4 w-full h-11 rounded-xl bg-[#087E83] hover:bg-[#066A6E] text-white text-sm font-bold inline-flex items-center justify-center gap-2">
                      <MessageSquarePlus className="w-4 h-4" aria-hidden="true" />
                      {activeStoreEntry.reviews.some((r) => r.author.trim().toLowerCase() === currentUserName.trim().toLowerCase()) ? 'Edit Ulasan Anda' : 'Tulis Ulasan'}
                    </button>
                  </div>

                  <div className="space-y-3">
                    {activeStoreEntry.reviews.length === 0 ? (
                      <div className="rounded-2xl border border-dashed border-[#C5E5DF] bg-[#EEF9F7] p-8 text-center">
                        <div className="mx-auto w-12 h-12 rounded-2xl bg-[#E6F4F4] flex items-center justify-center mb-3">
                          <Star className="w-6 h-6 text-[#087E83]" aria-hidden="true" />
                        </div>
                        <p className="text-sm font-bold text-[#183B56]">Belum ada ulasan</p>
                        <p className="text-xs text-slate-500 mt-1">Jadilah yang pertama berbagi pengalaman belanja Anda!</p>
                      </div>
                    ) : (
                      activeStoreEntry.reviews.map((r) => {
                        const mine = r.author.trim().toLowerCase() === currentUserName.trim().toLowerCase();
                        return (
                          <div key={r.id} className="rounded-2xl border border-[#C5E5DF] p-4 bg-white">
                            <div className="flex items-start gap-3">
                              <div className="w-9 h-9 rounded-full bg-[#E6F4F4] text-[#087E83] flex items-center justify-center text-xs font-bold shrink-0">
                                {brandInitials(r.author)}
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-start justify-between gap-2">
                                  <div>
                                    <p className="text-sm font-bold text-[#183B56]">{r.author} {mine && <span className="text-[10px] font-semibold text-[#087E83]">(Anda)</span>}</p>
                                    <div className="flex items-center gap-2 mt-0.5">
                                      <Stars value={r.rating} />
                                      <span className="text-[11px] text-slate-500">{new Date(r.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                                    </div>
                                  </div>
                                  {mine && (
                                    <button type="button" onClick={() => openReviewModal(activeStoreEntry.store.id)} className="inline-flex items-center gap-1 text-[11px] font-bold text-[#087E83] hover:underline min-h-[44px] px-1">
                                      <Pencil className="w-3.5 h-3.5" aria-hidden="true" /> Edit
                                    </button>
                                  )}
                                </div>
                                <p className="text-sm text-slate-600 mt-2 leading-relaxed">{r.comment}</p>
                                {r.photos && r.photos.length > 0 && (
                                  <div className="mt-3 flex flex-wrap gap-2">
                                    {r.photos.map((photo, photoIdx) => (
                                      <button
                                        key={photoIdx}
                                        type="button"
                                        onClick={() => setLightbox({ photos: r.photos ?? [], index: photoIdx })}
                                        className="relative h-20 w-20 sm:h-24 sm:w-24 rounded-xl overflow-hidden border border-[#C5E5DF] bg-[#EEF9F7] hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-[#087E83]"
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
        <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center p-0 sm:p-4" role="dialog" aria-modal="true" aria-label="Tulis ulasan">
          <button type="button" className="absolute inset-0 bg-[#183B56]/35" aria-label="Tutup modal ulasan" onClick={() => setReviewModalStoreId(null)} />
          <div className="relative w-full sm:max-w-lg bg-white rounded-t-2xl sm:rounded-2xl border border-[#C5E5DF] shadow-xl p-5 sm:p-6 fade-slide-up max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-3 mb-4">
              <div>
                <h3 className="text-lg font-extrabold text-[#183B56]">Tulis Ulasan</h3>
                <p className="text-sm text-slate-500 mt-0.5">Bagikan pengalaman belanja Anda untuk membantu pengguna lain.</p>
              </div>
              <button type="button" onClick={() => setReviewModalStoreId(null)} aria-label="Tutup" className="h-10 w-10 rounded-xl border border-[#C5E5DF] flex items-center justify-center text-slate-500 hover:bg-[#DDF3EF]">
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={submitReview} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#183B56] mb-1.5">Nama pengguna</label>
                <input type="text" value={currentUserName} readOnly className="w-full h-11 rounded-xl border border-[#C5E5DF] bg-[#DDF3EF] px-3 text-sm text-slate-600" />
              </div>

              <div>
                <p className="block text-xs font-bold text-[#183B56] mb-1.5">Rating</p>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button key={n} type="button" onMouseEnter={() => setDraftHover(n)} onMouseLeave={() => setDraftHover(0)} onClick={() => setDraftRating(n)} aria-label={`Beri rating ${n} bintang`} className="p-1 min-h-[44px] min-w-[44px] flex items-center justify-center">
                      <Star className={`w-7 h-7 ${(draftHover || draftRating) >= n ? 'fill-[#F5B82E] text-[#F5B82E]' : 'text-slate-300'}`} />
                    </button>
                  ))}
                  <span className="ml-2 text-sm font-semibold text-[#183B56]">{draftRating}/5</span>
                </div>
              </div>

              <div>
                <label htmlFor="review-comment" className="block text-xs font-bold text-[#183B56] mb-1.5">Ulasan</label>
                <textarea id="review-comment" value={draftComment} onChange={(e) => { setDraftComment(e.target.value.slice(0, 300)); setReviewError(''); }} rows={4} placeholder="Ceritakan pengalaman belanja Anda..." className="w-full rounded-xl border border-[#C5E5DF] bg-white px-3 py-3 text-sm text-[#183B56] placeholder:text-slate-400 resize-none focus:border-[#087E83]" />
                <div className="mt-2 flex flex-wrap gap-2">
                  {QUICK_CHIPS.map((c) => (
                    <button key={c.text} type="button" onClick={() => setDraftComment((prev) => (prev ? `${prev} ${c.text}.` : `${c.text}.`).slice(0, 300))} className="px-2.5 py-1.5 rounded-full bg-[#DDF3EF] border border-[#C5E5DF] text-[11px] font-semibold text-slate-600 hover:border-[#087E83] hover:text-[#087E83]">
                      + {c.text}
                    </button>
                  ))}
                </div>
                <div className="mt-1.5 flex justify-between text-[11px]">
                  <span className="text-red-600 font-medium">{reviewError || ' '}</span>
                  <span className="text-slate-400 tabular-nums">{draftComment.length}/300</span>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <p className="block text-xs font-bold text-[#183B56]">Foto ulasan (opsional)</p>
                  <span className="text-[11px] text-slate-500 tabular-nums">{draftPhotos.length}/3</span>
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handlePhotoPick}
                  className="hidden"
                  aria-label="Pilih foto ulasan"
                />
                <div className="flex flex-wrap gap-2">
                  {draftPhotos.map((photo, idx) => (
                    <div key={idx} className="relative h-20 w-20 rounded-xl overflow-hidden border border-[#C5E5DF] bg-[#EEF9F7]">
                      <img src={photo} alt={`Foto ulasan dipilih ${idx + 1}`} className="h-full w-full object-cover" />
                      <button
                        type="button"
                        onClick={() => removeDraftPhoto(idx)}
                        className="absolute top-1 right-1 h-6 w-6 rounded-full bg-[#183B56]/75 text-white flex items-center justify-center hover:bg-[#183B56]"
                        aria-label={`Hapus foto ${idx + 1}`}
                      >
                        <X className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  ))}
                  {draftPhotos.length < 3 && (
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="h-20 w-20 rounded-xl border border-dashed border-[#9FCFC8] bg-[#EEF9F7] text-[#087E83] flex flex-col items-center justify-center gap-1 hover:bg-[#E6F4F4] transition-colors"
                    >
                      <ImagePlus className="w-5 h-5" aria-hidden="true" />
                      <span className="text-[10px] font-semibold">Tambah</span>
                    </button>
                  )}
                </div>
                <p className="mt-2 text-[11px] text-slate-500 flex items-center gap-1.5">
                  <Camera className="w-3.5 h-3.5" aria-hidden="true" />
                  JPG/PNG, maks. 3 foto (maks 5MB/foto).
                </p>
                {photoError && <p className="mt-1 text-[11px] text-red-600 font-medium">{photoError}</p>}
              </div>

              <button type="submit" className="w-full h-11 rounded-xl bg-[#087E83] hover:bg-[#066A6E] text-white text-sm font-bold transition-colors">Kirim Ulasan</button>
            </form>
          </div>
        </div>
      )}

      {lightbox && (
        <div className="fixed inset-0 z-[80] bg-[#183B56]/80 p-4 flex items-center justify-center" role="dialog" aria-modal="true" aria-label="Foto ulasan">
          <button type="button" className="absolute inset-0" aria-label="Tutup foto" onClick={() => setLightbox(null)} />
          <div className="relative z-10 w-full max-w-3xl">
            <div className="flex items-center justify-between gap-3 mb-3 text-white">
              <p className="text-sm font-semibold">Foto ulasan {lightbox.index + 1} / {lightbox.photos.length}</p>
              <button type="button" onClick={() => setLightbox(null)} className="h-10 w-10 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center" aria-label="Tutup">
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
            <div className="rounded-2xl overflow-hidden bg-black/20 border border-white/10">
              <img src={lightbox.photos[lightbox.index]} alt={`Foto ulasan ukuran penuh ${lightbox.index + 1}`} className="w-full max-h-[75vh] object-contain bg-black/30" />
            </div>
            {lightbox.photos.length > 1 && (
              <div className="mt-3 flex items-center justify-center gap-2">
                <button type="button" onClick={() => setLightbox((p) => p ? { ...p, index: (p.index - 1 + p.photos.length) % p.photos.length } : p)} className="px-4 h-10 rounded-xl bg-white/10 hover:bg-white/20 text-white text-sm font-semibold">Sebelumnya</button>
                <button type="button" onClick={() => setLightbox((p) => p ? { ...p, index: (p.index + 1) % p.photos.length } : p)} className="px-4 h-10 rounded-xl bg-white text-[#183B56] text-sm font-semibold">Berikutnya</button>
              </div>
            )}
          </div>
        </div>
      )}

      {toast && (
        <div className="fixed bottom-24 md:bottom-6 left-1/2 -translate-x-1/2 z-[70] fade-slide-up">
          <div className="inline-flex items-center gap-2 rounded-xl bg-[#183B56] text-white px-4 py-3 shadow-lg text-sm font-semibold">
            <CheckCircle2 className="w-4 h-4 text-[#7DD3A8]" aria-hidden="true" />
            {toast}
          </div>
        </div>
      )}
    </div>
  );
}
