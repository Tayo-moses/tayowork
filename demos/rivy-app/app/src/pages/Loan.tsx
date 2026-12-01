import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import {
  COST_MAX,
  MONTHS_MAX,
  MONTHS_MIN,
  PROFILE_ADDRESS,
  SAMPLE_COST,
  SAMPLE_QUOTE,
  SAMPLE_STATEMENT_FILE,
  STATES,
  UPFRONT_MAX,
  UPFRONT_MIN,
  UPFRONT_STEP,
  estimate,
  formatAddress,
  naira,
  naira2,
  newApplicationId,
  shortDate,
  timeNow,
  useApp,
  type Address as Addr,
} from '../state'
import { Footer, Ico, MonoMark, PdfTile, Primary, RingIcon, Screen, Secondary, Sheet, StepHeader, Svg, Tag, TextButton } from '../ui'

type NavState = { fromReview?: boolean; editHome?: boolean; connect?: boolean } | null

/** When a step is opened from "Check and submit", its CTA and back arrow return there */
function useStepNav(next: string, back: string) {
  const navigate = useNavigate()
  const state = useLocation().state as NavState
  const fromReview = Boolean(state?.fromReview)
  return {
    fromReview,
    back: fromReview ? '/loan/review' : back,
    goNext: () => navigate(fromReview ? '/loan/review' : next),
  }
}

// ---- Shared pieces -------------------------------------------------------------------------------
function Disclosure({ title, icon, tag, open, onToggle, children, bg = 'bg-g25' }: { title: ReactNode; icon?: ReactNode; tag?: ReactNode; open: boolean; onToggle: () => void; children: ReactNode; bg?: string }) {
  return (
    <div className={`overflow-hidden rounded-[16px] ${bg}`}>
      <button type="button" onClick={onToggle} aria-expanded={open} className={`flex h-[54px] w-full items-center gap-2 px-4 text-left ${open ? 'border-b border-g100' : ''}`}>
        {icon}
        <span className="text-[14px] leading-[18px] font-semibold text-g850">{title}</span>
        {tag}
        <Svg name="chev_up_circle" size={22} className={`ml-auto transition-transform duration-200 ${open ? '' : 'rotate-180'}`} />
      </button>
      {open && children}
    </div>
  )
}

function UploadBox({ onTap }: { onTap: () => void }) {
  return (
    <button type="button" onClick={onTap} className="flex h-[112px] w-full flex-col items-center justify-center rounded-[16px] border border-dashed border-g300 bg-white active:bg-g50">
      <Svg name="upload_tile" size={32} />
      <span className="mt-2 text-[14px] leading-[18px] font-medium text-[#0f0f0f] underline underline-offset-[3px]">Tap to upload</span>
      <span className="text-[12px] leading-[16px] text-g400">(PDF only, file size no more than 10MB)</span>
    </button>
  )
}

/** Simulated upload: a sample file name and a progress bar. No file is picked or read. */
function Uploading({ file, onDone, onCancel }: { file: { name: string; size: string }; onDone: () => void; onCancel: () => void }) {
  const [pct, setPct] = useState(10)
  const done = useRef(onDone)
  done.current = onDone
  useEffect(() => {
    const t = window.setInterval(() => setPct((p) => Math.min(100, p + 15)), 170)
    return () => window.clearInterval(t)
  }, [])
  useEffect(() => {
    if (pct < 100) return
    const t = window.setTimeout(() => done.current(), 250)
    return () => window.clearTimeout(t)
  }, [pct])
  return (
    <div className="rounded-[8px] border border-g100 p-2" aria-live="polite">
      <div className="flex items-start gap-3">
        <PdfTile />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[14px] leading-[18px] font-medium text-g900">{file.name}</p>
          <p className="mt-px text-[12px] leading-[16px] text-g600">{file.size}</p>
        </div>
        <button type="button" onClick={onCancel} aria-label="Cancel upload" className="grid size-6 place-items-center rounded-full bg-black/[0.03]">
          <Ico name="xCircle" size={16} color="#101828" stroke={1} />
        </button>
      </div>
      <div className="mt-1.5 flex items-center gap-3">
        <span className="h-2 flex-1 overflow-hidden rounded-full bg-g100">
          <span className="block h-2 rounded-full bg-mint transition-[width] duration-150" style={{ width: `${pct}%` }} />
        </span>
        <span className="w-9 text-right text-[14px] leading-[20px] font-medium text-g600 tnum">{pct}%</span>
      </div>
    </div>
  )
}

function NumberDot({ n, tone = 'dark' }: { n: number; tone?: 'dark' | 'grey' }) {
  return <span className={`grid size-5 shrink-0 place-items-center rounded-full text-[12px] leading-[16px] font-semibold text-white ${tone === 'dark' ? 'bg-black' : 'bg-g200'}`}>{n}</span>
}

function StepList({ items }: { items: { title: ReactNode; body?: string }[] }) {
  return (
    <ol>
      {items.map((it, i) => (
        <li key={i} className={`flex gap-[9px] px-4 py-2 ${i < items.length - 1 ? 'border-b border-g100 pb-[17px]' : ''} ${i > 0 ? 'pt-[9px]' : ''}`}>
          <NumberDot n={i + 1} />
          <div className="min-w-0 flex-1">
            <div className="text-[14px] leading-[19px] font-medium text-g800">{it.title}</div>
            {it.body && <p className="mt-1 text-[14px] leading-[18px] text-g600">{it.body}</p>}
          </div>
        </li>
      ))}
    </ol>
  )
}

