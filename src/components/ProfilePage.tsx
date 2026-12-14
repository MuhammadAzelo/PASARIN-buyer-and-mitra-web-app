import {
  ChevronRight,
  HelpCircle,
  LogOut,
  MapPin,
  MessageSquareHeart,
  RotateCcw,
  Store,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { BudgetConfig, PageId, UserProfile } from '../types';
import { formatRupiah, getInitials } from '../utils/format';
import { FeedbackModal } from './FeedbackModal';

interface ProfilePageProps {
  user: UserProfile;
  budget: BudgetConfig;
  onUpdatePreferences: (patch: Partial<UserProfile>) => void;
  onNavigate: (page: PageId) => void;
  onLogout: () => void;
  onResetDemo: () => void;
}

const HELP_STEPS = [
  '1. Atur batas anggaran, periode, dan cadangan ongkos transportasi di menu Atur Budget.',
  '2. Masukkan barang kebutuhan di Daftar Belanja Pintar beserta prioritasnya (Utama, Penting, Tambahan).',
  '3. Cek selisih harga antar-toko dan ongkos perjalanan di menu Banding Harga.',
  '4. Gunakan Smart Shopping Optimizer untuk memilih kombinasi belanja paling hemat, paling praktis, atau sesuai prioritas.',
  '5. Terapkan strategi untuk mencatat transaksi ke Riwayat dan memantau progres di Savings Tracker.',
];

export function ProfilePage({
  user,
  budget,
  onUpdatePreferences,
  onNavigate,
  onLogout,
  onResetDemo,
}: ProfilePageProps) {
  const nav = useNavigate();
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [isFeedbackOpen, setIsFeedbackOpen] = useState(false);

  useEffect(() => {
    if (!isHelpOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsHelpOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isHelpOpen]);

  return (
    <div className="space-y-5">
      <header>
        <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#526D82]">Akun & preferensi</p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#183B56] sm:text-3xl">Profil Pengguna</h1>
        <p className="mt-1 text-xs font-medium text-[#526D82] sm:text-sm">
          Kelola preferensi akun, peringatan budget, dan pengaturan optimizer.
        </p>
      </header>

      {/* Profile header card */}
      <section className="brand-gradient relative overflow-hidden rounded-2xl p-5 text-white shadow-[0_12px_30px_rgba(8,126,131,0.18)] sm:p-6">
        <div className="pointer-events-none absolute -right-14 -top-16 h-48 w-48 rounded-full bg-white/5" />
        <div className="relative flex items-center gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-white/25 bg-white/10 text-lg font-extrabold">
            {getInitials(user.name)}
          </div>
          <div className="min-w-0">
            <h2 className="truncate text-lg font-extrabold">{user.name}</h2>
            <p className="text-xs font-semibold text-[#FBBF24]">{user.segment}</p>
            <p className="truncate text-xs text-[#C9E9E6]">{user.email}</p>
          </div>
        </div>

        <div className="relative mt-5 grid grid-cols-2 gap-3 border-t border-white/15 pt-4">
          <div className="rounded-xl bg-white/10 p-3.5">
            <p className="text-[11px] text-[#C9E9E6]">Target Hemat / Bln</p>
            <p className="mt-0.5 text-base font-extrabold tabular-nums text-[#FBBF24]">{formatRupiah(user.monthlySavingsTarget)}</p>
          </div>
          <div className="rounded-xl bg-white/10 p-3.5">
            <p className="text-[11px] text-[#C9E9E6]">Budget Aktif</p>
            <p className="mt-0.5 text-base font-extrabold tabular-nums">{formatRupiah(budget.totalBudget)}</p>
          </div>
        </div>
      </section>

      {/* Preferences */}
      <section className="surface-card divide-y divide-[#DCEEEB] overflow-hidden rounded-2xl">
        <button
          type="button"
          onClick={() => onNavigate('budget')}
          className="flex w-full items-center justify-between gap-3 p-4 text-left transition-colors hover:bg-[#F4FAF9] sm:p-5"
        >
          <div>
            <p className="text-sm font-extrabold text-[#183B56]">Mode Anggaran &amp; Prioritas</p>
            <p className="mt-0.5 text-xs text-[#526D82]">
              {budget.period} · {budget.category}
            </p>
          </div>
          <ChevronRight className="h-5 w-5 shrink-0 text-[#8AA0B2]" aria-hidden="true" />
        </button>

        <div className="flex items-center justify-between gap-4 p-4 sm:p-5">
          <div>
            <p className="text-sm font-extrabold text-[#183B56]">Peringatan Batas Budget</p>
            <p className="mt-0.5 text-xs text-[#526D82]">Ingatkan saat mendekati 85% penggunaan budget</p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={user.budgetWarningEnabled}
            aria-label="Aktifkan peringatan batas budget"
            onClick={() => onUpdatePreferences({ budgetWarningEnabled: !user.budgetWarningEnabled })}
            className={'relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors ' + (user.budgetWarningEnabled ? 'bg-[#087E83]' : 'bg-[#C5D6E1]')}
          >
            <span className={'inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ' + (user.budgetWarningEnabled ? 'translate-x-6' : 'translate-x-1')} />
          </button>
        </div>

        <div className="flex items-center justify-between gap-4 p-4 sm:p-5">
          <div>
            <p className="text-sm font-extrabold text-[#183B56]">Hitung Biaya Transportasi</p>
            <p className="mt-0.5 text-xs text-[#526D82]">Otomatis di Smart Shopping Optimizer</p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={user.includeTransportInOptimizer}
            aria-label="Aktifkan perhitungan biaya transportasi di optimizer"
            onClick={() => onUpdatePreferences({ includeTransportInOptimizer: !user.includeTransportInOptimizer })}
            className={'relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors ' + (user.includeTransportInOptimizer ? 'bg-[#087E83]' : 'bg-[#C5D6E1]')}
          >
            <span className={'inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ' + (user.includeTransportInOptimizer ? 'translate-x-6' : 'translate-x-1')} />
          </button>
        </div>

        <div className="flex items-center gap-3 p-4 sm:p-5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#E6F4F4] text-[#087E83]">
            <MapPin className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <p className="text-[11px] font-semibold text-[#526D82]">Lokasi Kampus / Domisili</p>
            <p className="text-sm font-bold text-[#183B56]">{user.location}</p>
          </div>
        </div>
      </section>

      {/* Actions */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => nav('/mitra')}
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#FDE68A] bg-[#FEF3C7] px-4 py-3.5 text-xs font-bold text-[#92400E] transition-colors hover:bg-[#FDE68A]"
        >
          <Store className="h-4 w-4" aria-hidden="true" />
          Mode Mitra / Pemilik Toko
        </button>

        <button
          type="button"
          onClick={() => setIsHelpOpen(true)}
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#DCEEEB] bg-white px-4 py-3.5 text-xs font-bold text-[#183B56] transition-colors hover:border-[#087E83] hover:text-[#087E83]"
        >
          <HelpCircle className="h-4 w-4" aria-hidden="true" />
          Pusat Bantuan PASARIN
        </button>

        <button
          type="button"
          onClick={() => setIsFeedbackOpen(true)}
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#B9E6DD] bg-[#EEF9F7] px-4 py-3.5 text-xs font-bold text-[#087E83] transition-colors hover:bg-[#DDF3EF]"
        >
          <MessageSquareHeart className="h-4 w-4" aria-hidden="true" />
          Kirim Masukan &amp; Keluhan
        </button>

        <button
          type="button"
          onClick={onResetDemo}
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#DCEEEB] bg-white px-4 py-3.5 text-xs font-bold text-[#183B56] transition-colors hover:border-[#087E83] hover:text-[#087E83]"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          Reset Data Demo
        </button>

        <button
          type="button"
          onClick={onLogout}
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-3.5 text-xs font-bold text-[#B91C1C] transition-colors hover:bg-[#FEE2E2] sm:col-span-2"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          Keluar Akun (Logout)
        </button>
      </div>

      <p className="text-center text-xs text-[#8AA0B2]">PASARIN v1.0 Web App · Budgeting &amp; Belanja Bijak</p>

      {/* Help modal */}
      {isHelpOpen && (
        <div role="dialog" aria-modal="true" aria-labelledby="help-modal-title" className="fixed inset-0 z-50 flex items-center justify-center bg-[#183B56]/45 p-4">
          <div className="w-full max-w-md space-y-4 rounded-2xl border border-[#DCEEEB] bg-white p-5 shadow-2xl sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <h2 id="help-modal-title" className="text-lg font-extrabold text-[#183B56]">
                Cara Kerja PASARIN
              </h2>
              <button
                type="button"
                onClick={() => setIsHelpOpen(false)}
                aria-label="Tutup panduan"
                className="flex h-10 w-10 items-center justify-center rounded-xl text-[#526D82] hover:bg-[#F4FAF9]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <ul className="space-y-2.5 text-xs leading-relaxed text-[#526D82]">
              {HELP_STEPS.map((step) => (
                <li key={step} className="rounded-xl border border-[#DCEEEB] bg-[#F4FAF9] p-3">
                  {step}
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() => setIsHelpOpen(false)}
              className="min-h-[44px] w-full rounded-xl bg-[#087E83] py-3 text-xs font-bold text-white hover:bg-[#06666A]"
            >
              Mengerti
            </button>
          </div>
        </div>
      )}

      <FeedbackModal
        open={isFeedbackOpen}
        onClose={() => setIsFeedbackOpen(false)}
        defaultEmail={user.email}
        source="buyer"
      />
    </div>
  );
}
