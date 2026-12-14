import { TrendingUp, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { MitraTopBar } from '../components/shell';
import { useMitra } from '../MitraContext';
import { formatRupiah, formatDateTime } from '../utils';

export function MitraPriceHistory() {
  const { state } = useMitra();
  const list = state.priceHistory;

  return (
    <div className="min-h-screen bg-[#F4FAF9]">
      <MitraTopBar title="Riwayat Harga" subtitle="Pantau perubahan harga produk toko Anda." />
      <div className="mx-auto max-w-[1080px] space-y-4 px-4 py-5 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3 rounded-2xl border border-[#C5E5DF] bg-[#EEF9F7] p-4">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E6F4F4] text-[#087E83]">
            <TrendingUp className="h-5 w-5" aria-hidden="true" />
          </span>
          <p className="text-sm leading-relaxed text-[#526D82]">
            <span className="font-bold text-[#183B56]">Riwayat tercatat otomatis</span> setiap kali Anda mengubah harga produk.
          </p>
        </div>

        <div className="overflow-hidden rounded-2xl border border-[#DCEEEB] bg-white shadow-[0_2px_8px_rgba(24,59,86,0.04)]">
          <div className="hidden grid-cols-[72px_minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)_140px] gap-4 border-b border-[#DCEEEB] bg-[#F4FAF9] px-5 py-3 text-[11px] font-bold uppercase tracking-wider text-[#8AA0AE] md:grid">
            <div>Foto</div>
            <div>Produk</div>
            <div>Harga Baru</div>
            <div>Harga Lama</div>
            <div>Perubahan</div>
          </div>
          <div className="divide-y divide-[#EEF6F4]">
            {list.map((h) => {
              const up = h.newPrice > h.oldPrice;
              const same = h.newPrice === h.oldPrice;
              return (
                <div
                  key={h.id}
                  className="grid grid-cols-[60px_minmax(0,1fr)] items-center gap-3 px-4 py-4 transition-colors hover:bg-[#F8FCFB] sm:px-5 md:grid-cols-[72px_minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)_140px] md:gap-4"
                >
                  <img
                    src={h.productImage}
                    alt={h.productName}
                    className="h-[60px] w-[60px] rounded-xl border border-[#DCEEEB] bg-white object-cover md:h-[72px] md:w-[72px]"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-[#183B56]">{h.productName}</p>
                    <p className="mt-1 text-[11px] text-[#8AA0AE]">{formatDateTime(h.createdAt)}</p>
                    <div className="mt-2 flex flex-wrap items-center gap-2 md:hidden">
                      <span className="tabular-nums text-sm font-extrabold text-[#183B56]">{formatRupiah(h.newPrice)}</span>
                      <span className="tabular-nums text-xs text-[#8AA0AE] line-through">{formatRupiah(h.oldPrice)}</span>
                      {!same && (
                        <span
                          className={
                            'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ' +
                            (up ? 'bg-[#DCFCE7] text-[#15803D]' : 'bg-red-50 text-red-600')
                          }
                        >
                          {up ? <ArrowUpRight className="h-3 w-3" aria-hidden="true" /> : <ArrowDownRight className="h-3 w-3" aria-hidden="true" />}
                          {up ? 'Naik' : 'Turun'}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="tabular-nums hidden text-sm font-extrabold text-[#183B56] md:block">{formatRupiah(h.newPrice)}</div>
                  <div className="tabular-nums hidden text-sm text-[#8AA0AE] line-through md:block">{formatRupiah(h.oldPrice)}</div>
                  <div className="hidden md:block">
                    {!same ? (
                      <span
                        className={
                          'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold ' +
                          (up ? 'bg-[#DCFCE7] text-[#15803D]' : 'bg-red-50 text-red-600')
                        }
                      >
                        {up ? <ArrowUpRight className="h-3 w-3" aria-hidden="true" /> : <ArrowDownRight className="h-3 w-3" aria-hidden="true" />}
                        {up ? 'Naik' : 'Turun'}
                      </span>
                    ) : (
                      <span className="text-xs text-[#8AA0AE]">-</span>
                    )}
                  </div>
                </div>
              );
            })}

            {list.length === 0 && (
              <div className="p-10 text-center">
                <p className="text-sm font-bold text-[#183B56]">Belum ada riwayat harga</p>
                <p className="mt-1 text-xs text-[#526D82]">Riwayat akan muncul otomatis saat Anda mengubah harga produk.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
