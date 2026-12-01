// The storefront API, answered inside the browser. Reads come from a snapshot of the live catalogue
// (../snapshot, written by fetch-snapshot.mjs); writes (sign-in, orders, payments, requests) stay in memory.
// Nothing here makes a network request.
import { AxiosError, AxiosHeaders } from 'axios'
import { assistantReply, toAssistantProduct } from './assistant.js'

const BASE = import.meta.env.BASE_URL

/* ---- Snapshot, loaded on the first request ---- */

let loading = null
function snapshot() {
  loading ??= Promise.all([
    import('../snapshot/products.json'),
    import('../snapshot/details.json'),
    import('../snapshot/related.json'),
    import('../snapshot/extra-products.json'),
    import('../snapshot/flags.json'),
    import('../snapshot/categories.json'),
    import('../snapshot/settings.json'),
    import('../snapshot/banners.json'),
    import('../snapshot/brands.json'),
    import('../snapshot/tags.json'),
  ]).then((mods) => {
    const [products, details, related, extra, flags, categories, settings, banners, brands, tags] = mods.map((m) => m.default)
    const byId = new Map()
    for (const p of [...Object.values(extra), ...products]) byId.set(p._id, p)
    return {
      products,
      byId,
      details,
      related,
      featured: new Set(flags.featured),
      bestDeals: new Set(flags.bestDeals),
      categories,
      settings,
      banners,
      brands,
      tags,
    }
  })
  return loading
}

/* ---- Local state (memory only: a reload starts fresh) ---- */

const orders = new Map()
const users = new Map()

const randomCode = (length, chars = 'ABCDEF0123456789') =>
  Array.from({ length }, () => chars[Math.floor(Math.random() * chars.length)]).join('')

/* ---- Helpers ---- */

const lower = (v) => String(v ?? '').trim().toLowerCase()
const truthy = (v) => ['true', '1', 'yes'].includes(lower(v))
const like = (value, needle) => lower(value).includes(lower(needle))
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

class HttpError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}

const ok = (data, message = 'OK', status = 200) => ({ status, body: { success: true, message, data, meta: null } })

function findProduct(snap, idOrProductId) {
  const id = decodeURIComponent(idOrProductId)
  const p = snap.byId.get(id) ?? snap.products.find((x) => x.productId === id)
  if (!p) throw new HttpError(404, 'Product not found')
  return snap.details[p._id] ?? p
}

/** The storefront API's product filters (GET /products and /products/search) */
function filterProducts(snap, q) {
  let list = snap.products
  const search = q.get('q')
  if (search) {
    list = list.filter((p) => [p.title, p.productId, p.brand?.name, p.category?.name].some((f) => like(f, search)))
  }
  const category = q.get('category')
  if (category) list = list.filter((p) => lower(p.category?.name) === lower(category))
  const subcategory = q.get('subcategory')
  if (subcategory) list = list.filter((p) => lower(p.subcategory?.name) === lower(subcategory))
  const brands = q.get('brands')
  const brand = q.get('brand')
  if (brands) {
    const names = brands.split(',').map((b) => b.trim())
    list = list.filter((p) => names.includes(p.brand?.name))
  } else if (brand) {
    list = list.filter((p) => lower(p.brand?.name) === lower(brand))
  }
  const tags = q.get('tags')
  if (tags) {
    const wanted = tags.split(',').map((t) => t.trim()).filter(Boolean)
    list = list.filter((p) => wanted.some((t) => (p.tags ?? []).some((pt) => like(pt, t))))
  }
  if (truthy(q.get('featured'))) list = list.filter((p) => snap.featured.has(p._id))
  if (truthy(q.get('bestDeal'))) list = list.filter((p) => snap.bestDeals.has(p._id))
  const min = Number(q.get('minPrice'))
  const max = Number(q.get('maxPrice'))
  if (q.get('minPrice') && Number.isFinite(min)) list = list.filter((p) => p.price >= min)
  if (q.get('maxPrice') && Number.isFinite(max)) list = list.filter((p) => p.price <= max)
  const store = q.get('store')
  if (store) {
    list = list.filter((p) => {
      const id = p.store?.id ?? p.store?._id
      return store === 'copicart' ? !id : id === store
    })
  }
  return list
}

/** Brands or tags for a category: the snapshot's list, or worked out from the products */
function facet(snap, kind, category) {
  const saved = snap[kind]
  const key = Object.keys(saved).find((k) => lower(k) === lower(category ?? ''))
  if (key !== undefined) return saved[key]
  const inCategory = snap.products.filter((p) => !category || lower(p.category?.name) === lower(category))
  if (kind === 'brands') return [...new Set(inCategory.map((p) => p.brand?.name).filter(Boolean))].sort()
  const counts = new Map()
  for (const p of inCategory) for (const t of p.tags ?? []) counts.set(t, (counts.get(t) ?? 0) + 1)
  return [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([t]) => t)
}

