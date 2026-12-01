// A simple, local stand-in for the shopping assistant: it reads the customer's message and suggests
// matching products from the snapshot. No model is called.

const STOP = new Set(
  `a an and any are at be best buy can do find for from get give have help i i'd i'm im in is it looking me my need of on or
  pick please show some something that the this to want what what's whats which with you your would like popular good
  great cheap ideas idea gift gifts under below less than over above around about budget deal deals offer offers
  sale naira ngn k`.split(/\s+/),
)

const lower = (v) => String(v ?? '').toLowerCase()
const naira = (n) => `₦${Math.round(n).toLocaleString('en-NG')}`

export function toAssistantProduct(p) {
  return {
    id: p._id,
    productId: p.productId,
    title: p.title,
    price: p.price,
    compareAtPrice: p.compareAtPrice,
    image: p.images?.[0],
    brand: p.brand?.name,
    category: p.category?.name,
    stock: p.stock,
    url: `/product/${p._id}`,
    fees: {
      deliveryFee: p.deliveryFee,
      lagosDeliveryFee: p.lagosDeliveryFee,
      ogunDeliveryFee: p.ogunDeliveryFee,
      abeokutaDeliveryFee: p.abeokutaDeliveryFee,
      oyoDeliveryFee: p.oyoDeliveryFee,
      ibadanDeliveryFee: p.ibadanDeliveryFee,
      ondoDeliveryFee: p.ondoDeliveryFee,
      osunDeliveryFee: p.osunDeliveryFee,
      ekitiDeliveryFee: p.ekitiDeliveryFee,
    },
  }
}

/** "under ₦20,000", "below 5k", "less than 15000" */
function budgetOf(text) {
  const m = lower(text).match(/(?:under|below|less than|max(?:imum)?|within|not more than)\s*(?:₦|ngn|n)?\s*([\d,.]+)\s*(k)?/)
  if (!m) return undefined
  const n = Number(m[1].replace(/,/g, '')) * (m[2] ? 1000 : 1)
  return Number.isFinite(n) && n > 0 ? n : undefined
}

function words(text) {
  return lower(text)
    .replace(/[₦,.!?'’"()]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 1 && !STOP.has(w) && !/^\d+k?$/.test(w))
    .map((w) => (w.length > 4 && w.endsWith('s') ? w.slice(0, -1) : w))
}

function score(p, terms) {
  const fields = [
    [p.title, 4],
    [p.brand?.name, 3],
    [p.subcategory?.name, 3],
    [p.category?.name, 2],
    [(p.tags ?? []).join(' '), 2],
    [p.description, 1],
  ]
  let total = 0
  for (const term of terms) {
    let best = 0
    for (const [field, weight] of fields) if (lower(field).includes(term)) best = Math.max(best, weight)
    total += best
  }
  return total
}

export function assistantReply(snap, body, toCard) {
  const messages = Array.isArray(body.messages) ? body.messages : []
  const last = [...messages].reverse().find((m) => m.role === 'user')
  const text = String(last?.content ?? '').trim()
  const t = lower(text)
  const cartItems = Number(body.context?.cartItems || 0)

  // After the request form is sent
  const ref = text.match(/request reference is ([A-Z0-9-]+)/i)
  if (ref) {
    return {
      reply: `Thank you! Your request ${ref[1]} is with our team, and someone will reach out soon to help you get it.`,
      products: [],
      actions: [],
    }
  }

  if (/\b(track|where is my order|order status|my order)\b/.test(t)) {
    return {
      reply:
        'You can follow your order on the **Track order** page. Enter the order ID from your confirmation and the email you used at checkout, and you’ll see where it is.',
      products: [],
      actions: [],
    }
  }

  if (/\b(check ?out|pay now|ready to pay)\b/.test(t)) {
    return cartItems > 0
      ? { reply: 'Taking you to checkout now.', products: [], actions: [{ type: 'go_to_checkout' }] }
      : { reply: 'Your cart is empty for now. Tell me what you need and I’ll find it for you.', products: [], actions: [] }
  }

  if (/can.?t find|cannot find|couldn.?t find|not (?:in|on) the (?:shop|site)|special request/.test(t)) {
    return {
      reply: 'No problem. Tell us what you need below, and our team will find it and get back to you.',
      products: [],
      actions: [{ type: 'request_form', itemDescription: '' }],
    }
  }

  if (/^(hi|hello|hey|good (morning|afternoon|evening))\b/.test(t) && words(text).length <= 1) {
    return {
      reply: 'Hello! What can I help you find today? You can tell me the item, a brand or your budget.',
      products: [],
      actions: [],
    }
  }

  const budget = budgetOf(text)
  const wantsDeals = /\b(deal|deals|discount|sale|offer|promo)\b/.test(t)
  const category = snap.categories.find((c) => t.includes(lower(c.name)))
  let pool = snap.products.filter((p) => p.stock > 0)
  if (category) pool = pool.filter((p) => lower(p.category?.name) === lower(category.name))
  if (budget) pool = pool.filter((p) => p.price <= budget)
  if (wantsDeals) pool = pool.filter((p) => p.compareAtPrice && p.compareAtPrice > p.price)

  const terms = words(category ? t.replace(lower(category.name), ' ') : text)
  let picks
  if (terms.length) {
    picks = pool
      .map((p) => ({ p, s: score(p, terms) }))
      .filter((x) => x.s > 0)
      .sort((a, b) => b.s - a.s || Number(snap.featured.has(b.p._id)) - Number(snap.featured.has(a.p._id)))
      .map((x) => x.p)
  }
  // No specific item named: popular picks within the category, budget or deals asked for
  if (!picks?.length && (category || budget || wantsDeals || !terms.length)) {
    picks = [...pool].sort((a, b) => Number(snap.featured.has(b._id)) - Number(snap.featured.has(a._id)))
  }
  picks = (picks ?? []).slice(0, 4)

  if (!picks.length) {
    return {
      reply: `I couldn’t find ${terms.length ? `“${text}”` : 'that'} in the shop right now. Our team can look for it for you: just fill in the short form below.`,
      products: [],
      actions: [{ type: 'request_form', itemDescription: text, budget: budget ? naira(budget) : undefined }],
    }
  }

  const cards = picks.map(toCard)

  // "Add … to my cart": add the best match
  if (/\badd\b/.test(t) && /\bcart\b/.test(t)) {
    const top = cards[0]
    return {
      reply: `Done! I’ve added **${top.title}** to your cart. Anything else you need?`,
      products: [top],
      actions: [{ type: 'add_to_cart', product: top, quantity: 1 }],
    }
  }

  const where = [category && `in ${category.name}`, budget && `under ${naira(budget)}`].filter(Boolean).join(' ')
  const lead = wantsDeals
    ? `Here are some of the best deals in the shop${where ? ` ${where}` : ''} right now:`
    : `Here ${cards.length === 1 ? 'is a good option' : 'are a few good options'} from the shop${where ? ` ${where}` : ''}:`
  return {
    reply: `${lead}\n\nTap one to see more, or add it straight to your cart.`,
    products: cards,
    actions: [],
  }
}