// ---- Step 1: Quote -------------------------------------------------------------------------------
export function Quote() {
  const { loan, setLoan } = useApp()
  const { back, goNext } = useStepNav('/loan/plan', '/home')
  const [uploading, setUploading] = useState(false)
  const [info, setInfo] = useState(false)
  const [reqOpen, setReqOpen] = useState(true)
  const { toast } = useApp()

  const onCost = (raw: string) => {
    const digits = raw.replace(/\D/g, '').replace(/^0+/, '')
    setLoan({ cost: Math.min(COST_MAX, Number(digits || 0)) })
  }
  const ready = loan.cost > 0 && Boolean(loan.quote)

  return (
    <Screen
      header={<StepHeader banner back={back} pill="STEP 1 of 4" title="Let’s get started" sub="Tell us what you’re buying and how much it costs." />}
      footer={
        <Footer>
          <Primary disabled={!ready} onClick={goNext}>
            Continue
          </Primary>
        </Footer>
      }
    >
      <div className="px-4 pt-6 pb-6">
        <label htmlFor="cost" className="block text-[14px] leading-[18px] font-medium text-g900">
          Cost of solar equipment
        </label>
        <div className={`field mt-1.5 flex h-11 items-center border border-g300 bg-white px-3.5 ${loan.cost ? 'rounded-[12px]' : 'rounded-[8px]'}`}>
          <input
            id="cost"
            inputMode="numeric"
            autoComplete="off"
            placeholder="₦0"
            value={loan.cost ? '₦' + loan.cost.toLocaleString('en-NG') : ''}
            onChange={(e) => onCost(e.target.value)}
            className="h-full w-full bg-transparent text-[16px] leading-[20px] text-ink outline-none tnum placeholder:text-g900"
            aria-describedby="cost-hint"
          />
        </div>
        <p id="cost-hint" className={`mt-1.5 text-[14px] leading-[18px] text-g600 ${loan.cost ? 'sr-only' : ''}`}>
          Use the total on your quote.
        </p>

        <div className="mt-5">
          {!loan.quote && (
            <div className="mb-2.5 flex items-center justify-between">
              <p className="text-[14px] leading-[18px] font-semibold text-g900">Upload your quote</p>
              <Tag tone="grey">Required</Tag>
            </div>
          )}
          {loan.quote ? (
            <div className="flex h-16 items-center gap-2 rounded-[8px] border border-g100 px-4">
              <PdfTile />
              <p className="min-w-0 flex-1 truncate text-[14px] leading-[18px] font-medium text-g900">{loan.quote.name}</p>
              <button type="button" onClick={() => setLoan({ quote: null })} aria-label="Remove quote" className="grid size-6 place-items-center rounded-full bg-black/[0.03]">
                <Ico name="trash" size={16} color="#101828" stroke={1.3} />
              </button>
            </div>
          ) : uploading ? (
            <Uploading
              file={SAMPLE_QUOTE}
              onCancel={() => setUploading(false)}
              onDone={() => {
                setUploading(false)
                setLoan({ quote: { ...SAMPLE_QUOTE } })
              }}
            />
          ) : (
            <UploadBox onTap={() => setUploading(true)} />
          )}
        </div>

        <button type="button" onClick={() => setInfo(true)} className="mt-3.5 flex w-full items-center gap-2 rounded-[12px] bg-mint-50 p-4 text-left">
          <span className="min-w-0 flex-1">
            <span className="block text-[16px] leading-[18px] font-semibold text-g850">Don’t have a quote yet?</span>
            <span className="mt-px block text-[14px] leading-[18px] font-medium text-g600">Buy your solar equipment from Rivy instead.</span>
          </span>
          <Svg name="arrow_dark_circle" size={34} />
        </button>

        <div className="mt-3.5">
          <Disclosure title="Your quote should show" icon={<Svg name="info_red" size={16} />} open={reqOpen} onToggle={() => setReqOpen((o) => !o)}>
            <ul className="px-4 pt-3.5 pb-4">
              {['The vendor or company name', 'The items and the total cost', 'The date on the quote'].map((t, i) => (
                <li key={t} className={`flex items-center gap-2 text-[14px] leading-[18px] font-medium text-g800 ${i > 0 ? 'mt-3 border-t border-g100 pt-3' : ''}`}>
                  <Svg name="check_green_16" size={16} />
                  {t}
                </li>
              ))}
            </ul>
          </Disclosure>
        </div>
      </div>

      <Sheet open={info} onClose={() => setInfo(false)} label="Buy from Rivy instead?">
        <div className="px-4 pt-[77px]">
          <RingIcon tone="mint">
            <Ico name="info" size={31} color="#101828" stroke={2} />
          </RingIcon>
          <h2 className="mt-4 text-center text-[24px] leading-[28px] font-semibold text-g900">Buy from Rivy instead?</h2>
          <p className="mx-auto mt-2 max-w-[330px] text-center text-[16px] leading-[20px] text-g600">Pick your solar bundle on a new page and add your address. No quote needed.</p>
          <div className="mt-[30px] flex flex-col gap-[11px]">
            <Primary
              onClick={() => {
                setInfo(false)
                toast('The Rivy storefront isn’t in this demo')
              }}
            >
              Continue
            </Primary>
            <Secondary onClick={() => setInfo(false)}>I have a quote</Secondary>
          </div>
        </div>
      </Sheet>
    </Screen>
  )
}

// ---- Step 2: Repayment plan ---------------------------------------------------------------------
function Stepper({ label, value, display, min, max, step, onChange }: { label: string; value: number; display: string; min: number; max: number; step: number; onChange: (v: number) => void }) {
  return (
    <div className="flex h-14 items-stretch rounded-[8px] border border-g300 bg-white">
      <button type="button" onClick={() => onChange(Math.max(min, value - step))} disabled={value <= min} aria-label={`Less ${label}`} className="grid w-14 shrink-0 place-items-center border-r border-g300 disabled:opacity-35">
        <Ico name="minus" size={20} color="#101828" stroke={1.4} />
      </button>
      <output className="flex flex-1 items-center justify-center text-[16px] leading-[18px] font-semibold text-g900 tnum" aria-live="polite">
        {display}
      </output>
      <button type="button" onClick={() => onChange(Math.min(max, value + step))} disabled={value >= max} aria-label={`More ${label}`} className="grid w-14 shrink-0 place-items-center border-l border-g300 disabled:opacity-35">
        <Ico name="plus" size={20} color="#101828" stroke={1.4} />
      </button>
    </div>
  )
}

