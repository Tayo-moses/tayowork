import { useCallback, useEffect, useRef, useState } from 'react'

type View = 'phone' | 'desktop'

export type Jump = { label: string; path: string }

const PHONE = { w: 390, h: 844, bezel: 12, status: 50 }

/** The first solid background at the top of the demo, so the phone's status bar can match the app's header. */
function topColour(doc: Document): string {
  let el = doc.elementFromPoint(195, 2) as HTMLElement | null
  while (el) {
    const bg = doc.defaultView?.getComputedStyle(el).backgroundColor
    if (bg && bg !== 'transparent' && !/rgba\(.*,\s*0\)$/.test(bg)) return bg
    el = el.parentElement
  }
  return '#ffffff'
}

function isDark(colour: string) {
  const m = colour.match(/\d+(\.\d+)?/g)
  if (!m || m.length < 3) return false
  const [r, g, b] = m.map(Number)
  return 0.299 * r + 0.587 * g + 0.114 * b < 140
}
const DESKTOP = { w: 1200, h: 760, bar: 40 }

/**
 * A live, clickable build of a product, served from this site (e.g. /leafmover/app/),
 * shown in a phone or a browser window. The iframe only loads when the panel comes near the screen.
 */
export function LiveDemo({
  base,
  domain,
  title,
  jumps = [],
  start = '',
  defaultView = 'desktop',
  views = ['phone', 'desktop'],
}: {
  /** Where the demo is served, with a trailing slash, e.g. "/leafmover/app/" */
  base: string
  /** What the address bar shows in place of the base, e.g. "app.leafmover.com" */
  domain: string
  title: string
  jumps?: Jump[]
  /** Path inside the demo to open first, relative to base */
  start?: string
  defaultView?: View
  views?: View[]
}) {
  const rootRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const frameRef = useRef<HTMLIFrameElement>(null)
  const [near, setNear] = useState(false)
  const [width, setWidth] = useState(0)
  const [maxH, setMaxH] = useState(780)
  const [view, setView] = useState<View>(defaultView)
  const [src, setSrc] = useState(base + start)
  const [path, setPath] = useState(start)
  const [loaded, setLoaded] = useState(false)
  const [run, setRun] = useState(0)
  // Hidden until measured, so a phone visitor never sees the desktop frame flash first
  const [ready, setReady] = useState(false)
  const [barBg, setBarBg] = useState('#ffffff')

  // Phones get the phone view first
  useEffect(() => {
    if (window.innerWidth < 700 && views.includes('phone')) setView('phone')
  }, [])

  // Load the iframe once the panel is close to the viewport
  useEffect(() => {
    const el = rootRef.current
    if (!el) return
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setNear(true)
          io.disconnect()
        }
      },
      { rootMargin: '400px 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  // Track the stage width and the window height, to scale the device to fit
  useEffect(() => {
    const el = stageRef.current
    if (!el) return
    const measure = () => {
      setWidth(el.clientWidth)
      setMaxH(Math.max(420, Math.min(800, window.innerHeight - 170)))
    }
    measure()
    setReady(true)
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    window.addEventListener('resize', measure)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [])

  // Follow the demo: notice when it has loaded (the iframe's load event can be missed) and track
  // navigation inside it, for the address bar and the jump links
  useEffect(() => {
    if (!near) return
    const id = window.setInterval(() => {
      try {
        const win = frameRef.current?.contentWindow
        const doc = frameRef.current?.contentDocument
        if (!win || !doc || win.location.href === 'about:blank') return
        if (doc.readyState === 'complete' && doc.body && doc.body.childElementCount > 0) {
          setLoaded(true)
        }
        if (frameRef.current?.dataset.view === 'phone' && doc.body) setBarBg(topColour(doc))
        const loc = win.location
        const p = loc.pathname.startsWith(base) ? loc.pathname.slice(base.length) : loc.pathname.replace(/^\//, '')
        setPath(p + loc.search)
      } catch {
        /* navigated somewhere we can't read */
      }
    }, 300)
    return () => window.clearInterval(id)
  }, [near, base, run])

  const remount = (nextSrc: string) => {
    setLoaded(false)
    setSrc(nextSrc)
    setRun((n) => n + 1)
  }

  const switchView = (next: View) => {
    if (next === view) return
    setView(next)
    // Reopen at the same screen in the other frame
    remount(base + path)
  }

  const jump = useCallback(
    (to: string) => {
      const win = frameRef.current?.contentWindow
      const url = base + to
      try {
        if (win && loaded) {
          // Client-side navigation keeps whatever the visitor has done so far
          const idx = (win.history.state && typeof win.history.state.idx === 'number' ? win.history.state.idx : 0) + 1
          // Back to the top first, so a demo that scrolls to a section on popstate keeps its scroll
          win.scrollTo(0, 0)
          win.history.pushState({ usr: null, key: Math.random().toString(36).slice(2, 10), idx }, '', url)
          win.dispatchEvent(new PopStateEvent('popstate', { state: win.history.state }))
          setPath(to)
          return
        }
      } catch {
        /* fall back to a fresh load */
      }
      remount(url)
    },
    [base, loaded],
  )

  const restart = () => remount(base + start)

  // Sizes
  const phoneOuter = { w: PHONE.w + PHONE.bezel * 2, h: PHONE.h + PHONE.bezel * 2 }
  const phoneScale = width ? Math.min(1, width / phoneOuter.w, maxH / phoneOuter.h) : 0.85
  const deskScale = width ? Math.min(1, width / DESKTOP.w) : 0.8

  const activeJump = jumps.reduce<Jump | null>((best, j) => {
    // Jumps with a query (settings?tab=Team) match exactly; others match their screen and anything under it
    const p = j.path.includes('?') ? path : path.split('?')[0]
    const hit = j.path === '' ? p === '' : p === j.path || p.startsWith(j.path.replace(/\/?$/, '/'))
    if (!hit) return best
    return !best || j.path.length > best.path.length ? j : best
  }, null)

  const frame = near ? (
    <iframe
      key={run}
      ref={frameRef}
      src={src}
      title={title}
      allow="geolocation; clipboard-write"
      data-view={view}
      onLoad={() => setLoaded(true)}
      style={
        view === 'phone'
          ? { width: PHONE.w, height: PHONE.h - PHONE.status }
          : { width: DESKTOP.w, height: DESKTOP.h }
      }
    />
  ) : null

  const loading = (
    <div className="demo-loading" style={{ opacity: loaded ? 0 : 1, pointerEvents: loaded ? 'none' : 'auto' }}>
      {near ? 'Loading…' : ''}
    </div>
  )

  return (
    <div className="demo" ref={rootRef}>
      <div className="demo-stage" ref={stageRef} style={{ visibility: ready ? 'visible' : 'hidden' }}>
        {view === 'phone' ? (
          <div style={{ width: phoneOuter.w * phoneScale, height: phoneOuter.h * phoneScale }}>
            <div className="demo-scaled demo-phone" style={{ width: phoneOuter.w, height: phoneOuter.h, transform: `scale(${phoneScale})` }}>
              <div className="demo-phone-screen" style={{ width: PHONE.w, height: PHONE.h }}>
                <div
                  className="demo-status"
                  style={{ height: PHONE.status, background: barBg, color: isDark(barBg) ? '#fff' : '#000' }}
                  aria-hidden="true"
                >
                  <span>9:41</span>
                  <svg width="25" height="12" viewBox="0 0 25 12" fill="none">
                    <rect x="0.5" y="0.5" width="21" height="11" rx="3.5" stroke="currentColor" opacity="0.4" />
                    <rect x="2" y="2" width="18" height="8" rx="2" fill="currentColor" />
                    <path d="M23 4v4c.8-.3 1.3-1.1 1.3-2S23.8 4.3 23 4z" fill="currentColor" opacity="0.4" />
                  </svg>
                </div>
                {frame}
                {loading}
              </div>
            </div>
          </div>
        ) : (
          <div className="demo-window" style={{ width: DESKTOP.w * deskScale }}>
            <div className="demo-window-bar">
              <div className="demo-lights" aria-hidden="true">
                <i />
                <i />
                <i />
              </div>
              <div className="demo-address">{domain + (path ? '/' + path.replace(/^\//, '') : '')}</div>
              <span />
            </div>
            <div style={{ position: 'relative', width: DESKTOP.w * deskScale, height: DESKTOP.h * deskScale, overflow: 'hidden' }}>
              <div className="demo-scaled" style={{ width: DESKTOP.w, height: DESKTOP.h, transform: `scale(${deskScale})` }}>
                {frame}
              </div>
              {loading}
            </div>
          </div>
        )}
      </div>

      <div className="demo-bar">
        {views.length > 1 ? (
          <div className="demo-switch" role="group" aria-label="Device">
            {views.map((v) => (
              <button key={v} type="button" aria-pressed={view === v} onClick={() => switchView(v)}>
                {v === 'phone' ? 'Phone' : 'Desktop'}
              </button>
            ))}
          </div>
        ) : (
          <span />
        )}
        {jumps.length > 0 && (
          <div className="demo-jumps" aria-label="Jump to">
            {jumps.map((j, i) => (
              <button key={j.label} type="button" aria-current={activeJump === j} onClick={() => jump(j.path)}>
                <span>{i + 1}</span>
                {j.label}
              </button>
            ))}
          </div>
        )}
        <div className="demo-actions">
          <button type="button" onClick={restart}>
            Restart
          </button>
          <a href={base + path} target="_blank" rel="noopener noreferrer">
            Open ↗
          </a>
        </div>
      </div>
    </div>
  )
}
