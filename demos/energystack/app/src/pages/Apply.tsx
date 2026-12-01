import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { EXPRESS_FEE, INSTALL_FEE, PROMO, SAMPLE_ADDRESS, SAMPLE_PHONE, banks, img, lgas, states } from '../data'
import { MONTHS_MAX, MONTHS_MIN, UPFRONT_MAX, UPFRONT_MIN, UPFRONT_STEP, estimate, naira, useApp, useNotInDemo, type Statement } from '../state'
import { CloseButton, Icon, Modal, Select, Spinner, useDesktop } from '../ui'
import { usePageTitle } from '../components/Chrome'

const STEPS = [
  { key: 'delivery', label: 'Delivery Details', path: '/apply/delivery' },
  { key: 'plan', label: 'Repayment plan', path: '/apply/plan' },
  { key: 'verification', label: 'Verification', path: '/apply/verification' },
  { key: 'review', label: 'Consent', path: '/apply/review' },
] as const

const dg = 'font-dg tracking-[0]' // Degular's 3% tracking is dropped: Satoshi already sets wider

function currentStep(pathname: string) {
  if (pathname.startsWith('/apply/plan')) return 1
  if (pathname.startsWith('/apply/verification')) return 2
  if (pathname.startsWith('/apply/review')) return 3
  if (pathname.startsWith('/apply/submitted')) return 4
  return 0
}

