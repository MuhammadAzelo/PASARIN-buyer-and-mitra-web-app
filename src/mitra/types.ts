export type MitraProductStatus = 'Aktif' | 'Nonaktif';

export interface MitraProduct {
  id: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  status: MitraProductStatus;
  description: string;
  image: string;
  views: number;
  createdAt: number;
}

export interface PriceHistory {
  id: string;
  productId: string;
  productName: string;
  productImage: string;
  oldPrice: number;
  newPrice: number;
  createdAt: number;
}

export interface MitraProfile {
  ownerName: string;
  emailOrPhone: string;
  password: string;
  storeName: string;
  storeType: string;
  address: string;
  contact: string;
  verified: boolean;
}

export interface MitraState {
  isAuthenticated: boolean;
  remember: boolean;
  profile: MitraProfile;
  products: MitraProduct[];
  priceHistory: PriceHistory[];
  notificationsEnabled: boolean;
}
