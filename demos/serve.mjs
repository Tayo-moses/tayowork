// Local preview of the static demos in public/, served the way Netlify serves them:
// a real file if it exists, otherwise each demo's index.html (so in-app deep links survive a reload).
// Run: node demos/serve.mjs [port]   (default 5195)
import { createServer } from 'node:http'
import { readFile, stat } from 'node:fs/promises'
import { extname, join, normalize } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../public', import.meta.url))
const port = Number(process.argv[2] || process.env.PORT || 5195)

// Keep in step with the redirects in netlify.toml
const spas = ['/leafmover/app/', '/copicart/store/', '/copicart/business/', '/energystack/app/', '/rivy/app/', '/rivy/affiliates/']

const types = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css',
  '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.webp': 'image/webp', '.avif': 'image/avif', '.gif': 'image/gif', '.ico': 'image/x-icon', '.woff2': 'font/woff2',
  '.woff': 'font/woff', '.ttf': 'font/ttf', '.otf': 'font/otf', '.mp4': 'video/mp4', '.webm': 'video/webm', '.txt': 'text/plain',
}

async function fileAt(path) {
  try {
    const s = await stat(path)
    if (s.isFile()) return path
    if (s.isDirectory()) {
      const index = join(path, 'index.html')
      if ((await stat(index)).isFile()) return index
    }
  } catch {}
  return null
}

createServer(async (req, res) => {
  const url = new URL(req.url || '/', 'http://x')
  const path = normalize(decodeURIComponent(url.pathname)).replace(/^(\.\.[/\\])+/, '')
  let file = await fileAt(join(root, path))
  if (!file) {
    const spa = spas.find((p) => (path + '/').startsWith(p))
    if (spa && !extname(path)) file = await fileAt(join(root, spa, 'index.html'))
  }
  if (!file) {
    res.writeHead(404, { 'content-type': 'text/plain' })
    return res.end('Not found')
  }
  res.writeHead(200, { 'content-type': types[extname(file)] || 'application/octet-stream', 'cache-control': 'no-store' })
  res.end(await readFile(file))
}).listen(port, () => console.log(`Demos on http://localhost:${port}`))
