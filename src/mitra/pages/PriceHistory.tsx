import { TrendingUp, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { MitraTopBar } from '../components/shell';
import { useMitra } from '../MitraContext';
import { formatRupiah, formatDateTime } from '../utils';

export function MitraPriceHistory() {
  const { state } = useMitra();
  const list = state.priceHistory;

  return (
    <div className="min-h-screen bg-[#DDF3EF]">
      <MitraTopBar title="Riwayat Harga" subtitle="Pantau perubahan harga produk toko Anda." />
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-6 space-y-5">
        <div className="bg-[#FFF8E7] border border-[#F5E6C8] rounded-2xl p-4 flex items-center gap-3">
          <span className="h-10 w-10 rounded-xl bg-[#F5B82E]/15 flex items-center justify-center text-[#F5B82E] shrink-0">
            <TrendingUp className="w-5 h-5" />
          </span>
          <p className="text-sm text-[#6B5A3A] leading-relaxed">
            <span className="font-bold text-[#1E2A4A]">Riwayat tercatat otomatis</span> setiap kali Anda mengubah harga produk.
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-[#EBE3D5] overflow-hidden">
          <div className="hidden md:grid grid-cols-[72px_minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)_140px] gap-4 px-5 py-3 border-b border-[#EBE3D5] bg-[#DDF3EF] text-[11px] font-bold uppercase tracking-wider text-slate-500">
            <div>Foto</div><div>Produk</div><div>Harga Baru</div><div>Harga Lama</div><div>Perubahan</div>
          </div>
          <div className="divide-y divide-[#EEF9F7]">
            {list.map((h) => {
              const up = h.newPrice > h.oldPrice;
              const same = h.newPrice === h.oldPrice;
              return (
                <div key={h.id} className="grid grid-cols-[60px_minmax(0,1fr)] md:grid-cols-[72px_minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)_140px] gap-3 md:gap-4 px-4 sm:px-5 py-4 items-center">
                  <img src={h.productImage} alt={h.productName} className="w-[60px] h-[60px] md:w-[72px] md:h-[72px] rounded-xl object-cover bg-[#F3F1ED]" />
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#1F2937] truncate">{h.productName}</p>
                    <p className="text-[11px] text-slate-400 mt-1">{formatDateTime(h.createdAt)}</p>
                    <div className="md:hidden mt-2 flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-extrabold text-[#1E2A4A]">{formatRupiah(h.newPrice)}</span>
                      <span className="text-xs text-slate-400 line-through">{formatRupiah(h.oldPrice)}</span>
                      {!same && (
                        <span className={'inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ' + (up ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-600')}>
                          {up ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                          {up ? 'Naik' : 'Turun'}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="hidden md:block text-sm font-extrabold text-[#1E2A4A]">{formatRupiah(h.newPrice)}</div>
                  <div className="hidden md:block text-sm text-slate-400 line-through">{formatRupiah(h.oldPrice)}</div>
                  <div className="hidden md:block">
                    {!same ? (
                      <span className={'inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold ' + (up ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-600')}>
                        {up ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                        {up ? 'Naik' : 'Turun'}
                      </span>
                    ) : (
                      <span className="text-xs text-slate-400">-</span>
                    )}
                  </div>
                </div>
              );
            })}

            {list.length === 0 && (
              <div className="p-10 text-center">
                <p className="text-sm font-bold text-[#1E2A4A]">Belum ada riwayat harga</p>
                <p className="text-xs text-slate-500 mt-1">Riwayat akan muncul otomatis saat Anda mengubah harga produk.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
