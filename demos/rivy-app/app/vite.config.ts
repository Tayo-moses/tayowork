import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

// Degular Display lives in the portfolio's public/fonts and is referenced by absolute URL (/fonts/degular/…),
// so the build never copies it. In `vite` dev, serve that folder too.
const portfolioFonts = (): Plugin => ({
  name: 'portfolio-fonts',
  apply: 'serve',
  configureServer(server) {
    server.middlewares.use('/fonts/', async (req, res, next) => {
      try {
        const file = new URL(`../../../public/fonts/${decodeURIComponent((req.url || '').split('?')[0]).replace(/\.\.+/g, '')}`, import.meta.url)
        const body = await readFile(fileURLToPath(file))
        res.setHeader('content-type', 'font/otf')
        res.end(body)
      } catch {
        next()
      }
    })
  },
})

// Static build for tayo.work: served from /rivy/app/ (public/rivy/app in the portfolio repo).
export default defineConfig({
  base: '/rivy/app/',
  plugins: [react(), tailwindcss(), portfolioFonts()],
  build: {
    outDir: fileURLToPath(new URL('../../../public/rivy/app', import.meta.url)),
    emptyOutDir: true,
    sourcemap: false,
    assetsInlineLimit: 4096,
    modulePreload: { polyfill: false },
  },
  server: { port: 5213 },
})
