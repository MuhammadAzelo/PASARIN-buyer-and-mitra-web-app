import { defineConfig } from 'vite'
import type { ProxyOptions } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

/**
 * Same-origin AI route so the browser never talks to the AI provider directly.
 * In dev/preview this proxies the OpenAI-compatible endpoint (no key needed);
 * strip browser Origin/Referer headers because the provider rejects them
 * without a Turnstile token.
 */
const aiProxy: Record<string, ProxyOptions> = {
  '/api/ai': {
    target: 'https://text.pollinations.ai',
    changeOrigin: true,
    secure: true,
    rewrite: (path) => path.replace(/^\/api\/ai\/chat/, '/openai'),
    configure: (proxy) => {
      proxy.on('proxyReq', (proxyReq) => {
        proxyReq.removeHeader('origin')
        proxyReq.removeHeader('referer')
      })
    },
  },
}

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: { proxy: aiProxy },
  preview: { proxy: aiProxy },
})
