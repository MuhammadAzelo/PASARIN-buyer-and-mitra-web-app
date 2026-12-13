import {
  ChevronRight,
  HelpCircle,
  LogOut,
  MapPin,
  RotateCcw,
  Store,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { BudgetConfig, PageId, UserProfile } from '../types';
import { formatRupiah, getInitials } from '../utils/format';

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

  useEffect(() => {
    if (!isHelpOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsHelpOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isHelpOpen]);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-xl sm:text-2xl font-extrabold text-[#183B56]">
          Profil Pengguna
        </h1>
        <p className="text-xs sm:text-sm text-slate-500">
          Kelola preferensi akun, peringatan budget, dan pengaturan optimizer.
        </p>
      </header>

      {/* Profile Header Card */}
      <section className="rounded-3xl bg-[#087E83] text-white p-6 space-y-5">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#087E83] text-white text-lg font-extrabold">
            {getInitials(user.name)}
          </div>
          <div className="min-w-0">
            <h2 className="text-lg font-extrabold truncate">{user.name}</h2>
            <p className="text-xs text-[#F5B82E] font-semibold">
              {user.segment}
            </p>
            <p className="text-xs text-slate-300 truncate">{user.email}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 pt-4 border-t border-white/15">
          <div className="rounded-2xl bg-white/10 p-3.5">
            <p className="text-[11px] text-slate-300">Target Hemat / Bln</p>
            <p className="text-base font-extrabold text-[#F5B82E] tabular-nums mt-0.5">
              {formatRupiah(user.monthlySavingsTarget)}
            </p>
          </div>
          <div className="rounded-2xl bg-white/10 p-3.5">
            <p className="text-[11px] text-slate-300">Budget Aktif</p>
            <p className="text-base font-extrabold tabular-nums mt-0.5">
              {formatRupiah(budget.totalBudget)}
            </p>
          </div>
        </div>
      </section>

      {/* Preferences */}
      <section className="rounded-3xl bg-white border border-[#C5E5DF] divide-y divide-[#C5E5DF]">
        <button
          type="button"
          onClick={() => onNavigate('budget')}
          className="w-full p-5 flex items-center justify-between gap-3 text-left hover:bg-[#DDF3EF] rounded-t-3xl transition-colors"
        >
          <div>
            <p className="text-sm font-extrabold text-[#183B56]">
              Mode Anggaran &amp; Prioritas
            </p>
            <p className="text-xs text-slate-500">
              {budget.period} - {budget.category}
            </p>
          </div>
          <ChevronRight className="w-5 h-5 text-slate-400" aria-hidden="true" />
        </button>

        <div className="p-5 flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-extrabold text-[#183B56]">
              Peringatan Batas Budget
            </p>
            <p className="text-xs text-slate-500">
              Ingatkan saat mendekati 85% penggunaan budget
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={user.budgetWarningEnabled}
            aria-label="Aktifkan peringatan batas budget"
            onClick={() =>
              onUpdatePreferences({
                budgetWarningEnabled: !user.budgetWarningEnabled,
              })
            }
            className={'relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors ' + (user.budgetWarningEnabled ? 'bg-[#087E83]' : 'bg-slate-300')}
          >
            <span
              className={'inline-block h-5 w-5 transform rounded-full bg-white transition-transform ' + (user.budgetWarningEnabled ? 'translate-x-6' : 'translate-x-1')}
            />
          </button>
        </div>

        <div className="p-5 flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-extrabold text-[#183B56]">
              Hitung Biaya Transportasi
            </p>
            <p className="text-xs text-slate-500">
              Otomatis di Smart Shopping Optimizer
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={user.includeTransportInOptimizer}
            aria-label="Aktifkan perhitungan biaya transportasi di optimizer"
            onClick={() =>
              onUpdatePreferences({
                includeTransportInOptimizer: !user.includeTransportInOptimizer,
              })
            }
            className={'relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors ' + (user.includeTransportInOptimizer ? 'bg-[#087E83]' : 'bg-slate-300')}
          >
            <span
              className={'inline-block h-5 w-5 transform rounded-full bg-white transition-transform ' + (user.includeTransportInOptimizer ? 'translate-x-6' : 'translate-x-1')}
            />
          </button>
        </div>

        <div className="p-5 flex items-center gap-3">
          <MapPin className="w-5 h-5 text-[#087E83] shrink-0" aria-hidden="true" />
          <div>
            <p className="text-xs font-semibold text-slate-500">
              Lokasi Kampus / Domisili
            </p>
            <p className="text-sm font-bold text-[#183B56]">{user.location}</p>
          </div>
        </div>
      </section>

      {/* Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => nav('/mitra')}
          className="flex items-center justify-center gap-2 rounded-2xl bg-[#FFF8E7] border border-[#F3DCA8] hover:bg-[#FFF8E7] py-3.5 px-4 text-xs font-bold text-[#055A5E] min-h-[44px]"
        >
          <Store className="w-4 h-4" aria-hidden="true" />
          Mode Mitra / Pemilik Toko
        </button>

        <button
          type="button"
          onClick={() => setIsHelpOpen(true)}
          className="flex items-center justify-center gap-2 rounded-2xl bg-white border border-[#C5E5DF] hover:border-[#087E83] py-3.5 px-4 text-xs font-bold text-[#183B56] min-h-[44px]"
        >
          <HelpCircle className="w-4 h-4" aria-hidden="true" />
          Pusat Bantuan PASARIN
        </button>

        <button
          type="button"
          onClick={onResetDemo}
          className="flex items-center justify-center gap-2 rounded-2xl bg-white border border-[#C5E5DF] hover:border-[#087E83] py-3.5 px-4 text-xs font-bold text-[#183B56] min-h-[44px]"
        >
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
          Reset Data Demo
        </button>

        <button
          type="button"
          onClick={onLogout}
          className="flex items-center justify-center gap-2 rounded-2xl bg-red-50 border border-red-200 hover:bg-red-100 py-3.5 px-4 text-xs font-bold text-red-700 min-h-[44px]"
        >
          <LogOut className="w-4 h-4" aria-hidden="true" />
          Keluar Akun (Logout)
        </button>
      </div>

      <p className="text-center text-xs text-slate-500">
        PASARIN v1.0 Web App - Budgeting & Belanja Bijak
      </p>

      {/* Help Modal */}
      {isHelpOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="help-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <div className="w-full max-w-md rounded-3xl bg-white p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h2
                id="help-modal-title"
                className="text-lg font-extrabold text-[#183B56]"
              >
                Cara Kerja PASARIN
              </h2>
              <button
                type="button"
                onClick={() => setIsHelpOpen(false)}
                aria-label="Tutup panduan"
                className="p-2 rounded-xl hover:bg-[#DDF3EF] text-slate-500"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
            <ul className="space-y-2.5 text-xs text-slate-700 leading-relaxed">
              {HELP_STEPS.map((step) => (
                <li
                  key={step}
                  className="rounded-xl bg-[#DDF3EF] border border-[#C5E5DF] p-3"
                >
                  {step}
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() => setIsHelpOpen(false)}
              className="w-full rounded-xl bg-[#087E83] text-white py-3 text-xs font-bold min-h-[44px]"
            >
              Mengerti
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
