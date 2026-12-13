import {
  BarChart3,
  Bell,
  ChevronDown,
  ClipboardList,
  Home,
  LogOut,
  Receipt,
  Scale,
  Search,
  Sparkles,
  User,
  Wallet,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { PageId, UserProfile } from '../types';
import { getInitials } from '../utils/format';
import { Logo } from './Logo';

interface NavigationProps {
  activePage: PageId;
  onNavigate: (page: PageId) => void;
  user: UserProfile;
  itemCount: number;
  onLogout: () => void;
}

const TOP_NAV: Array<{ id: PageId; label: string; icon: typeof Home }> = [
  { id: 'dashboard', label: 'Beranda', icon: Home },
  { id: 'shopping-list', label: 'Daftar Belanja', icon: ClipboardList },
  { id: 'optimizer', label: 'Smart Optimizer', icon: Sparkles },
  { id: 'history', label: 'Riwayat Belanja', icon: Receipt },
  { id: 'savings', label: 'Analisis & Tabungan', icon: BarChart3 },
];

const SEARCH_PAGES: Array<{ id: PageId; label: string; hint: string; icon: typeof Home }> = [
  { id: 'dashboard', label: 'Beranda', hint: 'Ringkasan anggaran & aktivitas', icon: Home },
  { id: 'shopping-list', label: 'Daftar Belanja', hint: 'Kelola daftar barang kebutuhan', icon: ClipboardList },
  { id: 'optimizer', label: 'Smart Optimizer', hint: 'Bandingkan strategi belanja', icon: Sparkles },
  { id: 'price-comparison', label: 'Banding Harga', hint: 'Cari toko terdekat & termurah', icon: Scale },
  { id: 'budget', label: 'Atur Budget', hint: 'Atur periode & nominal anggaran', icon: Wallet },
  { id: 'history', label: 'Riwayat Belanja', hint: 'Semua transaksi belanja', icon: Receipt },
  { id: 'savings', label: 'Analisis & Tabungan', hint: 'Savings tracker & grafik', icon: BarChart3 },
];

const MOBILE_NAV: Array<{ id: PageId; label: string; icon: typeof Home }> = [
  { id: 'dashboard', label: 'Beranda', icon: Home },
  { id: 'shopping-list', label: 'Belanja', icon: ClipboardList },
  { id: 'price-comparison', label: 'Banding', icon: Scale },
  { id: 'history', label: 'Riwayat', icon: Receipt },
  { id: 'profile', label: 'Profil', icon: User },
];

export function Navigation({ activePage, onNavigate, user, itemCount, onLogout }: NavigationProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const searchRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setOpen(false);
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) setQuery('');
    };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);

  useEffect(() => {
    setOpen(false);
    setQuery('');
    setMobileSearchOpen(false);
  }, [activePage]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return SEARCH_PAGES.filter(
      (p) => p.label.toLowerCase().includes(q) || p.hint.toLowerCase().includes(q)
    ).slice(0, 5);
  }, [query]);

  const go = (page: PageId) => {
    onNavigate(page);
    setQuery('');
    setMobileSearchOpen(false);
  };

  const renderResults = () => {
    if (!query.trim()) return null;
    return (
      <div className="absolute left-0 right-0 top-full mt-2 rounded-2xl border border-[#DCEEEB] bg-white p-1.5 shadow-[0_12px_32px_rgba(24,59,86,0.12)] fade-in z-50">
        {results.length === 0 ? (
          <p className="px-3 py-2.5 text-xs font-medium text-[#526D82]">Menu tidak ditemukan.</p>
        ) : (
          results.map((page) => {
            const Icon = page.icon;
            return (
              <button
                key={page.id}
                type="button"
                onClick={() => go(page.id)}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left hover:bg-[#F4FAF9]"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#E6F4F4] text-[#087E83]">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="block text-xs font-bold text-[#183B56]">{page.label}</span>
                  <span className="block truncate text-[11px] text-[#526D82]">{page.hint}</span>
                </span>
              </button>
            );
          })
        )}
      </div>
    );
  };

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[#DCEEEB] bg-white/95 backdrop-blur">
        <div className="mx-auto w-full max-w-[1240px] px-4 sm:px-6">
          <div className="flex h-16 items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => go('dashboard')}
                className="flex shrink-0 items-center gap-2 rounded-xl"
                aria-label="Ke Beranda"
              >
                <Logo />
              </button>
              <span className="hidden rounded-md bg-[#E6F4F4] px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#087E83] sm:inline-flex">
                Beta
              </span>
            </div>

            <nav aria-label="Navigasi utama" className="hidden min-w-0 items-center gap-0.5 lg:flex">
              {TOP_NAV.map((item) => {
                const active = activePage === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => go(item.id)}
                    aria-current={active ? 'page' : undefined}
                    className={`relative inline-flex min-h-[44px] items-center gap-1.5 whitespace-nowrap rounded-xl px-3 py-2 text-[13px] font-bold transition-colors ${
                      active
                        ? 'bg-[#E6F4F4] text-[#087E83]'
                        : 'text-[#526D82] hover:bg-[#F4FAF9] hover:text-[#183B56]'
                    }`}
                  >
                    <span>{item.label}</span>
                    {item.id === 'shopping-list' && (
                      <span
                        className={`inline-flex h-5 min-w-[20px] items-center justify-center rounded-full px-1.5 text-[10px] font-extrabold tabular-nums ${
                          active ? 'bg-[#087E83] text-white' : 'bg-[#DDF3EF] text-[#087E83]'
                        }`}
                      >
                        {itemCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
              <div ref={searchRef} className="relative hidden xl:block">
                <div className="flex h-10 w-48 items-center gap-2 rounded-xl border border-[#DCEEEB] bg-[#F4FAF9] px-3">
                  <Search className="h-4 w-4 shrink-0 text-[#526D82]" aria-hidden="true" />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search"
                    aria-label="Cari menu PASARIN"
                    className="w-full bg-transparent text-xs font-semibold text-[#183B56] placeholder:text-[#8AA0B2] focus:outline-none"
                  />
                  {query && (
                    <button type="button" onClick={() => setQuery('')} aria-label="Hapus pencarian" className="text-[#526D82] hover:text-[#183B56]">
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
                {renderResults()}
              </div>

              <button
                type="button"
                onClick={() => setMobileSearchOpen((v) => !v)}
                aria-label="Cari menu"
                aria-expanded={mobileSearchOpen}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#DCEEEB] bg-white text-[#183B56] hover:bg-[#F4FAF9] xl:hidden"
              >
                <Search className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => go('savings')}
                aria-label="Lihat notifikasi dan analisis tabungan"
                className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-[#DCEEEB] bg-white text-[#183B56] hover:bg-[#F4FAF9]"
              >
                <Bell className="h-4 w-4" aria-hidden="true" />
                <span className="absolute right-2.5 top-2.5 h-1.5 w-1.5 rounded-full bg-[#F59E0B]" />
              </button>

              <div className="relative" ref={menuRef}>
                <button
                  type="button"
                  onClick={() => setOpen((v) => !v)}
                  className="flex min-h-[44px] items-center gap-2 rounded-xl px-1.5 py-1.5 hover:bg-[#F4FAF9] sm:px-2"
                  aria-haspopup="menu"
                  aria-expanded={open}
                  aria-label="Menu akun"
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#087E83] text-xs font-extrabold text-white">
                    {getInitials(user.name)}
                  </span>
                  <span className="hidden max-w-[132px] text-left sm:block">
                    <span className="block truncate text-xs font-bold leading-tight text-[#183B56]">{user.name}</span>
                    <span className="block truncate text-[10px] font-medium text-[#526D82]">{user.segment}</span>
                  </span>
                  <ChevronDown className="hidden h-4 w-4 text-[#526D82] sm:block" aria-hidden="true" />
                </button>

                {open && (
                  <div role="menu" className="absolute right-0 mt-2 w-56 rounded-2xl border border-[#DCEEEB] bg-white p-1.5 shadow-[0_12px_32px_rgba(24,59,86,0.12)] fade-in">
                    <div className="px-3 py-2">
                      <p className="truncate text-xs font-bold text-[#183B56]">{user.name}</p>
                      <p className="truncate text-[11px] text-[#526D82]">{user.email}</p>
                    </div>
                    <div className="my-1 h-px bg-[#DCEEEB]" />
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => go('profile')}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold text-[#183B56] hover:bg-[#F4FAF9]"
                    >
                      <User className="h-4 w-4 text-[#087E83]" aria-hidden="true" /> Profil Saya
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => go('budget')}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold text-[#183B56] hover:bg-[#F4FAF9]"
                    >
                      <Wallet className="h-4 w-4 text-[#087E83]" aria-hidden="true" /> Atur Anggaran
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => { onLogout(); setOpen(false); }}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold text-[#D64545] hover:bg-[#FEF2F2]"
                    >
                      <LogOut className="h-4 w-4" aria-hidden="true" /> Keluar
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {mobileSearchOpen && (
            <div className="relative pb-3 xl:hidden">
              <div className="flex h-11 items-center gap-2 rounded-xl border border-[#DCEEEB] bg-[#F4FAF9] px-3">
                <Search className="h-4 w-4 shrink-0 text-[#526D82]" aria-hidden="true" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Cari menu PASARIN..."
                  aria-label="Cari menu PASARIN"
                  autoFocus
                  className="w-full bg-transparent text-sm font-semibold text-[#183B56] placeholder:text-[#8AA0B2] focus:outline-none"
                />
                {query && (
                  <button type="button" onClick={() => setQuery('')} aria-label="Hapus pencarian" className="text-[#526D82]">
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </div>
              {renderResults()}
            </div>
          )}

          {/* tablet nav */}
          <nav aria-label="Navigasi tablet" className="no-scrollbar hidden items-center gap-1 overflow-x-auto pb-2 md:flex lg:hidden">
            {TOP_NAV.map((item) => {
              const Icon = item.icon;
              const active = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => go(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`inline-flex min-h-[40px] items-center gap-2 whitespace-nowrap rounded-xl px-3 py-2 text-xs font-bold ${
                    active ? 'bg-[#E6F4F4] text-[#087E83]' : 'text-[#526D82] hover:bg-[#F4FAF9]'
                  }`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Mobile bottom nav */}
      <nav
        aria-label="Navigasi utama mobile"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-[#DCEEEB] bg-white/95 px-2 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
      >
        <div className="mx-auto grid h-16 max-w-lg grid-cols-5 items-center">
          {MOBILE_NAV.map((item) => {
            const Icon = item.icon;
            const active = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => go(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 py-1 text-[11px] font-bold ${
                  active ? 'text-[#087E83]' : 'text-[#526D82]'
                }`}
              >
                <span className={`relative flex h-7 w-9 items-center justify-center rounded-lg ${active ? 'bg-[#E6F4F4]' : ''}`}>
                  <Icon className="h-5 w-5" aria-hidden="true" />
                  {item.id === 'shopping-list' && itemCount > 0 && (
                    <span className="absolute -right-1.5 -top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#087E83] px-1 text-[9px] font-extrabold tabular-nums text-white">
                      {itemCount}
                    </span>
                  )}
                </span>
                <span className="max-w-[68px] truncate">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
