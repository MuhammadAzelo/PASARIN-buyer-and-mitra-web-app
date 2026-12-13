import { Bell, ChevronDown, Store, ArrowLeftRight } from 'lucide-react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useMitra } from '../MitraContext';

export function MitraWebFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#DDF3EF] text-[#1E2A4A]">
      {children}
    </div>
  );
}

const navItems = [
  { to: '/mitra/beranda', label: 'Beranda', icon: HomeIcon },
  { to: '/mitra/produk', label: 'Kelola Produk', icon: BoxIcon },
  { to: '/mitra/riwayat-harga', label: 'Riwayat Harga', icon: ChartIcon },
  { to: '/mitra/profil', label: 'Profil Toko', icon: UserIcon },
];

export function MitraSidebar() {
  const loc = useLocation();
  const nav = useNavigate();
  const { state } = useMitra();
  return (
    <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 bg-[#1E2A4A] text-white border-r border-[#2A385C] z-30">
      <div className="px-5 py-5 border-b border-white/10">
        <div className="flex items-center gap-2.5">
          <div className="h-10 w-10 rounded-xl bg-white flex items-center justify-center shrink-0">
            <svg viewBox="0 0 24 24" className="w-[60%] h-[60%]" fill="none" aria-hidden="true">
              <path d="M6 7V6a4 4 0 1 1 8 0v1" stroke="#F5B82E" strokeWidth="1.8" strokeLinecap="round" />
              <path d="M3.5 7h13l-1 12.5a1 1 0 0 1-1 .9H5.5a1 1 0 0 1-1-.9L3.5 7Z" fill="#F5B82E" fillOpacity="0.18" stroke="#F5B82E" strokeWidth="1.5" />
              <text x="10" y="16" textAnchor="middle" fontSize="7" fontWeight="800" fill="#1E2A4A">P</text>
            </svg>
          </div>
          <div className="leading-tight">
            <div className="text-xl font-extrabold tracking-tight">
              <span className="text-white">PASAR</span><span className="text-[#F5B82E]">IN</span>
            </div>
            <div className="text-[9px] font-semibold tracking-wider uppercase text-slate-300">Mode Mitra Toko</div>
          </div>
        </div>
      </div>

      <div className="px-4 py-4 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-[#F5B82E]/20 text-[#F5B82E] flex items-center justify-center shrink-0">
            <Store className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold text-white truncate">{state.profile.storeName}</p>
            <p className="text-[11px] text-slate-300 truncate">{state.profile.storeType}</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map((t) => {
          const active = loc.pathname === t.to || (t.to === '/mitra/produk' && loc.pathname.startsWith('/mitra/produk'));
          const Icon = t.icon;
          return (
            <NavLink key={t.to} to={t.to} className={'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-colors ' + (active ? 'bg-[#F5B82E] text-[#1E2A4A]' : 'text-slate-200 hover:bg-white/10 hover:text-white')}>
              <Icon active={active} />
              <span>{t.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="p-4 border-t border-white/10">
        <button type="button" onClick={() => nav('/')} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-200 hover:bg-white/10 hover:text-white transition-colors">
          <ArrowLeftRight className="w-5 h-5" />
          <span>Ke Mode Pembeli</span>
        </button>
      </div>
    </aside>
  );
}

export function MitraTopBar({ title, subtitle }: { title: string; subtitle?: string }) {
  const { state } = useMitra();
  const nav = useNavigate();
  return (
    <div className="sticky top-0 z-20 bg-white/95 backdrop-blur-sm border-b border-[#EBE3D5] px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between gap-4">
      <div className="min-w-0">
        <p className="md:hidden text-[10px] font-bold tracking-wider uppercase text-[#F5B82E]">PASARIN Mitra</p>
        <h1 className="text-lg sm:text-xl font-extrabold text-[#1E2A4A] truncate">{title}</h1>
        {subtitle && <p className="text-xs text-slate-500 mt-0.5 truncate">{subtitle}</p>}
      </div>
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        <button type="button" onClick={() => nav('/')} className="md:hidden inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#C5E5DF] text-xs font-semibold text-[#1E2A4A] hover:bg-[#DDF3EF]">
          <ArrowLeftRight className="w-4 h-4" />
          <span>Pembeli</span>
        </button>
        <button type="button" aria-label="Notifikasi" className="relative h-10 w-10 flex items-center justify-center rounded-xl border border-[#C5E5DF] bg-white text-[#1E2A4A] hover:bg-[#DDF3EF]">
          <Bell className="w-5 h-5" />
          <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-[#F5B82E]" />
        </button>
        <button type="button" onClick={() => nav('/mitra/profil')} className="hidden sm:flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-xl hover:bg-[#DDF3EF]">
          <div className="h-8 w-8 rounded-lg bg-[#FFF8E7] text-[#F5B82E] flex items-center justify-center">
            <Store className="w-4 h-4" />
          </div>
          <div className="text-left">
            <p className="text-xs font-bold text-[#1E2A4A] leading-tight max-w-[140px] truncate">{state.profile.storeName}</p>
            <p className="text-[10px] text-slate-500 leading-tight">Mitra</p>
          </div>
          <ChevronDown className="w-4 h-4 text-slate-400" />
        </button>
      </div>
    </div>
  );
}

export function MitraMobileNav() {
  const loc = useLocation();
  const tabs = [
    { to: '/mitra/beranda', label: 'Beranda', icon: HomeIcon },
    { to: '/mitra/produk', label: 'Produk', icon: BoxIcon },
    { to: '/mitra/riwayat-harga', label: 'Riwayat', icon: ChartIcon },
    { to: '/mitra/profil', label: 'Profil', icon: UserIcon },
  ];
  return (
    <nav className="md:hidden fixed bottom-0 inset-x-0 bg-white border-t border-[#EBE3D5] px-2 pb-2 pt-2 grid grid-cols-4 z-30">
      {tabs.map((t) => {
        const active = loc.pathname === t.to || (t.to === '/mitra/produk' && loc.pathname.startsWith('/mitra/produk'));
        const Icon = t.icon;
        return (
          <NavLink key={t.to} to={t.to} className={'flex flex-col items-center gap-1 py-1.5 text-[11px] font-semibold ' + (active ? 'text-[#F5B82E]' : 'text-slate-400')}>
            <Icon active={active} />
            <span>{t.label}</span>
          </NavLink>
        );
      })}
    </nav>
  );
}

function HomeIcon({ active }: { active: boolean }) {
  return <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M3 10.5 12 3l9 7.5V21a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1V10.5Z" stroke={active ? '#F5B82E' : '#64748B'} strokeWidth="1.8" fill={active ? '#F5B82E22' : 'none'}/></svg>;
}
function BoxIcon({ active }: { active: boolean }) {
  return <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M3 7.5 12 3l9 4.5-9 4.5-9-4.5Z" stroke={active ? '#F5B82E' : '#64748B'} strokeWidth="1.8"/><path d="M3 7.5V16.5L12 21l9-4.5V7.5" stroke={active ? '#F5B82E' : '#64748B'} strokeWidth="1.8"/><path d="M12 12v9" stroke={active ? '#F5B82E' : '#64748B'} strokeWidth="1.8"/></svg>;
}
function ChartIcon({ active }: { active: boolean }) {
  return <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M4 19h16M6 16V9m6 7V5m6 11v-7" stroke={active ? '#F5B82E' : '#64748B'} strokeWidth="1.8" strokeLinecap="round"/></svg>;
}
function UserIcon({ active }: { active: boolean }) {
  return <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 9a7 7 0 0 1 14 0" stroke={active ? '#F5B82E' : '#64748B'} strokeWidth="1.8" strokeLinecap="round"/></svg>;
}

export function MitraPageHeader({ title, subtitle, onBack, right }: { title: string; subtitle?: string; onBack?: () => void; right?: React.ReactNode }) {
  return (
    <div className="bg-white border-b border-[#EBE3D5] px-4 sm:px-6 lg:px-8 py-4 flex items-center gap-3">
      {onBack && (
        <button type="button" onClick={onBack} aria-label="Kembali" className="h-10 w-10 -ml-1 flex items-center justify-center rounded-xl border border-[#C5E5DF] text-[#1E2A4A] hover:bg-[#DDF3EF]">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M15 19l-7-7 7-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
        </button>
      )}
      <div className="flex-1 min-w-0">
        <h1 className="text-[#1E2A4A] text-lg sm:text-xl font-extrabold truncate">{title}</h1>
        {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
      </div>
      {right}
    </div>
  );
}
