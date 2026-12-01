import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath } from 'node:url'

// Static build for tayo.work: served from /energystack/app/ (public/energystack/app in the portfolio repo).
export default defineConfig({
  base: '/energystack/app/',
  plugins: [react(), tailwindcss()],
  build: {
    outDir: fileURLToPath(new URL('../../../public/energystack/app', import.meta.url)),
    emptyOutDir: true,
    sourcemap: false,
    assetsInlineLimit: 4096,
    modulePreload: { polyfill: false },
  },
  server: { port: 5212 },
})
