import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// In dev, /api is proxied to the FastAPI container (npm run dev:stack).
// In production, Caddy routes /api to the api service, so the same relative URLs work.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    // The lazy NetworkScene chunk is mostly three.js (~245 kB gzip). It loads only on
    // desktop after first paint, so it never blocks the page; don't warn about it.
    chunkSizeWarningLimit: 1000,
  },
  server: {
    port: 5173,
    proxy: {
      '/api': { target: process.env.VITE_API_PROXY ?? 'http://localhost:8000', changeOrigin: true },
    },
  },
});
