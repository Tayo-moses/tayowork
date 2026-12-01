import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react'

// ---- Money ----------------------------------------------------------------------------------
// The figures on the frames are placeholders and don't add up, so the demo uses one formula everywhere.
// SAMPLE ONLY: a flat rate invented for this demo. It is not Rivy's rate and is labelled as a sample on screen.
export const SAMPLE_FLAT_RATE_PER_MONTH = 0.03 // 3% of the financed amount, per month, flat

export const UPFRONT_MIN = 30
export const UPFRONT_MAX = 80
export const UPFRONT_STEP = 5
export const MONTHS_MIN = 3
export const MONTHS_MAX = 12

export const COST_MAX = 999_999_999

/**
 * upfront   = cost × upfront%
 * financed  = cost − upfront                       ("We'd finance")
 * interest  = financed × sample rate × months      ("Total Interest", flat)
 * total     = financed + interest                  ("Total Repayment", excludes the upfront payment)
 * monthly   = total ÷ months                       ("Monthly repayment")
 */
export function estimate(cost: number, upfrontPct: number, months: number) {
  const upfront = Math.round((cost * upfrontPct) / 100)
  const financed = cost - upfront
  const interest = Math.round(financed * SAMPLE_FLAT_RATE_PER_MONTH * months)
  const total = financed + interest
  const monthly = Math.round((total / months) * 100) / 100
  return { upfront, financed, interest, total, monthly }
}

export const naira = (n: number) => '₦' + Math.round(n).toLocaleString('en-NG')
export const naira2 = (n: number) => '₦' + n.toLocaleString('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

// ---- Sample data (read-only, never sent anywhere) ---------------------------------------------
export type Address = { street: string; state: string; lga: string; landmark: string }

export const PROFILE_ADDRESS: Address = { street: '14 Adeyemi Street', state: 'Lagos', lga: 'Ikeja', landmark: '' }
export const SAMPLE_QUOTE = { name: 'Solar Vendor Quote.pdf', size: '200KB' }
export const SAMPLE_STATEMENT_FILE = { name: 'Bank Statement (6 months).pdf', size: '1.2MB' }
/** Used when someone deep-links into a later step without filling the earlier ones */
export const SAMPLE_COST = 1_200_000

export const formatAddress = (a: Address, withState = true) =>
  [a.street.trim(), a.lga, withState ? a.state : ''].filter(Boolean).join(', ')

// ---- Application state (in memory only: a reload starts fresh) ------------------------------
export type Statement =
  | { via: 'mono' }
  | { via: 'pdf'; status: 'checking' | 'verified'; receivedAt: string; checkedOn?: string }
  | { via: 'skipped' }

export type Loan = {
  cost: number
  quote: { name: string; size: string } | null
  upfrontPct: number
  months: number
  statement: Statement | null
  installSame: boolean
  home: Address
  install: Address
  consent: boolean
  applicationId: string | null
}

const freshLoan = (): Loan => ({
  cost: 0,
  quote: null,
  upfrontPct: 40,
  months: 6,
  statement: null,
  installSame: true,
  home: { ...PROFILE_ADDRESS },
  install: { street: '', state: '', lga: '', landmark: '' },
  consent: false,
  applicationId: null,
})

type Ctx = {
  loan: Loan
  setLoan: (patch: Partial<Loan> | ((l: Loan) => Partial<Loan>)) => void
  resetLoan: () => void
  /** Fills in sample values for anything a deep link skipped */
  seed: (upTo: 'plan' | 'statement' | 'address' | 'review' | 'submitted') => void
  locationAsked: boolean
  setLocationAsked: (v: boolean) => void
  toast: (msg: string) => void
  toastMsg: string | null
}

const AppCtx = createContext<Ctx | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const [loan, setLoanState] = useState<Loan>(freshLoan)
  const [locationAsked, setLocationAsked] = useState(false)
  const [toastMsg, setToastMsg] = useState<string | null>(null)
  const timer = useRef<number | undefined>(undefined)

  const setLoan = useCallback((patch: Partial<Loan> | ((l: Loan) => Partial<Loan>)) => {
    setLoanState((l) => ({ ...l, ...(typeof patch === 'function' ? patch(l) : patch) }))
  }, [])

  const resetLoan = useCallback(() => setLoanState(freshLoan()), [])

  const seed = useCallback((upTo: 'plan' | 'statement' | 'address' | 'review' | 'submitted') => {
    setLoanState((l) => {
      const next = { ...l }
      if (!next.cost) next.cost = SAMPLE_COST
      if (!next.quote) next.quote = { ...SAMPLE_QUOTE }
      if ((upTo === 'review' || upTo === 'submitted') && !next.statement) next.statement = { via: 'mono' }
      if (upTo === 'submitted') {
        next.consent = true
        if (!next.applicationId) next.applicationId = newApplicationId()
      }
      return next
    })
  }, [])

  const toast = useCallback((msg: string) => {
    setToastMsg(msg)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setToastMsg(null), 2400)
  }, [])

  const value = useMemo(
    () => ({ loan, setLoan, resetLoan, seed, locationAsked, setLocationAsked, toast, toastMsg }),
    [loan, setLoan, resetLoan, seed, locationAsked, toast, toastMsg],
  )
  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>
}

export function useApp() {
  const c = useContext(AppCtx)
  if (!c) throw new Error('useApp outside AppProvider')
  return c
}

/** Sample reference in the design's format (RVY-24817) */
export const newApplicationId = () => 'RVY-' + String(10000 + Math.floor(Math.random() * 90000))

export const timeNow = () => new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
export const shortDate = () => new Date().toLocaleDateString('en-GB', { month: 'short', day: 'numeric' }).replace(/^(\d+) (\w+)$/, '$2 $1')

// ---- States and LGAs for the address form (a short sample list) ------------------------------
export const STATES: Record<string, string[]> = {
  Lagos: ['Alimosho', 'Eti-Osa', 'Ikeja', 'Ikorodu', 'Kosofe', 'Lagos Island', 'Oshodi-Isolo', 'Surulere'],
  'FCT Abuja': ['Abaji', 'Abuja Municipal', 'Bwari', 'Gwagwalada', 'Kuje', 'Kwali'],
  Ogun: ['Abeokuta North', 'Abeokuta South', 'Ado-Odo/Ota', 'Ifo', 'Ijebu Ode', 'Sagamu'],
  Oyo: ['Ibadan North', 'Ibadan South-West', 'Egbeda', 'Ogbomosho North', 'Oyo East'],
  Rivers: ['Eleme', 'Obio-Akpor', 'Oyigbo', 'Port Harcourt'],
  Kano: ['Dala', 'Fagge', 'Gwale', 'Kano Municipal', 'Nassarawa', 'Tarauni'],
  Enugu: ['Enugu East', 'Enugu North', 'Enugu South', 'Nsukka', 'Udi'],
}