// ---- Layout -------------------------------------------------------------------------------------
function StepTracker() {
  const { pathname } = useLocation()
  const { done } = useApp()
  const nav = useNavigate()
  const cur = currentStep(pathname)
  return (
    <nav aria-label="Your application" className="pt-[78px] max-[1300px]:pt-[56px]">
      <p className={`${dg} text-[14px] leading-[18px] text-ink-900`}>Your application</p>
      <ol className="mt-6 flex flex-col">
        {STEPS.map((s, i) => {
          const isDone = done[s.key] && i !== cur ? true : i < cur && done[s.key]
          const state = i === cur ? 'current' : isDone ? 'done' : 'todo'
          const reachable = i <= cur || done[s.key] || (i > 0 && done[STEPS[i - 1].key])
          return (
            <li key={s.key} className="flex flex-col">
              {i > 0 && <span className="ml-[12px] h-[42px] w-px bg-g200" aria-hidden="true" />}
              <button
                type="button"
                disabled={!reachable}
                onClick={() => nav(s.path)}
                aria-current={state === 'current' ? 'step' : undefined}
                className="flex items-center gap-2 text-left disabled:cursor-default"
              >
                <span
                  className={`grid place-items-center size-6 rounded-full shrink-0 ${state === 'done' ? 'bg-mint' : state === 'current' ? 'bg-black' : 'bg-g200'}`}
                >
                  {state === 'done' ? (
                    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                      <path d="M2.5 6.2l2.3 2.3L9.5 3.8" stroke="#0e2316" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  ) : (
                    <span className={`${dg} text-[12px] leading-[13.5px] font-medium text-white`}>{i + 1}</span>
                  )}
                </span>
                <span className={`${dg} text-[14px] leading-[16px] font-medium text-g900`}>{s.label}</span>
              </button>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

function HelpWidget() {
  const nid = useNotInDemo()
  return (
    <button type="button" onClick={() => nid('WhatsApp help')} className="hidden lg:flex ml-auto mt-6 items-center gap-2 rounded-[12px] bg-[#004410] p-4 text-left">
      <Icon name="help_question" size={24} />
      <span className="flex flex-col w-[191px]">
        <span className={`${dg} text-[16px] leading-[18px] font-semibold text-white`}>Need help?</span>
        <span className={`${dg} text-[14px] leading-[18px] font-medium text-white`}>Chat with us on WhatsApp</span>
      </span>
      <span className="grid place-items-center size-8 rounded-full bg-mint">
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
          <path d="M2.9 7h8.2M7.6 3.5L11.1 7l-3.5 3.5" stroke="#0e2316" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
    </button>
  )
}

export function ApplyLayout() {
  const desktop = useDesktop()
  const { pathname } = useLocation()
  const submitted = pathname.startsWith('/apply/submitted')
  if (!desktop) return <Outlet />
  if (submitted)
    return (
      <div className="wrap py-[78px] flex justify-center">
        <Outlet />
      </div>
    )
  return (
    <div className="mx-auto w-full max-w-[calc(1318px+2*var(--g))] px-[var(--g)] pb-[120px]">
      <div className="grid items-start" style={{ gridTemplateColumns: '140px clamp(32px,6vw,116px) minmax(0,560fr) clamp(24px,3vw,53px) minmax(0,449fr)' }}>
        <StepTracker />
        <span />
        <div className="pt-[78px] max-[1300px]:pt-[56px] min-w-0">
          <Outlet />
        </div>
        <span />
        <div className="pt-[78px] max-[1300px]:pt-[56px] min-w-0 flex flex-col">
          <OrderSummary />
          <HelpWidget />
        </div>
      </div>
    </div>
  )
}

// ---- Order summary --------------------------------------------------------------------------------
function Row({ label, value, strong = false, border = true, valueClass = '' }: { label: ReactNode; value?: ReactNode; strong?: boolean; border?: boolean; valueClass?: string }) {
  return (
    <div className={`flex items-center justify-between gap-3 px-4 py-4 ${border ? 'border-b border-g100' : ''}`}>
      <span className={`${dg} text-[16px] leading-[18px] ${strong ? 'font-semibold text-black' : 'font-medium text-g500'}`}>{label}</span>
      {value !== undefined && <span className={`${dg} text-[16px] leading-[18px] font-semibold text-g900 text-right tnum ${valueClass}`}>{value}</span>}
    </div>
  )
}

function PromoField() {
  const { promo, set } = useApp()
  const desktop = useDesktop()
  const [code, setCode] = useState('')
  const [err, setErr] = useState(false)
  if (promo)
    return (
      <div className="px-4 pb-5">
        <div className="flex items-center justify-between rounded-[10px] border border-[#a6f4c5] bg-[#ecfdf3] px-4 h-[50px]">
          <span className="flex items-center gap-2">
            <Icon name="tag" size={14} />
            <span className={`${dg} text-[14px] font-semibold text-g900`}>{PROMO.code}</span>
            <span className={`${dg} text-[12px] text-g600`}>applied</span>
          </span>
          <button type="button" onClick={() => set({ promo: false })} className={`${dg} text-[14px] font-medium text-g900 underline`}>
            Remove
          </button>
        </div>
      </div>
    )
  const apply = () => {
    if (code.trim().toUpperCase() === PROMO.code) {
      set({ promo: true })
      setErr(false)
    } else setErr(true)
  }
  return (
    <div className="px-4 pb-5">
      <div className={`flex gap-6 ${desktop ? 'items-start' : 'flex-col gap-2'}`}>
        <label data-error={err ? 'true' : undefined} className={`field flex items-center h-11 px-[14px] rounded-[12px] border border-g200 bg-white shadow-[0_1px_2px_rgba(16,24,40,0.05)] ${desktop ? 'flex-1' : 'w-[265px]'}`}>
          <input
            value={code}
            onChange={(e) => {
              setCode(e.target.value)
              setErr(false)
            }}
            onKeyDown={(e) => e.key === 'Enter' && code && apply()}
            placeholder="Enter Code"
            aria-label="Promo code"
            className={`w-full bg-transparent outline-none ${dg} text-[16px] leading-[20px] text-g900 placeholder:text-[#98a2b3]`}
          />
        </label>
        <button
          type="button"
          onClick={apply}
          disabled={!code.trim()}
          className={`h-11 w-[104px] rounded-[12px] bg-mint ${dg} text-[14px] font-medium text-ink disabled:opacity-50 disabled:cursor-not-allowed`}
        >
          Apply
        </button>
      </div>
      {err && <p className={`mt-2 ${dg} text-[13px] text-danger`}>That code didn’t work. Try {PROMO.code} in this demo.</p>}
    </div>
  )
}

export function OrderSummary({ mobile = false }: { mobile?: boolean }) {
  const { bundle, totals, upfrontPct, months, done, delivery, promo } = useApp()
  const nav = useNavigate()
  const { pathname } = useLocation()
  const showPlan = done.plan || currentStep(pathname) >= 1
  return (
    <section className="rounded-[16px] bg-g50" aria-label="Order summary">
      <div className="flex items-center justify-between px-4 py-4 border-b border-g100">
        <h2 className={`font-dg font-semibold text-black ${mobile ? 'text-[16px] leading-[18px] tracking-[0.03em]' : 'text-[24px] leading-[28px] tracking-[-0.02em]'}`}>Order Summary</h2>
        <button type="button" onClick={() => nav(`/product/${bundle.slug}`)} className={`${dg} text-[16px] leading-[18px] font-semibold text-[#027a48] underline`}>
          Edit
        </button>
      </div>
      <div className={`px-4 py-4 ${mobile ? 'flex flex-col gap-3 border-b border-g100' : 'flex items-start justify-between gap-3'}`}>
        <div className="flex items-start gap-[14px] min-w-0">
          <img src={img('thumb-bundle')} alt="" width={40} height={40} className="rounded-[6px] shrink-0" />
          <p className={`${dg} text-[16px] leading-[18px] font-medium text-g500`}>{bundle.short.charAt(0).toUpperCase() + bundle.short.slice(1)}</p>
        </div>
        <span className={`${dg} text-[16px] leading-[18px] font-semibold text-g900 tnum`}>{naira(totals.item)}</span>
      </div>
      <div className={mobile ? '' : 'border-t border-g100'}>
        <Row label="Delivery" value={naira(totals.delivery)} />
        <Row label="Installation" value={delivery.install === 'me' ? naira(INSTALL_FEE) : 'Not included'} />
        {promo && <Row label={PROMO.label} value={`−${naira(PROMO.amount)}`} valueClass="!text-[#00905d]" />}
        {showPlan && (
          <>
            <Row label="Payment Plan" strong />
            <Row label="Upfront, after your offer" value={`${naira(totals.upfront)} (${upfrontPct}%)`} />
            <Row label="Monthly Payment" value={`${naira(totals.monthly)} × ${months}`} />
          </>
        )}
        <div className="px-4 pt-[10px] pb-[10px]">
          <span className={`${dg} text-[16px] leading-[18px] font-semibold text-black`}>Promo Code</span>
        </div>
        <PromoField />
      </div>
      <div className="flex items-center justify-between px-4 py-4 border-t border-g100">
        <span className={`${dg} text-[16px] leading-[18px] font-medium text-black`}>Total</span>
        <span className="font-dg text-[24px] leading-[28px] font-semibold tracking-[-0.02em] text-[#00905d] tnum">{naira(totals.total)}</span>
      </div>
      <div className="flex gap-[6px] px-4 py-4 border-t border-g100">
        <Icon name="shield_tick" size={16} className="mt-[1px] shrink-0" />
        <p className={`${dg} text-[16px] leading-[18px] font-medium text-g500`}>Estimate before interest. Nothing is charged until you accept an offer.</p>
      </div>
    </section>
  )
}

// ---- Step card --------------------------------------------------------------------------------------
function Chip({ saving }: { saving: boolean }) {
  return saving ? (
    <span className={`flex items-center gap-1 ${dg} text-[14px] leading-[18px] font-medium text-g600`}>
      <Spinner size={14} /> Saving....
    </span>
  ) : (
    <span className={`flex items-center gap-1 h-[25px] px-3 rounded-full bg-[#e8fcf6] border border-mint-100 ${dg} text-[14px] leading-[18px] font-medium text-g600`}>
      <span className="grid place-items-center size-3 rounded-full bg-[#00905d]">
        <svg width="7" height="7" viewBox="0 0 8 8" fill="none" aria-hidden="true">
          <path d="M1.5 4.2l1.6 1.6L6.5 2.3" stroke="#fff" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      Progress Saved
    </span>
  )
}

function StepCard({
  step,
  title,
  subtitle,
  onBack,
  saving = false,
  children,
  footer,
  summary = true,
}: {
  step: number
  title: string
  subtitle: string
  onBack: () => void
  saving?: boolean
  children: ReactNode
  footer: ReactNode
  summary?: boolean
}) {
  const desktop = useDesktop()
  usePageTitle(title)
  const head = (
    <div className="flex items-center justify-between">
      <button type="button" onClick={onBack} className="flex items-center gap-[2px] -ml-[2px]">
        <Icon name="arrow_left" size={20} />
        <span className={`${dg} text-[14px] leading-[18px] text-ink-900`}>Back</span>
      </button>
      {desktop ? (
        <Chip saving={saving} />
      ) : (
        <span className={`h-[25px] px-3 rounded-full bg-[#e8fcf6] border border-mint-100 grid place-items-center ${dg} text-[12px] leading-[16px] font-medium text-g600`}>STEP {step} of 4</span>
      )}
    </div>
  )
  if (desktop)
    return (
      <div className="rounded-[16px] border border-g200 bg-white">
        <div className="px-10 pt-[38.5px] pb-6 border-b border-g200 flex flex-col gap-[14px]">
          {head}
          <div className="flex flex-col gap-2">
            <h1 className="font-dg text-[30px] leading-[32px] font-semibold tracking-[-0.03em] text-g900">{title}</h1>
            <p className={`${dg} text-[16px] leading-[22px] text-g600`}>{subtitle}</p>
          </div>
        </div>
        <div className="px-10 py-6">{children}</div>
        <div className="px-10 py-6 border-t border-g200">{footer}</div>
      </div>
    )
  return (
    <div className="min-h-[100dvh] flex flex-col bg-white">
      <div className="px-4 pt-5 pb-5 border-b border-g100 flex flex-col gap-[30px]">
        {head}
        <div className="flex flex-col gap-1">
          <h1 className="font-dg text-[24px] leading-[28px] font-semibold tracking-[-0.03em] text-ink">{title}</h1>
          <p className={`${dg} text-[16px] leading-[18px] font-medium text-g600`}>{subtitle}</p>
        </div>
      </div>
      <div className="px-4 py-5 flex-1">
        {children}
        {summary && (
          <div className="mt-[30px]">
            <OrderSummary mobile />
          </div>
        )}
      </div>
      <div className="sticky bottom-0 z-10 bg-white border-t border-g100 px-3 pt-3 pb-4">{footer}</div>
    </div>
  )
}

function PrimaryButton({ children, onClick, disabled = false, busy = false }: { children: ReactNode; onClick: () => void; disabled?: boolean; busy?: boolean }) {
  const desktop = useDesktop()
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled || busy}
      className={`w-full ${desktop ? 'h-12' : 'h-[52px]'} rounded-[12px] bg-mint hover:brightness-[0.97] flex items-center justify-center gap-2 ${dg} text-[14px] leading-[24px] font-medium text-ink disabled:bg-[#8aeed0] disabled:text-ink/60 disabled:cursor-not-allowed`}
    >
      {busy && <Spinner size={14} />}
      {children}
    </button>
  )
}

function InfoNote({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`flex gap-[7px] rounded-[16px] bg-g50 p-4 ${className}`}>
      <Icon name="info" size={16} className="mt-[1px] shrink-0" />
      <p className={`${dg} text-[14px] leading-[18px] font-medium text-g500`}>{children}</p>
    </div>
  )
}

function Field({ label, children, error }: { label: string; children: ReactNode; error?: string }) {
  return (
    <div className="flex flex-col gap-1">
      <span className={`${dg} text-[14px] leading-[18px] font-medium text-g900`}>{label}</span>
      {children}
      {error && <span className={`${dg} text-[13px] leading-[16px] text-danger`}>{error}</span>}
    </div>
  )
}

const inputBox = 'field flex items-center h-11 px-[14px] rounded-[12px] border border-g200 bg-white shadow-[0_1px_2px_rgba(16,24,40,0.05)]'
const inputText = `w-full min-w-0 bg-transparent outline-none ${dg} text-[16px] leading-[20px] text-g900 placeholder:text-[#98a2b3]`
const selectProps = {
  fieldClass: '!h-11 !rounded-[12px] !bg-white !border-g200 shadow-[0_1px_2px_rgba(16,24,40,0.05)] !px-[14px]',
  textClass: `${dg} text-[16px] leading-[20px] text-g900`,
  chevron: 'chev_down_20',
}

// ---- 01 Delivery details ------------------------------------------------------------------------------
export function Delivery() {
  const app = useApp()
  const nav = useNavigate()
  const { delivery: d, setDelivery } = app
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [saving, setSaving] = useState(false)
  const t = useRef<number | undefined>(undefined)
  const desktop = useDesktop()

  const change = (patch: Partial<typeof d>) => {
    setDelivery(patch)
    setErrors((e) => {
      const n = { ...e }
      Object.keys(patch).forEach((k) => delete n[k])
      return n
    })
    setSaving(true)
    window.clearTimeout(t.current)
    t.current = window.setTimeout(() => setSaving(false), 900)
  }
  useEffect(() => () => window.clearTimeout(t.current), [])

  const next = () => {
    const e: Record<string, string> = {}
    if (d.street.trim().length < 4) e.street = 'Enter the street address'
    if (!d.state) e.state = 'Choose a state'
    if (!d.lga.trim()) e.lga = 'Choose a local government area'
    setErrors(e)
    if (Object.keys(e).length) {
      requestAnimationFrame(() => document.querySelector('[data-error="true"]')?.scrollIntoView({ block: 'center', behavior: 'smooth' }))
      return
    }
    app.markDone('delivery')
    nav('/apply/plan')
  }
  const lgaList = d.state ? lgas[d.state] : undefined

  const installCard = (key: 'me' | 'own', icon: string, title: string, line: string, price: string) => {
    const on = d.install === key
    return (
      <button
        type="button"
        role="radio"
        aria-checked={on}
        onClick={() => change({ install: key })}
        className={`text-left rounded-[12px] p-4 flex flex-col justify-between gap-4 border transition-colors ${desktop ? 'min-h-[138px]' : 'min-h-[118px]'} ${on ? 'bg-[#eafbfe] border-breeze' : 'bg-g50 border-transparent hover:border-g200'}`}
      >
        <span className="flex items-start justify-between">
          <span className={`grid place-items-center size-8 rounded-full ${on ? 'bg-[#c4f0fb]' : 'bg-g100'}`}>
            <Icon name={icon} size={key === 'me' ? 32 : 32} />
          </span>
          {on ? <Icon name="radio_on" size={14} /> : <span className="size-[14px] rounded-full border border-g300" />}
        </span>
        <span className="flex flex-col gap-1">
          <span className={`${dg} text-[16px] leading-[18px] font-semibold ${on ? 'text-black' : 'text-g600'}`}>{title}</span>
          <span className={`${dg} text-[14px] leading-[18px] font-medium ${on ? 'text-black' : 'text-g600'}`}>{line}</span>
          <span className={`${dg} text-[16px] leading-[18px] font-semibold ${on ? 'text-black' : 'text-g600'}`}>{price}</span>
        </span>
      </button>
    )
  }

  return (
    <StepCard
      step={1}
      title="Delivery Details"
      subtitle="Tell us where to deliver and install your solar bundle"
      onBack={() => nav(`/product/${app.bundle.slug}`)}
      saving={saving}
      footer={<PrimaryButton onClick={next}>Continue</PrimaryButton>}
    >
      <div className="flex flex-col gap-4">
        <div className="flex justify-end -mb-2">
          <button
            type="button"
            onClick={() => change({ ...SAMPLE_ADDRESS })}
            className={`${dg} text-[13px] leading-[16px] font-medium text-[#027a48] underline underline-offset-2`}
          >
            Fill with a sample address
          </button>
        </div>
        <Field label="Street address" error={errors.street}>
          <label className={inputBox} data-error={errors.street ? 'true' : undefined}>
            <input value={d.street} onChange={(e) => change({ street: e.target.value })} placeholder="e.g 14 Adeyemi Street" autoComplete="off" className={inputText} />
          </label>
        </Field>
        <Field label="State" error={errors.state}>
          <Select label="State" value={d.state} options={states} placeholder="Select state" onChange={(v) => change({ state: v, lga: '' })} error={!!errors.state} {...selectProps} />
        </Field>
        <Field label="Local government area (LGA)" error={errors.lga}>
          {lgaList || !d.state ? (
            <Select label="Local government area" value={d.lga} options={lgaList ?? []} placeholder={d.state ? 'Select' : 'Select a state first'} onChange={(v) => change({ lga: v })} error={!!errors.lga} {...selectProps} />
          ) : (
            <label className={inputBox} data-error={errors.lga ? 'true' : undefined}>
              <input value={d.lga} onChange={(e) => change({ lga: e.target.value })} placeholder="Type your LGA" className={inputText} />
            </label>
          )}
        </Field>
        <Field label="Nearest Landmark">
          <label className={inputBox}>
            <input value={d.landmark} onChange={(e) => change({ landmark: e.target.value })} placeholder="e.g beside gateway station" autoComplete="off" className={inputText} />
          </label>
        </Field>
        <InfoNote className="mt-1">Delivered in 2–3 working days in Lagos, 5–7 elsewhere, after your financing is paid out.</InfoNote>
        <div className="mt-2 flex flex-col gap-[22px]">
          <p className={`${dg} text-[16px] leading-[18px] font-semibold text-g900`}>Do you want us to install it?</p>
          <div role="radiogroup" aria-label="Installation" className={`grid gap-[18px] ${desktop ? 'grid-cols-2' : 'grid-cols-1'}`}>
            {installCard('me', 'install_tile', 'Install it for me', 'By a Rivy-approved installer.', naira(INSTALL_FEE))}
            {installCard('own', 'user_tile', 'I’ll arrange my own', 'You find your own installer.', 'Not Included')}
          </div>
        </div>
      </div>
    </StepCard>
  )
}

// ---- 02 Choose your plan --------------------------------------------------------------------------------
function SliderCard({
  title,
  min,
  max,
  step,
  value,
  onChange,
  minLabel,
  maxLabel,
  display,
}: {
  title: string
  min: number
  max: number
  step: number
  value: number
  onChange: (v: number) => void
  minLabel: string
  maxLabel: string
  display: string
}) {
  const fill = ((value - min) / (max - min)) * 100
  const clamp = (v: number) => Math.min(max, Math.max(min, v))
  return (
    <div className="rounded-[16px] bg-g50 p-4 flex flex-col gap-[14px]">
      <p className={`${dg} text-[16px] leading-[18px] font-semibold text-g900`}>{title}</p>
      <span className="h-px bg-g200" />
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-[5px]">
          <div className={`flex justify-between ${dg} text-[14px] leading-[18px] font-medium text-g500`}>
            <span>{minLabel}</span>
            <span>{maxLabel}</span>
          </div>
          <input
            type="range"
            className="range"
            min={min}
            max={max}
            step={step}
            value={value}
            onChange={(e) => onChange(Number(e.target.value))}
            aria-label={title}
            aria-valuetext={display}
            style={{ ['--fill' as string]: `${fill}%` }}
          />
        </div>
        <div className="flex h-14 rounded-[8px] border border-g300 bg-white overflow-hidden">
          <button type="button" onClick={() => onChange(clamp(value - step))} disabled={value <= min} aria-label="Less" className="grid place-items-center w-14 border-r border-g300 disabled:opacity-40 hover:bg-g50">
            <Icon name="minus" size={20} />
          </button>
          <span className={`flex-1 grid place-items-center ${dg} text-[16px] leading-[18px] font-semibold text-g900 tnum`} aria-live="polite">
            {display}
          </span>
          <button type="button" onClick={() => onChange(clamp(value + step))} disabled={value >= max} aria-label="More" className="grid place-items-center w-14 border-l border-g300 disabled:opacity-40 hover:bg-g50">
            <Icon name="plus" size={20} />
          </button>
        </div>
      </div>
    </div>
  )
}

export function Plan() {
  const app = useApp()
  const nav = useNavigate()
  const [open, setOpen] = useState(true)
  const { upfront, monthly } = estimate(app.bundle.price, app.upfrontPct, app.months)
  return (
    <StepCard
      step={2}
      title="Choose your plan"
      subtitle="You can choose to pay a portion now and the rest later."
      onBack={() => nav('/apply/delivery')}
      footer={
        <PrimaryButton
          onClick={() => {
            app.markDone('plan')
            nav('/apply/verification')
          }}
        >
          Continue
        </PrimaryButton>
      }
    >
      <div className="flex flex-col gap-[14px]">
        <SliderCard
          title="How much can you pay upfront?"
          min={UPFRONT_MIN}
          max={UPFRONT_MAX}
          step={UPFRONT_STEP}
          value={app.upfrontPct}
          onChange={(v) => app.set({ upfrontPct: v })}
          minLabel={`[Min] ${UPFRONT_MIN}%`}
          maxLabel={`[Max] ${UPFRONT_MAX}%`}
          display={`${app.upfrontPct}% · ${naira(upfront)}`}
        />
        <SliderCard
          title="How long do you want to repay over?"
          min={MONTHS_MIN}
          max={MONTHS_MAX}
          step={1}
          value={app.months}
          onChange={(v) => app.set({ months: v })}
          minLabel={`[Min] ${MONTHS_MIN} Months`}
          maxLabel={`[Max] ${MONTHS_MAX} Months`}
          display={`${app.months} Months`}
        />
        <div className="rounded-[16px] bg-g50">
          <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} className="w-full flex items-center justify-between px-4 py-4">
            <span className="flex items-center gap-[6px]">
              <span className={`${dg} text-[14px] leading-[18px] font-bold text-[#192230]`}>Your estimate</span>
              <span className={`h-6 px-[10px] rounded-full bg-[#e9f0f6] ${dg} text-[14px] leading-[20px] font-medium text-[#002544] grid place-items-center`}>Not an offer</span>
            </span>
            <span className={`grid place-items-center size-[22px] rounded-full bg-g100 transition-transform ${open ? '' : 'rotate-180'}`}>
              <svg width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden="true">
                <path d="M2 6.5L5 3.5l3 3" stroke="#475467" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
          </button>
          {open && (
            <div className="border-t border-g100">
              <Row label="Upfront" value={naira(upfront)} />
              <Row label="Monthly Payment" value={naira(monthly)} />
              <Row label="Duration" value={`${app.months} months`} />
              <div className="flex gap-[6px] px-4 py-4">
                <Icon name="info" size={16} className="mt-[1px] shrink-0" />
                <p className={`${dg} text-[16px] leading-[18px] font-medium text-g500`}>Estimate before interest and fees. Your offer will show the exact monthly amount before you accept anything.</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </StepCard>
  )
}

// ---- 03 Verification --------------------------------------------------------------------------------------
type Method = 'mono' | 'pdf' | 'express'
type Flow =
  | null
  | { kind: 'connecting' }
  | { kind: 'mono-success' }
  | { kind: 'banks' }
  | { kind: 'bank'; bank: (typeof banks)[number] }
  | { kind: 'retrieving'; bank: (typeof banks)[number]; status: 'retrieving' | 'received' }
  | { kind: 'express-success'; bank: (typeof banks)[number] }

const SAMPLE_BVN = '12345678901'
const nowTime = () => new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })

function MethodCard({ id, on, onPick, icon, title, text, extra, tag, fastest }: { id: Method; on: boolean; onPick: (m: Method) => void; icon: string; title: string; text: string; extra?: ReactNode; tag?: string; fastest?: boolean }) {
  return (
    <div className="relative h-full">
      {fastest && <span className={`absolute right-[33px] -top-[13px] z-10 h-[25px] px-3 rounded-full bg-black grid place-items-center ${dg} text-[12px] leading-[16px] font-medium text-white`}>FASTEST</span>}
      <div
        role="radio"
        tabIndex={0}
        aria-checked={on}
        onClick={() => onPick(id)}
        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onPick(id))}
        className={`h-full cursor-pointer rounded-[16px] border p-4 flex flex-col gap-3 transition-colors ${on ? 'bg-[#ecfdf3] border-[#a6f4c5]' : 'bg-g50 border-g200 hover:border-g300'}`}
      >
        <div className="flex items-start justify-between gap-2">
          <Icon name={icon} size={40} />
          <span className="flex items-center gap-2">
            {tag && <span className={`h-[22px] px-2 rounded-full bg-[#e9f0f6] ${dg} text-[12px] leading-[18px] font-semibold text-[#002544] grid place-items-center`}>{tag}</span>}
            {on ? (
              <span className="grid place-items-center size-[17px] rounded-full bg-[#004410]">
                <svg width="9" height="9" viewBox="0 0 10 10" fill="none" aria-hidden="true">
                  <path d="M2 5.2l2 2L8 3" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
            ) : (
              <span className="size-[14px] rounded-full border border-g300 bg-white" />
            )}
          </span>
        </div>
        <div className="flex flex-col gap-1">
          <p className={`${dg} text-[16px] leading-[18px] font-medium text-g900`}>{title}</p>
          <p className={`${dg} text-[14px] leading-[18px] font-medium text-g900`}>{text}</p>
          {extra}
        </div>
      </div>
    </div>
  )
}

