import { Bot, MessageCircle, Send, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { BudgetConfig, ChatMessage, ShoppingItem, StrategyResult } from '../types';
import { formatRupiah } from '../utils/format';
import { requestAiReply } from '../services/aiChat';

interface ChatBotProps {
  userName: string;
  budget: BudgetConfig;
  currentSpent: number;
  bestStrategy: StrategyResult | null;
  items: ShoppingItem[];
  externalPrompt?: { text: string; id: number } | null;
  onConsumeExternalPrompt?: () => void;
}

function buildOfflineReply(
  input: string,
  budget: BudgetConfig,
  bestStrategy: StrategyResult | null,
  items: ShoppingItem[]
): string {
  const q = input.toLowerCase();
  const unchecked = items.filter((i) => !i.checked).length;

  // 1. Resep / ide menu masakan hemat
  if (q.includes('resep') || q.includes('masak') || q.includes('menu') || q.includes('makan apa')) {
    const names = items.map((i) => i.name.toLowerCase()).join(' ');
    if (names.includes('telur') && (names.includes('beras') || names.includes('mie') || names.includes('mi'))) {
      return 'Dari isi daftarmu, kamu bisa bikin nasi telur dadar bawang, telur balado praktis, atau mi goreng telur sayur. Biar makin irit, masak nasi sendiri dan tambahkan tahu/tempe dari kategori Bahan Segar & Lauk di Atur Budget.';
    }
    return 'Ide menu hemat harian: telur dadar krispi + tumis kangkung, orek tempe tahan 2 hari, atau sup sayur wortel kentang. Kamu bisa masukkan bahannya lewat kategori Bahan Segar & Lauk di menu Atur Budget supaya langsung terhitung estimasinya.';
  }

  // 2. Cara simpan bahan makanan biar awet
  if (q.includes('simpan') || q.includes('awet') || q.includes('tahan lama') || q.includes('kutu') || q.includes('busuk')) {
    return 'Tips biar bahan belanjaan lebih awet: simpan beras di wadah kedap udara bersama daun salam kering agar bebas kutu, lap telur kering tanpa dicuci sebelum masuk kulkas, dan bungkus sayuran dengan tisu dapur kering agar tidak cepat layu.';
  }

  // 3. Cara atur uang saku / gaji / keuangan umum
  if (q.includes('uang saku') || q.includes('gaji') || q.includes('nabung') || q.includes('keuangan') || q.includes('50')) {
    return 'Cara simpel atur uang saku atau gaji: pakai pola 50% kebutuhan pokok & makan, 30% keperluan fleksibel, dan 20% tabungan. Di PASARIN, kamu bisa pecah jatah makan ke periode Mingguan di menu Atur Budget lalu pantau progresnya di Laporan Hemat.';
  }

  // 4. Pertanyaan seputar PASARIN Plus / Premium / JSM / promo waktu belanja
  if (q.includes('plus') || q.includes('premium') || q.includes('jsm') || q.includes('waktu belanja') || q.includes('kemasan') || q.includes('substitusi')) {
    return 'PASARIN Plus membuka 2 fitur unggulan: Rekomendasi Waktu Belanja (memisahkan barang beli hari ini vs tunda ke promo JSM akhir pekan) dan Saran Hemat Tambahan di Smart Optimizer (Ganti Kemasan lebih irit & Auto-Substitusi sesuai kategori aktif). Kamu bisa uji coba gratis lewat tombol Upgrade Plus di pojok kanan atas.';
  }

  // 5. Pertanyaan soal Mitra Toko
  if (q.includes('mitra') || q.includes('pemilik toko') || q.includes('warung') || q.includes('jualan')) {
    return 'Pemilik toko atau warung bisa bergabung lewat Portal Mitra Toko (pilih tab Mitra Toko saat Masuk/Daftar). Di sana mitra bisa mengelola katalog produk, memperbarui harga, dan memantau riwayat harga.';
  }

  // 6. Pertanyaan pinjaman / kredit
  if (q.includes('pinjam') || q.includes('kredit') || q.includes('paylater') || q.includes('cicil')) {
    return 'PASARIN bukan aplikasi pinjaman, kredit, atau paylater. Fokus utama PASARIN adalah membantu kamu merencanakan budget belanja, membandingkan harga dan stok antar-toko, serta menghemat pengeluaran harian.';
  }

  // 7. Cara pakai / alur PASARIN
  if (q.includes('cara pakai') || q.includes('alur') || q.includes('mulai dari mana') || q.includes('fitur')) {
    return 'Alur belanja di PASARIN dibuat berurutan dalam 5 langkah: 1) Atur Budget & pilih barang per kategori, 2) Pilih strategi di Smart Optimizer, 3) Cek harga, stok & jadwal promo toko di Banding Harga, 4) Ceklis barang yang dibeli di Daftar Belanja, 5) Transaksi otomatis masuk Riwayat Belanja & Laporan Hemat.';
  }

  // 8. Budget / sisa anggaran
  if (q.includes('budget') || q.includes('anggaran') || q.includes('sisa')) {
    if (!bestStrategy) return `Budget kamu ${formatRupiah(budget.totalBudget)} (${budget.period} - ${budget.category}). Pilih barang dulu di Atur Budget supaya aku bisa hitung sisa anggarannya.`;
    const sisa = bestStrategy.remainingBudget;
    if (sisa < 0) {
      return `Budget kamu ${formatRupiah(budget.totalBudget)}, sementara estimasi belanja ${formatRupiah(bestStrategy.grandTotal)} (lebih ${formatRupiah(Math.abs(sisa))}). Coba pakai Strategi Sesuai Prioritas atau Saran Hemat Tambahan di Smart Optimizer.`;
    }
    return `Budget kamu ${formatRupiah(budget.totalBudget)} (${budget.period}) dengan estimasi belanja terbaik ${formatRupiah(bestStrategy.grandTotal)}. Sisa aman ${formatRupiah(sisa)}.`;
  }

  // 9. Toko & stok
  if (q.includes('toko') || q.includes('rekomend') || q.includes('murah') || q.includes('stok')) {
    if (!bestStrategy) return 'Belum ada rekomendasi toko karena daftar belanja masih kosong. Tambahkan barang di Atur Budget dulu, lalu cek ketersediaan stok lintas toko di Banding Harga.';
    const stores = bestStrategy.storesUsed.map((s) => s.shortName).join(' & ');
    return `Rekomendasi paling hemat saat ini: belanja di ${stores} dengan total ${formatRupiah(bestStrategy.grandTotal)} (termasuk ongkos jalan). Kamu juga bisa mencentang barang di Banding Harga untuk menyaring toko yang stoknya lengkap.`;
  }

  // 10. Daftar belanja
  if (q.includes('daftar') || q.includes('barang') || q.includes('belanja')) {
    if (items.length === 0) return 'Daftar belanja kamu saat ini kosong dan siap untuk rencana baru. Mulai dari menu Atur Budget untuk memilih kategori dan barang kebutuhan.';
    return `Saat ini ada ${items.length} barang di daftar (${unchecked} belum diceklis). Setelah semua barang diceklis, transaksi otomatis masuk ke Riwayat Belanja dan daftar langsung bersih lagi.`;
  }

  // 11. Tips hemat umum
  if (q.includes('hemat') || q.includes('tips') || q.includes('saran')) {
    return 'Tips belanja hemat: bandingkan harga per satuan (Rp/kg atau Rp/L) di Banding Harga, perhitungkan ongkos jalan di Smart Optimizer, dan tunda barang non-mendesak seperti minyak atau sabun ke jadwal promo JSM akhir pekan.';
  }

  // 12. Sapaan / terima kasih
  if (q.includes('terima kasih') || q.includes('makasih') || q.includes('thanks')) {
    return 'Sama-sama! Kalau ada yang ingin ditanyakan lagi soal tips hemat, ide menu, atau rencana belanjamu di PASARIN, tinggal chat saja ya.';
  }
  if (q.includes('halo') || q.includes('hai') || q.includes('hi') || q.includes('pagi') || q.includes('siang') || q.includes('sore') || q.includes('malam')) {
    return 'Halo! Aku PASARIN Assistant. Kamu bisa tanya hal umum seperti ide menu hemat, tips simpan bahan makanan, cara atur uang saku, atau cek status budget dan rekomendasi toko di PASARIN.';
  }

  return 'Pertanyaan menarik! Saat ini aku sedang dalam mode jawaban cepat lokal, tapi aku tetap bisa bantu soal ide menu hemat, tips menyimpan bahan makanan, cara atur uang saku, cek sisa budget, rekomendasi toko dan stok, hingga fitur PASARIN Plus. Coba ketik topik yang ingin kamu bahas ya.';
}

export function ChatBot({
  userName,
  budget,
  currentSpent,
  bestStrategy,
  items,
  externalPrompt,
  onConsumeExternalPrompt,
}: ChatBotProps) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'm1',
      role: 'assistant',
      text: 'Halo! Aku PASARIN Assistant. Kamu bisa tanya hal umum (seperti ide menu hemat, tips simpan bahan, atau atur uang saku) maupun cek budget, stok toko, dan strategi belanjamu di sini.',
    },
  ]);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const quickPrompts = useMemo(
    () => [
      'Apakah budgetku aman?',
      'Ide menu hemat hari ini',
      'Tips atur uang saku',
      'Apa kelebihan PASARIN Plus?',
    ],
    []
  );

  useEffect(() => {
    if (!open) return;
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, isThinking, open]);

  useEffect(() => {
    if (!externalPrompt) return;
    setOpen(true);
    if (externalPrompt.text.trim()) {
      void send(externalPrompt.text);
    }
    onConsumeExternalPrompt?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [externalPrompt]);

  const send = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isThinking) return;

    const userMsg: ChatMessage = { id: `u-${Date.now()}`, role: 'user', text: trimmed };
    const history = [...messages, userMsg];

    setMessages(history);
    setInput('');
    setIsThinking(true);

    try {
      const replyText = await requestAiReply(history, {
        userName,
        budget,
        currentSpent,
        bestStrategy,
        items,
      });
      setMessages((prev) => [...prev, { id: `a-${Date.now()}`, role: 'assistant', text: replyText }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: buildOfflineReply(trimmed, budget, bestStrategy, items),
        },
      ]);
    } finally {
      setIsThinking(false);
    }
  };

  return (
    <div className="fixed bottom-20 right-4 z-40 md:bottom-6">
      {open && (
        <div className="mb-3 w-[min(92vw,360px)] overflow-hidden rounded-2xl border border-[#DCEEEB] bg-white shadow-[0_16px_44px_rgba(24,59,86,0.16)] fade-slide-up">
          <div className="brand-gradient flex items-center justify-between gap-2 px-4 py-3 text-white">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/15">
                <Bot className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm font-extrabold leading-tight">PASARIN Assistant</p>
                <p className="text-[11px] text-[#C9E9E6]">Chatbot AI belanja hemat</p>
              </div>
            </div>
            <button type="button" onClick={() => setOpen(false)} aria-label="Tutup chatbot" className="rounded-lg p-1.5 hover:bg-white/10">
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div
            ref={scrollRef}
            aria-live="polite"
            className="max-h-72 space-y-2 overflow-y-auto bg-[#F4FAF9] p-3"
          >
            {messages.map((m) => (
              <div
                key={m.id}
                className={`max-w-[88%] whitespace-pre-line rounded-2xl px-3 py-2 text-xs leading-relaxed ${
                  m.role === 'user'
                    ? 'ml-auto rounded-br-md bg-[#087E83] text-white'
                    : 'rounded-bl-md border border-[#DCEEEB] bg-white text-[#183B56]'
                }`}
              >
                {m.text}
              </div>
            ))}

            {isThinking && (
              <div className="flex w-fit items-center gap-2 rounded-2xl rounded-bl-md border border-[#DCEEEB] bg-white px-3 py-2.5 text-[11px] font-semibold text-[#526D82]">
                <span className="flex items-center gap-1" aria-hidden="true">
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#087E83] [animation-delay:-0.2s]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#087E83] [animation-delay:-0.1s]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#087E83]" />
                </span>
                AI sedang mengetik...
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-1.5 border-t border-[#DCEEEB] bg-white px-3 pb-1 pt-2">
            {quickPrompts.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => send(p)}
                disabled={isThinking}
                className="rounded-full border border-[#DCEEEB] bg-white px-2.5 py-1 text-[10px] font-semibold text-[#526D82] transition-colors hover:border-[#087E83] hover:text-[#087E83] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {p}
              </button>
            ))}
          </div>

          <form
            className="flex gap-2 bg-white p-3"
            onSubmit={(e) => {
              e.preventDefault();
              void send(input);
            }}
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={isThinking ? 'AI sedang menyiapkan jawaban...' : 'Tanya sesuatu...'}
              aria-label="Pesan ke chatbot"
              disabled={isThinking}
              className="flex-1 rounded-xl border border-[#DCEEEB] bg-[#F4FAF9] px-3 py-2 text-xs text-[#183B56] focus:border-[#087E83] focus:bg-white focus:outline-none disabled:cursor-not-allowed disabled:opacity-70"
            />
            <button
              type="submit"
              aria-label="Kirim pesan"
              disabled={isThinking || !input.trim()}
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#087E83] text-white transition-colors hover:bg-[#06666A] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? 'Tutup chatbot' : 'Buka chatbot AI'}
        className="ml-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#087E83] text-white shadow-[0_10px_24px_rgba(8,126,131,0.32)] transition-colors hover:bg-[#06666A]"
      >
        {open ? <X className="h-6 w-6" aria-hidden="true" /> : <MessageCircle className="h-6 w-6" aria-hidden="true" />}
      </button>
    </div>
  );
}