function PlanCard({ title, minLabel, maxLabel, min, max, step, value, display, unit, onChange, children }: { title: string; minLabel: string; maxLabel: string; min: number; max: number; step: number; value: number; display: string; unit: string; onChange: (v: number) => void; children?: ReactNode }) {
  const fill = ((value - min) / (max - min)) * 100
  return (
    <section className="rounded-[16px] bg-g50 px-4 pt-4 pb-3">
      <h2 className="text-[16px] leading-[18px] font-semibold text-g900">{title}</h2>
      <hr className="mt-3.5 border-g200" />
      <div className="mt-[15px] flex justify-between text-[14px] leading-[18px] font-medium text-g500">
        <span>{minLabel}</span>
        <span>{maxLabel}</span>
      </div>
      <input
        type="range"
        className="range mt-1.5"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        style={{ ['--fill' as string]: `${fill}%` }}
        aria-label={title}
        aria-valuetext={display}
      />
      <div className="mt-3.5">
        <Stepper label={unit} value={value} display={display} min={min} max={max} step={step} onChange={onChange} />
      </div>
      {children}
    </section>
  )
}

export function Plan() {
  const { loan, setLoan, seed } = useApp()
  const { back, goNext } = useStepNav('/loan/bank-statement', '/loan/quote')
  const [open, setOpen] = useState(true)
  useEffect(() => {
    if (!loan.cost || !loan.quote) seed('plan')
  }, [])
  const cost = loan.cost || SAMPLE_COST
  const e = estimate(cost, loan.upfrontPct, loan.months)
  const months = (n: number) => `${n} Months`

  return (
    <Screen
      header={<StepHeader back={back} pill="STEP 2 of 4" title="Choose your repayment plan" sub="Pick what to pay upfront and how long to repay. The numbers update as you go." />}
      footer={
        <Footer>
          <Primary onClick={goNext}>Continue</Primary>
        </Footer>
      }
    >
      <div className="flex flex-col gap-3.5 px-4 pt-6 pb-6">
        <PlanCard
          title="How much do you want to pay upfront?"
          minLabel={`Min ${UPFRONT_MIN}%`}
          maxLabel={`Max ${UPFRONT_MAX}%`}
          min={UPFRONT_MIN}
          max={UPFRONT_MAX}
          step={UPFRONT_STEP}
          value={loan.upfrontPct}
          display={`${loan.upfrontPct}%`}
          unit="upfront"
          onChange={(v) => setLoan({ upfrontPct: v })}
        >
          <div className="mt-3.5 flex items-center justify-between">
            <span className="text-[14px] leading-[18px] font-medium text-[#3e3833]/60">Upfront payment</span>
            <span className="text-[16px] leading-[18px] font-semibold text-g900 tnum">{naira(e.upfront)}</span>
          </div>
        </PlanCard>

        <PlanCard
          title="How long do you want to repay over?"
          minLabel={months(MONTHS_MIN)}
          maxLabel={months(MONTHS_MAX)}
          min={MONTHS_MIN}
          max={MONTHS_MAX}
          step={1}
          value={loan.months}
          display={months(loan.months)}
          unit="months"
          onChange={(v) => setLoan({ months: v })}
        />

        <Disclosure title="Your estimate" tag={<Tag>Not an offer</Tag>} open={open} onToggle={() => setOpen((o) => !o)}>
          <dl>
            <Row label="Monthly repayment" value={naira2(e.monthly)} />
            <Row label="Total Interest" value={naira2(e.interest)} border />
            <Row label="Total Repayment" value={naira2(e.total)} border />
          </dl>
          <p className="flex items-start gap-1.5 border-t border-g100 p-4 text-[14px] leading-[18px] font-medium text-g500/80">
            <Svg name="info_red" size={16} className="mt-px shrink-0" />
            <span>
              These are estimates. We confirm your final offer after we review your application.
              <span className="mt-1.5 block text-g500/70">Demo only: interest uses a sample flat rate, not Rivy’s.</span>
            </span>
          </p>
        </Disclosure>
      </div>
    </Screen>
  )
}

function Row({ label, value, border }: { label: string; value: string; border?: boolean }) {
  return (
    <div className={`flex h-[50px] items-center justify-between px-4 ${border ? 'border-t border-g100' : ''}`}>
      <dt className="text-[14px] leading-[18px] font-medium text-g500/80">{label}</dt>
      <dd className="text-[14px] leading-[18px] font-semibold text-g900 tnum">{value}</dd>
    </div>
  )
}

// ---- Step 3: Bank statement -----------------------------------------------------------------------
type Phase = 'idle' | 'connecting' | 'success' | 'error1' | 'error2'

function OptionCard({ selected, onClick, icon, title, body, badge }: { selected: boolean; onClick: () => void; icon: ReactNode; title: string; body: string; badge?: string }) {
  return (
    <div className={`relative ${badge ? 'pt-4' : ''}`}>
      <button
        type="button"
        role="radio"
        aria-checked={selected}
        onClick={onClick}
        className={`flex w-full gap-3 rounded-[16px] border p-3 text-left transition-colors ${selected ? 'border-forest bg-white shadow-[0_0_0_1px_#004410]' : 'border-g200 bg-g50'}`}
      >
        <span className="grid size-10 shrink-0 place-items-center rounded-[12px] bg-g100">{icon}</span>
        <span className="min-w-0 flex-1">
          <span className="flex items-center justify-between gap-2">
            <span className="text-[16px] leading-[18px] font-medium text-g900">{title}</span>
            <span className={`grid size-[17px] place-items-center rounded-full transition-opacity ${selected ? 'bg-forest opacity-100' : 'opacity-0'}`} aria-hidden="true">
              <Ico name="check" size={9} color="#fff" stroke={2.4} />
            </span>
          </span>
          <span className="mt-1 block max-w-[240px] text-[14px] leading-[18px] font-medium text-g900/60">{body}</span>
        </span>
      </button>
      {badge && <span className="absolute top-0.5 right-8 flex h-[25px] items-center rounded-full bg-black px-3 text-[12px] leading-[16px] font-medium text-white">{badge}</span>}
    </div>
  )
}

