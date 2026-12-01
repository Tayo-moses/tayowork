import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react'
import { DELIVERY_FEE, INSTALL_FEE, PROMO, mainBundle, type Bundle } from './data'

// ---- Money -------------------------------------------------------------------------------
export const UPFRONT_MIN = 10
export const UPFRONT_MAX = 80
export const UPFRONT_STEP = 5
export const MONTHS_MIN = 3
export const MONTHS_MAX = 18

export const naira = (n: number) => '₦' + Math.round(n).toLocaleString('en-NG')

/** The estimate the design shows "before interest": upfront is a share of the bundle price, the rest is spread evenly. */
export function estimate(price: number, upfrontPct: number, months: number) {
  const upfront = Math.round((price * upfrontPct) / 100)
  const monthly = Math.round((price - upfront) / months)
  return { upfront, monthly }
}

export const upfrontOptions = Array.from({ length: (UPFRONT_MAX - UPFRONT_MIN) / UPFRONT_STEP + 1 }, (_, i) => UPFRONT_MIN + i * UPFRONT_STEP)
export const monthOptions = Array.from({ length: MONTHS_MAX - MONTHS_MIN + 1 }, (_, i) => MONTHS_MIN + i)

// ---- Application state (in memory only: a reload starts fresh) ------------------------------
export type Delivery = { street: string; state: string; lga: string; landmark: string; install: 'me' | 'own' }
export type Statement = { via: 'mono' | 'express' | 'pdf'; bank?: string; at: string }

type AppState = {
  bundle: Bundle
  upfrontPct: number
  months: number
  qty: number
  delivery: Delivery
  statement: Statement | null
  promo: boolean
  consent: boolean
  done: { delivery: boolean; plan: boolean; verification: boolean; review: boolean }
  applicationId: string
}

type Ctx = AppState & {
  set: (patch: Partial<AppState>) => void
  setDelivery: (patch: Partial<Delivery>) => void
  markDone: (step: keyof AppState['done']) => void
  toast: (msg: string) => void
  toastMsg: string | null
  totals: {
    item: number
    delivery: number
    installation: number
    promo: number
    total: number
    upfront: number
    monthly: number
  }
}

const AppCtx = createContext<Ctx | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(() => ({
    bundle: mainBundle,
    upfrontPct: 10,
    months: 12,
    qty: 1,
    delivery: { street: '', state: '', lga: '', landmark: '', install: 'me' },
    statement: null,
    promo: false,
    consent: false,
    done: { delivery: false, plan: false, verification: false, review: false },
    applicationId: 'RVY-24817',
  }))
  const [toastMsg, setToastMsg] = useState<string | null>(null)
  const timer = useRef<number | undefined>(undefined)

  const set = useCallback((patch: Partial<AppState>) => setState((s) => ({ ...s, ...patch })), [])
  const setDelivery = useCallback((patch: Partial<Delivery>) => setState((s) => ({ ...s, delivery: { ...s.delivery, ...patch } })), [])
  const markDone = useCallback((step: keyof AppState['done']) => setState((s) => ({ ...s, done: { ...s.done, [step]: true } })), [])
  const toast = useCallback((msg: string) => {
    setToastMsg(msg)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setToastMsg(null), 2400)
  }, [])

  const totals = useMemo(() => {
    const item = state.bundle.price
    const installation = state.delivery.install === 'me' ? INSTALL_FEE : 0
    const promo = state.promo ? PROMO.amount : 0
    const { upfront, monthly } = estimate(item, state.upfrontPct, state.months)
    return { item, delivery: DELIVERY_FEE, installation, promo, total: item + DELIVERY_FEE + installation - promo, upfront, monthly }
  }, [state.bundle.price, state.delivery.install, state.promo, state.upfrontPct, state.months])

  const value = useMemo(() => ({ ...state, set, setDelivery, markDone, toast, toastMsg, totals }), [state, set, setDelivery, markDone, toast, toastMsg, totals])
  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>
}

export function useApp() {
  const ctx = useContext(AppCtx)
  if (!ctx) throw new Error('useApp outside AppProvider')
  return ctx
}

/** For links to anything this demo leaves out */
export function useNotInDemo() {
  const { toast } = useApp()
  return useCallback((what?: string) => toast(what ? `${what} isn’t in this demo` : 'Not in this demo'), [toast])
}
