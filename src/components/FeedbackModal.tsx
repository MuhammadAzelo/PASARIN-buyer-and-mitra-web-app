import { Bug, ImagePlus, MessageSquareHeart, Send, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

export type FeedbackCategory = 'Saran' | 'Keluhan' | 'Bug/Error' | 'Pertanyaan';

interface FeedbackModalProps {
  open: boolean;
  onClose: () => void;
  defaultEmail?: string;
  source: 'buyer' | 'mitra';
}

const CATEGORIES: FeedbackCategory[] = ['Saran', 'Keluhan', 'Bug/Error', 'Pertanyaan'];

const STORAGE_KEY = 'pasarin_feedback_v1';

interface FeedbackEntry {
  id: string;
  source: 'buyer' | 'mitra';
  category: FeedbackCategory;
  message: string;
  contact: string;
  attachmentName: string | null;
  createdAt: string;
}

export function FeedbackModal({ open, onClose, defaultEmail = '', source }: FeedbackModalProps) {
  const [category, setCategory] = useState<FeedbackCategory>('Saran');
  const [message, setMessage] = useState('');
  const [contact, setContact] = useState(defaultEmail);
  const [attachmentName, setAttachmentName] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);
  const fileRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      setContact(defaultEmail);
      setError('');
      setSent(false);
    }
  }, [open, defaultEmail]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const resetForm = () => {
    setCategory('Saran');
    setMessage('');
    setAttachmentName(null);
    setError('');
    setSent(false);
    if (fileRef.current) fileRef.current.value = '';
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = message.trim();
    if (!trimmed) {
      setError('Tulis pesan atau keluhanmu dulu ya.');
      return;
    }
    if (trimmed.length < 8) {
      setError('Pesan terlalu singkat. Jelaskan sedikit lebih detail.');
      return;
    }

    const entry: FeedbackEntry = {
      id: `fb-${Date.now()}`,
      source,
      category,
      message: trimmed,
      contact: contact.trim(),
      attachmentName,
      createdAt: new Date().toISOString(),
    };

    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const list: FeedbackEntry[] = raw ? JSON.parse(raw) : [];
      list.unshift(entry);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list.slice(0, 50)));
    } catch {
      // Tetap tampilkan sukses; penyimpanan lokal bersifat best-effort.
    }

    setSent(true);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="feedback-title"
      className="fixed inset-0 z-[70] flex items-end justify-center bg-[#183B56]/45 p-0 backdrop-blur-sm sm:items-center sm:p-4"
    >
      <div className="max-h-[92vh] w-full max-w-[560px] overflow-y-auto rounded-t-2xl border border-[#DCEEEB] bg-white p-5 shadow-2xl sm:rounded-2xl sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E6F4F4] text-[#087E83]">
              <MessageSquareHeart className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 id="feedback-title" className="text-lg font-extrabold text-[#183B56]">
                Kirim Masukan
              </h2>
              <p className="mt-0.5 text-xs leading-relaxed text-[#526D82]">
                Suarakan keluh kesah, saran, atau laporan masalah. Masukanmu membantu PASARIN jadi lebih baik.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Tutup"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[#526D82] hover:bg-[#F4FAF9]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {sent ? (
          <div className="py-8 text-center">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#DCFCE7] text-[#15803D]">
              <Send className="h-6 w-6" aria-hidden="true" />
            </span>
            <h3 className="mt-4 text-base font-extrabold text-[#183B56]">Terima kasih!</h3>
            <p className="mx-auto mt-1.5 max-w-sm text-sm leading-relaxed text-[#526D82]">
              Masukanmu sudah kami terima. Kami akan jadikan ini bahan evaluasi untuk PASARIN.
            </p>
            <button
              type="button"
              onClick={handleClose}
              className="mt-6 inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#087E83] px-6 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#06666A]"
            >
              Tutup
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <p className="mb-2 block text-[11px] font-bold uppercase tracking-[0.12em] text-[#526D82]">
                Kategori
              </p>
              <div className="flex flex-wrap gap-2">
                {CATEGORIES.map((c) => {
                  const active = category === c;
                  return (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setCategory(c)}
                      className={`min-h-[38px] rounded-xl border px-3.5 py-2 text-xs font-bold transition-colors ${
                        active
                          ? 'border-[#087E83] bg-[#087E83] text-white'
                          : 'border-[#DCEEEB] bg-white text-[#526D82] hover:border-[#087E83] hover:text-[#087E83]'
                      }`}
                    >
                      {c}
                    </button>
                  );
                })}
              </div>
            </div>

            <label className="block">
              <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.12em] text-[#526D82]">
                Pesan <span className="text-red-500">*</span>
              </span>
              <textarea
                value={message}
                onChange={(e) => {
                  setMessage(e.target.value);
                  if (error) setError('');
                }}
                rows={5}
                maxLength={1000}
                placeholder="Ceritakan keluhan, saran, atau masalah yang kamu alami..."
                className={`w-full resize-none rounded-xl border bg-[#F7FCFB] px-4 py-3 text-sm text-[#183B56] placeholder:text-[#8AA0AE] transition-colors focus:border-[#087E83] focus:outline-none focus:ring-2 focus:ring-[#087E83]/10 ${
                  error ? 'border-[#FCA5A5]' : 'border-[#DCEEEB]'
                }`}
              />
              <div className="mt-1 flex items-center justify-between gap-3">
                {error ? (
                  <p className="flex items-center gap-1.5 text-[11px] font-semibold text-[#D64545]">
                    <Bug className="h-3.5 w-3.5" aria-hidden="true" />
                    {error}
                  </p>
                ) : (
                  <span />
                )}
                <span className="text-[10px] font-medium tabular-nums text-[#8AA0AE]">{message.length}/1000</span>
              </div>
            </label>

            <label className="block">
              <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.12em] text-[#526D82]">
                Email / Kontak <span className="font-medium normal-case tracking-normal text-[#8AA0AE]">(opsional)</span>
              </span>
              <input
                type="text"
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                placeholder="Agar kami bisa menindaklanjuti"
                className="h-12 w-full rounded-xl border border-[#DCEEEB] bg-[#F7FCFB] px-4 text-sm text-[#183B56] placeholder:text-[#8AA0AE] transition-colors focus:border-[#087E83] focus:outline-none focus:ring-2 focus:ring-[#087E83]/10"
              />
            </label>

            <div>
              <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.12em] text-[#526D82]">
                Screenshot <span className="font-medium normal-case tracking-normal text-[#8AA0AE]">(opsional)</span>
              </span>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#DCEEEB] bg-white px-4 py-2.5 text-xs font-bold text-[#183B56] transition-colors hover:border-[#087E83] hover:text-[#087E83]"
                >
                  <ImagePlus className="h-4 w-4" aria-hidden="true" />
                  {attachmentName ? 'Ganti Gambar' : 'Lampirkan Gambar'}
                </button>
                {attachmentName && (
                  <span className="min-w-0 truncate text-xs text-[#526D82]">{attachmentName}</span>
                )}
              </div>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  setAttachmentName(file ? file.name : null);
                }}
              />
            </div>

            <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={handleClose}
                className="min-h-[44px] rounded-xl border border-[#DCEEEB] px-5 py-2.5 text-sm font-bold text-[#526D82] transition-colors hover:bg-[#F4FAF9]"
              >
                Batal
              </button>
              <button
                type="submit"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#087E83] px-6 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#06666A]"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
                Kirim Masukan
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
