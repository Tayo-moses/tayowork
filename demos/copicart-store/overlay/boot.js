// Runs before any storefront module: storage in memory, the API answered in the browser, and page changes
// kept inside the demo (it lives in an iframe under /copicart/store/).
import axios from 'axios'
import { installMemoryStorage } from './memory-storage.js'
import { mockAdapter } from './mock-api.js'

installMemoryStorage()
// Every axios instance the storefront creates copies this default, so no request reaches the network
axios.defaults.adapter = mockAdapter

const BASE = import.meta.env.BASE_URL // "/copicart/store/"
const realOpen = window.open.bind(window)

/** The router path for a URL inside the demo ("/order-success?reference=…"), or null */
function inAppPath(href) {
  try {
    const u = new URL(href, window.location.href)
    if (u.origin !== window.location.origin) return null
    const root = BASE.replace(/\/$/, '')
    if (u.pathname !== root && !u.pathname.startsWith(BASE)) return null
    return `/${u.pathname.slice(BASE.length)}${u.search}${u.hash}`
  } catch {
    return null
  }
}

/** Stands in for full-page redirects (the Paystack hand-off): in-app pages open with the router, nothing else opens */
window.__demoGo = (href) => {
  const path = inAppPath(href)
  if (path !== null && window.__demoRouter) return window.__demoRouter.navigate(path)
  console.warn('[demo] Kept the page from leaving the demo:', href)
}

/* ---- Messages to the Copicart team (WhatsApp, email) are switched off ---- */

const isMessageLink = (href) =>
  /^(mailto:|sms:)/i.test(href) || /^(https?:)?\/\/(wa\.me|api\.whatsapp\.com|web\.whatsapp\.com|chat\.whatsapp\.com)\b/i.test(href)

async function messagesOff() {
  const [{ store }, { showToast }] = await Promise.all([import('@src/store/store.ts'), import('@src/store/toastSlice.ts')])
  store.dispatch(
    showToast({
      type: 'info',
      title: 'Messages are off in this demo',
      message: 'In the live shop, this opens a chat with the Copicart team.',
      duration: 4000,
    }),
  )
}

window.__demoExternal = (href) => {
  if (isMessageLink(String(href))) return void messagesOff()
  realOpen(href, '_blank', 'noopener')
}

window.open = (url, target, features) => {
  if (url && isMessageLink(String(url))) {
    void messagesOff()
    return null
  }
  return realOpen(url, target, features)
}

document.addEventListener(
  'click',
  (e) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    const a = e.target instanceof Element ? e.target.closest('a[href]') : null
    if (!a) return
    const raw = a.getAttribute('href') || ''
    if (isMessageLink(raw)) {
      e.preventDefault()
      void messagesOff()
      return
    }
    let url
    try {
      url = new URL(a.href)
    } catch {
      return
    }
    if (!/^https?:$/.test(url.protocol)) return
    if (url.origin !== window.location.origin) {
      // Other sites open in a new tab instead of replacing the demo inside its frame
      if (a.target !== '_blank') {
        e.preventDefault()
        realOpen(url.href, '_blank', 'noopener')
      }
      return
    }
    // A plain link to a path outside the demo goes through the router instead
    if (inAppPath(url.href) === null && !a.hasAttribute('download')) {
      e.preventDefault()
      window.__demoRouter?.navigate(`${url.pathname}${url.search}${url.hash}`)
    }
  },
  true,
)
