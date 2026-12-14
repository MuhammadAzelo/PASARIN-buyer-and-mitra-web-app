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
    'Kamu adalah PASARIN Assistant, asisten AI belanja hemat berbahasa Indonesia.',
    'Aturan menjawab:',
    '- Selalu pakai Bahasa Indonesia yang ramah dan santai.',
    '- Jawab ringkas: maksimal 4 kalimat atau 4 poin pendek.',
    '- Jangan pakai markdown, tabel, atau simbol aneh. Teks biasa saja.',
    '- Format uang selalu Rupiah tanpa desimal, contoh: Rp10.000.',
    '- Gunakan HANYA data pengguna di bawah. Jangan mengarang angka, toko, atau harga.',
    '- Jika data belum tersedia, bilang belum ada dan sarankan langkah praktis berikutnya.',
    '- Jika relevan, sebut halaman tujuan: Atur Budget, Daftar Belanja, Smart Optimizer, Banding Harga, Riwayat Belanja, atau Savings Tracker.',
    '- Jangan pernah membahas topik di luar belanja, budget, hemat, atau fitur PASARIN.',
    '',
    'DATA PENGGUNA:',
    `- Nama: ${userName}`,
    `- Budget: ${budget.totalBudget > 0 ? `${formatRupiah(budget.totalBudget)} per ${budget.period} (${budget.category})` : 'belum diatur'}`,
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
    lines.push('- Belum ada strategi optimizer karena daftar belanja masih kosong.');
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
