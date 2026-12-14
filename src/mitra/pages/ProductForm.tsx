import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Camera, ChevronDown } from 'lucide-react';
import { MitraTopBar } from '../components/shell';
import { useMitra } from '../MitraContext';
import { Field, inputCls } from './Register';

const CATEGORIES = ['Bahan Pokok', 'Protein', 'Dapur', 'Minuman', 'Kebersihan', 'Snack', 'Lainnya'];

export function MitraProductForm({ mode }: { mode: 'add' | 'edit' }) {
  const nav = useNavigate();
  const { id } = useParams();
  const { state, addProduct, updateProduct } = useMitra();
  const existing = mode === 'edit' ? state.products.find((p) => p.id === id) : null;

  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState(true);
  const [image, setImage] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (existing) {
      setName(existing.name);
      setCategory(existing.category);
      setPrice(String(existing.price));
      setStock(String(existing.stock));
      setDescription(existing.description);
      setStatus(existing.status === 'Aktif');
      setImage(existing.image);
    }
  }, [existing]);

  useEffect(() => {
    if (mode === 'edit' && !existing) nav('/mitra/produk', { replace: true });
  }, [mode, existing, nav]);

  const onPickImage = (file: File | null) => {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setErrors((p) => ({ ...p, image: 'Ukuran foto maksimal 5MB.' }));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setImage(String(reader.result || ''));
      setErrors((p) => ({ ...p, image: '' }));
    };
    reader.readAsDataURL(file);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (!name.trim()) er.name = 'Nama produk wajib diisi.';
    if (!category) er.category = 'Kategori wajib dipilih.';
    const priceNum = Number(price);
    if (!price || !Number.isFinite(priceNum) || priceNum <= 0) er.price = 'Harga wajib diisi dan harus lebih dari 0.';
    const stockNum = Number(stock);
    if (stock === '' || !Number.isFinite(stockNum) || stockNum < 0) er.stock = 'Stok produk wajib diisi.';
    if (!image) er.image = 'Foto produk wajib diunggah.';
    setErrors(er);
    if (Object.keys(er).length) return;

    const payload = {
      name: name.trim(),
      category,
      price: priceNum,
      stock: Math.floor(stockNum),
      status: status ? ('Aktif' as const) : ('Nonaktif' as const),
      description: description.trim(),
      image,
    };

    if (mode === 'edit' && existing) {
      updateProduct(existing.id, payload);
      nav('/mitra/produk/' + existing.id);
    } else {
      const newId = addProduct(payload);
      nav('/mitra/produk/' + newId);
    }
  };

  return (
    <div className="min-h-screen bg-[#F4FAF9]">
      <MitraTopBar
        title={mode === 'add' ? 'Tambah Produk' : 'Edit Produk'}
        subtitle={mode === 'add' ? 'Lengkapi informasi produk agar tampil di PASARIN.' : 'Perbarui informasi produk Anda.'}
      />
      <div className="mx-auto max-w-[920px] px-4 py-5 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-[#DCEEEB] bg-white p-5 shadow-[0_2px_8px_rgba(24,59,86,0.04)] sm:p-6">
          <form onSubmit={submit} className="space-y-5">
            <div>
              <label
                className={
                  'block w-full cursor-pointer rounded-2xl border-2 border-dashed p-4 text-center transition-colors ' +
                  (errors.image
                    ? 'border-red-400 bg-red-50/40'
                    : 'border-[#C5E5DF] bg-[#F4FAF9] hover:border-[#087E83] hover:bg-[#EEF9F7]')
                }
              >
                <input type="file" accept="image/*" className="hidden" onChange={(e) => onPickImage(e.target.files?.[0] ?? null)} />
                {image ? (
                  <div className="relative">
                    <img
                      src={image}
                      alt="Preview produk"
                      className="mx-auto h-56 w-full max-w-md rounded-xl border border-[#DCEEEB] bg-white object-cover sm:h-72"
                    />
                    <div className="mt-2 text-xs font-semibold text-[#087E83]">Klik untuk ganti foto</div>
                  </div>
                ) : (
                  <div className="py-8">
                    <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E6F4F4] text-[#087E83]">
                      <Camera className="h-7 w-7" aria-hidden="true" />
                    </div>
                    <p className="text-sm font-bold text-[#183B56]">Unggah Foto Produk</p>
                    <p className="mt-1 text-xs text-[#526D82]">Klik untuk memilih foto (maks. 5MB)</p>
                  </div>
                )}
              </label>
              {errors.image && <p className="mt-1.5 text-xs text-red-500">{errors.image}</p>}
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Field label="Nama Produk" required error={errors.name}>
                <input
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    setErrors((p) => ({ ...p, name: '' }));
                  }}
                  placeholder="Contoh: Beras Premium 5kg"
                  className={inputCls(!!errors.name) + ' pl-4'}
                />
              </Field>

              <Field label="Kategori" required error={errors.category}>
                <div className="relative">
                  <select
                    value={category}
                    onChange={(e) => {
                      setCategory(e.target.value);
                      setErrors((p) => ({ ...p, category: '' }));
                    }}
                    className={inputCls(!!errors.category) + ' appearance-none pl-4 pr-10'}
                  >
                    <option value="">Pilih kategori</option>
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8AA0AE]" aria-hidden="true" />
                </div>
              </Field>

              <Field label="Harga" required error={errors.price}>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-[#526D82]">Rp</span>
                  <input
                    type="number"
                    min="0"
                    value={price}
                    onChange={(e) => {
                      setPrice(e.target.value);
                      setErrors((p) => ({ ...p, price: '' }));
                    }}
                    placeholder="0"
                    className={inputCls(!!errors.price) + ' tabular-nums pl-11'}
                  />
                </div>
              </Field>

              <Field label="Stok Produk" required error={errors.stock}>
                <input
                  type="number"
                  min="0"
                  value={stock}
                  onChange={(e) => {
                    setStock(e.target.value);
                    setErrors((p) => ({ ...p, stock: '' }));
                  }}
                  placeholder="0"
                  className={inputCls(!!errors.stock) + ' tabular-nums pl-4'}
                />
              </Field>
            </div>

            <Field label="Deskripsi Produk">
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Tulis deskripsi singkat produk..."
                rows={4}
                className={inputCls(false) + ' min-h-[100px] resize-none pl-4 py-3'}
              />
            </Field>

            <div className="flex items-center justify-between gap-4 rounded-2xl border border-[#DCEEEB] bg-[#F4FAF9] p-4">
              <div>
                <p className="text-sm font-bold text-[#183B56]">Ketersediaan Produk</p>
                <p className="mt-0.5 text-xs text-[#526D82]">Produk berstatus tersedia akan dapat dilihat oleh pengguna.</p>
              </div>
              <div className="flex shrink-0 items-center gap-3">
                <span
                  className={
                    'hidden rounded-full px-2.5 py-1 text-[10px] font-bold sm:inline-block ' +
                    (status ? 'bg-[#DCFCE7] text-[#15803D]' : 'bg-[#E2E8F0] text-[#475569]')
                  }
                >
                  {status ? 'Tersedia' : 'Tidak Tersedia'}
                </span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={status}
                  aria-label="Ketersediaan produk"
                  onClick={() => setStatus((v) => !v)}
                  className={'relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors ' + (status ? 'bg-[#087E83]' : 'bg-[#C5E5DF]')}
                >
                  <span className={'inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ' + (status ? 'translate-x-6' : 'translate-x-1')} />
                </button>
              </div>
            </div>

            <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => nav(-1)}
                className="h-12 rounded-xl border border-[#DCEEEB] bg-white px-6 text-sm font-bold text-[#183B56] transition-colors hover:border-[#087E83] hover:text-[#087E83]"
              >
                Batal
              </button>
              <button
                type="submit"
                className="h-12 rounded-xl bg-[#087E83] px-8 text-[15px] font-extrabold text-white transition-colors hover:bg-[#06666A]"
              >
                Simpan Produk
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
