import type { BudgetCategory } from '../types';

export interface CatalogItem {
  name: string;
  unitLabel: 'kg' | 'gr' | 'L' | 'ml' | 'pcs';
  unitSize: number;
  basePrice: number; // estimated price (Rp)
}

export interface SubCategory {
  id: string;
  name: string;
  icon: string;
  items: CatalogItem[];
}

export interface CategoryCatalog {
  id: BudgetCategory;
  subCategories: SubCategory[];
}

export const BUDGET_CATALOG: CategoryCatalog[] = [
  {
    id: 'Kebutuhan Pokok',
    subCategories: [
      { id: 'pokok-bahan', name: 'Bahan Pokok', icon: 'grain', items: [
        { name: 'Beras', unitLabel: 'kg', unitSize: 5, basePrice: 68000 },
        { name: 'Minyak goreng', unitLabel: 'L', unitSize: 1, basePrice: 17000 },
        { name: 'Gula', unitLabel: 'kg', unitSize: 1, basePrice: 17500 },
        { name: 'Garam', unitLabel: 'pcs', unitSize: 1, basePrice: 5000 },
        { name: 'Tepung', unitLabel: 'kg', unitSize: 1, basePrice: 12000 },
        { name: 'Telur', unitLabel: 'kg', unitSize: 1, basePrice: 28000 },
        { name: 'Bumbu dapur', unitLabel: 'pcs', unitSize: 1, basePrice: 15000 },
      ]},
      { id: 'pokok-mamin', name: 'Makanan & Minuman', icon: 'food', items: [
        { name: 'Mie instan', unitLabel: 'pcs', unitSize: 5, basePrice: 15000 },
        { name: 'Roti', unitLabel: 'pcs', unitSize: 1, basePrice: 16000 },
        { name: 'Susu', unitLabel: 'L', unitSize: 1, basePrice: 20000 },
        { name: 'Air mineral', unitLabel: 'L', unitSize: 1.5, basePrice: 7000 },
        { name: 'Kopi dan teh', unitLabel: 'pcs', unitSize: 1, basePrice: 12000 },
        { name: 'Makanan ringan', unitLabel: 'pcs', unitSize: 1, basePrice: 10000 },
      ]},
    ],
  },
  {
    id: 'Kebutuhan Kos',
    subCategories: [
      { id: 'kos-mamin', name: 'Makanan & Minuman', icon: 'food', items: [
        { name: 'Makanan instan', unitLabel: 'pcs', unitSize: 5, basePrice: 18000 },
        { name: 'Snack', unitLabel: 'pcs', unitSize: 1, basePrice: 10000 },
        { name: 'Minuman kemasan', unitLabel: 'pcs', unitSize: 1, basePrice: 8000 },
        { name: 'Kopi dan teh', unitLabel: 'pcs', unitSize: 1, basePrice: 12000 },
        { name: 'Roti dan sereal', unitLabel: 'pcs', unitSize: 1, basePrice: 25000 },
      ]},
      { id: 'kos-personal', name: 'Personal Care', icon: 'personal', items: [
        { name: 'Sabun mandi', unitLabel: 'pcs', unitSize: 1, basePrice: 18000 },
        { name: 'Sampo', unitLabel: 'pcs', unitSize: 1, basePrice: 22000 },
        { name: 'Pasta gigi', unitLabel: 'pcs', unitSize: 1, basePrice: 15000 },
        { name: 'Deodoran', unitLabel: 'pcs', unitSize: 1, basePrice: 20000 },
        { name: 'Skincare', unitLabel: 'pcs', unitSize: 1, basePrice: 35000 },
        { name: 'Tisu', unitLabel: 'pcs', unitSize: 1, basePrice: 12000 },
      ]},
      { id: 'kos-laundry', name: 'Laundry', icon: 'laundry', items: [
        { name: 'Detergen', unitLabel: 'pcs', unitSize: 1, basePrice: 20000 },
        { name: 'Pewangi pakaian', unitLabel: 'pcs', unitSize: 1, basePrice: 15000 },
        { name: 'Pelembut pakaian', unitLabel: 'pcs', unitSize: 1, basePrice: 15000 },
        { name: 'Sikat pakaian', unitLabel: 'pcs', unitSize: 1, basePrice: 8000 },
      ]},
      { id: 'kos-perlengkapan', name: 'Perlengkapan Kos', icon: 'home', items: [
        { name: 'Ember', unitLabel: 'pcs', unitSize: 1, basePrice: 25000 },
        { name: 'Gayung', unitLabel: 'pcs', unitSize: 1, basePrice: 10000 },
        { name: 'Gantungan baju', unitLabel: 'pcs', unitSize: 1, basePrice: 15000 },
        { name: 'Tempat penyimpanan', unitLabel: 'pcs', unitSize: 1, basePrice: 35000 },
      ]},
    ],
  },
  {
    id: 'Kebutuhan Rumah Tangga',
    subCategories: [
      { id: 'rt-homecare', name: 'Home Care', icon: 'clean', items: [
        { name: 'Pembersih lantai', unitLabel: 'L', unitSize: 1, basePrice: 18000 },
        { name: 'Sabun cuci piring', unitLabel: 'pcs', unitSize: 1, basePrice: 12000 },
        { name: 'Pembersih kamar mandi', unitLabel: 'pcs', unitSize: 1, basePrice: 18000 },
        { name: 'Detergen', unitLabel: 'pcs', unitSize: 1, basePrice: 20000 },
        { name: 'Pengharum ruangan', unitLabel: 'pcs', unitSize: 1, basePrice: 25000 },
        { name: 'Kantong sampah', unitLabel: 'pcs', unitSize: 1, basePrice: 15000 },
        { name: 'Tisu rumah tangga', unitLabel: 'pcs', unitSize: 1, basePrice: 18000 },
      ]},
      { id: 'rt-kitchen', name: 'Kitchen', icon: 'kitchen', items: [
        { name: 'Peralatan memasak', unitLabel: 'pcs', unitSize: 1, basePrice: 45000 },
        { name: 'Piring dan mangkuk', unitLabel: 'pcs', unitSize: 1, basePrice: 25000 },
        { name: 'Gelas', unitLabel: 'pcs', unitSize: 1, basePrice: 15000 },
        { name: 'Sendok dan garpu', unitLabel: 'pcs', unitSize: 1, basePrice: 20000 },
        { name: 'Wajan dan panci', unitLabel: 'pcs', unitSize: 1, basePrice: 85000 },
        { name: 'Wadah makanan', unitLabel: 'pcs', unitSize: 1, basePrice: 30000 },
      ]},
      { id: 'rt-anak', name: 'Kebutuhan Anak', icon: 'baby', items: [
        { name: 'Popok', unitLabel: 'pcs', unitSize: 1, basePrice: 55000 },
        { name: 'Susu anak', unitLabel: 'pcs', unitSize: 1, basePrice: 85000 },
        { name: 'Makanan bayi', unitLabel: 'pcs', unitSize: 1, basePrice: 15000 },
        { name: 'Tisu basah', unitLabel: 'pcs', unitSize: 1, basePrice: 18000 },
        { name: 'Perlengkapan mandi anak', unitLabel: 'pcs', unitSize: 1, basePrice: 30000 },
        { name: 'Perlengkapan sekolah', unitLabel: 'pcs', unitSize: 1, basePrice: 45000 },
      ]},
      { id: 'rt-perlengkapan', name: 'Perlengkapan Rumah', icon: 'tools', items: [
        { name: 'Sapu', unitLabel: 'pcs', unitSize: 1, basePrice: 25000 },
        { name: 'Pel', unitLabel: 'pcs', unitSize: 1, basePrice: 35000 },
        { name: 'Lap', unitLabel: 'pcs', unitSize: 1, basePrice: 10000 },
        { name: 'Keset', unitLabel: 'pcs', unitSize: 1, basePrice: 20000 },
        { name: 'Kotak penyimpanan', unitLabel: 'pcs', unitSize: 1, basePrice: 40000 },
      ]},
    ],
  },
  {
    id: 'Belanja Mingguan',
    subCategories: [
      { id: 'ming-sayur', name: 'Sayur dan Buah', icon: 'veggie', items: [
        { name: 'Bayam', unitLabel: 'pcs', unitSize: 1, basePrice: 5000 },
        { name: 'Kangkung', unitLabel: 'pcs', unitSize: 1, basePrice: 5000 },
        { name: 'Wortel', unitLabel: 'kg', unitSize: 1, basePrice: 12000 },
        { name: 'Kentang', unitLabel: 'kg', unitSize: 1, basePrice: 15000 },
        { name: 'Tomat', unitLabel: 'kg', unitSize: 1, basePrice: 12000 },
        { name: 'Pisang', unitLabel: 'pcs', unitSize: 1, basePrice: 20000 },
        { name: 'Apel', unitLabel: 'kg', unitSize: 1, basePrice: 35000 },
      ]},
      { id: 'ming-protein', name: 'Lauk dan Protein', icon: 'protein', items: [
        { name: 'Ayam', unitLabel: 'kg', unitSize: 1, basePrice: 38000 },
        { name: 'Daging', unitLabel: 'kg', unitSize: 1, basePrice: 140000 },
        { name: 'Ikan', unitLabel: 'kg', unitSize: 1, basePrice: 35000 },
        { name: 'Telur', unitLabel: 'kg', unitSize: 1, basePrice: 28000 },
        { name: 'Tahu', unitLabel: 'pcs', unitSize: 1, basePrice: 8000 },
        { name: 'Tempe', unitLabel: 'pcs', unitSize: 1, basePrice: 8000 },
      ]},
      { id: 'ming-dapur', name: 'Bahan Dapur', icon: 'grain', items: [
        { name: 'Beras', unitLabel: 'kg', unitSize: 5, basePrice: 68000 },
        { name: 'Minyak goreng', unitLabel: 'L', unitSize: 1, basePrice: 17000 },
        { name: 'Bawang', unitLabel: 'kg', unitSize: 1, basePrice: 35000 },
        { name: 'Cabai', unitLabel: 'kg', unitSize: 1, basePrice: 45000 },
        { name: 'Gula', unitLabel: 'kg', unitSize: 1, basePrice: 17500 },
        { name: 'Garam', unitLabel: 'pcs', unitSize: 1, basePrice: 5000 },
      ]},
      { id: 'ming-mamin', name: 'Makanan & Minuman', icon: 'food', items: [
        { name: 'Roti', unitLabel: 'pcs', unitSize: 1, basePrice: 16000 },
        { name: 'Susu', unitLabel: 'L', unitSize: 1, basePrice: 20000 },
        { name: 'Mie instan', unitLabel: 'pcs', unitSize: 5, basePrice: 15000 },
        { name: 'Air mineral', unitLabel: 'L', unitSize: 1.5, basePrice: 7000 },
        { name: 'Snack', unitLabel: 'pcs', unitSize: 1, basePrice: 10000 },
      ]},
    ],
  },
];

export function getCatalogByCategory(category: BudgetCategory): CategoryCatalog | undefined {
  return BUDGET_CATALOG.find((c) => c.id === category);
}
