import { useEffect, useMemo, useState } from 'react';
import { getDefaultMitraState } from './data';
import type { MitraProduct, MitraProfile, MitraState, PriceHistory } from './types';

const MITRA_STORAGE_KEY = 'pasarin_mitra_state_v1';

function loadState(): MitraState {
  try {
    const raw = localStorage.getItem(MITRA_STORAGE_KEY);
    if (!raw) return getDefaultMitraState();
    const parsed = JSON.parse(raw) as Partial<MitraState>;
    const def = getDefaultMitraState();
    return {
      ...def,
      ...parsed,
      profile: { ...def.profile, ...(parsed.profile ?? {}) },
      products: Array.isArray(parsed.products) ? (parsed.products as MitraProduct[]) : def.products,
      priceHistory: Array.isArray(parsed.priceHistory) ? (parsed.priceHistory as PriceHistory[]) : def.priceHistory,
    };
  } catch {
    return getDefaultMitraState();
  }
}

export interface ToastMsg { id: number; type: 'success' | 'error'; text: string; }

export function useMitraStore() {
  const [state, setState] = useState<MitraState>(loadState);
  const [toasts, setToasts] = useState<ToastMsg[]>([]);

  useEffect(() => {
    try { localStorage.setItem(MITRA_STORAGE_KEY, JSON.stringify(state)); } catch { /* ignore */ }
  }, [state]);

  const pushToast = (type: 'success' | 'error', text: string) => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, type, text }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 2800);
  };

  const totalViews = useMemo(() => state.products.reduce((s, p) => s + p.views, 0), [state.products]);

  const login = (emailOrPhone: string, password: string, remember: boolean): boolean => {
    const ok =
      emailOrPhone.trim().toLowerCase() === state.profile.emailOrPhone.trim().toLowerCase() &&
      password === state.profile.password;
    if (!ok) {
      pushToast('error', 'Email/nomor HP atau kata sandi salah.');
      return false;
    }
    setState((prev) => ({ ...prev, isAuthenticated: true, remember }));
    pushToast('success', 'Berhasil masuk. Selamat datang!');
    return true;
  };

  const register = (payload: { ownerName: string; emailOrPhone: string; password: string; storeName: string; storeType: string; address: string; contact: string }) => {
    setState((prev) => ({
      ...prev,
      isAuthenticated: true,
      remember: true,
      profile: {
        ...prev.profile,
        ownerName: payload.ownerName,
        emailOrPhone: payload.emailOrPhone,
        password: payload.password,
        storeName: payload.storeName,
        storeType: payload.storeType,
        address: payload.address,
        contact: payload.contact || payload.emailOrPhone,
        verified: false,
      },
    }));
    pushToast('success', 'Akun mitra berhasil dibuat.');
  };

  const logout = () => {
    setState((prev) => ({ ...prev, isAuthenticated: false }));
    pushToast('success', 'Anda telah keluar.');
  };

  const updateProfile = (patch: Partial<MitraProfile>) => {
    setState((prev) => ({ ...prev, profile: { ...prev.profile, ...patch } }));
    pushToast('success', 'Profil toko berhasil diperbarui.');
  };

  const addProduct = (p: Omit<MitraProduct, 'id' | 'views' | 'createdAt'>) => {
    const product: MitraProduct = { ...p, id: 'p-' + Date.now(), views: 0, createdAt: Date.now() };
    setState((prev) => ({ ...prev, products: [product, ...prev.products] }));
    pushToast('success', 'Produk berhasil disimpan.');
    return product.id;
  };

  const updateProduct = (id: string, patch: Partial<Omit<MitraProduct, 'id' | 'createdAt'>>) => {
    setState((prev) => {
      const existing = prev.products.find((x) => x.id === id);
      if (!existing) return prev;
      let nextHistory = prev.priceHistory;
      if (typeof patch.price === 'number' && patch.price !== existing.price) {
        const entry: PriceHistory = {
          id: 'ph-' + Date.now(),
          productId: existing.id,
          productName: patch.name ?? existing.name,
          productImage: patch.image ?? existing.image,
          oldPrice: existing.price,
          newPrice: patch.price,
          createdAt: Date.now(),
        };
        nextHistory = [entry, ...prev.priceHistory];
      }
      const products = prev.products.map((x) => (x.id === id ? { ...x, ...patch } : x));
      return { ...prev, products, priceHistory: nextHistory };
    });
    pushToast('success', 'Produk berhasil diperbarui.');
  };

  const deleteProduct = (id: string) => {
    setState((prev) => ({ ...prev, products: prev.products.filter((p) => p.id !== id) }));
    pushToast('success', 'Produk berhasil dihapus.');
  };

  const toggleProductStatus = (id: string) => {
    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) => (p.id === id ? { ...p, status: p.status === 'Aktif' ? 'Nonaktif' : 'Aktif' } : p)),
    }));
  };

  const setNotificationsEnabled = (v: boolean) => {
    setState((prev) => ({ ...prev, notificationsEnabled: v }));
    pushToast('success', v ? 'Notifikasi diaktifkan.' : 'Notifikasi dinonaktifkan.');
  };

  return {
    state,
    toasts,
    totalViews,
    pushToast,
    login,
    register,
    logout,
    updateProfile,
    addProduct,
    updateProduct,
    deleteProduct,
    toggleProductStatus,
    setNotificationsEnabled,
  };
}
