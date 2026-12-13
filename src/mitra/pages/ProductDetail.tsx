import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Pencil, Trash2 } from 'lucide-react';
import { MitraTopBar } from '../components/shell';
import { useMitra } from '../MitraContext';
import { formatRupiah } from '../utils';

export function MitraProductDetail() {
  const nav = useNavigate();
  const { id } = useParams();
  const { state, deleteProduct } = useMitra();
  const product = state.products.find((p) => p.id === id);
  const [confirm, setConfirm] = useState(false);

  if (!product) {
    return (
      <div className="min-h-screen bg-[#DDF3EF]">
        <MitraTopBar title="Detail Produk" subtitle="Produk tidak ditemukan." />
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-10">
          <div className="bg-white rounded-2xl border border-[#EBE3D5] p-8 text-center text-sm text-slate-500">Produk tidak ditemukan.</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#DDF3EF]">
      <MitraTopBar title="Detail Produk" subtitle={product.name} />
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-6">
        <div className="bg-white rounded-2xl border border-[#EBE3D5] overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-0">
            <div className="p-5 sm:p-6 border-b lg:border-b-0 lg:border-r border-[#EBE3D5]">
              <img src={product.image} alt={product.name} className="w-full h-72 sm:h-[420px] object-cover rounded-2xl bg-[#F3F1ED] border border-[#ECE6DA]" />
            </div>
            <div className="p-5 sm:p-6 space-y-5">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <h2 className="text-2xl font-extrabold text-[#1E2A4A] leading-snug">{product.name}</h2>
                  <span className={'shrink-0 px-3 py-1 rounded-full text-[11px] font-bold ' + (product.status === 'Aktif' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500')}>{product.status}</span>
                </div>
                <p className="text-3xl font-extrabold text-[#1E2A4A] mt-3">{formatRupiah(product.price)}</p>
              </div>

              <div className="bg-[#DDF3EF] rounded-2xl border border-[#ECE6DA] divide-y divide-[#EEF9F7]">
                <div className="px-4 py-3.5 flex items-center justify-between gap-4">
                  <span className="text-sm text-slate-500">Kategori</span>
                  <span className="text-sm font-semibold text-[#1F2937]">{product.category}</span>
                </div>
                <div className="px-4 py-3.5 flex items-center justify-between gap-4">
                  <span className="text-sm text-slate-500">Stok Tersedia</span>
                  <span className="text-sm font-semibold text-[#1F2937]">{product.stock} pcs</span>
                </div>
                <div className="px-4 py-4">
                  <p className="text-sm text-slate-500 mb-1.5">Deskripsi Produk</p>
                  <p className="text-sm text-[#1F2937] leading-relaxed">{product.description || <span className="text-slate-400 italic">Belum ada deskripsi.</span>}</p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-1">
                <button type="button" onClick={() => nav('/mitra/produk/' + product.id + '/edit')} className="h-12 px-6 rounded-xl border-2 border-[#1E2A4A] text-[#1E2A4A] font-extrabold text-sm inline-flex items-center justify-center gap-2 hover:bg-[#1E2A4A]/5">
                  <Pencil className="w-4 h-4" /> Edit Produk
                </button>
                <button type="button" onClick={() => setConfirm(true)} className="h-12 px-6 rounded-xl border-2 border-red-300 text-red-600 font-extrabold text-sm inline-flex items-center justify-center gap-2 hover:bg-red-50">
                  <Trash2 className="w-4 h-4" /> Hapus Produk
                </button>
                <button type="button" onClick={() => nav('/mitra/produk')} className="h-12 px-6 rounded-xl border border-[#D6D2CA] text-[#1E2A4A] font-bold text-sm hover:bg-[#DDF3EF] sm:ml-auto">
                  Kembali
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {confirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-6">
          <div className="w-full max-w-[360px] bg-white rounded-2xl p-5 shadow-xl">
            <h3 className="text-base font-extrabold text-[#1E2A4A]">Hapus Produk?</h3>
            <p className="text-sm text-slate-600 mt-2">Produk <span className="font-semibold">"{product.name}"</span> akan dihapus. Tindakan ini tidak bisa dibatalkan.</p>
            <div className="mt-5 flex gap-3">
              <button type="button" onClick={() => setConfirm(false)} className="flex-1 h-11 rounded-xl border border-[#D6D2CA] text-[#1E2A4A] font-bold text-sm">Batal</button>
              <button type="button" onClick={() => { deleteProduct(product.id); nav('/mitra/produk'); }} className="flex-1 h-11 rounded-xl bg-red-500 text-white font-bold text-sm">Hapus</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