export function BankStatement() {
  const navigate = useNavigate()
  const location = useLocation()
  const { loan, setLoan } = useApp()
  const { back, goNext, fromReview } = useStepNav('/loan/address', '/loan/plan')
  const linked = loan.statement?.via === 'mono'
  const [choice, setChoice] = useState<'mono' | 'pdf'>(loan.statement?.via === 'pdf' ? 'pdf' : 'mono')
  const [phase, setPhase] = useState<Phase>('idle')
  const failures = useRef(0)

  const connect = (fail = 0) => {
    failures.current = fail
    setChoice('mono')
    setPhase('connecting')
  }

  useEffect(() => {
    if ((location.state as NavState)?.connect) connect()
  }, [])

  useEffect(() => {
    if (phase !== 'connecting') return
    const t = window.setTimeout(() => {
      if (failures.current > 0) {
        failures.current -= 1
        setPhase(failures.current === 1 ? 'error1' : 'error2')
      } else {
        setLoan({ statement: { via: 'mono' } })
        setPhase('success')
      }
    }, 1500)
    return () => window.clearTimeout(t)
  }, [phase, setLoan])

  const toUpload = () => navigate('/loan/bank-statement/upload', { state: fromReview ? { fromReview } : null })
  const skip = () => {
    setLoan({ statement: { via: 'skipped' } })
    setPhase('idle')
    goNext()
  }
  const close = () => setPhase('idle')

  const cta =
    choice === 'pdf' ? (
      <Primary onClick={toUpload}>Continue</Primary>
    ) : linked ? (
      <Primary onClick={goNext}>Continue</Primary>
    ) : (
      <Primary busy={phase === 'connecting'} onClick={() => connect()}>
        {phase === 'connecting' ? 'Connecting to Mono…' : 'Connect with Mono'}
        {phase !== 'connecting' && <Svg name="link" size={16} />}
      </Primary>
    )

  return (
    <Screen header={<StepHeader back={back} pill="STEP 3 of 4" />} footer={<Footer border>{cta}</Footer>}>
      <div className="px-4 pt-[46px] pb-6">
        <Svg name="illus_statement" w={93} h={74} className="mx-auto" />
        <h1 className="mx-auto mt-[41px] max-w-[337px] text-center text-[24px] leading-[28px] font-semibold text-g900">How would you like to share your bank statement?</h1>
        <p className="mt-3 text-center text-[16px] leading-[20px] text-g600">We look at your last 6 months of transactions to make sure your repayments fit your income.</p>

        <div className="mt-[42px] flex flex-col gap-[9px]" role="radiogroup" aria-label="How to share your bank statement">
          <div className="flex gap-3 rounded-[16px] border border-g200 bg-g50 p-3">
            <Svg name="tile_bank" size={40} className="shrink-0" />
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[16px] leading-[18px] font-medium text-g900">Bank Statement</span>
                {linked ? <Tag tone="green">Connected</Tag> : <Tag>Required</Tag>}
              </div>
              <p className="mt-1 text-[14px] leading-[18px] font-medium text-g900/60">Upload or connect to get your statement</p>
            </div>
          </div>
          <OptionCard selected={choice === 'mono'} onClick={() => setChoice('mono')} icon={<MonoMark />} title="Connect with Mono" body="Mono gets read-only access, so we can't move your money." badge="FASTEST" />
          <OptionCard selected={choice === 'pdf'} onClick={() => setChoice('pdf')} icon={<Ico name="file" size={24} color="#000" stroke={1.5} />} title="Upload a PDF" body="Download it from your bank app, then upload it here." />
        </div>

        {!linked && (
          <button type="button" onClick={() => connect(2)} disabled={phase === 'connecting'} className="mx-auto mt-5 block text-[13px] leading-[18px] font-medium text-g500 underline decoration-dashed underline-offset-[3px]">
            Demo: see what happens if Mono can’t connect
          </button>
        )}
      </div>

      {/* Bank connected */}
      <Sheet open={phase === 'success'} onClose={close} label="Bank connected">
        <div className="px-4 pt-[68px]">
          <RingIcon tone="mint">
            <Ico name="check" size={31} color="#101828" stroke={3.4} />
          </RingIcon>
          <h2 className="mt-4 text-center text-[24px] leading-[28px] font-semibold text-g900">Bank connected</h2>
          <p className="mx-auto mt-2 max-w-[340px] text-center text-[16px] leading-[20px] text-g600">We’ve received your 6-month statement from Mono. You’re all set for this step.</p>
          <Primary className="mt-14" onClick={goNext}>
            Continue
          </Primary>
        </div>
      </Sheet>

      {/* Couldn't connect: first and second attempt */}
      <Sheet open={phase === 'error1' || phase === 'error2'} onClose={close} label={phase === 'error1' ? 'We couldn’t get your statement' : 'Still can’t connect'}>
        <div className="px-4 pt-16">
          <RingIcon tone="red">
            <Ico name="warning" size={31} color="#fff" stroke={2} />
          </RingIcon>
          {phase === 'error1' ? (
            <>
              <h2 className="mt-4 text-center text-[24px] leading-[28px] font-semibold text-g900">We couldn’t get your statement</h2>
              <p className="mx-auto mt-2 max-w-[340px] text-center text-[16px] leading-[20px] text-g600">This is usually a connection or login problem. Try again, or upload your statement as a PDF.</p>
              <div className="mt-12 flex flex-col gap-[11px]">
                <Primary onClick={() => setPhase('connecting')}>Try Again</Primary>
                <Secondary onClick={toUpload}>Upload a PDF instead</Secondary>
              </div>
            </>
          ) : (
            <>
              <h2 className="mt-4 text-center text-[24px] leading-[28px] font-semibold text-g900">Still can't connect</h2>
              <p className="mx-auto mt-2 max-w-[340px] text-center text-[16px] leading-[20px] text-g600">Let's try another way. Download your statement from your bank app and upload it as a PDF.</p>
              <div className="mt-12 flex flex-col gap-[11px]">
                <Primary onClick={toUpload}>Upload a PDF</Primary>
                <Secondary onClick={() => connect(0)}>Try Mono again</Secondary>
              </div>
            </>
          )}
          <TextButton underline onClick={skip} className="mt-[11px] flex h-14 w-full items-center justify-center">
            Skip for now
          </TextButton>
          <p className="mx-auto max-w-[340px] text-center text-[14px] leading-[18px] font-medium text-g600/80">You can add it later, but we can't finish reviewing your application without it.</p>
        </div>
      </Sheet>
    </Screen>
  )
}

