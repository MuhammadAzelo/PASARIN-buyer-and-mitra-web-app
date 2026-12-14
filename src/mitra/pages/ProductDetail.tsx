import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Pencil, Trash2 } from 'lucide-react';
import { MitraTopBar } from '../components/shell';
import { useMitra } from '../MitraContext';
import { formatRupiah, statusLabel } from '../utils';

export function MitraProductDetail() {
  const nav = useNavigate();
  const { id } = useParams();
  const { state, deleteProduct } = useMitra();
  const product = state.products.find((p) => p.id === id);
  const [confirm, setConfirm] = useState(false);

  if (!product) {
    return (
      <div className="min-h-screen bg-[#F4FAF9]">
        <MitraTopBar title="Detail Produk" subtitle="Produk tidak ditemukan." />
        <div className="mx-auto max-w-[1020px] px-4 py-10 sm:px-6 lg:px-8">
          <div className="rounded-2xl border border-[#DCEEEB] bg-white p-8 text-center text-sm text-[#526D82]">Produk tidak ditemukan.</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F4FAF9]">
      <MitraTopBar title="Detail Produk" subtitle={product.name} />
      <div className="mx-auto max-w-[1020px] px-4 py-5 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-2xl border border-[#DCEEEB] bg-white shadow-[0_2px_8px_rgba(24,59,86,0.04)]">
          <div className="grid grid-cols-1 gap-0 lg:grid-cols-2">
            <div className="border-b border-[#DCEEEB] p-5 sm:p-6 lg:border-b-0 lg:border-r">
              <img
                src={product.image}
                alt={product.name}
                className="h-72 w-full rounded-xl border border-[#DCEEEB] bg-white object-cover sm:h-[420px]"
              />
            </div>
            <div className="space-y-5 p-5 sm:p-6">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <h2 className="text-2xl font-extrabold leading-snug text-[#183B56]">{product.name}</h2>
                  <span
                    className={
                      'shrink-0 rounded-full px-3 py-1 text-[11px] font-bold ' +
                      (product.status === 'Aktif' ? 'bg-[#DCFCE7] text-[#15803D]' : 'bg-[#E2E8F0] text-[#475569]')
                    }
                  >
                    {statusLabel(product.status)}
                  </span>
                </div>
                <p className="tabular-nums mt-3 text-3xl font-extrabold text-[#087E83]">{formatRupiah(product.price)}</p>
              </div>

              <div className="divide-y divide-[#EEF6F4] rounded-xl border border-[#DCEEEB] bg-[#F4FAF9]">
                <div className="flex items-center justify-between gap-4 px-4 py-3.5">
                  <span className="text-sm text-[#526D82]">Kategori</span>
                  <span className="text-sm font-semibold text-[#183B56]">{product.category}</span>
                </div>
                <div className="flex items-center justify-between gap-4 px-4 py-3.5">
                  <span className="text-sm text-[#526D82]">Stok Tersedia</span>
                  <span className="tabular-nums text-sm font-semibold text-[#183B56]">{product.stock} pcs</span>
                </div>
                <div className="px-4 py-4">
                  <p className="mb-1.5 text-sm text-[#526D82]">Deskripsi Produk</p>
                  <p className="text-sm leading-relaxed text-[#183B56]">
                    {product.description || <span className="italic text-[#8AA0AE]">Belum ada deskripsi.</span>}
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:flex-wrap">
                <button
                  type="button"
                  onClick={() => nav('/mitra/produk/' + product.id + '/edit')}
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#087E83] px-6 text-sm font-extrabold text-white transition-colors hover:bg-[#06666A]"
                >
                  <Pencil className="h-4 w-4" aria-hidden="true" /> Edit Produk
                </button>
                <button
                  type="button"
                  onClick={() => setConfirm(true)}
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border-2 border-red-200 px-6 text-sm font-extrabold text-red-600 transition-colors hover:border-red-300 hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" /> Hapus Produk
                </button>
                <button
                  type="button"
                  onClick={() => nav('/mitra/produk')}
                  className="h-12 rounded-xl border border-[#DCEEEB] px-6 text-sm font-bold text-[#183B56] transition-colors hover:border-[#087E83] hover:text-[#087E83] sm:ml-auto"
                >
                  Kembali
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {confirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#183B56]/40 p-6 backdrop-blur-sm">
          <div className="w-full max-w-[380px] rounded-2xl border border-[#DCEEEB] bg-white p-5 shadow-xl">
            <h3 className="text-base font-extrabold text-[#183B56]">Hapus Produk?</h3>
            <p className="mt-2 text-sm text-[#526D82]">
              Produk <span className="font-semibold text-[#183B56]">"{product.name}"</span> akan dihapus. Tindakan ini tidak bisa dibatalkan.
            </p>
            <div className="mt-5 flex gap-3">
              <button
                type="button"
                onClick={() => setConfirm(false)}
                className="h-11 flex-1 rounded-xl border border-[#DCEEEB] text-sm font-bold text-[#183B56] transition-colors hover:border-[#087E83] hover:text-[#087E83]"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteProduct(product.id);
                  nav('/mitra/produk');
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
