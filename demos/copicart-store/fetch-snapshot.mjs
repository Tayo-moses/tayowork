#!/usr/bin/env node
// Saves a read-only snapshot of the live Copicart storefront catalogue into ./snapshot/,
// which the demo's in-browser mock API serves. Only GET requests are sent.
//
//   node demos/copicart-store/fetch-snapshot.mjs
//
// The API base is read from the live copicart.com bundle (where the storefront itself gets it),
// unless COPICART_API is set. The base URL is never written into the snapshot, because the
// snapshot is bundled into the public demo.
import { mkdir, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'

const OUT = fileURLToPath(new URL('./snapshot/', import.meta.url))
const SITE = 'https://copicart.com'
const HEADERS = { 'user-agent': 'Mozilla/5.0 (portfolio demo snapshot)', accept: 'application/json' }

async function findApiBase() {
  if (process.env.COPICART_API) return process.env.COPICART_API.replace(/\/+$/, '')
  const html = await (await fetch(SITE, { headers: HEADERS })).text()
  const scripts = [...html.matchAll(/src="([^"]+\.js)"/g)].map((m) => new URL(m[1], SITE).href)
  for (const src of scripts) {
    const js = await (await fetch(src, { headers: HEADERS })).text()
    const hit = js.match(/https:\/\/[a-z0-9.-]+\/api\/v1\/storefront/i)
    if (hit) return hit[0]
  }
  throw new Error('Could not find the storefront API in the copicart.com bundle; set COPICART_API.')
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

async function get(base, path, params = {}) {
  const url = new URL(base + path)
  for (const [k, v] of Object.entries(params)) if (v !== undefined) url.searchParams.set(k, String(v))
  for (let attempt = 1; ; attempt++) {
    const res = await fetch(url, { method: 'GET', headers: HEADERS })
    if (res.ok) return (await res.json()).data
    if (res.status === 404) return null
    if (attempt >= 4) throw new Error(`GET ${path} failed: ${res.status}`)
    await sleep(500 * attempt)
  }
}

async function pool(items, size, fn) {
  const out = new Array(items.length)
  let next = 0
  await Promise.all(
    Array.from({ length: size }, async () => {
      while (next < items.length) {
        const i = next++
        out[i] = await fn(items[i], i)
      }
    }),
  )
  return out
}

/** Every page of GET /products with these filters */
async function allProducts(base, params = {}) {
  const items = []
  for (let page = 1; page <= 50; page++) {
    const data = await get(base, '/products', { ...params, page, limit: 100 })
    const batch = data?.items ?? []
    items.push(...batch)
    if (batch.length < 100 || items.length >= Number(data?.total ?? 0)) break
  }
  return items
}

const strip = (s) => JSON.stringify(s)

async function main() {
  const base = await findApiBase()
  console.log('Fetching the live catalogue (GET only)…')

  const everything = await allProducts(base)
  // Listings without a price or a photo (half-finished in the admin) are left out unless KEEP_INCOMPLETE=1
  const complete = (p) => p.price > 0 && p.images?.length > 0
  const products = process.env.KEEP_INCOMPLETE === '1' ? everything : everything.filter(complete)
  const skipped = everything.filter((p) => !products.includes(p))
  const byId = new Map(products.map((p) => [p._id, p]))
  console.log(`  ${products.length} products${skipped.length ? ` (left out ${skipped.length} without a price or photo: ${skipped.map((p) => p.title).join(', ')})` : ''}`)

  const featured = (await allProducts(base, { featured: true })).map((p) => p._id)
  const bestDeals = (await allProducts(base, { bestDeal: true })).map((p) => p._id)
  console.log(`  ${featured.length} featured, ${bestDeals.length} best deals`)

  // Product pages and their related items. Details are kept only where they differ from the list entry.
  const details = {}
  const related = {}
  const extra = {}
  await pool(products, 4, async (p) => {
    const detail = await get(base, `/products/${encodeURIComponent(p._id)}`)
    if (detail && strip(detail) !== strip(p)) details[p._id] = detail
    const rel = (await get(base, `/products/${encodeURIComponent(p._id)}/related`, { limit: 10 })) ?? []
    related[p._id] = rel
      .filter((r) => process.env.KEEP_INCOMPLETE === '1' || complete(r))
      .map((r) => {
        if (!byId.has(r._id)) extra[r._id] = r
        return r._id
      })
  })
  console.log(`  ${Object.keys(details).length} product pages differ from the list, ${Object.keys(related).length} related lists`)

  const categories = (await get(base, '/categories')) ?? []
  const settings = (await get(base, '/settings')) ?? {}
  // Banner analytics (view/click counts and visitor IPs) stay out of the public snapshot
  const banners = ((await get(base, '/banners')) ?? []).map(({ viewIPs, clickIPs, stats, ...b }) => b)

  const brands = { '': (await get(base, '/products/brands')) ?? [] }
  const tags = { '': (await get(base, '/products/tags')) ?? [] }
  for (const c of categories) {
    brands[c.name] = (await get(base, '/products/brands', { category: c.name })) ?? []
    tags[c.name] = (await get(base, '/products/tags', { category: c.name })) ?? []
  }

  await mkdir(OUT, { recursive: true })
  const files = {
    'products.json': products,
    'details.json': details,
    'related.json': related,
    'extra-products.json': extra,
    'flags.json': { featured, bestDeals },
    'categories.json': categories,
    'settings.json': settings,
    'banners.json': banners,
    'brands.json': brands,
    'tags.json': tags,
    'meta.json': {
      fetchedAt: new Date().toISOString(),
      products: products.length,
      leftOut: skipped.map((p) => ({ id: p._id, title: p.title, reason: 'no price or photo' })),
      categories: categories.length,
      banners: banners.length,
    },
  }
  for (const [name, data] of Object.entries(files)) {
    await writeFile(join(OUT, name), JSON.stringify(data, null, name === 'products.json' ? 0 : 2) + '\n')
  }
  console.log(`Saved to ${OUT}`)
}

main().catch((err) => {
  console.error(err.message || err)
  process.exit(1)
})
