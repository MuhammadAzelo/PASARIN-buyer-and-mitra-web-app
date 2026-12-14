# Panduan Deploy PASARIN

Checklist singkat sebelum aplikasi di-deploy (Netlify, Vercel, GitHub Pages, dsb).

## 1. Build

```powershell
npm run build
```

Hasil ada di folder `dist/`. Jalankan `npm run preview` untuk mengecek hasil build secara lokal.

## 2. Routing SPA (wajib)

Aplikasi memakai `react-router-dom` dengan rute `/` dan `/mitra/*`. Static hosting harus
mengarahkan semua path ke `index.html`, kalau tidak halaman mitra akan 404 saat di-refresh.

**Netlify** — buat file `public/_redirects`:

```
/*  /index.html  200
```

**Vercel** — buat file `vercel.json`:

```json
{
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
}
```

**GitHub Pages** — perlu konfigurasi 404.html / SPA fallback, atau deploy ke host yang mendukung rewrite.

## 3. Chatbot AI (penting)

Route `/api/ai/chat` di `vite.config.ts` **hanya aktif saat `npm run dev` dan `npm run preview`**.
Di hosting statis, route itu tidak ada sehingga chatbot otomatis memakai jawaban offline.

Pilih salah satu:

### Opsi A — API key di environment hosting

Isi environment variable berikut di dashboard hosting (bukan di file yang di-commit):

```
VITE_AI_API_KEY=...
VITE_AI_BASE_URL=https://openrouter.ai/api/v1   # atau provider OpenAI-compatible lain
VITE_AI_MODEL=openai/gpt-4o-mini
```

Contoh provider:

| Provider | Base URL | Contoh model |
|---|---|---|
| OpenRouter | `https://openrouter.ai/api/v1` | `openai/gpt-4o-mini` |
| Google Gemini | `https://generativelanguage.googleapis.com/v1beta/openai` | `gemini-2.0-flash` |
| Groq | `https://api.groq.com/openai/v1` | `llama-3.3-70b-versatile` |

Catatan keamanan: variabel `VITE_*` ikut ter-bundle ke JavaScript dan bisa dibaca pengunjung.
Aman untuk prototipe/demo, tapi untuk produksi sebaiknya pakai Opsi B.

### Opsi B — Serverless function (disarankan untuk produksi)

Pindahkan pemanggilan AI ke function di hosting (Vercel/Netlify/Cloudflare Workers):

1. Function menerima pesan chat + konteks budget dari frontend.
2. Function menyimpan API key di server dan memanggil provider AI.
3. Ubah `VITE_AI_BASE_URL` mengarah ke endpoint function kamu.

Dengan cara ini key tidak terekspos dan limit per IP bisa kamu atur sendiri.

## 4. Jangan commit file secret

`.gitignore` sudah mengabaikan `.env` dan `.env.*`. Gunakan `.env.example` sebagai template.
Pastikan API key hanya ada di environment hosting.

## 5. Limit provider gratis

Mode proxy lokal memakai layanan gratis dengan batas ±1 permintaan/45 detik dan ±100 balasan/hari
per IP. Kalau demo membutuhkan respons cepat/lebih banyak, gunakan API key sendiri.
