import type { BudgetConfig, ChatMessage, ShoppingItem, StrategyResult } from '../types';
import { formatRupiah } from '../utils/format';

const PROXY_PATH = '/api/ai/chat';
const PROXY_MODEL = 'openai';
const DEFAULT_BASE_URL = 'https://openrouter.ai/api/v1';
const DEFAULT_MODEL = 'openai/gpt-4o-mini';
const TIMEOUT_MS = 45000;
const MAX_HISTORY = 10;

interface AiEndpoint {
  url: string;
  model: string;
  headers: Record<string, string>;
  useProxy: boolean;
}

/**
 * With a key in `.env`, call the OpenAI-compatible provider directly
 * (OpenRouter, Groq, Gemini compat, etc). Without a key, use the local
 * `/api/ai/chat` route from vite.config.ts (Pollinations, no key needed).
 */
function resolveEndpoint(): AiEndpoint {
  const env = import.meta.env;
  const apiKey = String(env.VITE_AI_API_KEY ?? '').trim();

  if (apiKey) {
    const baseUrl = String(env.VITE_AI_BASE_URL ?? DEFAULT_BASE_URL).trim().replace(/\/+$/, '');
    const model = String(env.VITE_AI_MODEL ?? DEFAULT_MODEL).trim() || DEFAULT_MODEL;
    return {
      url: `${baseUrl}/chat/completions`,
      model,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      useProxy: false,
    };
  }

  return {
    url: PROXY_PATH,
    model: PROXY_MODEL,
    headers: { 'Content-Type': 'application/json' },
    useProxy: true,
  };
}

export interface AiChatContext {
  userName: string;
  budget: BudgetConfig;
  currentSpent: number;
  bestStrategy: StrategyResult | null;
  items: ShoppingItem[];
}

