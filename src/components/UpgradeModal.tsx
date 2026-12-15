import { CalendarClock, Check, Crown, Sparkles, X } from 'lucide-react';
import { useEffect } from 'react';

interface UpgradeModalProps {
  open: boolean;
  isPremium: boolean;
  onClose: () => void;
  onActivatePremium: () => void;
  onSwitchToFree: () => void;
}

export function UpgradeModal({
  open,
  isPremium,
  onClose,
  onActivatePremium,
  onSwitchToFree,
}: UpgradeModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="upgrade-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B2133]/55 p-4"
    >
      <button
        type="button"
        aria-label="Tutup dialog"
        onClick={onClose}
        className="absolute inset-0 cursor-default"
      />
      <div className="relative z-10 w-full max-w-lg overflow-hidden rounded-3xl border border-[#DCEEEB] bg-white shadow-2xl">
        {/* Header */}
        <div className="bg-[#0F273A] px-6 py-5 text-white">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1.5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F59E0B]/20 px-3 py-1 text-[11px] font-extrabold text-[#FBBF24]">
                <Crown className="h-3.5 w-3.5" aria-hidden="true" />
                PASARIN Plus
              </span>
              <h2
                id="upgrade-modal-title"
                className="text-xl font-extrabold leading-snug"
              >
                {isPremium
                  ? 'PASARIN Plus Anda Sedang Aktif'
                  : 'Hemat Lebih Banyak dengan PASARIN Plus'}
              </h2>
              <p className="text-xs text-slate-300">
                Buka optimasi lanjutan dan rekomendasi jadwal promo agar belanja
                bulanan makin efisien.
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup dialog PASARIN Plus"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/10 text-white hover:bg-white/20"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Benefits */}
        <div className="space-y-4 p-6">
          <div className="space-y-3">
            <div className="flex items-start gap-3 rounded-2xl border border-[#DCEEEB] bg-[#F4FAF9] p-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#087E83] text-white">
                <CalendarClock className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm font-extrabold text-[#183B56]">
                  1. Rekomendasi Waktu Belanja (Timing Optimizer)
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-[#526D82]">
                  Memisahkan barang yang perlu dibeli hari ini (seperti beras
                  dan telur) dari barang yang lebih hemat ditunda ke promo akhir
                  pekan (JSM) lengkap dengan jadwal promo tiap toko.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-2xl border border-[#DCEEEB] bg-[#F4FAF9] p-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#D97706] text-white">
                <Sparkles className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm font-extrabold text-[#183B56]">
                  2. Saran Hemat Tambahan (Ganti Kemasan &amp; Auto-Substitusi)
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-[#526D82]">
                  Menampilkan alternatif kemasan lebih irit dan substitusi barang
                  ekonomis di Smart Optimizer, bisa diterapkan dalam 1 klik agar
                  tetap masuk batas budget.
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-[#DCEEEB] bg-white px-4 py-3 text-xs text-[#526D82]">
            <p className="flex items-center gap-1.5 font-semibold text-[#183B56]">
              <Check className="h-4 w-4 text-[#15803D]" aria-hidden="true" />
              Mode Uji Demo: aktivasi gratis tanpa pembayaran untuk mencoba
              seluruh fitur Plus.
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            {isPremium ? (
              <button
                type="button"
                onClick={() => {
                  onSwitchToFree();
                  onClose();
                }}
                className="min-h-[44px] flex-1 rounded-xl border border-[#DCEEEB] bg-[#F4FAF9] py-3 text-xs font-bold text-[#183B56] hover:border-[#087E83]"
              >
                Kembali ke Mode Gratis (Uji Kunci)
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  onActivatePremium();
                  onClose();
                }}
                className="min-h-[44px] flex-1 rounded-xl bg-[#087E83] py-3 text-xs font-extrabold text-white transition-colors hover:bg-[#06666A]"
              >
                Aktifkan PASARIN Plus (Mode Uji)
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] rounded-xl border border-[#DCEEEB] bg-white px-5 py-3 text-xs font-bold text-[#526D82] hover:bg-[#F4FAF9]"
            >
              Tutup
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
