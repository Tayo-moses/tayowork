import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'

// ---- Sections ------------------------------------------------------------------------------
// Ids the case-study page can link to with ?section=<id>
export const SECTION_IDS = ['how-it-works', 'earning', 'ecosystem', 'reach', 'join', 'questions'] as const
export type SectionId = (typeof SECTION_IDS)[number]

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Scrolls an element with this id to the top of the viewport (smoothly unless motion is reduced) */
export function scrollToId(id: string, smooth = true) {
  const el = document.getElementById(id)
  if (!el) return false
  el.scrollIntoView({ behavior: smooth && !prefersReducedMotion() ? 'smooth' : 'instant', block: 'start' })
  return true
}

export function scrollToTop() {
  window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'instant' : 'smooth' })
}

/** "Become a Rivy affiliate": take people to the Join the network card and point at the slider */
export function goToJoin() {
  scrollToId('join')
  window.setTimeout(() => window.dispatchEvent(new CustomEvent('rivy:nudge-join')), prefersReducedMotion() ? 50 : 750)
}

/**
 * Reads ?section=<id> on load and on popstate (the case page does history.pushState and then fires popstate).
 * On load it jumps without animation, then once more after the fonts settle in case the layout moved,
 * unless the visitor has started scrolling by then.
 */
export function useSectionFromUrl() {
  useEffect(() => {
    const target = () => {
      const id = new URLSearchParams(window.location.search).get('section')
      return id && (SECTION_IDS as readonly string[]).includes(id) ? id : null
    }
    let touched = false
    const markTouched = () => (touched = true)
    const opts = { passive: true } as const
    window.addEventListener('wheel', markTouched, opts)
    window.addEventListener('touchstart', markTouched, opts)
    window.addEventListener('keydown', markTouched)

    const jump = () => {
      const id = target()
      if (id && !touched) scrollToId(id, false)
    }
    const raf = requestAnimationFrame(jump)
    let alive = true
    const fontsReady = document.fonts?.ready ?? Promise.resolve()
    Promise.race([fontsReady, new Promise((r) => setTimeout(r, 1500))]).then(() => alive && jump())

    // A jump from the case page is a jump, not a tour: land on the section straight away. (A long smooth
    // scroll inside a scaled iframe can stall or arrive late when the frame isn't painting.)
    const onPop = () => {
      touched = false
      const id = target()
      if (id) scrollToId(id, false)
      else window.scrollTo({ top: 0, behavior: 'instant' })
    }
    window.addEventListener('popstate', onPop)
    return () => {
      alive = false
      cancelAnimationFrame(raf)
      window.removeEventListener('popstate', onPop)
      window.removeEventListener('wheel', markTouched)
      window.removeEventListener('touchstart', markTouched)
      window.removeEventListener('keydown', markTouched)
    }
  }, [])
}

// ---- Toast ---------------------------------------------------------------------------------
type ToastApi = { toast: (msg: string) => void; notInDemo: (what: string) => void }
const ToastCtx = createContext<ToastApi>({ toast: () => {}, notInDemo: () => {} })
export const useToast = () => useContext(ToastCtx)

export function ToastProvider({ children }: { children: ReactNode }) {
  const [msg, setMsg] = useState<{ text: string; key: number } | null>(null)
  const timer = useRef<number | undefined>(undefined)
  const toast = useCallback((text: string) => {
    setMsg({ text, key: Date.now() })
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setMsg(null), 2600)
  }, [])
  const notInDemo = useCallback((what: string) => toast(`${what} isn’t in this demo`), [toast])
  useEffect(() => () => window.clearTimeout(timer.current), [])
  return (
    <ToastCtx.Provider value={{ toast, notInDemo }}>
      {children}
      <div className="toast-region" role="status" aria-live="polite">
        {msg && (
          <p key={msg.key} className="toast">
            {msg.text}
          </p>
        )}
      </div>
    </ToastCtx.Provider>
  )
}

// ---- Hooks ---------------------------------------------------------------------------------
export function useMedia(query: string) {
  const [match, setMatch] = useState(() => typeof window !== 'undefined' && window.matchMedia(query).matches)
  useEffect(() => {
    const m = window.matchMedia(query)
    const on = () => setMatch(m.matches)
    on()
    m.addEventListener('change', on)
    return () => m.removeEventListener('change', on)
  }, [query])
  return match
}
export const useDesktop = () => useMedia('(min-width: 1024px)')

/** True once the element has been on screen (it stays true) */
export function useInView<T extends Element>(threshold = 0.3) {
  const ref = useRef<T>(null)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || seen) return
    if (!('IntersectionObserver' in window)) return setSeen(true)
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setSeen(true)
          io.disconnect()
        }
      },
      { threshold },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [threshold, seen])
  return [ref, seen] as const
}

/** Counts from 0 up to `to` once `run` turns true; shows the final value straight away if motion is reduced */
export function useCountUp(to: number, run: boolean, delay = 0, duration = 1300) {
  const [value, setValue] = useState(() => (prefersReducedMotion() ? to : 0))
  useEffect(() => {
    if (!run) return
    if (prefersReducedMotion()) return setValue(to)
    let raf = 0
    let start = 0
    const tick = (t: number) => {
      if (!start) start = t + delay
      const p = Math.min(1, Math.max(0, (t - start) / duration))
      setValue(Math.round(to * (1 - Math.pow(1 - p, 3))))
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [run, to, delay, duration])
  return value
}