function buildSystemPrompt(ctx: AiChatContext): string {
  const { userName, budget, currentSpent, bestStrategy, items } = ctx;
  const unchecked = items.filter((item) => !item.checked);
  const remaining = budget.totalBudget - currentSpent;

  const lines: string[] = [
    'Kamu adalah PASARIN Assistant, asisten AI yang ramah, cerdas, dan membantu dalam Bahasa Indonesia untuk pengguna website PASARIN (Budgeting & Belanja Bijak).',
    'Aturan menjawab:',
    '- Gunakan Bahasa Indonesia yang natural, ramah, dan mudah dipahami.',
    '- Jawab ringkas dan langsung ke inti (sekitar 2 sampai 5 kalimat atau poin singkat).',
    '- Gunakan teks biasa tanpa markdown berat atau tabel rumit.',
    '- Format uang selalu Rupiah tanpa desimal, contoh: Rp10.000.',
    '- Kamu BISA menjawab pertanyaan umum sehari-hari (seperti ide menu/resep masakan hemat, tips menyimpan bahan makanan agar awet, cara mengatur uang saku atau gaji bulanan, perbandingan ukuran kemasan, tips belanja pasar/minimarket, maupun pertanyaan umum ringan lainnya).',
    '- Jika pertanyaan menyangkut data pengguna atau fitur PASARIN, gunakan HANYA data dan fitur nyata yang ada di website PASARIN berikut. Jangan mengarang angka, harga toko, atau fitur yang tidak ada (PASARIN bukan aplikasi pinjaman/kredit dan bukan e-commerce pengiriman online).',
    '- Fitur nyata yang ada di website PASARIN:',
    '  1. Alur 5 Langkah: Atur Budget -> Smart Optimizer -> Banding Harga -> Daftar Belanja -> Riwayat Belanja (plus Laporan Hemat).',
    '  2. Atur Budget: periode (Harian, Mingguan, Bulanan, Sesuai Kebutuhan), nominal budget, cadangan ongkos jalan, dan 4 kategori (Sembako & Bahan Masak, Bahan Segar & Lauk, Minuman & Camilan, Perawatan & Rumah Tangga).',
    '  3. Smart Optimizer: 3 strategi (Paling Hemat, Paling Praktis, Sesuai Prioritas) dengan penanganan over-budget, plus fitur PASARIN Plus "Saran Hemat Tambahan" (Ganti Kemasan & Auto-Substitusi sesuai kategori aktif).',
    '  4. Daftar Belanja: prioritas Utama/Penting/Tambahan, ceklis otomatis mencatat ke Riwayat Belanja dan mengosongkan daftar setelah semua terceklis.',
    '  5. Banding Harga: filter pencarian toko & centang multi-barang untuk menyaring toko yang stoknya lengkap, info stok per barang, ulasan toko, dan label jadwal promo (seperti JSM Jumat-Minggu).',
    '  6. PASARIN Plus: Rekomendasi Waktu Belanja (Timing Optimizer: beli hari ini vs tunda ke promo JSM) dan Saran Hemat Tambahan.',
    '  7. Portal Mitra Toko (/mitra): bagi pemilik toko/warung untuk mengelola produk dan harga.',
    '',
    'DATA PENGGUNA SAAT INI:',
    `- Nama: ${userName}`,
    `- Budget: ${budget.totalBudget > 0 ? `${formatRupiah(budget.totalBudget)} per ${budget.period} (kategori aktif: ${budget.category})` : 'belum diatur'}`,
    `- Terpakai periode ini: ${formatRupiah(currentSpent)}`,
  ];

  if (budget.totalBudget > 0) {
    lines.push(
      remaining >= 0
        ? `- Sisa budget: ${formatRupiah(remaining)}`
        : `- Melebihi budget: ${formatRupiah(Math.abs(remaining))}`
    );
  }

  if (bestStrategy) {
    const stores = bestStrategy.storesUsed.map((store) => store.shortName).join(' & ');
    lines.push(
      `- Strategi terbaik: ${bestStrategy.title}`,
      `- Estimasi total belanja: ${formatRupiah(bestStrategy.grandTotal)} (barang ${formatRupiah(bestStrategy.itemsTotal)} + transport ${formatRupiah(bestStrategy.transportTotal)})`,
      `- Estimasi hemat: ${formatRupiah(bestStrategy.estimatedSavings)}`,
      `- Toko rekomendasi: ${stores || 'belum ada'}`,
      `- Sisa budget jika pakai strategi ini: ${formatRupiah(bestStrategy.remainingBudget)}`
    );
  } else {
    lines.push('- Belum ada strategi optimizer karena daftar belanja saat ini kosong.');
  }

  lines.push(
    `- Jumlah barang di daftar: ${items.length} (${unchecked.length} belum dibeli)`
  );

  if (items.length > 0) {
    lines.push('- Daftar barang:');
    items.slice(0, 12).forEach((item) => {
      lines.push(
        `  - ${item.name} | ${item.quantity} ${item.unitLabel} | prioritas ${item.priority} | ${item.checked ? 'sudah dibeli' : 'belum dibeli'}`
      );
    });
    if (items.length > 12) lines.push(`  - dan ${items.length - 12} barang lainnya`);
  }

  return lines.join('\n');
}

/** Sends the chat history to the AI model and returns a plain-text reply. */
export async function requestAiReply(messages: ChatMessage[], ctx: AiChatContext): Promise<string> {
  const endpoint = resolveEndpoint();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const response = await fetch(endpoint.url, {
      method: 'POST',
      headers: endpoint.headers,
      signal: controller.signal,
      body: JSON.stringify({
        model: endpoint.model,
        ...(endpoint.useProxy ? { private: true } : {}),
        messages: [
          { role: 'system', content: buildSystemPrompt(ctx) },
          ...messages.slice(-MAX_HISTORY).map((message) => ({
            role: message.role,
            content: message.text,
          })),
        ],
      }),
    });

    if (!response.ok) {
      throw new Error(`AI request failed with status ${response.status}`);
    }

    const data = await response.json();
    const content = data?.choices?.[0]?.message?.content;
    const text = typeof content === 'string' ? content.trim() : '';

    if (!text) throw new Error('AI returned an empty reply');
    return text;
  } finally {
    clearTimeout(timer);
  }
}
