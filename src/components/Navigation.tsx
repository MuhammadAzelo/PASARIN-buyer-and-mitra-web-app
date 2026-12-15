import {
  AlertTriangle,
  BarChart3,
  Bell,
  ChevronDown,
  ChevronRight,
  ClipboardList,
  Crown,
  Home,
  Lock,
  LogOut,
  MessageSquareHeart,
  Receipt,
  Scale,
  Sparkles,
  User,
  Wallet,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type {
  BudgetConfig,
  PageId,
  StrategyResult,
  Transaction,
  UserProfile,
} from '../types';
import { formatRupiah, getInitials } from '../utils/format';
import { FeedbackModal } from './FeedbackModal';
import { Logo } from './Logo';

interface NavigationProps {
  activePage: PageId;
  onNavigate: (page: PageId) => void;
  user: UserProfile;
  itemCount: number;
  budget: BudgetConfig;
  currentSpent: number;
  uncheckedItemCount: number;
  bestStrategy: StrategyResult | null;
  transactions: Transaction[];
  isPageUnlocked: (page: PageId) => boolean;
  isPremium: boolean;
  onOpenUpgrade: () => void;
  onLogout: () => void;
}

type NotificationTone = 'warning' | 'danger' | 'teal' | 'emerald';

interface NavNotification {
  id: string;
  title: string;
  description: string;
  page: PageId;
  tone: NotificationTone;
  icon: typeof Bell;
}

const NOTIFICATION_TONE: Record<NotificationTone, string> = {
  warning: 'bg-[#FEF3C7] text-[#D97706]',
  danger: 'bg-[#FEF2F2] text-[#D64545]',
  teal: 'bg-[#E6F4F4] text-[#087E83]',
  emerald: 'bg-[#DCFCE7] text-[#15803D]',
};

const TOP_NAV: Array<{ id: PageId; label: string; icon: typeof Home }> = [
  { id: 'dashboard', label: 'Beranda', icon: Home },
  { id: 'budget', label: 'Atur Budget', icon: Wallet },
  { id: 'optimizer', label: 'Smart Optimizer', icon: Sparkles },
  { id: 'price-comparison', label: 'Banding Harga', icon: Scale },
  { id: 'shopping-list', label: 'Daftar Belanja', icon: ClipboardList },
  { id: 'history', label: 'Riwayat Belanja', icon: Receipt },
  { id: 'savings', label: 'Laporan Hemat', icon: BarChart3 },
];

const MOBILE_NAV: Array<{ id: PageId; label: string; icon: typeof Home }> = [
  { id: 'dashboard', label: 'Beranda', icon: Home },
  { id: 'budget', label: 'Budget', icon: Wallet },
  { id: 'optimizer', label: 'Optimizer', icon: Sparkles },
  { id: 'price-comparison', label: 'Banding', icon: Scale },
  { id: 'shopping-list', label: 'Belanja', icon: ClipboardList },
];

export function Navigation({
  activePage,
  onNavigate,
  user,
  itemCount,
  budget,
  currentSpent,
  uncheckedItemCount,
  bestStrategy,
  transactions,
  isPageUnlocked,
  isPremium,
  onOpenUpgrade,
  onLogout,
}: NavigationProps) {
  const [open, setOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifSeen, setNotifSeen] = useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const notifRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      const target = e.target as Node;
      if (menuRef.current && !menuRef.current.contains(target)) setOpen(false);
      if (notifRef.current && !notifRef.current.contains(target)) setNotifOpen(false);
    };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);

  useEffect(() => {
    setOpen(false);
    setNotifOpen(false);
  }, [activePage]);

  const go = (page: PageId) => {
    onNavigate(page);
  };

  const toggleNotif = () => {
    setNotifOpen((v) => {
      if (!v) setNotifSeen(true);
      return !v;
    });
    setOpen(false);
  };

  const notifications: NavNotification[] = [];
  const budgetUsage = budget.totalBudget > 0 ? currentSpent / budget.totalBudget : 0;

  if (budget.totalBudget <= 0) {
    notifications.push({
      id: 'budget-empty',
      title: 'Budget belum diatur',
      description: 'Atur budget belanja agar PASARIN bisa menghitung penghematan.',
      page: 'budget',
      tone: 'teal',
      icon: Wallet,
    });
  } else if (budgetUsage >= 1) {
    notifications.push({
      id: 'budget-over',
      title: 'Budget terlampaui',
      description: `Pengeluaran ${formatRupiah(currentSpent)} melebihi budget ${formatRupiah(budget.totalBudget)}.`,
      page: 'budget',
      tone: 'danger',
      icon: AlertTriangle,
    });
  } else if (budgetUsage >= 0.8) {
    notifications.push({
      id: 'budget-warning',
      title: 'Budget hampir habis',
      description: `Sisa ${formatRupiah(budget.totalBudget - currentSpent)} dari ${formatRupiah(budget.totalBudget)}.`,
      page: 'budget',
      tone: 'warning',
      icon: AlertTriangle,
    });
  }

  if (uncheckedItemCount > 0) {
    notifications.push({
      id: 'unchecked-items',
      title: `${uncheckedItemCount} barang belum dibeli`,
      description: 'Selesaikan daftar belanja Anda untuk periode ini.',
      page: 'shopping-list',
      tone: 'teal',
      icon: ClipboardList,
    });
  }

  if (bestStrategy && bestStrategy.estimatedSavings > 0) {
    notifications.push({
      id: 'optimizer-saving',
      title: `Peluang hemat ${formatRupiah(bestStrategy.estimatedSavings)}`,
      description: 'Strategi terbaik sudah siap dibandingkan dengan belanja Anda.',
      page: 'optimizer',
      tone: 'emerald',
      icon: Sparkles,
    });
  }

  const latestTransaction = [...transactions].sort((a, b) => b.createdAt - a.createdAt)[0];
  if (latestTransaction) {
    notifications.push({
      id: 'latest-transaction',
      title: 'Belanja terakhir tercatat',
      description: `${latestTransaction.dateLabel} · ${formatRupiah(latestTransaction.totalSpent)} di ${latestTransaction.storeSummary}.`,
      page: 'history',
      tone: 'teal',
      icon: Receipt,
    });
  }

  const hasUnread = notifications.length > 0 && !notifSeen;

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[#DCEEEB] bg-white/95 backdrop-blur">
        <div className="mx-auto w-full max-w-[1380px] px-6">
          <div className="relative flex h-16 items-center justify-between gap-4">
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

            <nav aria-label="Navigasi utama" className="absolute left-1/2 top-1/2 hidden -translate-x-1/2 -translate-y-1/2 items-center gap-0.5 xl:flex">
              {TOP_NAV.map((item) => {
                const active = activePage === item.id;
                const unlocked = isPageUnlocked(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => go(item.id)}
                    aria-current={active ? 'page' : undefined}
                    className={`relative inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-xl px-2.5 py-2 text-[13px] font-bold transition-colors ${
                      active
                        ? 'bg-[#E6F4F4] text-[#087E83]'
                        : !unlocked
                        ? 'text-[#94A3B8] hover:bg-[#F4FAF9]'
                        : 'text-[#526D82] hover:bg-[#F4FAF9] hover:text-[#183B56]'
                    }`}
                  >
                    {!unlocked && <Lock className="h-3 w-3 shrink-0" aria-hidden="true" />}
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
              <button
                type="button"
                onClick={onOpenUpgrade}
                className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-extrabold transition-colors ${
                  isPremium
                    ? 'border-[#FDE68A] bg-[#FEF3C7] text-[#92400E] hover:bg-[#FDE68A]'
                    : 'border-[#183B56] bg-[#183B56] text-white hover:bg-[#0F273A]'
                }`}
              >
                <Crown className="h-3.5 w-3.5 text-[#FBBF24]" aria-hidden="true" />
                <span className="hidden sm:inline">{isPremium ? 'PASARIN Plus' : 'Upgrade Plus'}</span>
                <span className="sm:hidden">Plus</span>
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
                  {hasUnread && (
                    <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-[#F59E0B] ring-2 ring-white" />
                  )}
                </button>

                {notifOpen && (
                  <div
                    role="menu"
                    aria-label="Daftar notifikasi"
                    className="fixed left-3 right-3 top-[68px] z-50 overflow-hidden rounded-2xl border border-[#DCEEEB] bg-white shadow-[0_16px_40px_rgba(24,59,86,0.14)] fade-in sm:absolute sm:left-auto sm:right-0 sm:top-full sm:mt-2 sm:w-[360px] md:max-xl:fixed md:max-xl:right-6 md:max-xl:top-[122px] md:max-xl:mt-0"
                  >
                    <div className="flex items-center justify-between gap-3 border-b border-[#DCEEEB] px-4 py-3">
                      <p className="text-sm font-extrabold text-[#183B56]">Notifikasi</p>
                      <span className="rounded-full bg-[#E6F4F4] px-2 py-0.5 text-[10px] font-extrabold tabular-nums text-[#087E83]">
                        {notifications.length}
                      </span>
                    </div>

                    {notifications.length === 0 ? (
                      <div className="px-4 py-8 text-center">
                        <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl bg-[#DCFCE7] text-[#15803D]">
                          <Bell className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <p className="mt-3 text-sm font-bold text-[#183B56]">Belum ada notifikasi</p>
                        <p className="mt-1 text-xs font-medium text-[#526D82]">Semua aman. Selamat berbelanja hemat!</p>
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
                              onClick={() => go(notif.page)}
                              className="flex w-full items-start gap-3 rounded-xl px-2.5 py-2.5 text-left transition-colors hover:bg-[#F4FAF9]"
                            >
                              <span
                                className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${NOTIFICATION_TONE[notif.tone]}`}
                              >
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

              <div className="relative" ref={menuRef}>
                <button
                  type="button"
                  onClick={() => {
                    setOpen((v) => !v);
                    setNotifOpen(false);
                  }}
                  className="flex min-h-[40px] items-center gap-2 rounded-xl px-1.5 py-1.5 transition-colors hover:bg-[#F4FAF9] sm:px-2"
                  aria-haspopup="menu"
                  aria-expanded={open}
                  aria-label="Menu akun"
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#087E83] text-xs font-extrabold text-white">
                    {getInitials(user.name)}
                  </span>
                  <span className="hidden max-w-[132px] text-left sm:block lg:hidden 2xl:block">
                    <span className="block truncate text-xs font-bold leading-tight text-[#183B56]">{user.name}</span>
                    <span className="block truncate text-[10px] font-medium text-[#526D82]">{user.segment}</span>
                  </span>
                  <ChevronDown className="hidden h-4 w-4 text-[#526D82] sm:block lg:hidden 2xl:block" aria-hidden="true" />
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
                      <Wallet className="h-4 w-4 text-[#087E83]" aria-hidden="true" /> Atur Budget
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => { setFeedbackOpen(true); setOpen(false); }}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold text-[#183B56] hover:bg-[#F4FAF9]"
                    >
                      <MessageSquareHeart className="h-4 w-4 text-[#087E83]" aria-hidden="true" /> Beri Masukan
                    </button>
                    <div className="my-1 h-px bg-[#DCEEEB]" />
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

          {/* tablet nav */}
          <nav aria-label="Navigasi tablet" className="no-scrollbar hidden items-center gap-1.5 overflow-x-auto pb-2.5 md:flex xl:hidden">
            {TOP_NAV.map((item) => {
              const Icon = item.icon;
              const active = activePage === item.id;
              const unlocked = isPageUnlocked(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => go(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`inline-flex min-h-[40px] items-center gap-2 whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-bold transition-colors ${
                    active
                      ? 'bg-[#E6F4F4] text-[#087E83]'
                      : !unlocked
                      ? 'text-[#94A3B8] hover:bg-[#F4FAF9]'
                      : 'text-[#526D82] hover:bg-[#F4FAF9]'
                  }`}
                >
                  {!unlocked ? (
                    <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  )}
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

      <FeedbackModal
        open={feedbackOpen}
        onClose={() => setFeedbackOpen(false)}
        defaultEmail={user.email}
        source="buyer"
      />
    </>
  );
}
