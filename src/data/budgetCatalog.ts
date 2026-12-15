import type { BudgetCategory } from '../types';

export interface CatalogItem {
  name: string;
  unitLabel: 'kg' | 'gr' | 'L' | 'ml' | 'pcs';
  unitSize: number;
  basePrice: number;
}

export interface SubCategory {
  id: string;
  name: string;
  icon: string;
  items: CatalogItem[];
}

export interface CategoryCatalog {
  id: BudgetCategory;
  description: string;
  subCategories: SubCategory[];
}

export const BUDGET_CATALOG: CategoryCatalog[] = [
  {
    id: 'Kebutuhan Pokok',
    description: 'Sembako utama, bumbu dasar, dan bahan konsumsi harian.',
    subCategories: [
      {
        id: 'pokok-sembako',
        name: 'Sembako & Bumbu',
        icon: 'grain',
        items: [
          { name: 'Beras', unitLabel: 'kg', unitSize: 5, basePrice: 68000 },
          { name: 'Minyak goreng', unitLabel: 'L', unitSize: 1, basePrice: 17000 },
          { name: 'Gula pasir', unitLabel: 'kg', unitSize: 1, basePrice: 17500 },
          { name: 'Garam dapur', unitLabel: 'pcs', unitSize: 1, basePrice: 5000 },
          { name: 'Tepung terigu', unitLabel: 'kg', unitSize: 1, basePrice: 12000 },
          { name: 'Telur ayam', unitLabel: 'kg', unitSize: 1, basePrice: 28000 },
          { name: 'Bumbu dapur dasar', unitLabel: 'pcs', unitSize: 1, basePrice: 15000 },
        ],
      },
      {
        id: 'pokok-mamin',
        name: 'Makanan & Minuman',
        icon: 'food',
        items: [
          { name: 'Mie instan', unitLabel: 'pcs', unitSize: 5, basePrice: 15000 },
          { name: 'Roti tawar', unitLabel: 'pcs', unitSize: 1, basePrice: 16000 },
          { name: 'Susu UHT', unitLabel: 'L', unitSize: 1, basePrice: 20000 },
          { name: 'Air mineral', unitLabel: 'L', unitSize: 1.5, basePrice: 7000 },
          { name: 'Kopi dan teh', unitLabel: 'pcs', unitSize: 1, basePrice: 12000 },
          { name: 'Makanan ringan', unitLabel: 'pcs', unitSize: 1, basePrice: 10000 },
        ],
      },
    ],
  },
  {
    id: 'Kebutuhan Kos',
    description: 'Kebutuhan praktis harian untuk mahasiswa dan anak kos.',
    subCategories: [
      {
        id: 'kos-mamin',
        name: 'Makanan Praktis & Minuman',
        icon: 'food',
        items: [
          { name: 'Makanan instan', unitLabel: 'pcs', unitSize: 5, basePrice: 18000 },
          { name: 'Camilan kering', unitLabel: 'pcs', unitSize: 1, basePrice: 10000 },
          { name: 'Minuman kemasan', unitLabel: 'pcs', unitSize: 1, basePrice: 8000 },
          { name: 'Kopi dan teh sachet', unitLabel: 'pcs', unitSize: 1, basePrice: 12000 },
          { name: 'Roti dan sereal', unitLabel: 'pcs', unitSize: 1, basePrice: 25000 },
        ],
      },
      {
        id: 'kos-perawatan',
        name: 'Perawatan Diri',
        icon: 'personal',
        items: [
          { name: 'Sabun mandi', unitLabel: 'ml', unitSize: 400, basePrice: 18000 },
          { name: 'Sampo', unitLabel: 'ml', unitSize: 340, basePrice: 22000 },
          { name: 'Pasta gigi', unitLabel: 'pcs', unitSize: 1, basePrice: 15000 },
          { name: 'Deodoran', unitLabel: 'pcs', unitSize: 1, basePrice: 20000 },
          { name: 'Perawatan wajah', unitLabel: 'pcs', unitSize: 1, basePrice: 35000 },
          { name: 'Tisu wajah', unitLabel: 'pcs', unitSize: 1, basePrice: 12000 },
        ],
      },
      {
        id: 'kos-cuci',
        name: 'Cuci & Setrika',
        icon: 'laundry',
        items: [
          { name: 'Deterjen cair', unitLabel: 'ml', unitSize: 750, basePrice: 20000 },
          { name: 'Pewangi pakaian', unitLabel: 'ml', unitSize: 700, basePrice: 15000 },
          { name: 'Pelembut pakaian', unitLabel: 'ml', unitSize: 700, basePrice: 15000 },
          { name: 'Sikat pakaian', unitLabel: 'pcs', unitSize: 1, basePrice: 8000 },
        ],
      },
      {
        id: 'kos-perlengkapan',
        name: 'Perlengkapan Kos',
        icon: 'home',
        items: [
          { name: 'Ember', unitLabel: 'pcs', unitSize: 1, basePrice: 25000 },
          { name: 'Gayung', unitLabel: 'pcs', unitSize: 1, basePrice: 10000 },
          { name: 'Gantungan baju', unitLabel: 'pcs', unitSize: 6, basePrice: 15000 },
          { name: 'Kotak penyimpanan', unitLabel: 'pcs', unitSize: 1, basePrice: 35000 },
        ],
      },
    ],
  },
  {
    id: 'Kebutuhan Rumah Tangga',
    description: 'Kebersihan rumah, peralatan dapur, dan perlengkapan keluarga.',
    subCategories: [
      {
        id: 'rt-kebersihan',
        name: 'Kebersihan Rumah',
        icon: 'clean',
        items: [
          { name: 'Pembersih lantai', unitLabel: 'L', unitSize: 1, basePrice: 18000 },
          { name: 'Sabun cuci piring', unitLabel: 'ml', unitSize: 650, basePrice: 12000 },
          { name: 'Pembersih kamar mandi', unitLabel: 'ml', unitSize: 500, basePrice: 18000 },
          { name: 'Deterjen bubuk', unitLabel: 'kg', unitSize: 1, basePrice: 20000 },
          { name: 'Pengharum ruangan', unitLabel: 'pcs', unitSize: 1, basePrice: 25000 },
          { name: 'Kantong sampah', unitLabel: 'pcs', unitSize: 1, basePrice: 15000 },
          { name: 'Tisu rumah tangga', unitLabel: 'pcs', unitSize: 1, basePrice: 18000 },
        ],
      },
      {
        id: 'rt-dapur',
        name: 'Peralatan Dapur',
        icon: 'kitchen',
        items: [
          { name: 'Peralatan memasak', unitLabel: 'pcs', unitSize: 1, basePrice: 45000 },
          { name: 'Piring dan mangkuk', unitLabel: 'pcs', unitSize: 1, basePrice: 25000 },
          { name: 'Gelas minum', unitLabel: 'pcs', unitSize: 1, basePrice: 15000 },
          { name: 'Sendok dan garpu', unitLabel: 'pcs', unitSize: 1, basePrice: 20000 },
          { name: 'Wajan dan panci', unitLabel: 'pcs', unitSize: 1, basePrice: 85000 },
          { name: 'Wadah makanan', unitLabel: 'pcs', unitSize: 1, basePrice: 30000 },
        ],
      },
      {
        id: 'rt-anak',
        name: 'Kebutuhan Anak & Bayi',
        icon: 'baby',
        items: [
          { name: 'Popok bayi', unitLabel: 'pcs', unitSize: 1, basePrice: 55000 },
          { name: 'Susu pertumbuhan', unitLabel: 'gr', unitSize: 800, basePrice: 85000 },
          { name: 'Makanan bayi', unitLabel: 'pcs', unitSize: 1, basePrice: 15000 },
          { name: 'Tisu basah', unitLabel: 'pcs', unitSize: 1, basePrice: 18000 },
          { name: 'Perlengkapan mandi anak', unitLabel: 'pcs', unitSize: 1, basePrice: 30000 },
          { name: 'Perlengkapan sekolah', unitLabel: 'pcs', unitSize: 1, basePrice: 45000 },
        ],
      },
      {
        id: 'rt-perlengkapan',
        name: 'Perlengkapan Rumah',
        icon: 'tools',
        items: [
          { name: 'Sapu lantai', unitLabel: 'pcs', unitSize: 1, basePrice: 25000 },
          { name: 'Alat pel', unitLabel: 'pcs', unitSize: 1, basePrice: 35000 },
          { name: 'Kain lap', unitLabel: 'pcs', unitSize: 1, basePrice: 10000 },
          { name: 'Keset', unitLabel: 'pcs', unitSize: 1, basePrice: 20000 },
          { name: 'Kotak serbaguna', unitLabel: 'pcs', unitSize: 1, basePrice: 40000 },
        ],
      },
    ],
  },
  {
    id: 'Bahan Segar & Lauk',
    description: 'Sayuran segar, buah, lauk protein, dan bumbu dapur segar.',
    subCategories: [
      {
        id: 'segar-sayur',
        name: 'Sayur & Buah',
        icon: 'veggie',
        items: [
          { name: 'Bayam segar', unitLabel: 'pcs', unitSize: 1, basePrice: 5000 },
          { name: 'Kangkung segar', unitLabel: 'pcs', unitSize: 1, basePrice: 5000 },
          { name: 'Wortel', unitLabel: 'kg', unitSize: 1, basePrice: 12000 },
          { name: 'Kentang', unitLabel: 'kg', unitSize: 1, basePrice: 15000 },
          { name: 'Tomat', unitLabel: 'kg', unitSize: 1, basePrice: 12000 },
          { name: 'Pisang', unitLabel: 'pcs', unitSize: 1, basePrice: 20000 },
          { name: 'Apel', unitLabel: 'kg', unitSize: 1, basePrice: 35000 },
        ],
      },
      {
        id: 'segar-protein',
        name: 'Lauk & Protein',
        icon: 'protein',
        items: [
          { name: 'Daging ayam', unitLabel: 'kg', unitSize: 1, basePrice: 38000 },
          { name: 'Daging sapi', unitLabel: 'kg', unitSize: 1, basePrice: 140000 },
          { name: 'Ikan segar', unitLabel: 'kg', unitSize: 1, basePrice: 35000 },
          { name: 'Telur ayam negeri', unitLabel: 'kg', unitSize: 1, basePrice: 28000 },
          { name: 'Tahu putih', unitLabel: 'pcs', unitSize: 1, basePrice: 8000 },
          { name: 'Tempe papan', unitLabel: 'pcs', unitSize: 1, basePrice: 8000 },
        ],
      },
      {
        id: 'segar-bumbu',
        name: 'Bumbu Segar & Dapur',
        icon: 'grain',
        items: [
          { name: 'Bawang merah', unitLabel: 'kg', unitSize: 1, basePrice: 35000 },
          { name: 'Bawang putih', unitLabel: 'kg', unitSize: 1, basePrice: 38000 },
          { name: 'Cabai rawit', unitLabel: 'kg', unitSize: 1, basePrice: 45000 },
          { name: 'Jahe & kunyit', unitLabel: 'gr', unitSize: 250, basePrice: 10000 },
        ],
      },
      {
        id: 'segar-minuman',
        name: 'Minuman & Camilan',
        icon: 'food',
        items: [
          { name: 'Susu segar', unitLabel: 'L', unitSize: 1, basePrice: 22000 },
          { name: 'Yogurt botol', unitLabel: 'ml', unitSize: 250, basePrice: 12000 },
          { name: 'Roti gandum', unitLabel: 'pcs', unitSize: 1, basePrice: 18000 },
        ],
      },
    ],
  },
];

export function getCatalogByCategory(category: BudgetCategory): CategoryCatalog | undefined {
  return BUDGET_CATALOG.find((c) => c.id === category);
}
