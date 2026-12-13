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
    if (file.size > 5 * 1024 * 1024) { setErrors((p) => ({ ...p, image: 'Ukuran foto maksimal 5MB.' })); return; }
    const reader = new FileReader();
    reader.onload = () => { setImage(String(reader.result || '')); setErrors((p) => ({ ...p, image: '' })); };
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
    <div className="min-h-screen bg-[#DDF3EF]">
      <MitraTopBar title={mode === 'add' ? 'Tambah Produk' : 'Edit Produk'} subtitle={mode === 'add' ? 'Lengkapi informasi produk agar tampil di PASARIN.' : 'Perbarui informasi produk Anda.'} />
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-6">
        <div className="bg-white rounded-2xl border border-[#EBE3D5] p-5 sm:p-6">
          <form onSubmit={submit} className="space-y-5">
            <div>
              <label className={'block w-full rounded-2xl border-2 border-dashed ' + (errors.image ? 'border-red-400 bg-red-50/30' : 'border-[#D8D2C8] bg-[#FAF8F4]') + ' p-4 text-center cursor-pointer hover:border-[#F5B82E] transition-colors'}>
                <input type="file" accept="image/*" className="hidden" onChange={(e) => onPickImage(e.target.files?.[0] ?? null)} />
                {image ? (
                  <div className="relative">
                    <img src={image} alt="Preview produk" className="w-full max-w-md mx-auto h-56 sm:h-72 object-cover rounded-xl bg-white" />
                    <div className="mt-2 text-xs font-semibold text-[#F5B82E]">Klik untuk ganti foto</div>
                  </div>
                ) : (
                  <div className="py-8">
                    <div className="mx-auto h-14 w-14 rounded-2xl bg-[#FFF8E7] flex items-center justify-center text-[#F5B82E] mb-3"><Camera className="w-7 h-7" /></div>
                    <p className="text-sm font-bold text-[#1E2A4A]">Unggah Foto Produk</p>
                    <p className="text-xs text-slate-500 mt-1">Klik untuk memilih foto (maks. 5MB)</p>
                  </div>
                )}
              </label>
              {errors.image && <p className="text-xs text-red-500 mt-1.5">{errors.image}</p>}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="Nama Produk" required error={errors.name}>
                <input value={name} onChange={(e) => { setName(e.target.value); setErrors((p) => ({ ...p, name: '' })); }} placeholder="Contoh: Beras Premium 5kg" className={inputCls(!!errors.name) + ' pl-4'} />
              </Field>

              <Field label="Kategori" required error={errors.category}>
                <div className="relative">
                  <select value={category} onChange={(e) => { setCategory(e.target.value); setErrors((p) => ({ ...p, category: '' })); }} className={inputCls(!!errors.category) + ' pl-4 appearance-none pr-10'}>
                    <option value="">Pilih kategori</option>
                    {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                  <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                </div>
              </Field>

              <Field label="Harga" required error={errors.price}>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-500">Rp</span>
                  <input type="number" min="0" value={price} onChange={(e) => { setPrice(e.target.value); setErrors((p) => ({ ...p, price: '' })); }} placeholder="0" className={inputCls(!!errors.price) + ' pl-11'} />
                </div>
              </Field>

              <Field label="Stok Produk" required error={errors.stock}>
                <input type="number" min="0" value={stock} onChange={(e) => { setStock(e.target.value); setErrors((p) => ({ ...p, stock: '' })); }} placeholder="0" className={inputCls(!!errors.stock) + ' pl-4'} />
              </Field>
            </div>

            <Field label="Deskripsi Produk">
              <textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Tulis deskripsi singkat produk..." rows={4} className={inputCls(false) + ' pl-4 py-3 min-h-[100px] resize-none'} />
            </Field>

            <div className="bg-[#DDF3EF] rounded-2xl border border-[#ECE6DA] p-4 flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-bold text-[#1F2937]">Status Produk</p>
                <p className="text-xs text-slate-500 mt-0.5">Produk aktif akan dapat dilihat oleh pengguna.</p>
              </div>
              <button type="button" role="switch" aria-checked={status} aria-label="Status produk" onClick={() => setStatus((v) => !v)}
                className={'relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors ' + (status ? 'bg-[#F5B82E]' : 'bg-slate-300')}>
                <span className={'inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ' + (status ? 'translate-x-6' : 'translate-x-1')} />
              </button>
            </div>

            <div className="flex flex-col-reverse sm:flex-row gap-3 sm:justify-end pt-2">
              <button type="button" onClick={() => nav(-1)} className="h-12 px-6 rounded-xl border border-[#D6D2CA] bg-white hover:bg-[#DDF3EF] text-[#1E2A4A] font-bold text-sm">Batal</button>
              <button type="submit" className="h-12 px-8 rounded-xl bg-[#F5B82E] hover:bg-[#E9A23B] text-[#1E2A4A] font-extrabold text-[15px]">
                Simpan Produk
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
