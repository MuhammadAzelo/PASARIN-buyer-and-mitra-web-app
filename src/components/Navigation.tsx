import {
  BarChart3,
  ChevronDown,
  ClipboardList,
  Home,
  LogOut,
  Receipt,
  Scale,
  Sparkles,
  User,
  Wallet,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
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
  { id: 'optimizer', label: 'Optimizer', icon: Sparkles },
  { id: 'history', label: 'Riwayat', icon: Receipt },
  { id: 'budget', label: 'Atur Budget', icon: Wallet },
  { id: 'price-comparison', label: 'Banding Harga', icon: Scale },
  { id: 'savings', label: 'Savings Tracker', icon: BarChart3 },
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
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (!menuRef.current) return;
      if (!menuRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [activePage]);

  return (
    <>
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-[#C5E5DF]">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
          <div className="h-16 flex items-center justify-between gap-4">
            <button type="button" onClick={() => onNavigate('dashboard')} className="shrink-0 flex items-center gap-2" aria-label="Ke Beranda">
              <Logo />
            </button>

            <nav aria-label="Navigasi utama" className="hidden lg:flex items-center gap-1 min-w-0">
              {TOP_NAV.map((item) => {
                const active = activePage === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onNavigate(item.id)}
                    aria-current={active ? 'page' : undefined}
                    className={`relative px-3 py-2 text-sm font-semibold whitespace-nowrap transition-colors min-h-[44px] ${
                      active ? 'text-[#087E83]' : 'text-slate-600 hover:text-[#087E83]'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2">
                      {item.label}
                      {item.id === 'shopping-list' && (
                        <span className={`inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full text-[10px] font-bold ${
                          active ? 'bg-[#087E83] text-white' : 'bg-[#E6F4F4] text-[#087E83]'
                        }`}>
                          {itemCount}
                        </span>
                      )}
                    </span>
                    {active && <span className="absolute left-3 right-3 -bottom-[13px] h-[3px] rounded-full bg-[#087E83]" />}
                  </button>
                );
              })}
            </nav>

            <div className="relative shrink-0" ref={menuRef}>
              <button
                type="button"
                onClick={() => setOpen((v) => !v)}
                className="flex items-center gap-2 rounded-xl px-2 py-1.5 hover:bg-[#DDF3EF] min-h-[44px]"
                aria-haspopup="menu"
                aria-expanded={open}
                aria-label="Menu akun"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#087E83] text-white text-xs font-bold">
                  {getInitials(user.name)}
                </div>
                <div className="hidden sm:block text-left max-w-[140px]">
                  <p className="text-sm font-bold text-[#183B56] truncate leading-tight">{user.name}</p>
                  <p className="text-[11px] text-slate-500 truncate">{user.segment}</p>
                </div>
                <ChevronDown className="w-4 h-4 text-slate-500 hidden sm:block" aria-hidden="true" />
              </button>

              {open && (
                <div role="menu" className="absolute right-0 mt-2 w-52 rounded-2xl border border-[#C5E5DF] bg-white shadow-lg p-1.5 fade-in">
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => { onNavigate('profile'); setOpen(false); }}
                    className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold text-[#183B56] hover:bg-[#DDF3EF]"
                  >
                    <User className="w-4 h-4 text-[#087E83]" aria-hidden="true" /> Profil
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => { onLogout(); setOpen(false); }}
                    className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold text-red-600 hover:bg-red-50"
                  >
                    <LogOut className="w-4 h-4" aria-hidden="true" /> Keluar
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* tablet nav */}
          <nav aria-label="Navigasi tablet" className="hidden md:flex lg:hidden items-center gap-1 pb-2 overflow-x-auto">
            {TOP_NAV.map((item) => {
              const Icon = item.icon;
              const active = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`inline-flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap min-h-[40px] ${
                    active ? 'bg-[#E6F4F4] text-[#087E83]' : 'text-slate-600 hover:bg-[#DDF3EF]'
                  }`}
                >
                  <Icon className="w-4 h-4" aria-hidden="true" />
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
        className="md:hidden fixed bottom-0 inset-x-0 bg-white border-t border-[#C5E5DF] z-40 px-2 pb-[env(safe-area-inset-bottom)]"
      >
        <div className="grid grid-cols-5 items-center h-16 max-w-lg mx-auto">
          {MOBILE_NAV.map((item) => {
            const Icon = item.icon;
            const active = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`flex flex-col items-center justify-center gap-0.5 py-1 min-h-[44px] text-[11px] font-semibold ${
                  active ? 'text-[#087E83]' : 'text-slate-500'
                }`}
              >
                <div className="relative">
                  <Icon className={`w-5 h-5 ${active ? 'text-[#087E83]' : ''}`} aria-hidden="true" />
                  {item.id === 'shopping-list' && itemCount > 0 && (
                    <span className="absolute -top-1.5 -right-2 min-w-[16px] h-4 px-1 rounded-full bg-[#087E83] text-white text-[9px] font-bold flex items-center justify-center">
                      {itemCount}
                    </span>
                  )}
                </div>
                <span className="truncate max-w-[64px]">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
