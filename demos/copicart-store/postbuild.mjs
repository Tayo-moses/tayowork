#!/usr/bin/env node
// After the Vite build: drop public files the demo never uses, check nothing secret-looking or any
// real API host made it into the output, and write a small build note.
//   node postbuild.mjs <source commit>
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const OUT = path.resolve(HERE, '../../public/copicart/store')
const commit = process.argv[2] || 'unknown'

const walk = (dir) =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]))
const rel = (f) => path.relative(OUT, f).split(path.sep).join('/')

// 1. Public files the storefront doesn't reference (unused images, README notes, robots/sitemap for copicart.com)
const code = walk(OUT)
  .filter((f) => /\.(js|css|html)$/.test(f))
  .map((f) => fs.readFileSync(f, 'utf8'))
  .join('\n')
let removed = 0
for (const f of walk(OUT)) {
  const r = rel(f)
  if (r.startsWith('assets/') || r === 'index.html') continue
  const name = path.basename(f)
  const stem = name.replace(/\.[^.]+$/, '')
  // Icons are also picked by name at runtime (`/images/icons/${name}.svg`), so the bare name counts too
  const used = code.includes(name) || (r.startsWith('images/icons/') && ['"', "'", '`'].some((q) => code.includes(`${q}${stem}${q}`)))
  if (/^(robots\.txt|sitemap\.xml)$/.test(r) || name === 'README.md' || !used) {
    fs.rmSync(f)
    removed++
  }
}
// Empty folders left behind
for (const d of fs.readdirSync(OUT, { recursive: true, withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => path.join(e.parentPath ?? e.path, e.name)).sort((a, b) => b.length - a.length)) {
  if (fs.readdirSync(d).length === 0) fs.rmdirSync(d)
}

// 2. Leak check
const PATTERNS = [
  [/pk_live_[A-Za-z0-9]+/, 'Paystack/Stripe live public key'],
  [/sk_live_[A-Za-z0-9]+/, 'live secret key'],
  [/pk_test_[A-Za-z0-9]+/, 'test public key'],
  [/sk_test_[A-Za-z0-9]+/, 'test secret key'],
  [/AIza[0-9A-Za-z_-]{30,}/, 'Google API key'],
  [/OPENAI/i, 'OpenAI reference'],
  [/sk-[A-Za-z0-9_-]{20,}/, 'OpenAI-style key'],
  [/sk-ant-[A-Za-z0-9_-]+/, 'Anthropic key'],
  [/Bearer\s+[A-Za-z0-9._~+/-]{16,}/, 'Bearer token'],
  [/eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\./, 'JWT'],
  [/copicart-backend/i, 'real API host'],
  [/vercel\.app/i, 'Vercel host'],
  [/localhost:5000/, 'local API fallback'],
  [/JWT_SECRET|PAYSTACK_SECRET|DATABASE_URL|postgres(ql)?:\/\//i, 'server secret name'],
]
const problems = []
for (const f of walk(OUT)) {
  if (!/\.(js|css|html|json|txt|svg|map)$/.test(f)) continue
  const text = fs.readFileSync(f, 'utf8')
  for (const [re, label] of PATTERNS) {
    const m = text.match(re)
    if (m) problems.push(`${rel(f)}: ${label} (${m[0].slice(0, 24)}…)`)
  }
  if (f.endsWith('.map')) problems.push(`${rel(f)}: source map in output`)
}
if (problems.length) {
  console.error('\nLeak check FAILED:\n  ' + problems.join('\n  '))
  process.exit(1)
}

// 3. Size
const files = walk(OUT)
const bytes = files.reduce((n, f) => n + fs.statSync(f).size, 0)
console.log(`\nRemoved ${removed} unused public files. Leak check passed.`)
console.log(`Output: ${files.length} files, ${(bytes / 1024 / 1024).toFixed(2)} MB in public/copicart/store (source ${commit.slice(0, 7)})`)
