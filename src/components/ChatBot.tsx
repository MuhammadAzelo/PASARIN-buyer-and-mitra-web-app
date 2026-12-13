import { Bot, MessageCircle, Send, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { BudgetConfig, ChatMessage, ShoppingItem, StrategyResult } from '../types';
import { formatRupiah } from '../utils/format';

interface ChatBotProps {
  budget: BudgetConfig;
  bestStrategy: StrategyResult | null;
  items: ShoppingItem[];
}

function buildReply(
  input: string,
  budget: BudgetConfig,
  bestStrategy: StrategyResult | null,
  items: ShoppingItem[]
): string {
  const q = input.toLowerCase();
  const unchecked = items.filter((i) => !i.checked).length;

  if (q.includes('budget') || q.includes('anggaran') || q.includes('sisa')) {
    if (!bestStrategy) return `Budget kamu ${formatRupiah(budget.totalBudget)}. Tambahkan barang dulu supaya aku bisa hitung sisa anggaran.`;
    const sisa = bestStrategy.remainingBudget;
    if (sisa < 0) {
      return `Budget ${formatRupiah(budget.totalBudget)} tapi estimasi belanja ${formatRupiah(bestStrategy.grandTotal)}. Ini melebihi ${formatRupiah(Math.abs(sisa))}. Coba atur ulang budget atau pakai Strategi Prioritas.`;
    }
    return `Budget ${formatRupiah(budget.totalBudget)} dengan estimasi belanja terbaik ${formatRupiah(bestStrategy.grandTotal)}. Sisa aman ${formatRupiah(sisa)}.`;
  }

  if (q.includes('toko') || q.includes('rekomend') || q.includes('murah')) {
    if (!bestStrategy) return 'Belum ada rekomendasi. Isi daftar belanja lalu buka Optimizer ya.';
    const stores = bestStrategy.storesUsed.map((s) => s.shortName).join(' & ');
    return `Rekomendasi paling hemat saat ini: belanja di ${stores}. Total ${formatRupiah(bestStrategy.grandTotal)} (termasuk transport). Cek peringkat toko di halaman Banding Harga.`;
  }

  if (q.includes('daftar') || q.includes('barang') || q.includes('belanja')) {
    if (items.length === 0) return 'Daftar belanja masih kosong. Tambah barang dari menu Daftar Belanja dulu ya.';
    return `Kamu punya ${items.length} barang di daftar (${unchecked} belum diceklis). Tips: ceklis barang yang sudah dibeli supaya optimasi lebih akurat.`;
  }

  if (q.includes('hemat') || q.includes('tips') || q.includes('saran')) {
    return 'Tips hemat: pakai Strategi Paling Hemat di Optimizer, bandingkan harga per satuan (kg/L), dan aktifkan hitung ongkos transport supaya totalnya realistis.';
  }

  if (q.includes('halo') || q.includes('hai') || q.includes('hi')) {
    return `Halo! Aku asisten PASARIN. Aku bisa bantu cek budget, rekomendasi toko, dan tips belanja hemat.`;
  }

  return 'Aku bisa bantu: cek budget/sisa anggaran, rekomendasi toko termurah, ringkasan daftar belanja, atau tips hemat. Coba tanya "apakah budgetku aman?"';
}

export function ChatBot({ budget, bestStrategy, items }: ChatBotProps) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'm1',
      role: 'assistant',
      text: 'Halo! Aku asisten PASARIN. Tanyakan soal budget, toko termurah, atau tips belanja hemat.',
    },
  ]);

  const quickPrompts = useMemo(
    () => ['Apakah budgetku aman?', 'Toko mana paling hemat?', 'Kasih tips hemat'],
    []
  );

  const send = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const userMsg: ChatMessage = { id: `u-${Date.now()}`, role: 'user', text: trimmed };
    const reply: ChatMessage = {
      id: `a-${Date.now() + 1}`,
      role: 'assistant',
      text: buildReply(trimmed, budget, bestStrategy, items),
    };
    setMessages((prev) => [...prev, userMsg, reply]);
    setInput('');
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

          <div className="max-h-72 space-y-2 overflow-y-auto bg-[#F4FAF9] p-3">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`max-w-[88%] rounded-2xl px-3 py-2 text-xs leading-relaxed ${
                  m.role === 'user'
                    ? 'ml-auto rounded-br-md bg-[#087E83] text-white'
                    : 'rounded-bl-md border border-[#DCEEEB] bg-white text-[#183B56]'
                }`}
              >
                {m.text}
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-1.5 border-t border-[#DCEEEB] bg-white px-3 pb-1 pt-2">
            {quickPrompts.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => send(p)}
                className="rounded-full border border-[#DCEEEB] bg-white px-2.5 py-1 text-[10px] font-semibold text-[#526D82] hover:border-[#087E83] hover:text-[#087E83]"
              >
                {p}
              </button>
            ))}
          </div>

          <form
            className="flex gap-2 bg-white p-3"
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Tanya sesuatu..."
              aria-label="Pesan ke chatbot"
              className="flex-1 rounded-xl border border-[#DCEEEB] bg-[#F4FAF9] px-3 py-2 text-xs text-[#183B56] focus:border-[#087E83] focus:bg-white focus:outline-none"
            />
            <button type="submit" aria-label="Kirim pesan" className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#087E83] text-white hover:bg-[#06666A]">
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