function SuccessModal({ open, title, text, onContinue }: { open: boolean; title: string; text: string; onContinue: () => void }) {
  return (
    <Modal open={open} onClose={onContinue} label={title} width={490}>
      <div className="relative px-5 lg:px-7 pt-10 pb-7 flex flex-col items-center text-center">
        <CloseButton onClick={onContinue} className="absolute right-4 top-4" />
        <Icon name="success_56" size={56} />
        <p className="mt-4 font-dg text-[22px] leading-[28px] font-semibold tracking-[-0.02em] text-g900">{title}</p>
        <p className={`mt-2 max-w-[340px] ${dg} text-[14px] leading-[18px] font-medium text-g600`}>{text}</p>
        <div className="mt-6 w-full">
          <PrimaryButton onClick={onContinue}>Continue</PrimaryButton>
        </div>
      </div>
    </Modal>
  )
}

function ModalHead({ title, sub, onClose }: { title: string; sub?: string; onClose: () => void }) {
  return (
    <div className="flex items-start justify-between gap-4 px-5 pt-5 pb-4 border-b border-g200">
      <div className="flex flex-col gap-1">
        <p className="font-dg text-[20px] leading-[24px] font-semibold tracking-[-0.02em] text-g900">{title}</p>
        {sub && <p className={`${dg} text-[14px] leading-[18px] font-medium text-g600`}>{sub}</p>}
      </div>
      <CloseButton onClick={onClose} className="shrink-0" />
    </div>
  )
}