function trackingView(order) {
  return {
    order,
    deliveries: order.deliveries,
    timeline: [
      { status: 'Order Placed', at: order.createdAt },
      { status: order.status, at: order.updatedAt },
    ],
  }
}

function publicUser({ email, name, firstName, lastName }) {
  const local = String(email || 'customer').split('@')[0]
  const fallback = local.replace(/[._-]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
  const full = (name || [firstName, lastName].filter(Boolean).join(' ') || fallback).trim()
  const [first, ...rest] = full.split(' ')
  return {
    id: `demo-${randomCode(8).toLowerCase()}`,
    name: full,
    firstName: first,
    lastName: rest.join(' '),
    email,
    role: 'customer',
    isActive: true,
    isVerified: true,
    createdAt: new Date().toISOString(),
  }
}

/* ---- Routes ---- */

async function route(method, path, q, body) {
  const snap = await snapshot()
  let m

  // Payments are mounted beside the storefront API, not under it
  if (method === 'POST' && path === '/payments/paystack/initialize') {
    const orderId = body?.metadata?.orderId || ''
    const reference = `DEMO-${randomCode(10)}`
    const order = orders.get(orderId)
    if (order) order.paymentReference = reference
    // Straight back to the demo's own confirmation page: no payment page is ever opened
    const back = new URL(`${BASE}order-success`, window.location.origin)
    back.searchParams.set('trxref', reference)
    back.searchParams.set('reference', reference)
    return ok({ authorization_url: back.href, access_code: reference.toLowerCase(), reference }, 'Authorization URL created')
  }

  if (!path.startsWith('/storefront')) throw new HttpError(404, 'Not found')
  path = path.slice('/storefront'.length) || '/'

  if (method === 'GET') {
    if (path === '/products') {
      const page = Math.max(1, Number(q.get('page') || 1))
      const limit = Math.min(100, Math.max(1, Number(q.get('limit') || 24)))
      const all = filterProducts(snap, q)
      const items = all.slice((page - 1) * limit, page * limit).map((p) => snap.details[p._id] ?? p)
      return ok({ items, page, limit, total: all.length }, 'Storefront products fetched successfully')
    }
    if (path === '/products/search') {
      if (!q.get('q')) throw new HttpError(400, 'q query param is required')
      return ok(filterProducts(snap, q).slice(0, 50), 'Storefront product search fetched successfully')
    }
    if (path === '/products/brands') return ok(facet(snap, 'brands', q.get('category')), 'Brands fetched successfully')
    if (path === '/products/tags') return ok(facet(snap, 'tags', q.get('category')), 'Tags fetched successfully')
    if ((m = path.match(/^\/products\/([^/]+)\/related$/))) {
      const product = findProduct(snap, m[1])
      const limit = Math.min(20, Math.max(1, Number(q.get('limit') || 8)))
      const ids = snap.related[product._id] ?? []
      const items = ids.map((id) => snap.byId.get(id)).filter(Boolean).slice(0, limit)
      return ok(items, 'Storefront related products fetched successfully')
    }
    if ((m = path.match(/^\/products\/([^/]+)$/))) return ok(findProduct(snap, m[1]), 'Storefront product fetched successfully')
    if (path === '/categories') return ok(snap.categories, 'Storefront categories fetched successfully')
    if (path === '/settings') return ok(snap.settings, 'Storefront settings fetched successfully')
    if (path === '/banners') {
      const position = q.get('position')
      return ok(position ? snap.banners.filter((b) => b.position === position) : snap.banners, 'Banners fetched successfully')
    }
    if ((m = path.match(/^\/orders\/([^/]+)$/))) {
      const order = orders.get(decodeURIComponent(m[1]).toUpperCase())
      if (!order) throw new HttpError(404, 'Order not found')
      return ok(order, 'Order fetched successfully')
    }
  }

  if (method === 'POST') {
    if ((m = path.match(/^\/banners\/[^/]+\/(view|click)$/))) return ok(null, 'Recorded')

    if (path === '/auth/login') {
      if (!body?.email) throw new HttpError(400, 'email is required')
      if (!body?.password) throw new HttpError(400, 'password is required')
      const user = users.get(lower(body.email)) ?? publicUser({ email: body.email })
      users.set(lower(body.email), user)
      return ok({ user, token: `demo.${randomCode(24)}` }, 'Login successful')
    }
    if (path === '/auth/register') {
      if (!body?.email) throw new HttpError(400, 'email is required')
      if (!body?.password) throw new HttpError(400, 'password is required')
      const user = publicUser(body)
      users.set(lower(body.email), user)
      return ok({ user, token: `demo.${randomCode(24)}` }, 'Account created successfully', 201)
    }
    if (path === '/auth/forgot-password') return ok({ email: body?.email }, 'Password reset email sent')
    if (path === '/auth/send-verification') return ok({ email: body?.email }, 'Verification email sent')
    if (path === '/auth/reset-password' || path === '/auth/verify-email') {
      return ok(publicUser({ email: body?.email || 'customer@example.com' }), 'Done')
    }

    if (path === '/orders/checkout') {
      if (!body?.customerName) throw new HttpError(400, 'customerName is required')
      if (!body?.email) throw new HttpError(400, 'email is required')
      const now = new Date().toISOString()
      const orderId = `ORD-${randomCode(8)}`
      const items = Array.isArray(body.items) ? body.items : []
      const order = {
        _id: orderId,
        id: orderId,
        orderId,
        customerName: body.customerName,
        email: body.email,
        phonenumber: body.phonenumber || '',
        items,
        quantity: items.reduce((n, i) => n + Number(i.quantity || 1), 0),
        total: Number(body.total || 0),
        shippingFee: Number(body.shippingFee || 0),
        status: 'Pending',
        paymentMethod: body.paymentMethod,
        deliveryAddress: { address: body.deliveryAddress || '' },
        shippingAddress: { address: body.shippingAddress || body.deliveryAddress || '' },
        note: body.note,
        deliverySpeed: body.deliverySpeed,
        estimatedDelivery: body.estimatedDelivery,
        // The code the customer gives the Pilot at the door
        deliveries: [{ orderNumber: `${orderId}-1`, status: 'Pending', deliveryCode: randomCode(4, '0123456789') }],
        createdAt: now,
        updatedAt: now,
      }
      orders.set(orderId, order)
      return ok({ order, customer: { customerName: order.customerName, email: order.email } }, 'Checkout order created successfully', 201)
    }
    if (path === '/orders/track') {
      if (!body?.orderId) throw new HttpError(400, 'orderId is required')
      if (!body?.email) throw new HttpError(400, 'email is required')
      const order = orders.get(String(body.orderId).trim().toUpperCase())
      if (!order) throw new HttpError(404, 'Order not found')
      if (lower(order.email) !== lower(body.email)) throw new HttpError(403, 'Billing email does not match this order')
      return ok(trackingView(order), 'Order tracking fetched successfully')
    }

    if (path === '/requests') {
      if (!body?.itemDescription) throw new HttpError(400, 'Tell us what you’re looking for.')
      return ok({ reference: `REQ-${randomCode(6)}` }, 'Request received', 201)
    }
    if (path === '/assistant/chat') {
      return ok(assistantReply(snap, body ?? {}, toAssistantProduct), 'OK')
    }
    if (path === '/contact') return ok(null, 'Support message sent successfully')
  }

  throw new HttpError(404, 'This isn’t available in the demo')
}

/* ---- axios adapter ---- */

function parseBody(data) {
  if (data == null || data === '') return undefined
  if (typeof data === 'string') {
    try {
      return JSON.parse(data)
    } catch {
      return undefined
    }
  }
  return data
}

export async function mockAdapter(config) {
  const method = String(config.method || 'get').toUpperCase()
  // Resolve against a placeholder origin: only the path and query matter here
  const full = new URL(
    (config.baseURL ? config.baseURL.replace(/\/+$/, '') + '/' + String(config.url || '').replace(/^\/+/, '') : config.url) || '/',
    'https://demo.invalid',
  )
  const q = new URLSearchParams(full.search)
  for (const [k, v] of Object.entries(config.params || {})) {
    if (v === undefined || v === null) continue
    q.set(k, Array.isArray(v) ? v.join(',') : String(v))
  }
  const path = full.pathname.replace(/^.*?\/api\/v1(?=\/)/, '').replace(/\/+$/, '') || '/'

  await sleep(method === 'GET' ? 120 : 450)

  let result
  try {
    result = await route(method, path, q, parseBody(config.data))
  } catch (err) {
    const status = err instanceof HttpError ? err.status : 500
    if (!(err instanceof HttpError)) console.error('[demo api]', err)
    result = { status, body: { success: false, message: err.message || 'Something went wrong', data: null } }
  }

  const response = {
    data: JSON.parse(JSON.stringify(result.body)),
    status: result.status,
    statusText: result.status < 400 ? 'OK' : 'Error',
    headers: new AxiosHeaders({ 'content-type': 'application/json' }),
    config,
    request: { responseURL: full.href },
  }
  if (result.status >= 400) {
    throw new AxiosError(
      result.body.message,
      result.status >= 500 ? AxiosError.ERR_BAD_RESPONSE : AxiosError.ERR_BAD_REQUEST,
      config,
      response.request,
      response,
    )
  }
  return response
}
