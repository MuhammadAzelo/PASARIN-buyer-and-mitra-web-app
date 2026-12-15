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
    id: 'Sembako & Bahan Masak',
    description: 'Beras, minyak, gula, bumbu dapur, dan makanan kering.',
    subCategories: [
      {
        id: 'sembako-utama',
        name: 'Beras, Minyak & Gula',
        icon: 'grain',
        items: [
          { name: 'Beras', unitLabel: 'kg', unitSize: 5, basePrice: 68000 },
          { name: 'Minyak goreng', unitLabel: 'L', unitSize: 1, basePrice: 17000 },
          { name: 'Gula pasir', unitLabel: 'kg', unitSize: 1, basePrice: 17500 },
          { name: 'Tepung terigu', unitLabel: 'kg', unitSize: 1, basePrice: 12000 },
        ],
      },
      {
        id: 'sembako-bumbu',
        name: 'Bumbu & Pelengkap Dapur',
        icon: 'kitchen',
        items: [
          { name: 'Garam dapur', unitLabel: 'pcs', unitSize: 1, basePrice: 5000 },
          { name: 'Bawang merah', unitLabel: 'kg', unitSize: 1, basePrice: 35000 },
          { name: 'Bawang putih', unitLabel: 'kg', unitSize: 1, basePrice: 38000 },
          { name: 'Cabai rawit', unitLabel: 'kg', unitSize: 1, basePrice: 45000 },
          { name: 'Kecap & saus', unitLabel: 'ml', unitSize: 500, basePrice: 16000 },
          { name: 'Bumbu dapur instan', unitLabel: 'pcs', unitSize: 1, basePrice: 12000 },
        ],
      },
      {
        id: 'sembako-kering',
        name: 'Makanan Kering & Siap Saji',
        icon: 'food',
        items: [
          { name: 'Mie instan', unitLabel: 'pcs', unitSize: 5, basePrice: 15000 },
          { name: 'Roti tawar', unitLabel: 'pcs', unitSize: 1, basePrice: 16000 },
          { name: 'Sereal & oat', unitLabel: 'gr', unitSize: 400, basePrice: 25000 },
          { name: 'Makanan kaleng', unitLabel: 'pcs', unitSize: 1, basePrice: 18000 },
        ],
      },
    ],
  },
  {
    id: 'Bahan Segar & Lauk',
    description: 'Sayuran, buah, protein hewani/nabati, dan produk susu.',
    subCategories: [
      {
        id: 'segar-sayur',
        name: 'Sayur & Buah Segar',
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
        id: 'segar-lauk',
        name: 'Lauk & Protein',
        icon: 'protein',
        items: [
          { name: 'Telur ayam negeri', unitLabel: 'kg', unitSize: 1, basePrice: 28000 },
          { name: 'Daging ayam', unitLabel: 'kg', unitSize: 1, basePrice: 38000 },
          { name: 'Daging sapi', unitLabel: 'kg', unitSize: 1, basePrice: 140000 },
          { name: 'Ikan segar', unitLabel: 'kg', unitSize: 1, basePrice: 35000 },
          { name: 'Tahu putih', unitLabel: 'pcs', unitSize: 1, basePrice: 8000 },
          { name: 'Tempe papan', unitLabel: 'pcs', unitSize: 1, basePrice: 8000 },
        ],
      },
      {
        id: 'segar-susu',
        name: 'Susu & Olahan Dingin',
        icon: 'food',
        items: [
          { name: 'Susu UHT / segar', unitLabel: 'L', unitSize: 1, basePrice: 20000 },
          { name: 'Yogurt botol', unitLabel: 'ml', unitSize: 250, basePrice: 12000 },
          { name: 'Keju & mentega', unitLabel: 'gr', unitSize: 200, basePrice: 22000 },
        ],
      },
    ],
  },
  {
    id: 'Minuman & Camilan',
    description: 'Air minum harian, kopi/teh seduhan, dan makanan ringan.',
    subCategories: [
      {
        id: 'minum-harian',
        name: 'Air & Minuman Harian',
        icon: 'food',
        items: [
          { name: 'Air mineral botol', unitLabel: 'L', unitSize: 1.5, basePrice: 7000 },
          { name: 'Air galon isi ulang', unitLabel: 'L', unitSize: 19, basePrice: 21000 },
          { name: 'Minuman kemasan siap minum', unitLabel: 'pcs', unitSize: 1, basePrice: 8000 },
        ],
      },
      {
        id: 'minum-seduh',
        name: 'Kopi, Teh & Seduhan',
        icon: 'kitchen',
        items: [
          { name: 'Kopi sachet', unitLabel: 'pcs', unitSize: 10, basePrice: 14000 },
          { name: 'Teh celup kotak', unitLabel: 'pcs', unitSize: 1, basePrice: 9000 },
          { name: 'Minuman sereal seduh', unitLabel: 'pcs', unitSize: 10, basePrice: 20000 },
        ],
      },
      {
        id: 'minum-camilan',
        name: 'Camilan & Biskuit',
        icon: 'grain',
        items: [
          { name: 'Biskuit & wafer', unitLabel: 'pcs', unitSize: 1, basePrice: 12000 },
          { name: 'Keripik & snack kering', unitLabel: 'pcs', unitSize: 1, basePrice: 10000 },
          { name: 'Roti kemasan', unitLabel: 'pcs', unitSize: 1, basePrice: 8000 },
        ],
      },
    ],
  },
  {
    id: 'Perawatan & Rumah Tangga',
    description: 'Produk non-makanan: mandi, cuci, kebersihan, dan perlengkapan.',
    subCategories: [
      {
        id: 'prt-diri',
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
        id: 'prt-cuci',
        name: 'Cuci & Kebersihan',
        icon: 'clean',
        items: [
          { name: 'Deterjen cair', unitLabel: 'ml', unitSize: 750, basePrice: 20000 },
          { name: 'Pewangi & pelembut pakaian', unitLabel: 'ml', unitSize: 700, basePrice: 15000 },
          { name: 'Sabun cuci piring', unitLabel: 'ml', unitSize: 650, basePrice: 12000 },
          { name: 'Pembersih lantai', unitLabel: 'L', unitSize: 1, basePrice: 18000 },
          { name: 'Pembersih kamar mandi', unitLabel: 'ml', unitSize: 500, basePrice: 18000 },
          { name: 'Kantong sampah', unitLabel: 'pcs', unitSize: 1, basePrice: 15000 },
        ],
      },
      {
        id: 'prt-perlengkapan',
        name: 'Perlengkapan Rumah & Kos',
        icon: 'home',
        items: [
          { name: 'Sapu & alat pel', unitLabel: 'pcs', unitSize: 1, basePrice: 35000 },
          { name: 'Ember & gayung', unitLabel: 'pcs', unitSize: 1, basePrice: 25000 },
          { name: 'Gantungan baju', unitLabel: 'pcs', unitSize: 6, basePrice: 15000 },
          { name: 'Peralatan makan & dapur', unitLabel: 'pcs', unitSize: 1, basePrice: 30000 },
          { name: 'Kotak penyimpanan', unitLabel: 'pcs', unitSize: 1, basePrice: 35000 },
        ],
      },
      {
        id: 'prt-anak',
        name: 'Kebutuhan Anak & Bayi',
        icon: 'baby',
        items: [
          { name: 'Popok bayi', unitLabel: 'pcs', unitSize: 1, basePrice: 55000 },
          { name: 'Susu pertumbuhan', unitLabel: 'gr', unitSize: 800, basePrice: 85000 },
          { name: 'Tisu basah', unitLabel: 'pcs', unitSize: 1, basePrice: 18000 },
          { name: 'Makanan bayi', unitLabel: 'pcs', unitSize: 1, basePrice: 15000 },
        ],
      },
    ],
  },
];

export function getCatalogByCategory(category: BudgetCategory): CategoryCatalog | undefined {
  return BUDGET_CATALOG.find((c) => c.id === category);
}