function BankLogo({ src, size = 30 }: { src: string; size?: number }) {
  return <img src={src} alt="" width={size} height={size} className="rounded-full shrink-0" />
}

export function Verification() {
  const app = useApp()
  const nav = useNavigate()
  const desktop = useDesktop()
  const [method, setMethod] = useState<Method>(app.statement?.via ?? 'mono')
  const [flow, setFlow] = useState<Flow>(null)
  const [pdfPage, setPdfPage] = useState(false)
  const [bankQuery, setBankQuery] = useState('')
  const [pdfName, setPdfName] = useState<string | null>(null)
  const [howOpen, setHowOpen] = useState(true)
  const timers = useRef<number[]>([])
  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), [])
  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms))

  const st = app.statement
  const received = (s: Statement) => app.set({ statement: s })
  const goReview = () => {
    app.markDone('verification')
    nav('/apply/review')
  }

  const startMono = () => {
    setFlow({ kind: 'connecting' })
    later(() => {
      received({ via: 'mono', at: nowTime() })
      setFlow({ kind: 'mono-success' })
    }, 1500)
  }

  const requestExpress = (bank: (typeof banks)[number]) => {
    setFlow({ kind: 'retrieving', bank, status: 'retrieving' })
    later(() => {
      received({ via: 'express', bank: bank.name, at: nowTime() })
      setFlow((f) => (f && f.kind === 'retrieving' ? { ...f, status: 'received' } : f))
      later(() => setFlow((f) => (f && f.kind === 'retrieving' ? { kind: 'express-success', bank } : f)), 900)
    }, 2800)
  }

  const pick = (m: Method) => {
    setMethod(m)
    if (m === 'express' && !(st?.via === 'express')) setFlow({ kind: 'banks' })
  }

  const filtered = banks.filter((b) => b.name.toLowerCase().includes(bankQuery.trim().toLowerCase()))
  const unsupported = bankQuery.trim().length > 1 && filtered.length === 0

  // Primary button follows the chosen method
  const primary = () => {
    if (st) return goReview()
    if (method === 'mono') return startMono()
    if (method === 'pdf') return setPdfPage(true)
    return setFlow({ kind: 'banks' })
  }
  const primaryLabel = st ? 'Continue' : method === 'mono' ? 'Connect with mono' : method === 'pdf' ? 'Upload a PDF' : 'Choose your bank'

  const statementLine = st
    ? st.via === 'mono'
      ? 'Linked with Mono. We’ll check it covers 6 months.'
      : st.via === 'express'
        ? `Received from ${st.bank} by Express statement.`
        : 'PDF uploaded. We’ll check it covers 6 months.'
    : 'Upload or connect for to get statement'

  // ---- Upload a PDF (its own screen in the design) ----
  if (pdfPage) {
    return (
      <StepCard
        step={3}
        title="Upload your bank statement"
        subtitle="We use it to check that repayments fit your income."
        onBack={() => setPdfPage(false)}
        footer={
          pdfName ? (
            <PrimaryButton
              onClick={() => {
                received({ via: 'pdf', at: nowTime() })
                setPdfPage(false)
              }}
            >
              Use this statement
            </PrimaryButton>
          ) : (
            <PrimaryButton
              onClick={() => {
                setPdfPage(false)
                setMethod('mono')
                startMono()
              }}
            >
              Connect with Mono instead
            </PrimaryButton>
          )
        }
      >
        <div className="flex flex-col gap-4">
          <InfoNote>It confirms who you are. It doesn’t let anyone take money from your account. Forgot it? Dial *565*0# from the phone number your bank has.</InfoNote>
          <button
            type="button"
            onClick={() => setPdfName('sample-bank-statement.pdf')}
            className="rounded-[16px] border border-dashed border-g300 bg-white px-4 py-8 flex flex-col items-center gap-3 hover:bg-g50"
          >
            {pdfName ? (
              <>
                <Icon name="pdf_tile" size={40} />
                <span className={`${dg} text-[14px] font-semibold text-g900`}>{pdfName}</span>
                <span className={`${dg} text-[12px] text-g500`}>Sample file. Nothing leaves this page.</span>
              </>
            ) : (
              <>
                <span className="grid place-items-center size-10 rounded-full bg-mint-50">
                  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
                    <path d="M9 12V3m0 0L5.5 6.5M9 3l3.5 3.5M3 12.5V14a1.5 1.5 0 001.5 1.5h9A1.5 1.5 0 0015 14v-1.5" stroke="#00905d" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
                <span className={`${dg} text-[14px] font-semibold text-g900 underline`}>{desktop ? 'Click to upload or drag a PDF here' : 'Click to upload'}</span>
                <span className={`${dg} text-[12px] text-g500`}>(PDF only, file size no more than 10MB) · this demo attaches a sample file</span>
              </>
            )}
          </button>
          <div className="rounded-[16px] bg-g50">
            <button type="button" onClick={() => setHowOpen((o) => !o)} aria-expanded={howOpen} className="w-full flex items-center justify-between px-4 py-4">
              <span className={`${dg} text-[14px] leading-[18px] font-semibold text-g900`}>See how to upload bank statement</span>
              <span className={`transition-transform ${howOpen ? '' : 'rotate-180'}`}>
                <Icon name="chev_up_tile" size={22} />
              </span>
            </button>
            {howOpen && (
              <ol className="border-t border-g100">
                {[
                  ['Open your bank app', 'Sign in and go to Accounts, then choose your main account.'],
                  ['Find Statements', 'Look for Statements or Documents. Set the range to the last 6 months.'],
                  ['Select Date Range', 'Choose the last 6 months.'],
                  ['Download as PDF', 'Pick PDF if asked for a format, then save it to your phone.'],
                  ['Come back and upload', 'Tap to upload and choose the file you just saved.'],
                ].map(([h, p], i) => (
                  <li key={h} className="flex gap-3 px-4 py-4 border-b border-g100 last:border-0">
                    <span className={`grid place-items-center size-5 rounded-full bg-black ${dg} text-[11px] font-semibold text-white shrink-0`}>{i + 1}</span>
                    <span className="flex flex-col gap-1">
                      <span className={`${dg} text-[14px] leading-[18px] font-medium text-g900`}>{h}</span>
                      <span className={`${dg} text-[14px] leading-[18px] text-g600`}>{p}</span>
                    </span>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </div>
      </StepCard>
    )
  }

  return (
    <StepCard
      step={3}
      title="Verify your BVN and bank statement"
      subtitle="We use these to confirm who you are and check that repayments fit your income."
      onBack={() => nav('/apply/plan')}
      footer={
        <div className="flex flex-col items-center gap-[15px]">
          <PrimaryButton onClick={primary} busy={flow?.kind === 'connecting'}>
            {flow?.kind === 'connecting' ? 'Connecting to Mono…' : primaryLabel}
          </PrimaryButton>
          {!st && (
            <button type="button" onClick={goReview} className={`${dg} text-[14px] leading-[24px] font-medium text-g900 underline`}>
              Add my statement later
            </button>
          )}
        </div>
      }
    >
      <div className="flex flex-col gap-[10px]">
        <Field label="Bank Verification Number">
          <label className={`${inputBox} !bg-g50`}>
            <input value={SAMPLE_BVN} readOnly inputMode="numeric" aria-describedby="bvn-note" className={`${inputText} tracking-[0.12em] text-g600`} />
            <span className={`ml-2 shrink-0 h-[22px] px-2 rounded-full bg-[#e9f0f6] ${dg} text-[12px] leading-[22px] font-semibold text-[#002544]`}>Sample</span>
          </label>
        </Field>
        <InfoNote>It confirms who you are. It doesn’t let anyone take money from your account. Forgot it? Dial *565*0# from the phone number your bank has.</InfoNote>
        <p id="bvn-note" className={`${dg} text-[12px] leading-[16px] text-g500`}>
          This demo fills in a sample number and never asks for your real BVN.
        </p>
      </div>
      <div className="my-6 h-px bg-g200 -mx-10 max-lg:-mx-4" />
      <div className="flex flex-col gap-5">
        <div className="rounded-[16px] border border-g200 bg-g50 p-3 flex items-center gap-4">
          <Icon name="bank_tile" size={40} />
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <p className={`${dg} text-[16px] leading-[18px] font-medium text-g900`}>Bank Statement</p>
              {st ? (
                <span className={`h-[22px] px-2 rounded-full bg-[#ecfdf3] ${dg} text-[12px] leading-[18px] font-semibold text-[#027a48] grid place-items-center`}>Received</span>
              ) : flow?.kind === 'retrieving' ? (
                <span className={`h-[22px] px-2 rounded-full bg-[#fffaeb] ${dg} text-[12px] leading-[18px] font-semibold text-[#b54708] grid place-items-center`}>Retrieving</span>
              ) : (
                <span className={`h-[22px] px-2 rounded-full bg-[#e9f0f6] ${dg} text-[12px] leading-[18px] font-semibold text-[#002544] grid place-items-center`}>Required</span>
              )}
            </div>
            <p className={`mt-[6px] ${dg} text-[14px] leading-[18px] font-medium text-g900`}>{statementLine}</p>
          </div>
        </div>
        <div role="radiogroup" aria-label="How to share your statement" className="flex flex-col gap-4">
          <div className="pt-[14px]">
            <MethodCard id="mono" on={method === 'mono'} onPick={pick} icon="mono_tile" fastest title="Connect with Mono" text="Mono gets read-only access, so we can't move your money. Make sure internet banking is on for your account." />
          </div>
          <div className={`grid gap-4 ${desktop ? 'grid-cols-2' : 'grid-cols-1'}`}>
            <MethodCard id="pdf" on={method === 'pdf'} onPick={pick} icon="pdf_tile" title="Upload a PDF" text="Download it from your bank app, then upload it here." />
            <MethodCard
              id="express"
              on={method === 'express'}
              onPick={pick}
              icon="express_tile"
              tag={`${naira(EXPRESS_FEE)} Fee`}
              title="Express statement"
              text="We request it from your bank for you. The fee is added to your loan."
              extra={
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    setMethod('express')
                    setFlow({ kind: 'banks' })
                  }}
                  className={`mt-1 self-start ${dg} text-[14px] leading-[18px] font-semibold text-black underline`}
                >
                  See supported banks
                </button>
              }
            />
          </div>
        </div>
      </div>

      {/* Mono */}
      <SuccessModal open={flow?.kind === 'mono-success'} title="Bank connected" text="We’ve received your 6-month statement from Mono. You’re all set for this step." onContinue={() => setFlow(null)} />

      {/* Express: supported banks */}
      <Modal open={flow?.kind === 'banks'} onClose={() => setFlow(null)} label="Banks we support for Express statement" width={520}>
        <ModalHead title="Banks we support for Express statement" sub={`Express works with these banks only. The ${naira(EXPRESS_FEE)} fee is added to your loan.`} onClose={() => setFlow(null)} />
        <div className="px-5 pt-4">
          <label className={`${inputBox} gap-2`}>
            <Icon name="search_lg_16" size={16} />
            <input value={bankQuery} onChange={(e) => setBankQuery(e.target.value)} placeholder="Search" aria-label="Search banks" className={inputText} />
          </label>
        </div>
        {unsupported ? (
          <div className="px-5 pt-8 pb-6 flex flex-col items-center text-center">
            <span className="grid place-items-center size-12 rounded-full bg-g100">
              <Icon name="search_lg_31" size={24} />
            </span>
            <p className="mt-4 font-dg text-[22px] leading-[26px] font-semibold tracking-[-0.02em] text-g900 max-w-[260px]">We don’t support {bankQuery.trim()} for Express yet.</p>
            <p className={`mt-2 ${dg} text-[14px] leading-[18px] font-medium text-g600 max-w-[240px]`}>You can still share your statement another way.</p>
            <div className="mt-6 w-full grid grid-cols-2 gap-3 max-lg:grid-cols-1">
              <PrimaryButton
                onClick={() => {
                  setFlow(null)
                  setMethod('mono')
                  startMono()
                }}
              >
                Connect with Mono
              </PrimaryButton>
              <button
                type="button"
                onClick={() => {
                  setFlow(null)
                  setMethod('pdf')
                  setPdfPage(true)
                }}
                className={`h-12 rounded-[12px] border border-mint bg-[#f2fdf9] ${dg} text-[14px] font-medium text-[#00905d]`}
              >
                Upload a PDF
              </button>
            </div>
          </div>
        ) : (
          <ul className="px-5 py-3">
            {filtered.map((b) => (
              <li key={b.id}>
                <button type="button" onClick={() => setFlow({ kind: 'bank', bank: b })} className="w-full flex items-center justify-between gap-3 py-[9px] border-b border-g200 last:border-0 hover:bg-g50 -mx-2 px-2 rounded-[8px]">
                  <span className="flex items-center gap-[9px]">
                    <BankLogo src={b.logo} />
                    <span className={`${dg} text-[16px] leading-[18px] font-semibold text-g900`}>{b.name}</span>
                  </span>
                  <Icon name="chev_right_20" size={20} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </Modal>

      {/* Express: bank selected */}
      <Modal open={flow?.kind === 'bank'} onClose={() => setFlow(null)} label="Express statement" width={520}>
        {flow?.kind === 'bank' && (
          <>
            <ModalHead title="Express statement" onClose={() => setFlow(null)} />
            <div className="px-5 py-4 flex flex-col gap-4">
              <div className="flex items-center justify-between rounded-[12px] border border-[#a6f4c5] bg-[#ecfdf3] px-3 py-3">
                <span className="flex items-center gap-3">
                  <BankLogo src={flow.bank.logo} size={36} />
                  <span className="flex flex-col">
                    <span className={`${dg} text-[12px] leading-[16px] text-g600`}>Your Bank</span>
                    <span className={`${dg} text-[16px] leading-[18px] font-semibold text-g900`}>{flow.bank.name}</span>
                  </span>
                </span>
                <button type="button" onClick={() => setFlow({ kind: 'banks' })} className={`${dg} text-[14px] font-semibold text-[#027a48] underline`}>
                  Change Bank
                </button>
              </div>
              <Field label="Ticket Number">
                <label className={`${inputBox} !bg-g50`}>
                  <input value="DEMO-482931" readOnly className={`${inputText} text-g600`} aria-label="Ticket number (sample)" />
                </label>
              </Field>
              <Field label="Statement Password">
                <label className={`${inputBox} !bg-g50`}>
                  <input type="password" value="sample-pass" readOnly className={`${inputText} text-g600`} aria-label="Statement password (sample)" />
                </label>
              </Field>
              <p className={`${dg} text-[12px] leading-[16px] text-g500 -mt-2`}>Sample values. Your bank sends these by SMS or email; this demo never asks for real ones.</p>
              <InfoNote>{naira(EXPRESS_FEE)} is added to your loan. Nothing is charged until you accept an offer.</InfoNote>
              <div className="flex flex-col items-center gap-3 pt-1">
                <PrimaryButton onClick={() => requestExpress(flow.bank)}>Request statement</PrimaryButton>
                <button
                  type="button"
                  onClick={() => {
                    setFlow(null)
                    goReview()
                  }}
                  className={`${dg} text-[14px] leading-[24px] font-medium text-g900 underline`}
                >
                  Add my statement later
                </button>
              </div>
            </div>
          </>
        )}
      </Modal>

      {/* Express: retrieving */}
      <Modal open={flow?.kind === 'retrieving'} onClose={() => setFlow(null)} label="Retrieving your statement" width={520}>
        {flow?.kind === 'retrieving' && (
          <>
            <ModalHead title="Retrieving your statement" sub={`From ${flow.bank.name}. This can take a little while.`} onClose={() => setFlow(null)} />
            <div className="px-5 py-4 flex flex-col gap-4">
              <div className={`flex items-center gap-3 rounded-[12px] border px-3 py-3 ${flow.status === 'received' ? 'border-[#a6f4c5] bg-[#ecfdf3]' : 'border-[#b9e6fe] bg-[#f5fbff]'}`}>
                <Icon name={flow.status === 'received' ? 'success_56' : 'hourglass_tile44'} size={36} className={flow.status === 'received' ? '' : 'animate-pulse'} />
                <span className="flex-1 min-w-0 flex flex-col">
                  <span className={`${dg} text-[16px] leading-[18px] font-semibold text-g900`}>Express statement</span>
                  <span className={`${dg} text-[13px] leading-[18px] text-g600 truncate`}>{flow.bank.name} · Ticket ···· 2931</span>
                </span>
                <span
                  className={`h-[22px] px-2 rounded-full ${dg} text-[12px] leading-[18px] font-semibold grid place-items-center ${flow.status === 'received' ? 'bg-white text-[#027a48]' : 'bg-[#e0f2fe] text-[#026aa2]'}`}
                >
                  {flow.status === 'received' ? 'Received' : 'Retrieving'}
                </span>
              </div>
              <InfoNote>You don’t have to wait here. Keep going and we’ll tell you when it’s ready, by SMS and under Updates.</InfoNote>
              <div className="flex flex-col items-center gap-3 pt-1">
                <PrimaryButton onClick={() => setFlow(null)}>Continue</PrimaryButton>
                <button type="button" onClick={() => setFlow(null)} className={`${dg} text-[14px] leading-[24px] font-medium text-g900 underline`}>
                  Use a different way
                </button>
              </div>
            </div>
          </>
        )}
      </Modal>
      <SuccessModal
        open={flow?.kind === 'express-success'}
        title="Statement received"
        text={flow?.kind === 'express-success' ? `We’ve received your 6-month statement from ${flow.bank.name}. You’re all set for this step.` : ''}
        onContinue={() => setFlow(null)}
      />
    </StepCard>
  )
}

// ---- 04 Review and consent -----------------------------------------------------------------------------
const TERMS = [
  ['Delivery Timeline', true],
  ['Lagos Residents: Delivery takes approximately 3 to 4 working days after disbursement.', false],
  ['Outside Lagos: Delivery takes approximately 5 to 7 working days after disbursement.', false],
  ['Installation Terms, Site Requirements & Property Consent', true],
  ['Please note the following regarding the installation process:', false],
  ['Installation is expected to commence and be completed within 4 to 6 working days after disbursement and delivery of the equipment.', false],
  ['A site assessment or engagement with the client and/or installer may be required before or after disbursement and prior to the commencement of installation.', false],
  ['Free installation applies to standard installations only within Lagos. Buildings above 25m in height, extended cable distances, or locations with complex roof access may require additional materials, equipment, or labor costs. Any additional requirements will be communicated after site inspection.', false],
  ['Where installation is not carried out by our authorized team, we shall not be held liable for installation-related issues, damages, or performance faults. Incorrect installation may also affect the validity of the product warranty.', false],
  ['For installations on rented, leased, or tenant-occupied properties, the customer confirms that they have obtained all necessary approvals and permissions from the property owner or landlord prior to installation.', false],
  ['The customer accepts full responsibility for securing written landlord consent where required for rooftop solar PV installations or any structural modifications associated with the installation process.', false],
  ['The Company shall not be held liable for:', false],
  ['Any breach of tenancy or lease agreements arising from the installation;', false],
  ['Any disputes between tenant and landlord relating to the installed system;', false],
  ['Any costs associated with removal, relocation, reinstatement, or reversal of the installation requested by the landlord or property owner after installation has been completed.', false],
  ['Where requested by the Company, customers must provide evidence of landlord consent before installation or project commencement. Failure to provide such consent may result in project delays, suspension, or cancellation.', false],
  ['The Company reserves the right to decline or postpone installation on any property where ownership status or landlord approval cannot be satisfactorily verified.', false],
] as const

function TermsModal({ open, onClose, onAgree }: { open: boolean; onClose: () => void; onAgree: () => void }) {
  return (
    <Modal open={open} onClose={onClose} label="Terms of Service" width={620}>
      <div className="flex items-center justify-between px-5 lg:px-7 pt-6 pb-4">
        <p className="font-dg text-[24px] leading-[28px] font-semibold tracking-[-0.02em] text-[#00905d]">Terms of Service</p>
        <CloseButton onClick={onClose} />
      </div>
      <div className="px-5 lg:px-7">
        <div className="rounded-[16px] bg-g50 px-5 py-5 max-h-[52vh] overflow-auto flex flex-col gap-3">
          {TERMS.map(([t, head]) => (
            <p key={t} className={`font-dg text-[15px] leading-[20px] tracking-[0.01em] text-black ${head ? 'font-semibold' : 'font-medium'}`}>
              {t}
            </p>
          ))}
        </div>
      </div>
      <div className="px-5 lg:px-7 pt-5 pb-6">
        <PrimaryButton onClick={onAgree}>I’ve read the terms</PrimaryButton>
      </div>
    </Modal>
  )
}

export function Review() {
  const app = useApp()
  const nav = useNavigate()
  const [terms, setTerms] = useState(false)
  const [busy, setBusy] = useState(false)
  const { delivery: d, statement: st, totals } = app
  const address = d.street ? [d.street, d.lga, d.state].filter(Boolean).join(', ') : null
  const items: { label: string; value: string; edit?: string; muted?: boolean }[] = [
    { label: 'Items', value: app.bundle.short.charAt(0).toUpperCase() + app.bundle.short.slice(1) },
    { label: 'Deliver to', value: address ?? 'Not added yet', edit: '/apply/delivery', muted: !address },
    { label: 'Installation', value: d.install === 'me' ? `Yes, ${naira(INSTALL_FEE)}` : 'No, I’ll arrange my own', edit: '/apply/delivery' },
    { label: 'Upfront', value: `${naira(totals.upfront)} (${app.upfrontPct}%), after your offer`, edit: '/apply/plan' },
    { label: 'Repay', value: `About ${naira(totals.monthly)} a month for ${app.months} months`, edit: '/apply/plan' },
    {
      label: 'Bank statement',
      value: st ? (st.via === 'mono' ? 'Linked with Mono, being checked' : st.via === 'express' ? `Express statement from ${st.bank}, being checked` : 'PDF uploaded, being checked') : 'Not added yet',
      edit: '/apply/verification',
      muted: !st,
    },
    { label: 'Contact', value: SAMPLE_PHONE },
  ]
  const submit = () => {
    setBusy(true)
    window.setTimeout(() => {
      app.markDone('review')
      nav('/apply/submitted')
    }, 900)
  }
  return (
    <StepCard
      step={4}
      title="Check and submit"
      subtitle="Make sure everything is right. You can change anything before you send it."
      onBack={() => nav('/apply/verification')}
      footer={
        <PrimaryButton onClick={submit} disabled={!app.consent} busy={busy}>
          {busy ? 'Submitting…' : 'Submit application'}
        </PrimaryButton>
      }
    >
      <div className="rounded-[16px] bg-g50">
        {items.map((it) => (
          <div key={it.label} className="flex items-start justify-between gap-3 px-4 py-4 border-b border-g200/70">
            <div className="flex flex-col gap-1 min-w-0">
              <span className={`${dg} text-[14px] lg:text-[16px] leading-[18px] font-medium text-g500`}>{it.label}</span>
              <span className={`${dg} text-[14px] lg:text-[16px] leading-[18px] font-semibold ${it.muted ? 'text-g500' : 'text-g900'}`}>{it.value}</span>
            </div>
            {it.edit && (
              <button type="button" onClick={() => nav(it.edit!)} className={`${dg} text-[14px] lg:text-[16px] leading-[18px] font-semibold text-[#027a48] underline shrink-0`}>
                Edit
              </button>
            )}
          </div>
        ))}
        <label className="flex items-start gap-3 px-4 py-4 cursor-pointer">
          <input type="checkbox" checked={app.consent} onChange={(e) => app.set({ consent: e.target.checked })} className="peer sr-only" />
          <span className="mt-[1px] grid place-items-center size-[18px] shrink-0 rounded-[5px] border border-[#00905d] bg-white peer-checked:bg-[#ecfdf3] peer-focus-visible:ring-4 peer-focus-visible:ring-mint/30" aria-hidden="true">
            {app.consent && (
              <svg width="11" height="11" viewBox="0 0 12 12" fill="none">
                <path d="M2.5 6.2l2.3 2.3L9.5 3.8" stroke="#00905d" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
          </span>
          <span className={`${dg} text-[14px] leading-[18px] font-medium text-g500`}>
            I have read the terms, including the interest, fees and repayment schedule.{' '}
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault()
                setTerms(true)
              }}
              className="text-[#00905d] underline"
            >
              Read Full Terms
            </button>
          </span>
        </label>
      </div>
      <TermsModal
        open={terms}
        onClose={() => setTerms(false)}
        onAgree={() => {
          app.set({ consent: true })
          setTerms(false)
        }}
      />
    </StepCard>
  )
}

// ---- Application submitted ----------------------------------------------------------------------------------
export function Submitted() {
  const app = useApp()
  const nav = useNavigate()
  const desktop = useDesktop()
  usePageTitle('Application submitted')
  const { totals, statement: st, delivery: d } = app
  const address = d.street ? [d.street, d.lga, d.state].filter(Boolean).join(', ') : 'Not added yet'
  return (
    <div className={`bg-white ${desktop ? 'w-full max-w-[560px] rounded-[16px] border border-g200' : 'min-h-[100dvh]'}`}>
      <div className="flex flex-col items-center text-center px-6 pt-12 pb-8 border-b border-g200">
        <Icon name="success_56" size={desktop ? 56 : 62} />
        <h1 className="mt-5 font-dg text-[24px] leading-[28px] font-semibold tracking-[-0.02em] text-g900">Application Submitted</h1>
      </div>
      <div className="px-4 lg:px-7 py-5 flex flex-col gap-4">
        <div className="flex items-start gap-3 rounded-[12px] border border-[#fedf89] bg-[#fffcf5] px-3 py-3">
          <Icon name="clock_tile" size={36} className="shrink-0" />
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <p className={`${dg} text-[16px] leading-[18px] font-semibold text-g900`}>Bank Statement</p>
              <span className={`${dg} text-[12px] leading-[16px] font-semibold text-[#dc6803]`}>{st ? 'Checking' : 'Needed'}</span>
            </div>
            <p className={`mt-1 ${dg} text-[13px] leading-[18px] text-g600`}>{st ? `Received by ${st.at}. We will check it within 2 hours.` : 'Add it under Updates so we can finish reviewing your application.'}</p>
          </div>
        </div>
        <div className="rounded-[16px] bg-g50">
          <div className="flex items-center justify-between gap-2 px-4 py-4 border-b border-g100">
            <span className={`${dg} text-[16px] leading-[18px] font-semibold text-g900`}>Your Order</span>
            <span className={`h-6 px-[10px] rounded-full border border-mint-100 bg-[#e8fcf6] ${dg} text-[12px] leading-[22px] text-g600`}>Application ID {app.applicationId}</span>
          </div>
          <div className="px-4 py-4 border-b border-g100 flex flex-col gap-1">
            <span className={`${dg} text-[14px] leading-[18px] font-medium text-g500`}>Items</span>
            <span className={`${dg} text-[16px] leading-[18px] font-semibold text-g900`}>{app.bundle.short.charAt(0).toUpperCase() + app.bundle.short.slice(1)}</span>
          </div>
          <Row label="Delivery" value={naira(totals.delivery)} />
          <Row label="Installation" value={d.install === 'me' ? naira(INSTALL_FEE) : 'Not included'} />
          {app.promo && <Row label={PROMO.label} value={`−${naira(PROMO.amount)}`} valueClass="!text-[#00905d]" />}
          <Row label="Upfront, after your offer" value={`${naira(totals.upfront)} (${app.upfrontPct}%)`} />
          <Row label="Monthly Payment" value={`${naira(totals.monthly)} × ${app.months}`} />
          <div className="px-4 py-4 border-b border-g100 flex flex-col gap-1">
            <span className={`${dg} text-[14px] leading-[18px] font-medium text-g500`}>Deliver to</span>
            <span className={`${dg} text-[16px] leading-[18px] font-semibold text-g900`}>{address}</span>
          </div>
          <div className="flex items-center justify-between px-4 py-4">
            <span className={`${dg} text-[16px] leading-[18px] font-medium text-black`}>Total</span>
            <span className="font-dg text-[24px] leading-[28px] font-semibold tracking-[-0.02em] text-[#00905d] tnum">{naira(totals.total)}</span>
          </div>
        </div>
      </div>
      <div className="px-4 lg:px-7 pt-2 pb-8 flex flex-col items-center gap-4 border-t border-g200 mt-2">
        <div className="w-full pt-5">
          <PrimaryButton onClick={() => app.toast('Your applications page isn’t in this demo')}>See application</PrimaryButton>
        </div>
        <button type="button" onClick={() => nav('/')} className={`${dg} text-[14px] leading-[24px] font-medium text-g900 underline`}>
          Back to Home
        </button>
      </div>
    </div>
  )
}
