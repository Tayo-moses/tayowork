// Boot overlay for the Copicart Business demo on tayo.work.
// Opens the demo store before the portal starts, so visitors land on the dashboard, and keeps every link inside
// the demo: other sites open in a new tab, and calls and WhatsApp messages are switched off.
import { api } from '@copicart-vendor/services/api'

const BASE = import.meta.env.BASE_URL.replace(/\/$/, '')

// Pages someone signed out can open directly; everything else starts inside the demo store
const SIGNED_OUT_PAGES = ['/signin', '/signup', '/forgot-password', '/reset-password']

const path = location.pathname.startsWith(BASE) ? location.pathname.slice(BASE.length) || '/' : '/'

let noticeTimer: ReturnType<typeof setTimeout> | undefined

function notice(text: string) {
  let el = document.getElementById('demo-notice')
  if (!el) {
    el = document.createElement('div')
    el.id = 'demo-notice'
    el.setAttribute('role', 'status')
    Object.assign(el.style, {
      position: 'fixed',
      left: '50%',
      bottom: 'calc(88px + env(safe-area-inset-bottom))',
      transform: 'translateX(-50%)',
      zIndex: '2147483647',
      maxWidth: 'calc(100% - 32px)',
      width: 'max-content',
      padding: '10px 16px',
      borderRadius: '12px',
      background: '#1d1d1f',
      color: '#fff',
      font: '500 13px/1.4 Inter, ui-sans-serif, system-ui, sans-serif',
      textAlign: 'center',
      pointerEvents: 'none',
      transition: 'opacity .2s',
    })
    document.body.appendChild(el)
  }
  el.textContent = text
  el.style.opacity = '1'
  clearTimeout(noticeTimer)
  noticeTimer = setTimeout(() => {
    el!.style.opacity = '0'
    noticeTimer = setTimeout(() => (el!.textContent = ''), 250)
  }, 2800)
}

document.addEventListener(
  'click',
  (event) => {
    const link = (event.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null
    if (!link) return
    const href = link.getAttribute('href') || ''
    // Sample Pilots' phone numbers and Copicart's support line: nothing in the demo should reach a real person
    if (/^(tel|sms|mailto):/i.test(href) || /^https?:\/\/(wa\.me|api\.whatsapp\.com|chat\.whatsapp\.com)\//i.test(link.href)) {
      event.preventDefault()
      notice('This is a demo, so calls and WhatsApp messages are switched off.')
      return
    }
    // Other sites (including other Copicart apps) open in a new tab instead of replacing the demo
    if (/^https?:/i.test(link.href) && link.origin !== location.origin && link.target !== '_blank') {
      event.preventDefault()
      window.open(link.href, '_blank', 'noopener,noreferrer')
    }
  },
  true,
)

async function boot() {
  if (!SIGNED_OUT_PAGES.some((p) => path === p || path.startsWith(p + '/'))) {
    try {
      if (!(await api.auth.session())) await api.auth.signInDemo()
    } catch {
      /* the portal shows its own sign-in page */
    }
  }
  await import('@copicart-vendor/main.tsx')
}

void boot()