const statementSteps = [
  { title: 'Open your bank app', body: 'Sign in and go to Accounts, then choose your main account.' },
  { title: 'Find Statements', body: 'Look for Statements or Documents. Set the range to the last 6 months.' },
  { title: 'Select Date Range', body: 'Choose the last 6 months.' },
  { title: 'Download as PDF', body: 'Pick PDF if asked for a format, then save it to your phone.' },
  { title: 'Come back and upload', body: 'Tap “Tap to upload” and choose the file you just saved.' },
]

export function UploadStatement() {
  const navigate = useNavigate()
  const { loan, setLoan } = useApp()
  const { back, goNext, fromReview } = useStepNav('/loan/address', '/loan/bank-statement')
  const [uploading, setUploading] = useState(false)
  const [open, setOpen] = useState(false)
  const st = loan.statement?.via === 'pdf' ? loan.statement : null

  // The team's check takes hours in real life; the demo shows "Checking" briefly, then "Verified"
  useEffect(() => {
    if (st?.status !== 'checking') return
    const t = window.setTimeout(() => setLoan((l) => (l.statement?.via === 'pdf' ? { statement: { ...l.statement, status: 'verified', checkedOn: shortDate() } } : {})), 4000)
    return () => window.clearTimeout(t)
  }, [st?.status, setLoan])

  const mono = () => navigate('/loan/bank-statement', { state: { connect: true, fromReview } })

  return (
    <Screen
      header={<StepHeader back={back} pill="STEP 3 of 4" title="Upload your bank statement" />}
      footer={
        <Footer>
          {st ? (
            <>
              <Primary onClick={goNext}>Continue</Primary>
              <TextButton underline onClick={mono} className="mt-1 flex h-10 w-full items-center justify-center">
                Connect with Mono instead
              </TextButton>
            </>
          ) : (
            <Primary onClick={mono}>
              <span className="text-[16px]">Connect with Mono instead</span>
            </Primary>
          )}
        </Footer>
      }
    >
      <div className="px-4 pt-[18px] pb-6">
        <div className="flex gap-2 rounded-[12px] bg-g50 px-3 py-2">
          <Ico name="info" size={16} color="#475467" stroke={1.3} className="mt-[3px]" />
          <p className="text-[14px] leading-[18px] text-g600">We ask for your 6 month bank statement to understand your income flow and make sure the loan fits your cash flow.</p>
        </div>

        <div className="mt-5">
          {st ? (
            <div className={`flex gap-3 rounded-[16px] border p-3 ${st.status === 'checking' ? 'border-warn-100 bg-warn-25' : 'border-g200 bg-g50'}`} aria-live="polite">
              <span className={`grid size-10 shrink-0 place-items-center rounded-[12px] ${st.status === 'checking' ? 'bg-warn-100' : 'bg-g100'}`}>
                <Ico name={st.status === 'checking' ? 'clock' : 'check'} size={24} color="#101828" stroke={2} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[16px] leading-[18px] font-medium text-g900">Bank Statement</span>
                  {st.status === 'checking' ? <Tag tone="amber">Checking</Tag> : <Tag tone="green">Verified</Tag>}
                </div>
                <p className="mt-1 text-[14px] leading-[18px] font-medium text-g900/60">
                  {st.status === 'checking' ? `Received at ${st.receivedAt}. We’ll check it within 2 hours.` : `Checked by our team on ${st.checkedOn}`}
                </p>
              </div>
            </div>
          ) : uploading ? (
            <Uploading
              file={SAMPLE_STATEMENT_FILE}
              onCancel={() => setUploading(false)}
              onDone={() => {
                setUploading(false)
                setLoan({ statement: { via: 'pdf', status: 'checking', receivedAt: timeNow() } })
              }}
            />
          ) : (
            <UploadBox onTap={() => setUploading(true)} />
          )}
        </div>

        <div className="mt-[18px]">
          <Disclosure title="See how to upload bank statement" bg="bg-g50" open={open} onToggle={() => setOpen((o) => !o)}>
            <div className="pt-3.5 pb-2">
              <StepList items={statementSteps} />
            </div>
          </Disclosure>
        </div>
      </div>
    </Screen>
  )
}

