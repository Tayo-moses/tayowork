// Vite config for the Copicart storefront demo. Wraps the storefront's own vite.config.ts (React + Tailwind)
// and adds what the demo needs: the /copicart/store/ base, an empty env folder, the in-browser API and
// the router basename. Run through build.sh, which sets COPICART_SRC to a clean export of the source.
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'
import { fileURLToPath, pathToFileURL } from 'node:url'

const HERE = fs.realpathSync(path.dirname(fileURLToPath(import.meta.url)))
if (!process.env.COPICART_SRC) throw new Error('COPICART_SRC is not set. Run demos/copicart-store/build.sh.')
const SRC = fs.realpathSync(process.env.COPICART_SRC)
const OVERLAY = path.join(HERE, 'overlay')
const OUT = path.resolve(HERE, '../../public/copicart/store')
const BASE = '/copicart/store/'

// Vite and the plugins come from the storefront's own node_modules, so versions match the source
const srcRequire = createRequire(path.join(SRC, 'package.json'))
const fromSrc = (id) => import(pathToFileURL(srcRequire.resolve(id)).href)
const vite = await fromSrc('vite')
const loaded = await vite.loadConfigFromFile(
  { command: 'build', mode: 'production', isSsrBuild: false, isPreview: false },
  path.join(SRC, 'vite.config.ts'),
  SRC,
  'warn',
  undefined,
  'runner',
)
if (!loaded) throw new Error('Could not load the storefront vite.config.ts')

const inside = (dir, file) => file === dir || file.startsWith(dir + path.sep)
const cleanId = (id) => id.split('?')[0]

/** Source edits made at build time only; the build fails if the source no longer matches */
const SOURCE_PATCHES = [
  {
    file: 'src/components/shop/CheckoutPage.tsx',
    // The Paystack hand-off becomes an in-app page change back to the demo's confirmation page
    find: /window\.location\.assign\(authUrl\)/,
    replace: 'window.__demoGo(authUrl)',
  },
  {
    file: 'src/components/shop/ContactUsPage.tsx',
    // "Send by email" opens the mail app; in the demo it shows a note instead
    find: /window\.location\.href = (`mailto:[^\n]*`)/,
    replace: 'window.__demoExternal($1)',
  },
]

function copicartDemo() {
  return {
    name: 'copicart-demo',
    enforce: 'pre',
    async resolveId(source, importer) {
      if (source === 'virtual:demo-boot') return path.join(OVERLAY, 'boot.js')
      if (source.startsWith('@src/')) return path.join(SRC, 'src', source.slice(5))
      if (!importer) return null
      const from = cleanId(importer)
      // Overlay files import packages from the storefront's node_modules (one React, one axios)
      if (inside(OVERLAY, from) && /^[@a-z]/i.test(source) && !source.startsWith('virtual:')) {
        return this.resolve(source, path.join(SRC, 'src', 'main.tsx'), { skipSelf: true })
      }
      // The storefront's router import gets the base-aware wrapper
      if (source === 'react-router-dom' && inside(path.join(SRC, 'src'), from)) return path.join(OVERLAY, 'router.js')
      return null
    },
    transform(code, id) {
      const file = cleanId(id)
      if (!inside(path.join(SRC, 'src'), file) || !/\.(t|j)sx?$/.test(file)) return null
      const rel = path.relative(SRC, file).split(path.sep).join('/')
      let out = code
      if (rel === 'src/main.tsx') out = `import 'virtual:demo-boot';\n${out}`
      for (const patch of SOURCE_PATCHES) {
        if (patch.file !== rel) continue
        if (!patch.find.test(out)) this.error(`Demo patch no longer matches ${rel}: ${patch.find}`)
        out = out.replace(patch.find, patch.replace)
      }
      // Public files the source names with absolute paths ("/images/…", "/favicon.svg") live under the base
      out = out.replace(/(["'`])\/(images\/|favicon\.)/g, `$1${BASE}$2`)
      return out === code ? null : { code: out, map: null }
    },
    transformIndexHtml(html) {
      // A demo copy of the shop shouldn't be indexed as if it were copicart.com
      return html
        .replace(/<meta name="robots"[^>]*>/, '<meta name="robots" content="noindex, nofollow" />')
        .replace(/\s*<link rel="canonical"[^>]*>/, '')
    },
  }
}

export default vite.mergeConfig(loaded.config, {
  root: SRC,
  base: BASE,
  mode: 'production',
  // An empty folder: the storefront's own .env files are never read
  envDir: path.join(HERE, 'env'),
  cacheDir: path.join(SRC, '.vite-cache'),
  plugins: [copicartDemo()],
  logLevel: 'info',
  build: {
    outDir: OUT,
    emptyOutDir: true,
    sourcemap: false,
    reportCompressedSize: true,
    // The storefront ships as one chunk; that's the source's choice, not something the demo changes
    chunkSizeWarningLimit: 1000,
    rolldownOptions: {
      onwarn(warning, warn) {
        // boot.js reaches the store lazily on purpose (it must run before the store's API client exists)
        if (warning.code === 'INEFFECTIVE_DYNAMIC_IMPORT') return
        warn(warning)
      },
    },
  },
})
