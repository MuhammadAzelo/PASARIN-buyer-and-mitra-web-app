import type { MitraProduct, MitraProfile, MitraState, PriceHistory } from './types';

const IMG = {
  beras: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=300&q=70',
  telur: 'https://images.unsplash.com/photo-1569288052389-dac9b01c9c05?auto=format&fit=crop&w=300&q=70',
  minyak: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=300&q=70',
  gula: 'https://images.unsplash.com/photo-1622484214020-ed4b8e3c1e7b?auto=format&fit=crop&w=300&q=70',
  store: 'https://images.unsplash.com/photo-1604719312566-8912e9227c6a?auto=format&fit=crop&w=800&q=70',
};

export const STORE_HERO_IMG = IMG.store;

export const DEFAULT_PROFILE: MitraProfile = {
  ownerName: 'Budi Santoso',
  emailOrPhone: 'tokosuksesjaya@gmail.com',
  password: 'mitra123',
  storeName: 'Toko Sukses Jaya',
  storeType: 'Toko Kelontong',
  address: 'Jl. Veteran No. 18, Purwokerto',
  contact: '0812-3456-7890',
  verified: true,
};

export const DEFAULT_PRODUCTS: MitraProduct[] = [
  {
    id: 'p-beras',
    name: 'Beras Premium 5kg',
    category: 'Bahan Pokok',
    price: 62000,
    stock: 50,
    status: 'Aktif',
    description: 'Beras premium kualitas terbaik, pulen dan wangi. Cocok untuk kebutuhan harian keluarga.',
    image: IMG.beras,
    views: 4200,
    createdAt: Date.now() - 6 * 86400000,
  },
  {
    id: 'p-telur',
    name: 'Telur Ayam 1kg',
    category: 'Protein',
    price: 28000,
    stock: 30,
    status: 'Aktif',
    description: 'Telur ayam negeri segar pilihan, ukuran seragam. Dikirim dari peternakan terpercaya.',
    image: IMG.telur,
    views: 3800,
    createdAt: Date.now() - 5 * 86400000,
  },
  {
    id: 'p-minyak',
    name: 'Minyak Goreng 2L',
    category: 'Dapur',
    price: 34000,
    stock: 40,
    status: 'Aktif',
    description: 'Minyak goreng kemasan 2 liter, jernih dan higienis untuk masakan sehari-hari.',
    image: IMG.minyak,
    views: 2900,
    createdAt: Date.now() - 4 * 86400000,
  },
  {
    id: 'p-gula',
    name: 'Gula Pasir 1kg',
    category: 'Dapur',
    price: 16000,
    stock: 25,
    status: 'Nonaktif',
    description: 'Gula pasir kristal putih bersih, manis alami untuk minuman dan masakan.',
    image: IMG.gula,
    views: 1600,
    createdAt: Date.now() - 3 * 86400000,
  },
];

export const DEFAULT_PRICE_HISTORY: PriceHistory[] = [
  {
    id: 'ph-1',
    productId: 'p-beras',
    productName: 'Beras Premium 5kg',
    productImage: IMG.beras,
    oldPrice: 59000,
    newPrice: 62000,
    createdAt: new Date('2024-12-10T14:30:00').getTime(),
  },
  {
    id: 'ph-2',
    productId: 'p-telur',
    productName: 'Telur Ayam 1kg',
    productImage: IMG.telur,
    oldPrice: 30000,
    newPrice: 28000,
    createdAt: new Date('2024-12-09T09:15:00').getTime(),
  },
  {
    id: 'ph-3',
    productId: 'p-minyak',
    productName: 'Minyak Goreng 2L',
    productImage: IMG.minyak,
    oldPrice: 32000,
    newPrice: 34000,
    createdAt: new Date('2024-12-08T16:45:00').getTime(),
  },
  {
    id: 'ph-4',
    productId: 'p-gula',
    productName: 'Gula Pasir 1kg',
    productImage: IMG.gula,
    oldPrice: 17000,
    newPrice: 16000,
    createdAt: new Date('2024-12-07T11:20:00').getTime(),
  },
];

export function getDefaultMitraState(): MitraState {
  return {
    isAuthenticated: false,
    remember: false,
    profile: DEFAULT_PROFILE,
    products: DEFAULT_PRODUCTS,
    priceHistory: DEFAULT_PRICE_HISTORY,
    notificationsEnabled: true,
  };
}
