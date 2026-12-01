import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath } from 'node:url'
import { readFile } from 'node:fs/promises'
import { join, normalize } from 'node:path'

// The Degular Display files live in the portfolio's public/fonts/degular and are referenced by absolute URL, so the
// build never copies them. In dev, serve them from there too.
const portfolioPublic = fileURLToPath(new URL('../../../public', import.meta.url))
const devFonts = (): Plugin => ({
  name: 'portfolio-fonts',
  apply: 'serve',
  configureServer(server) {
    server.middlewares.use('/fonts/', async (req, res, next) => {
      try {
        const rel = normalize(decodeURIComponent((req.url || '').split('?')[0])).replace(/^(\.\.[/\\])+/, '')
        const body = await readFile(join(portfolioPublic, 'fonts', rel))
        res.setHeader('content-type', 'font/otf')
        res.end(body)
      } catch {
        next()
      }
    })
  },
})

// Static build for tayo.work: served from /rivy/affiliates/ (public/rivy/affiliates in the portfolio repo).
export default defineConfig({
  base: '/rivy/affiliates/',
  plugins: [react(), tailwindcss(), devFonts()],
  build: {
    outDir: fileURLToPath(new URL('../../../public/rivy/affiliates', import.meta.url)),
    emptyOutDir: true,
    sourcemap: false,
    assetsInlineLimit: 4096,
    modulePreload: { polyfill: false },
  },
  server: { port: 5214 },
})
