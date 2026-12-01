// Vite config for the Copicart Business demo on tayo.work. Run it through build.sh, not directly.
//
// It builds the vendor portal straight from its own source (COPICART_VENDOR_SRC) and changes it only on the way
// through the bundler, never on disk:
//  - sample data only: NO_API is forced on, the live API module is swapped for the sample one, and nothing can
//    switch the portal to 'live'
//  - the router, imported assets and public files all live under /copicart/business/
//  - what the portal would keep in localStorage is kept in memory, so every load starts fresh
//  - boot.ts opens the demo store before the app starts
// Every change checks that the code it expects is still there and stops the build if it isn't, so a change in
// the portal can never quietly produce a demo that talks to a real backend.
import { createRequire } from 'node:module'
import { readdirSync, statSync } from 'node:fs'
import { dirname, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const DEMO = dirname(fileURLToPath(import.meta.url))
const SRC = process.env.COPICART_VENDOR_SRC
if (!SRC) throw new Error('COPICART_VENDOR_SRC is not set. Run demos/copicart-business/build.sh instead of calling vite directly.')
const OUT = process.env.DEMO_OUT_DIR || resolve(DEMO, '../../public/copicart/business')
const BASE = '/copicart/business/'

// The bundler plugins come from the portal's own node_modules, so they match the Vite that runs the build
const fromSrc = createRequire(join(SRC, 'package.json'))
const load = async (name) => (await import(pathToFileURL(fromSrc.resolve(name)).href)).default
const react = await load('@vitejs/plugin-react')
const tailwindcss = await load('@tailwindcss/vite')

const BOOT_ID = '/@copicart-business-demo/boot.ts'
const STORAGE_ID = 'virtual:copicart-business-storage'
const at = (rel) => join(SRC, ...rel.split('/'))
const LIVE = at('src/services/live.ts')

/** Files in the portal's public folder, as the absolute paths its code uses ("/favicon.svg") */
const publicFiles = (() => {
  const root = at('public')
  const walk = (dir) =>
    readdirSync(dir).flatMap((name) => {
      const full = join(dir, name)
      return statSync(full).isDirectory() ? walk(full) : ['/' + relative(root, full).split(sep).join('/')]
    })
  try {
    return walk(root)
  } catch {
    return []
  }
})()

/** Replaces `find` with `replace` and fails the build if `find` isn't in the file */
function must(code, file, find, replace) {
  const hit = typeof find === 'string' ? code.includes(find) : find.test(code)
  if (!hit) throw new Error(`[copicart-business demo] ${file} no longer contains ${find}. Update demos/copicart-business/vite.config.mjs.`)
  return typeof find === 'string' ? code.split(find).join(replace) : code.replace(find, replace)
}

const useMemoryStorage = (code, file) => {
  const next = must(code, file, /\blocalStorage\b/g, '__demoStorage')
  return `import __demoStorage from ${JSON.stringify(STORAGE_ID)};\n${next}`
}

/** Per-file changes, keyed by path inside the portal */
const PATCHES = {
  'src/services/session.ts': (code, f) => {
    code = must(code, f, /export const NO_API = [^\n]+/, 'export const NO_API = true // tayo.work demo: sample data only')
    code = must(code, f, "return m === 'live' || m === 'demo' ? m : null", "return m === 'demo' ? m : null")
    return useMemoryStorage(code, f)
  },
  'src/services/api.ts': (code, f) =>
    must(code, f, 'const switchTo = (mode: Mode) => {', "const switchTo = (mode: Mode) => {\n  if (mode === 'live') mode = 'demo' // tayo.work demo: never the live API"),
  'src/services/mock/server.ts': useMemoryStorage,
  'src/App.tsx': (code, f) =>
    must(code, f, 'const router = createBrowserRouter(', `const router = ((routes) => createBrowserRouter(routes, { basename: ${JSON.stringify(BASE.replace(/\/$/, ''))} }))(`),
}

/** The live API module, replaced whole: there is no Copicart API in the demo, every call goes to the sample store */
const LIVE_STUB = `// tayo.work demo: there is no live Copicart API here. Anything that reaches for it gets the sample store.
import { sampleApi } from './mock/server'
export const API_URL = ''
export const liveApi = sampleApi
`

function copicartBusinessDemo() {
  const applied = new Set()
  let liveStubbed = false
  return {
    name: 'copicart-business-demo',
    enforce: 'pre',

    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        html = must(html, 'index.html', '<script type="module" src="/src/main.tsx"></script>', `<script type="module" src="${BOOT_ID}"></script>`)
        // Shown for the moment it takes to open the demo store, then React replaces it
        return must(
          html,
          'index.html',
          '<div id="root"></div>',
          '<div id="root"><div style="display:grid;min-height:100dvh;place-items:center"><img src="/favicon.svg" alt="" width="32" height="32" style="opacity:.6" /></div></div>',
        )
      },
    },

    resolveId(id) {
      if (id === BOOT_ID) return join(DEMO, 'boot.ts')
      if (id === STORAGE_ID) return join(DEMO, 'memory-storage.ts')
      return null
    },

    load(id) {
      if (id.split('?')[0] === LIVE) {
        liveStubbed = true
        return LIVE_STUB
      }
      return null
    },

    transform(code, id) {
      const file = id.split('?')[0]
      if (!file.startsWith(at('src') + sep) || !/\.(m?[jt]sx?)$/.test(file)) return null
      const rel = relative(SRC, file).split(sep).join('/')
      let next = code
      if (PATCHES[rel]) {
        next = PATCHES[rel](next, rel)
        applied.add(rel)
      }
      // Public files the code names with absolute paths ("/favicon.svg") move under the base
      for (const p of publicFiles) {
        for (const q of ['"', "'", '`']) next = next.split(q + p + q).join(q + BASE.slice(0, -1) + p + q)
      }
      // Full-page navigations to absolute paths stay under the base
      next = next
        .replace(/(location\.(?:assign|replace)\(\s*)(['"`])\/(?!copicart\/business\/)/g, `$1$2${BASE}`)
        .replace(/(\blocation\.href\s*=\s*|\bwindow\.location\s*=\s*)(['"`])\/(?!copicart\/business\/)/g, `$1$2${BASE}`)
      return next === code ? null : { code: next, map: null }
    },

    buildEnd(err) {
      if (err) return
      const missing = Object.keys(PATCHES).filter((f) => !applied.has(f))
      if (missing.length) throw new Error(`[copicart-business demo] These files were never patched: ${missing.join(', ')}`)
      if (!liveStubbed) throw new Error('[copicart-business demo] src/services/live.ts was not replaced by the sample-only stub')
    },
  }
}

/** The portal's own code loads only after boot.ts has opened the demo store; preload it so both happen at once */
function preloadPortal() {
  const MAIN = at('src/main.tsx')
  return {
    name: 'copicart-business-demo-preload',
    transformIndexHtml: {
      order: 'post',
      handler(_html, ctx) {
        const chunk = Object.values(ctx.bundle ?? {}).find((c) => c.type === 'chunk' && c.facadeModuleId === MAIN)
        if (!chunk) throw new Error('[copicart-business demo] could not find the portal chunk to preload')
        const css = [...(chunk.viteMetadata?.importedCss ?? [])]
        return [
          { tag: 'link', attrs: { rel: 'modulepreload', crossorigin: true, href: BASE + chunk.fileName }, injectTo: 'head' },
          ...css.map((f) => ({ tag: 'link', attrs: { rel: 'stylesheet', crossorigin: true, href: BASE + f }, injectTo: 'head' })),
        ]
      },
    },
  }
}

export default {
  root: SRC,
  base: BASE,
  mode: 'production',
  // An empty folder: the portal's own .env files are never read
  envDir: join(DEMO, 'env'),
  clearScreen: false,
  resolve: {
    alias: [{ find: /^@copicart-vendor\//, replacement: at('src') + '/' }],
  },
  plugins: [copicartBusinessDemo(), react(), tailwindcss(), preloadPortal()],
  build: {
    outDir: OUT,
    emptyOutDir: true,
    sourcemap: false,
  },
}
