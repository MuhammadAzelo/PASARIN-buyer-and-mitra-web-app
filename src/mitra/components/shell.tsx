import { useEffect, useRef, useState } from 'react';
import { Bell, ChevronDown, ChevronRight, Store, ArrowLeftRight, Home, Package, LineChart, AlertTriangle, ShieldCheck, TrendingUp } from 'lucide-react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useMitra } from '../MitraContext';
import { Logo } from '../../components/Logo';
import { formatRupiah, formatDateTime } from '../utils';

export function MitraWebFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#F4FAF9] text-[#183B56]">
      {children}
    </div>
  );
}

const NAV_ITEMS: Array<{ to: string; label: string; icon: typeof Home }> = [
  { to: '/mitra/beranda', label: 'Beranda', icon: Home },
  { to: '/mitra/produk', label: 'Kelola Produk', icon: Package },
  { to: '/mitra/riwayat-harga', label: 'Riwayat Harga', icon: LineChart },
  { to: '/mitra/profil', label: 'Profil Toko', icon: Store },
];

function isActivePath(pathname: string, to: string) {
  return pathname === to || (to === '/mitra/produk' && pathname.startsWith('/mitra/produk'));
}

export function MitraSidebar() {
  const loc = useLocation();
  const nav = useNavigate();
  const { state } = useMitra();

  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-[#DCEEEB] bg-white md:flex">
      <div className="border-b border-[#DCEEEB] px-5 py-5">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => nav('/mitra/beranda')}
            className="flex shrink-0 items-center gap-2 rounded-xl"
            aria-label="Ke Beranda Mitra"
          >
            <Logo />
          </button>
          <span className="rounded-md bg-[#E6F4F4] px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#087E83]">
            Mitra
          </span>
        </div>
        <p className="mt-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8AA0AE]">
          Mode Mitra Toko
        </p>
      </div>

      <div className="px-4 py-4">
        <div className="rounded-2xl border border-[#DCEEEB] bg-[#F4FAF9] p-3">
          <div className="flex items-center gap-3">
            <span className="brand-gradient flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white">
              <Store className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-[#183B56]">{state.profile.storeName}</p>
              <p className="truncate text-[11px] font-medium text-[#526D82]">{state.profile.storeType}</p>
            </div>
          </div>
        </div>
      </div>

      <nav aria-label="Navigasi mitra" className="flex-1 space-y-1 px-3 pb-4">
        {NAV_ITEMS.map((item) => {
          const active = isActivePath(loc.pathname, item.to);
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              aria-current={active ? 'page' : undefined}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold transition-colors ${
                active
                  ? 'bg-[#E6F4F4] text-[#087E83]'
                  : 'text-[#526D82] hover:bg-[#F4FAF9] hover:text-[#183B56]'
              }`}
            >
              <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-[#DCEEEB] p-4">
        <button
          type="button"
          onClick={() => nav('/')}
          className="flex w-full items-center gap-3 rounded-xl border border-[#DCEEEB] bg-white px-3 py-2.5 text-sm font-bold text-[#526D82] transition-colors hover:border-[#087E83] hover:text-[#087E83]"
        >
          <ArrowLeftRight className="h-5 w-5" aria-hidden="true" />
          <span>Ke Mode Pembeli</span>
        </button>
      </div>
    </aside>
  );
}

export function MitraTopBar({ title, subtitle }: { title: string; subtitle?: string }) {
  const { state } = useMitra();
  const nav = useNavigate();
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifSeen, setNotifSeen] = useState(false);
  const notifRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      const target = e.target as Node;
      if (notifRef.current && !notifRef.current.contains(target)) setNotifOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setNotifOpen(false);
    };
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDoc);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  const toggleNotif = () => {
    setNotifOpen((v) => {
      if (!v) setNotifSeen(true);
      return !v;
    });
  };

  const inactive = state.products.filter((p) => p.status === 'Nonaktif');
  const lowStock = state.products.filter((p) => p.stock <= 5);
  const latestPrice = [...state.priceHistory].sort((a, b) => b.createdAt - a.createdAt)[0];

  const notifications: Array<{
    id: string;
    title: string;
    description: string;
    to: string;
    tone: 'teal' | 'warning' | 'emerald';
    icon: typeof Bell;
  }> = [];

  if (inactive.length > 0) {
    notifications.push({
      id: 'inactive',
      title: `${inactive.length} produk tidak tersedia`,
      description: 'Tandai tersedia agar produk tampil ke pembeli.',
      to: '/mitra/produk',
      tone: 'warning',
      icon: AlertTriangle,
    });
  }

  if (lowStock.length > 0) {
    notifications.push({
      id: 'low-stock',
      title: `${lowStock.length} produk stok menipis`,
      description: 'Perbarui stok supaya pembeli tidak kehabisan.',
      to: '/mitra/produk',
      tone: 'teal',
      icon: Package,
    });
  }

  if (latestPrice) {
    notifications.push({
      id: 'latest-price',
      title: 'Harga produk diperbarui',
      description: `${latestPrice.productName} · ${formatRupiah(latestPrice.newPrice)} · ${formatDateTime(latestPrice.createdAt)}`,
      to: '/mitra/riwayat-harga',
      tone: 'teal',
      icon: TrendingUp,
    });
  }

  if (!state.profile.verified) {
    notifications.push({
      id: 'unverified',
      title: 'Toko belum terverifikasi',
      description: 'Lengkapi profil toko agar lebih dipercaya pembeli.',
      to: '/mitra/profil',
      tone: 'warning',
      icon: ShieldCheck,
    });
  }

  const hasUnread = notifications.length > 0 && !notifSeen;
  const TONE = {
    teal: 'bg-[#E6F4F4] text-[#087E83]',
    warning: 'bg-[#FEF3C7] text-[#D97706]',
    emerald: 'bg-[#DCFCE7] text-[#15803D]',
  } as const;

  return (
    <header className="sticky top-0 z-20 border-b border-[#DCEEEB] bg-white/95 backdrop-blur">
      <div className="flex items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={() => nav('/mitra/beranda')}
            className="md:hidden"
            aria-label="Beranda Mitra"
          >
            <Logo compact className="h-8 w-8" />
          </button>
          <div className="min-w-0">
            <h1 className="truncate text-lg font-extrabold tracking-tight text-[#183B56] sm:text-xl">{title}</h1>
            {subtitle && <p className="mt-0.5 truncate text-xs font-medium text-[#526D82]">{subtitle}</p>}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => nav('/')}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#DCEEEB] bg-white px-3 text-xs font-bold text-[#526D82] transition-colors hover:border-[#087E83] hover:text-[#087E83] md:hidden"
          >
            <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
            <span>Pembeli</span>
          </button>

          <div className="relative" ref={notifRef}>
            <button
              type="button"
              onClick={toggleNotif}
              aria-label="Notifikasi"
              aria-haspopup="menu"
              aria-expanded={notifOpen}
              className={`relative flex h-10 w-10 items-center justify-center rounded-xl border transition-colors ${
                notifOpen
                  ? 'border-[#087E83] bg-[#E6F4F4] text-[#087E83]'
                  : 'border-[#DCEEEB] bg-white text-[#183B56] hover:bg-[#F4FAF9]'
              }`}
            >
              <Bell className="h-4 w-4" aria-hidden="true" />
              {hasUnread && <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-[#F59E0B] ring-2 ring-white" />}
            </button>

            {notifOpen && (
              <div
                role="menu"
                aria-label="Daftar notifikasi"
                className="fixed left-3 right-3 top-[76px] z-50 overflow-hidden rounded-2xl border border-[#DCEEEB] bg-white shadow-[0_16px_40px_rgba(24,59,86,0.14)] sm:absolute sm:left-auto sm:right-0 sm:top-full sm:mt-2 sm:w-[360px]"
              >
                <div className="flex items-center justify-between gap-3 border-b border-[#DCEEEB] px-4 py-3">
                  <p className="text-sm font-extrabold text-[#183B56]">Notifikasi</p>
                  <span className="tabular-nums rounded-full bg-[#E6F4F4] px-2 py-0.5 text-[10px] font-extrabold text-[#087E83]">
                    {notifications.length}
                  </span>
                </div>

                {notifications.length === 0 ? (
                  <div className="px-4 py-8 text-center">
                    <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl bg-[#DCFCE7] text-[#15803D]">
                      <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <p className="mt-3 text-sm font-bold text-[#183B56]">Belum ada notifikasi</p>
                    <p className="mt-1 text-xs font-medium text-[#526D82]">Toko Anda dalam kondisi baik.</p>
                  </div>
                ) : (
                  <div className="max-h-[min(70vh,420px)] overflow-y-auto p-1.5">
                    {notifications.map((notif) => {
                      const Icon = notif.icon;
                      return (
                        <button
                          key={notif.id}
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setNotifOpen(false);
                            nav(notif.to);
                          }}
                          className="flex w-full items-start gap-3 rounded-xl px-2.5 py-2.5 text-left transition-colors hover:bg-[#F4FAF9]"
                        >
                          <span className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${TONE[notif.tone]}`}>
                            <Icon className="h-4 w-4" aria-hidden="true" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block text-xs font-bold text-[#183B56]">{notif.title}</span>
                            <span className="mt-0.5 block text-[11px] leading-snug text-[#526D82]">{notif.description}</span>
                          </span>
                          <ChevronRight className="mt-1.5 h-4 w-4 shrink-0 text-[#A7BCC9]" aria-hidden="true" />
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>

          <span className="hidden h-7 w-px bg-[#E8F0EE] sm:block" aria-hidden="true" />

          <button
            type="button"
            onClick={() => nav('/mitra/profil')}
            className="hidden min-h-[40px] items-center gap-2 rounded-xl px-2 py-1.5 transition-colors hover:bg-[#F4FAF9] sm:flex"
          >
            <span className="brand-gradient flex h-9 w-9 items-center justify-center rounded-full text-white">
              <Store className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="max-w-[140px] text-left">
              <span className="block truncate text-xs font-bold leading-tight text-[#183B56]">
                {state.profile.storeName}
              </span>
              <span className="block truncate text-[10px] font-medium text-[#526D82]">Mitra</span>
            </span>
            <ChevronDown className="h-4 w-4 text-[#526D82]" aria-hidden="true" />
          </button>
        </div>
      </div>
    </header>
  );
}

export function MitraMobileNav() {
  const loc = useLocation();
  return (
    <nav
      aria-label="Navigasi mitra mobile"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-[#DCEEEB] bg-white/95 px-2 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
    >
      <div className="mx-auto grid h-16 max-w-lg grid-cols-4 items-center">
        {NAV_ITEMS.map((item) => {
          const active = isActivePath(loc.pathname, item.to);
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              aria-current={active ? 'page' : undefined}
              className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 py-1 text-[11px] font-bold ${
                active ? 'text-[#087E83]' : 'text-[#526D82]'
              }`}
            >
              <span
                className={`flex h-7 w-9 items-center justify-center rounded-lg ${
                  active ? 'bg-[#E6F4F4]' : ''
                }`}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="max-w-[72px] truncate">
                {item.to === '/mitra/produk'
                  ? 'Produk'
                  : item.to === '/mitra/riwayat-harga'
                    ? 'Riwayat'
                    : item.to === '/mitra/profil'
                      ? 'Profil'
                      : item.label}
              </span>
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}

export function MitraPageHeader({
  title,
  subtitle,
  onBack,
  right,
}: {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  right?: React.ReactNode;
}) {
  return (
    <div className="flex items-center gap-3 border-b border-[#DCEEEB] bg-white px-4 py-4 sm:px-6 lg:px-8">
      {onBack && (
        <button
          type="button"
          onClick={onBack}
          aria-label="Kembali"
          className="-ml-1 flex h-10 w-10 items-center justify-center rounded-xl border border-[#DCEEEB] text-[#183B56] transition-colors hover:border-[#087E83] hover:text-[#087E83]"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path d="M15 19l-7-7 7-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      )}
      <div className="min-w-0 flex-1">
        <h1 className="truncate text-lg font-extrabold tracking-tight text-[#183B56] sm:text-xl">{title}</h1>
        {subtitle && <p className="mt-0.5 text-xs font-medium text-[#526D82]">{subtitle}</p>}
      </div>
      {right}
    </div>
  );
}