// ---- Step 4: Addresses ----------------------------------------------------------------------------
function Picker({ label, value, placeholder, options, onPick, disabled }: { label: string; value: string; placeholder: string; options: string[]; onPick: (v: string) => void; disabled?: boolean }) {
  const [open, setOpen] = useState(false)
  return (
    <div>
      <p className="text-[14px] leading-[18px] font-medium text-g900">{label}</p>
      <button
        type="button"
        onClick={() => setOpen(true)}
        disabled={disabled}
        aria-haspopup="dialog"
        className="field mt-1 flex h-11 w-full items-center justify-between rounded-[12px] border border-g200 bg-white px-3.5 text-left disabled:bg-g50"
      >
        <span className={`text-[16px] leading-[20px] ${value ? 'text-g900' : 'text-g400'}`}>{value || placeholder}</span>
        <Ico name="chevronDown" size={20} color="#667085" stroke={1.67} />
      </button>
      <Sheet open={open} onClose={() => setOpen(false)} label={label}>
        <div className="pt-[52px]">
          <h2 className="px-5 text-[20px] leading-[27px] font-semibold text-ink">{label}</h2>
          <ul className="mt-3 max-h-[380px] overflow-y-auto px-2 no-scrollbar">
            {options.map((o) => (
              <li key={o}>
                <button
                  type="button"
                  onClick={() => {
                    onPick(o)
                    setOpen(false)
                  }}
                  className={`flex h-12 w-full items-center justify-between rounded-[10px] px-3 text-left text-[16px] leading-[20px] ${o === value ? 'bg-mint-50 font-medium text-ink' : 'text-g900 active:bg-g50'}`}
                >
                  {o}
                  {o === value && <Ico name="check" size={18} color="#00905d" stroke={2} />}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </Sheet>
    </div>
  )
}

function TextField({ id, label, value, placeholder, onChange }: { id: string; label: string; value: string; placeholder: string; onChange: (v: string) => void }) {
  return (
    <div>
      <label htmlFor={id} className="block text-[14px] leading-[18px] font-medium text-g900">
        {label}
      </label>
      <div className="field mt-1.5 flex h-11 items-center rounded-[12px] border border-g200 bg-white px-3.5">
        <input id={id} autoComplete="off" value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value.slice(0, 80))} className="h-full w-full bg-transparent text-[16px] leading-[20px] text-g900 outline-none" />
      </div>
    </div>
  )
}

function AddressForm({ value, onChange, idPrefix }: { value: Addr; onChange: (a: Addr) => void; idPrefix: string }) {
  return (
    <div className="flex flex-col gap-4">
      <TextField id={`${idPrefix}-street`} label="Street address" value={value.street} placeholder="e.g. 14 Adeyemi Street" onChange={(street) => onChange({ ...value, street })} />
      <Picker label="State" value={value.state} placeholder="Select state" options={Object.keys(STATES)} onPick={(state) => onChange({ ...value, state, lga: state === value.state ? value.lga : '' })} />
      <Picker label="Local government area (LGA)" value={value.lga} placeholder="Select" options={STATES[value.state] ?? []} disabled={!value.state} onPick={(lga) => onChange({ ...value, lga })} />
      <TextField id={`${idPrefix}-landmark`} label="Nearest Landmark" value={value.landmark} placeholder="e.g. beside gateway statement" onChange={(landmark) => onChange({ ...value, landmark })} />
    </div>
  )
}

const complete = (a: Addr) => Boolean(a.street.trim() && a.state && a.lga)

function AddressRow({ label, address, onEdit }: { label: string; address: string; onEdit: () => void }) {
  return (
    <div className="flex items-center gap-2 bg-g50 px-4 py-[13px]">
      <div className="min-w-0 flex-1">
        <p className="text-[14px] leading-[18px] font-semibold text-g850">{label}</p>
        <p className="mt-px truncate text-[14px] leading-[18px] font-medium text-g600">{address}</p>
      </div>
      <button type="button" onClick={onEdit} aria-label={`Edit ${label.toLowerCase()}`} className="flex h-[35px] items-center gap-1 rounded-[6px] bg-forest px-[19px] text-[12px] leading-[16px] font-medium text-white">
        Edit
        <Svg name="pencil_white" size={16} />
      </button>
    </div>
  )
}

function MapPreview() {
  // A flat street-map placeholder, as drawn in the frame (no map service is called)
  const blocks = [
    [12, 10, 102, 56],
    [124, 10, 110, 56],
    [244, 10, 103, 56],
    [12, 86, 102, 38],
    [124, 86, 110, 38],
    [242, 86, 105, 38],
  ]
  return (
    <div className="relative h-[130px] overflow-hidden bg-mint-50" aria-hidden="true">
      {blocks.map(([x, y, w, h], i) => (
        <span key={i} className="absolute bg-white" style={{ left: `${(x / 359) * 100}%`, top: y, width: `${(w / 359) * 100}%`, height: h }} />
      ))}
      <span className="absolute inset-x-0 top-[70px] h-[9px] bg-white" />
      <span className="absolute top-[69px] left-1/2 size-2 -translate-x-1/2 rounded-full bg-[#d9d9d9]" />
    </div>
  )
}

export function Address() {
  const { loan, setLoan } = useApp()
  const state = useLocation().state as NavState
  const { back, goNext } = useStepNav('/loan/review', loan.statement?.via === 'pdf' ? '/loan/bank-statement/upload' : '/loan/bank-statement')
  const [same, setSame] = useState(loan.installSame)
  const [editHome, setEditHome] = useState(Boolean(state?.editHome))
  const [home, setHome] = useState<Addr>(loan.home)
  const [install, setInstall] = useState<Addr>(loan.install)

  const valid = complete(home) && (same || complete(install))
  const save = () => {
    setLoan({ installSame: same, home, install: same ? home : install })
    goNext()
  }

  const option = (yes: boolean) => {
    const on = same === yes
    return (
      <button
        type="button"
        role="radio"
        aria-checked={on}
        onClick={() => setSame(yes)}
        className={`relative flex h-[118px] flex-col justify-between rounded-[12px] p-4 text-left transition-colors ${on ? 'bg-forest' : 'bg-g50'}`}
      >
        <span className={`grid size-8 place-items-center rounded-full ${on ? 'bg-mint-50' : 'bg-g100'}`}>{yes ? <Ico name="home" size={16} color="#000" /> : <Ico name="pin" size={16} color="#000" stroke={1.4} />}</span>
        {on && (
          <span className="absolute top-4 right-4 grid size-[13px] place-items-center rounded-full bg-white" aria-hidden="true">
            <Ico name="check" size={7} color="#004410" stroke={2.6} />
          </span>
        )}
        <span>
          <span className={`block text-[14px] leading-[18px] font-semibold ${on ? 'text-white' : 'text-g600'}`}>{yes ? 'Yes' : 'No'}</span>
          <span className={`mt-1 block text-[12px] leading-[16px] font-medium ${on ? 'text-white/70' : 'text-g600/70'}`}>{yes ? 'Same as my home address.' : 'A different address.'}</span>
        </span>
      </button>
    )
  }

  return (
    <Screen
      header={<StepHeader back={back} pill="STEP 4 of 4" title="Confirm your addresses" sub="We've filled in what's on your profile. Check it's still right." />}
      footer={
        <Footer>
          <Primary disabled={!valid} onClick={save}>
            Review Application
          </Primary>
        </Footer>
      }
    >
      <div className="px-4 pt-6 pb-6">
        <p className="text-[16px] leading-[18px] font-medium text-g600">Where should we install your solar?</p>
        <div className="mt-3 grid grid-cols-2 gap-[21px]" role="radiogroup" aria-label="Where should we install your solar?">
          {option(true)}
          {option(false)}
        </div>

        <div className="mt-[33px]">
          {same ? (
            <>
              <p className="text-[16px] leading-[18px] font-medium text-g600">Our technician will visit this address.</p>
              {editHome ? (
                <div className="mt-[18px]">
                  <AddressForm idPrefix="home" value={home} onChange={setHome} />
                </div>
              ) : (
                <div className="mt-[18px] overflow-hidden rounded-[12px]">
                  <MapPreview />
                  <AddressRow label="Installation address" address={formatAddress(home)} onEdit={() => setEditHome(true)} />
                </div>
              )}
            </>
          ) : (
            <>
              <AddressForm idPrefix="install" value={install} onChange={setInstall} />
              {/* The page confirms both addresses: the home address stays reachable when installing elsewhere */}
              {editHome ? (
                <div className="mt-8">
                  <p className="mb-[18px] text-[16px] leading-[18px] font-medium text-g600">Home address</p>
                  <AddressForm idPrefix="home" value={home} onChange={setHome} />
                </div>
              ) : (
                <div className="mt-6 overflow-hidden rounded-[12px]">
                  <AddressRow label="Home address" address={formatAddress(home)} onEdit={() => setEditHome(true)} />
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </Screen>
  )
}

// ---- Review -------------------------------------------------------------------------------------
export function Review() {
  const navigate = useNavigate()
  const { loan, setLoan, seed, toast } = useApp()
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    if (!loan.cost || !loan.quote || !loan.statement) seed('review')
  }, [])
  const cost = loan.cost || SAMPLE_COST
  const e = estimate(cost, loan.upfrontPct, loan.months)
  const edit = (to: string, extra?: object) => () => navigate(to, { state: { fromReview: true, ...extra } })
  const statement =
    loan.statement?.via === 'mono'
      ? 'Linked with Mono'
      : loan.statement?.via === 'pdf'
        ? loan.statement.status === 'verified'
          ? 'PDF uploaded, verified'
          : 'PDF uploaded, being checked'
        : 'Not added yet'

  useEffect(() => {
    if (!busy) return
    const t = window.setTimeout(() => {
      setLoan({ applicationId: newApplicationId() })
      navigate('/loan/submitted', { replace: true })
    }, 1000)
    return () => window.clearTimeout(t)
  }, [busy, navigate, setLoan])

  const rows: { label: string; value: string; onEdit?: () => void; tag?: ReactNode }[] = [
    { label: 'Financing', value: 'Asset financing', onEdit: () => toast('Other kinds of financing aren’t in this demo') },
    { label: 'Cost of equipment', value: naira(cost), onEdit: edit('/loan/quote') },
    { label: 'Upfront payment', value: `${naira(e.upfront)} (${loan.upfrontPct}%)`, onEdit: edit('/loan/plan') },
    { label: 'Repay over', value: `${loan.months} months`, onEdit: edit('/loan/plan') },
    { label: "We'd finance", value: naira(e.financed), tag: <Tag>Pending Confirmation</Tag> },
    { label: 'Quote', value: loan.quote ? 'Uploaded' : 'Not added yet', onEdit: edit('/loan/quote') },
    { label: 'Bank statement', value: statement, onEdit: edit('/loan/bank-statement') },
    { label: 'Home address', value: formatAddress(loan.home, false) || formatAddress(PROFILE_ADDRESS, false), onEdit: edit('/loan/address', { editHome: true }) },
    { label: 'Install at', value: formatAddress(loan.installSame ? loan.home : loan.install, false), onEdit: edit('/loan/address') },
  ]

  return (
    <Screen
      header={<StepHeader back="/loan/address" pill="Review" title="Check and submit" sub="Make sure everything is right. You can change anything before you send it." />}
      footer={
        <Footer>
          <Primary disabled={!loan.consent} busy={busy} onClick={() => setBusy(true)}>
            {busy ? 'Submitting…' : 'Submit Application'}
          </Primary>
        </Footer>
      }
    >
      <div className="px-4 pt-5 pb-6">
        <div className="rounded-[16px] bg-g25">
          <dl>
            {rows.map((r) => (
              <div key={r.label} className="flex items-start gap-1 border-b border-g200 p-4">
                <div className="min-w-0 flex-1">
                  <dt className="text-[14px] leading-[18px] font-medium text-g500/80">{r.label}</dt>
                  <dd className="mt-1 text-[14px] leading-[18px] font-semibold text-g900 tnum">{r.value}</dd>
                </div>
                {r.tag ??
                  (r.onEdit && (
                    <button type="button" onClick={r.onEdit} aria-label={`Edit ${r.label.toLowerCase()}`} className="-m-2 p-2 text-[14px] leading-[18px] font-semibold text-ok-700 underline underline-offset-2">
                      Edit
                    </button>
                  ))}
              </div>
            ))}
          </dl>
          <label className="relative flex cursor-pointer gap-[7px] p-4">
            <input type="checkbox" className="peer sr-only" checked={loan.consent} onChange={(ev) => setLoan({ consent: ev.target.checked })} />
            <span className="grid size-6 shrink-0 place-items-center rounded-[6px] peer-focus-visible:ring-2 peer-focus-visible:ring-leaf" aria-hidden="true">
              {loan.consent ? (
                <Svg name="check_square" size={24} />
              ) : (
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                  <rect x="3" y="3" width="18" height="18" rx="4.5" stroke="#98a2b3" strokeWidth="2" />
                </svg>
              )}
            </span>
            <span className="text-[14px] leading-[18px] font-medium text-g500/80">I confirm these details are correct, and I agree to Rivy checking my bank statement and credit report to assess this application.</span>
          </label>
        </div>
      </div>
    </Screen>
  )
}

// ---- Submitted + progress sheet -------------------------------------------------------------------
const nextSteps = [
  { title: 'We check your details', body: 'Your quote, bank statement and address' },
  { title: 'You get your loan offer', body: "We send it by SMS and email. It shows your monthly repayment and the total you'll pay." },
  {
    title: (
      <span className="flex items-center gap-1.5">
        You accept your offer <Tag>Your action</Tag>
      </span>
    ),
    body: "Read it through and accept in the app when you're ready. Questions? Chat with us on WhatsApp.",
  },
  { title: 'We pay your vendor', body: 'Then we book your installation.' },
]

const progress = [
  { title: 'Submitted', body: 'Your application was submitted successfully', state: 'done' as const },
  { title: 'Checking Details', body: 'We are checking your quote, bank statement and address documents', state: 'now' as const },
  { title: 'Review', state: 'next' as const },
  { title: 'Offer', state: 'next' as const },
  { title: 'Payout', state: 'next' as const },
]

export function Submitted({ progress: showProgress = false }: { progress?: boolean }) {
  const navigate = useNavigate()
  const { loan, seed } = useApp()
  useEffect(() => {
    if (!loan.applicationId) seed('submitted')
  }, [])
  const openProgress = () => navigate('/loan/progress')
  const closeProgress = () => navigate('/loan/submitted', { replace: true })

  return (
    <Screen
      footer={
        <div className="shrink-0 bg-white px-4 pt-[19px] pb-[26px]">
          <Primary onClick={openProgress}>See Application</Primary>
          <TextButton underline onClick={() => navigate('/home')} className="mt-2.5 flex h-10 w-full items-center justify-center">
            Back to Home
          </TextButton>
        </div>
      }
    >
      <div className="px-4 pt-[43px] pb-4">
        <span className="mx-auto grid size-20 place-items-center rounded-full bg-mint-50">
          <span className="anim-pop grid size-14 place-items-center rounded-full bg-mint">
            <Ico name="check" size={32} color="#101828" stroke={2.5} />
          </span>
        </span>
        <h1 className="mt-4 text-center text-[24px] leading-[28px] font-semibold text-g900">Application Submitted</h1>

        <button type="button" onClick={openProgress} className="mt-6 flex w-full items-center gap-3 rounded-[16px] border border-cyan-200 bg-cyan-25 p-3 text-left">
          <Svg name="tile_hourglass" size={36} className="shrink-0" />
          <span className="min-w-0 flex-1">
            <span className="flex items-center justify-between">
              <span className="text-[14px] leading-[18px] font-medium text-g900/60">Step 1 of 4</span>
              <span className="flex items-center gap-2 text-[14px] leading-[18px] font-medium text-black">
                See all <Ico name="arrowRight" size={14} color="#000" stroke={1.6} />
              </span>
            </span>
            <span className="mt-1 block text-[16px] leading-[18px] font-medium text-g900">Checking Details</span>
          </span>
        </button>

        <div className="mt-[31px] rounded-[16px] bg-g50 pb-2">
          <div className="flex items-center justify-between gap-2 border-b border-g100 px-4 py-4">
            <p className="text-[14px] leading-[18px] font-semibold text-g850">What happens next</p>
            <span className="flex h-[25px] items-center rounded-full border border-mint-100 bg-mint-50 px-3 text-[12px] leading-[16px] font-medium text-g600">Application ID {loan.applicationId ?? '…'}</span>
          </div>
          <div className="pt-2.5">
            <StepList items={nextSteps} />
          </div>
          <p className="border-t border-g200 px-4 pt-4 pb-2 text-[14px] leading-[18px] text-g600">If we need anything, we'll message you on WhatsApp. Everything is also saved under Updates.</p>
        </div>
      </div>

      <Sheet open={showProgress} onClose={closeProgress} label="Application Progress">
        <div className="px-[19px] pt-[39px]">
          <h2 className="text-[20px] leading-[27px] font-semibold text-ink">Application Progress</h2>
          <ol className="relative mt-[19px] rounded-[16px] bg-g50 p-4">
            {progress.map((p, i) => (
              <li key={p.title} className={`relative flex gap-2 ${i > 0 ? 'mt-[22px]' : ''}`}>
                {i < progress.length - 1 && <span className="absolute top-5 left-[9.5px] h-[calc(100%+22px)] w-px bg-g200" aria-hidden="true" />}
                <span className="relative z-[1] shrink-0">
                  {p.state === 'done' ? (
                    <span className="grid size-5 place-items-center rounded-full bg-mint">
                      <Ico name="check" size={11} color="#000" stroke={2} />
                    </span>
                  ) : (
                    <NumberDot n={i + 1} tone={p.state === 'now' ? 'dark' : 'grey'} />
                  )}
                </span>
                <span className="min-w-0 flex-1 pt-0.5">
                  <span className="block text-[14px] leading-[16px] font-medium text-g900">{p.title}</span>
                  {p.body && <span className="mt-px block text-[14px] leading-[18px] text-g600">{p.body}</span>}
                  <span className="sr-only">{p.state === 'done' ? ' (done)' : p.state === 'now' ? ' (in progress)' : ' (to come)'}</span>
                </span>
              </li>
            ))}
          </ol>
          <Primary className="mt-[25px]" onClick={closeProgress}>
            Got It
          </Primary>
        </div>
      </Sheet>
    </Screen>
  )
}
