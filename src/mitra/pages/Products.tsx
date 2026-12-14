import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, MoreVertical, Plus, Pencil, EyeOff, Eye as EyeIcon, Trash2 } from 'lucide-react';
import { MitraTopBar } from '../components/shell';
import { useMitra } from '../MitraContext';
import { formatRupiah, statusLabel } from '../utils';

type Filter = 'Semua' | 'Aktif' | 'Nonaktif';

const FILTER_LABEL: Record<Filter, string> = {
  Semua: 'Semua',
  Aktif: 'Tersedia',
  Nonaktif: 'Tidak Tersedia',
};

export function MitraProducts() {
  const nav = useNavigate();
  const { state, deleteProduct, toggleProductStatus } = useMitra();
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState<Filter>('Semua');
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const list = useMemo(() => {
    return state.products.filter((p) => {
      const matchQ = p.name.toLowerCase().includes(q.toLowerCase());
      const matchF = filter === 'Semua' ? true : p.status === filter;
      return matchQ && matchF;
    });
  }, [state.products, q, filter]);

  const productToDelete = state.products.find((p) => p.id === confirmDelete);

  return (
    <div className="min-h-screen bg-[#F4FAF9]">
      <MitraTopBar title="Kelola Produk" subtitle="Tambah, ubah, dan atur status produk toko Anda." />

      <div className="mx-auto max-w-[1180px] space-y-4 px-4 py-5 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 rounded-2xl border border-[#DCEEEB] bg-white p-4 shadow-[0_2px_8px_rgba(24,59,86,0.04)] sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative max-w-md flex-1">
              <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8AA0AE]" aria-hidden="true" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Cari produk..."
                className="h-11 w-full rounded-xl border border-[#DCEEEB] bg-[#F4FAF9] pl-10 pr-4 text-sm text-[#183B56] placeholder:text-[#8AA0AE] focus:border-[#087E83] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#087E83]/20"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              {(['Semua', 'Aktif', 'Nonaktif'] as Filter[]).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setFilter(f)}
                  className={
                    'rounded-full border px-4 py-2 text-xs font-bold transition-colors ' +
                    (filter === f
                      ? 'border-[#087E83] bg-[#087E83] text-white'
                      : 'border-[#DCEEEB] bg-white text-[#526D82] hover:border-[#087E83] hover:text-[#087E83]')
                  }
                >
                  {FILTER_LABEL[f]}
                </button>
              ))}
            </div>
          </div>
          <button
            type="button"
            onClick={() => nav('/mitra/produk/tambah')}
            className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#087E83] px-5 text-sm font-extrabold text-white transition-colors hover:bg-[#06666A]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" /> Tambah Produk
          </button>
        </div>

        <div className="overflow-hidden rounded-2xl border border-[#DCEEEB] bg-white shadow-[0_2px_8px_rgba(24,59,86,0.04)]">
          <div className="hidden grid-cols-[72px_minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)_120px_56px] gap-4 border-b border-[#DCEEEB] bg-[#F4FAF9] px-5 py-3 text-[11px] font-bold uppercase tracking-wider text-[#8AA0AE] md:grid">
            <div>Foto</div>
            <div>Produk</div>
            <div>Harga</div>
            <div>Kategori</div>
            <div>Status</div>
            <div></div>
          </div>
          <div className="divide-y divide-[#EEF6F4]">
            {list.map((p) => (
              <div
                key={p.id}
                className="grid grid-cols-[68px_minmax(0,1fr)_40px] items-center gap-3 px-4 py-4 transition-colors hover:bg-[#F8FCFB] sm:px-5 md:grid-cols-[72px_minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)_120px_56px] md:gap-4"
              >
                <button type="button" onClick={() => nav('/mitra/produk/' + p.id)} className="shrink-0">
                  <img
                    src={p.image}
                    alt={p.name}
                    className="h-[68px] w-[68px] rounded-xl border border-[#DCEEEB] bg-white object-cover md:h-[72px] md:w-[72px]"
                  />
                </button>
                <button type="button" onClick={() => nav('/mitra/produk/' + p.id)} className="min-w-0 text-left">
                  <p className="truncate text-sm font-bold text-[#183B56]">{p.name}</p>
                  <p className="mt-0.5 text-xs text-[#8AA0AE]">Stok: {p.stock}</p>
                  <p className="tabular-nums mt-1 text-sm font-extrabold text-[#087E83] md:hidden">{formatRupiah(p.price)}</p>
                  <span
                    className={
                      'mt-1.5 inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold md:hidden ' +
                      (p.status === 'Aktif' ? 'bg-[#DCFCE7] text-[#15803D]' : 'bg-[#E2E8F0] text-[#475569]')
                    }
                  >
                    {statusLabel(p.status)}
                  </span>
                </button>
                <div className="tabular-nums hidden text-sm font-extrabold text-[#183B56] md:block">{formatRupiah(p.price)}</div>
                <div className="hidden text-sm text-[#526D82] md:block">{p.category}</div>
                <div className="hidden md:block">
                  <span
                    className={
                      'inline-block rounded-full px-2.5 py-1 text-[10px] font-bold ' +
                      (p.status === 'Aktif' ? 'bg-[#DCFCE7] text-[#15803D]' : 'bg-[#E2E8F0] text-[#475569]')
                    }
                  >
                    {statusLabel(p.status)}
                  </span>
                </div>
                <div className="relative justify-self-end">
                  <button
                    type="button"
                    aria-label="Menu produk"
                    onClick={() => setOpenMenu(openMenu === p.id ? null : p.id)}
                    className="flex h-9 w-9 items-center justify-center rounded-lg text-[#526D82] transition-colors hover:bg-[#F4FAF9] hover:text-[#183B56]"
                  >
                    <MoreVertical className="h-5 w-5" aria-hidden="true" />
                  </button>
                  {openMenu === p.id && (
                    <>
                      <div className="fixed inset-0 z-10" onClick={() => setOpenMenu(null)} />
                      <div className="absolute right-0 top-10 z-20 w-52 overflow-hidden rounded-xl border border-[#DCEEEB] bg-white py-1 shadow-[0_12px_32px_rgba(24,59,86,0.14)]">
                        <button
                          type="button"
                          onClick={() => {
                            setOpenMenu(null);
                            nav('/mitra/produk/' + p.id);
                          }}
                          className="flex w-full items-center gap-2 px-3 py-2.5 text-left text-sm text-[#183B56] hover:bg-[#F4FAF9]"
                        >
                          <EyeIcon className="h-4 w-4 text-[#526D82]" aria-hidden="true" /> Lihat Detail
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setOpenMenu(null);
                            nav('/mitra/produk/' + p.id + '/edit');
                          }}
                          className="flex w-full items-center gap-2 px-3 py-2.5 text-left text-sm text-[#183B56] hover:bg-[#F4FAF9]"
                        >
                          <Pencil className="h-4 w-4 text-[#526D82]" aria-hidden="true" /> Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            toggleProductStatus(p.id);
                            setOpenMenu(null);
                          }}
                          className="flex w-full items-center gap-2 px-3 py-2.5 text-left text-sm text-[#183B56] hover:bg-[#F4FAF9]"
                        >
                          {p.status === 'Aktif' ? (
                            <>
                              <EyeOff className="h-4 w-4 text-[#526D82]" aria-hidden="true" /> Tandai Tidak Tersedia
                            </>
                          ) : (
                            <>
                              <EyeIcon className="h-4 w-4 text-[#526D82]" aria-hidden="true" /> Tandai Tersedia
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setConfirmDelete(p.id);
                            setOpenMenu(null);
                          }}
                          className="flex w-full items-center gap-2 px-3 py-2.5 text-left text-sm text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" /> Hapus
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </div>
            ))}

            {list.length === 0 && (
              <div className="p-10 text-center">
                <p className="text-sm font-bold text-[#183B56]">Belum ada produk</p>
                <p className="mt-1 text-xs text-[#526D82]">
                  {q || filter !== 'Semua' ? 'Tidak ada produk yang cocok dengan filter.' : 'Tambahkan produk pertama Anda agar tampil di PASARIN.'}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {confirmDelete && productToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#183B56]/40 p-6 backdrop-blur-sm">
          <div className="w-full max-w-[380px] rounded-2xl border border-[#DCEEEB] bg-white p-5 shadow-xl">
            <h3 className="text-base font-extrabold text-[#183B56]">Hapus Produk?</h3>
            <p className="mt-2 text-sm text-[#526D82]">
              Produk <span className="font-semibold text-[#183B56]">"{productToDelete.name}"</span> akan dihapus. Tindakan ini tidak bisa dibatalkan.
            </p>
            <div className="mt-5 flex gap-3">
              <button
                type="button"
                onClick={() => setConfirmDelete(null)}
                className="h-11 flex-1 rounded-xl border border-[#DCEEEB] text-sm font-bold text-[#183B56] transition-colors hover:border-[#087E83] hover:text-[#087E83]"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteProduct(confirmDelete);
                  setConfirmDelete(null);
                }}
                className="h-11 flex-1 rounded-xl bg-red-500 text-sm font-bold text-white transition-colors hover:bg-red-600"
              >
                Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
