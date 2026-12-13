import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, MoreVertical, Plus, Pencil, EyeOff, Eye as EyeIcon, Trash2 } from 'lucide-react';
import { MitraTopBar } from '../components/shell';
import { useMitra } from '../MitraContext';
import { formatRupiah } from '../utils';

type Filter = 'Semua' | 'Aktif' | 'Nonaktif';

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
    <div className="min-h-screen bg-[#DDF3EF]">
      <MitraTopBar title="Kelola Produk" subtitle="Tambah, ubah, dan atur status produk toko Anda." />

      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-6 space-y-5">
        <div className="bg-white rounded-2xl border border-[#EBE3D5] p-4 sm:p-5 flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
          <div className="flex flex-col sm:flex-row gap-3 sm:items-center flex-1">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari produk..." className="w-full h-11 pl-10 pr-4 rounded-xl bg-[#DDF3EF] border border-[#C5E5DF] text-sm focus:outline-none focus:ring-2 focus:ring-[#F5B82E]/30 focus:bg-white" />
            </div>
            <div className="flex gap-2 flex-wrap">
              {(['Semua', 'Aktif', 'Nonaktif'] as Filter[]).map((f) => (
                <button key={f} type="button" onClick={() => setFilter(f)}
                  className={'px-4 py-2 rounded-full text-xs font-bold border transition-colors ' + (filter === f ? 'bg-[#1E2A4A] text-white border-[#1E2A4A]' : 'bg-white text-slate-600 border-[#C5E5DF] hover:border-[#1E2A4A]/30')}>
                  {f}
                </button>
              ))}
            </div>
          </div>
          <button type="button" onClick={() => nav('/mitra/produk/tambah')} className="h-11 px-5 rounded-xl bg-[#F5B82E] hover:bg-[#E9A23B] text-[#1E2A4A] font-extrabold text-sm inline-flex items-center justify-center gap-2 shrink-0">
            <Plus className="w-4 h-4" /> Tambah Produk
          </button>
        </div>

        <div className="bg-white rounded-2xl border border-[#EBE3D5] overflow-hidden">
          <div className="hidden md:grid grid-cols-[72px_minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)_120px_56px] gap-4 px-5 py-3 border-b border-[#EBE3D5] bg-[#DDF3EF] text-[11px] font-bold uppercase tracking-wider text-slate-500">
            <div>Foto</div><div>Produk</div><div>Harga</div><div>Kategori</div><div>Status</div><div></div>
          </div>
          <div className="divide-y divide-[#EEF9F7]">
            {list.map((p) => (
              <div key={p.id} className="grid grid-cols-[68px_minmax(0,1fr)_40px] md:grid-cols-[72px_minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)_120px_56px] gap-3 md:gap-4 px-4 sm:px-5 py-4 items-center">
                <button type="button" onClick={() => nav('/mitra/produk/' + p.id)} className="shrink-0">
                  <img src={p.image} alt={p.name} className="w-[68px] h-[68px] md:w-[72px] md:h-[72px] rounded-xl object-cover bg-[#F3F1ED]" />
                </button>
                <button type="button" onClick={() => nav('/mitra/produk/' + p.id)} className="min-w-0 text-left">
                  <p className="text-sm font-bold text-[#1F2937] truncate">{p.name}</p>
                  <p className="text-xs text-slate-500 mt-0.5">Stok: {p.stock}</p>
                  <p className="md:hidden text-sm font-extrabold text-[#1E2A4A] mt-1">{formatRupiah(p.price)}</p>
                  <span className={'md:hidden inline-block mt-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold ' + (p.status === 'Aktif' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500')}>{p.status}</span>
                </button>
                <div className="hidden md:block text-sm font-extrabold text-[#1E2A4A]">{formatRupiah(p.price)}</div>
                <div className="hidden md:block text-sm text-slate-600">{p.category}</div>
                <div className="hidden md:block">
                  <span className={'inline-block px-2.5 py-1 rounded-full text-[10px] font-bold ' + (p.status === 'Aktif' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500')}>{p.status}</span>
                </div>
                <div className="relative justify-self-end">
                  <button type="button" aria-label="Menu produk" onClick={() => setOpenMenu(openMenu === p.id ? null : p.id)} className="h-9 w-9 flex items-center justify-center rounded-lg hover:bg-[#F7F7F5] text-slate-500">
                    <MoreVertical className="w-5 h-5" />
                  </button>
                  {openMenu === p.id && (
                    <>
                      <div className="fixed inset-0 z-10" onClick={() => setOpenMenu(null)} />
                      <div className="absolute right-0 top-10 z-20 w-44 bg-white rounded-xl shadow-lg border border-[#ECE6DA] py-1 overflow-hidden">
                        <button type="button" onClick={() => { setOpenMenu(null); nav('/mitra/produk/' + p.id); }} className="w-full px-3 py-2.5 text-left text-sm flex items-center gap-2 hover:bg-[#DDF3EF] text-[#1F2937]"><EyeIcon className="w-4 h-4" /> Lihat Detail</button>
                        <button type="button" onClick={() => { setOpenMenu(null); nav('/mitra/produk/' + p.id + '/edit'); }} className="w-full px-3 py-2.5 text-left text-sm flex items-center gap-2 hover:bg-[#DDF3EF] text-[#1F2937]"><Pencil className="w-4 h-4" /> Edit</button>
                        <button type="button" onClick={() => { toggleProductStatus(p.id); setOpenMenu(null); }} className="w-full px-3 py-2.5 text-left text-sm flex items-center gap-2 hover:bg-[#DDF3EF] text-[#1F2937]">
                          {p.status === 'Aktif' ? <><EyeOff className="w-4 h-4" /> Nonaktifkan</> : <><EyeIcon className="w-4 h-4" /> Aktifkan</>}
                        </button>
                        <button type="button" onClick={() => { setConfirmDelete(p.id); setOpenMenu(null); }} className="w-full px-3 py-2.5 text-left text-sm flex items-center gap-2 hover:bg-red-50 text-red-600"><Trash2 className="w-4 h-4" /> Hapus</button>
                      </div>
                    </>
                  )}
                </div>
              </div>
            ))}

            {list.length === 0 && (
              <div className="p-10 text-center">
                <p className="text-sm font-bold text-[#1E2A4A]">Belum ada produk</p>
                <p className="text-xs text-slate-500 mt-1">{q || filter !== 'Semua' ? 'Tidak ada produk yang cocok dengan filter.' : 'Tambahkan produk pertama Anda agar tampil di PASARIN.'}</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {confirmDelete && productToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-6">
          <div className="w-full max-w-[360px] bg-white rounded-2xl p-5 shadow-xl">
            <h3 className="text-base font-extrabold text-[#1E2A4A]">Hapus Produk?</h3>
            <p className="text-sm text-slate-600 mt-2">Produk <span className="font-semibold">"{productToDelete.name}"</span> akan dihapus. Tindakan ini tidak bisa dibatalkan.</p>
            <div className="mt-5 flex gap-3">
              <button type="button" onClick={() => setConfirmDelete(null)} className="flex-1 h-11 rounded-xl border border-[#D6D2CA] text-[#1E2A4A] font-bold text-sm">Batal</button>
              <button type="button" onClick={() => { deleteProduct(confirmDelete); setConfirmDelete(null); }} className="flex-1 h-11 rounded-xl bg-red-500 text-white font-bold text-sm">Hapus</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
