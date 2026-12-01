import { useEffect, useRef, useState, type PointerEvent as RPointerEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../state'
import { Ico, Spinner, Svg } from '../ui'

const img = (name: string) => `${import.meta.env.BASE_URL}img/${name}`

// ---- Splash ---------------------------------------------------------------------------------
export function Splash() {
  const navigate = useNavigate()
  useEffect(() => {
    const t = window.setTimeout(() => navigate('/overview', { replace: true }), 1400)
    return () => window.clearTimeout(t)
  }, [navigate])
  return (
    <button type="button" onClick={() => navigate('/overview', { replace: true })} className="absolute inset-0 block bg-mint" aria-label="Rivy. Tap to continue">
      <Svg name="logo" w={135} h={45} className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-[60%]" alt="Rivy" />
      <span className="absolute inset-x-0 bottom-[40px] text-center text-[12px] leading-[22px] text-ink">©2026 Rivy. All rights reserved.</span>
    </button>
  )
}

// ---- Overview carousel ------------------------------------------------------------------------
const slides = [
  { bg: '#fbc56f', img: 'overview-1.png', title: 'Finance to power your home or business', body: 'Get the energy solution you need on flexible terms that work for you.' },
  { bg: '#5cd1f4', img: 'overview-2.png', title: 'Buy solar products at best prices', body: 'Get quality solar products on your terms, flexible and affordable.' },
  { bg: '#ff7646', img: 'overview-3.png', title: 'Make money from your solar installation', body: 'Track your impact and turn it into carbon credits and real income.' },
]

export function Overview() {
  const navigate = useNavigate()
  const [i, setI] = useState(0)
  const [dx, setDx] = useState(0)
  const drag = useRef<{ x: number; y: number; id: number; horizontal?: boolean } | null>(null)
  const width = useRef(390)
  const root = useRef<HTMLDivElement>(null)

  const finish = () => navigate('/welcome')
  const next = () => (i < slides.length - 1 ? setI(i + 1) : finish())

  const down = (e: RPointerEvent) => {
    if ((e.target as HTMLElement).closest('button')) return
    drag.current = { x: e.clientX, y: e.clientY, id: e.pointerId }
    width.current = root.current?.clientWidth || 390
  }
  const move = (e: RPointerEvent) => {
    const d = drag.current
    if (!d || d.id !== e.pointerId) return
    const mx = e.clientX - d.x
    const my = e.clientY - d.y
    if (d.horizontal === undefined && (Math.abs(mx) > 6 || Math.abs(my) > 6)) {
      d.horizontal = Math.abs(mx) > Math.abs(my)
      if (d.horizontal) (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
    }
    if (!d.horizontal) return
    // rubber-band at the ends
    const edge = (i === 0 && mx > 0) || (i === slides.length - 1 && mx < 0)
    setDx(edge ? mx / 3 : mx)
  }
  const up = () => {
    const d = drag.current
    drag.current = null
    if (!d?.horizontal) return setDx(0)
    const threshold = Math.min(60, width.current * 0.15)
    if (dx < -threshold && i < slides.length - 1) setI(i + 1)
    else if (dx > threshold && i > 0) setI(i - 1)
    setDx(0)
  }

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') setI((v) => Math.min(slides.length - 1, v + 1))
      if (e.key === 'ArrowLeft') setI((v) => Math.max(0, v - 1))
    }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [])

  return (
    <div
      ref={root}
      className="absolute inset-0 touch-pan-y overflow-hidden select-none"
      style={{ background: slides[i].bg }}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      aria-roledescription="carousel"
      aria-label="About Rivy"
    >
      <div
        className="flex h-full"
        style={{
          width: `${slides.length * 100}%`,
          transform: `translateX(calc(${(-i * 100) / slides.length}% + ${dx}px))`,
          transition: drag.current?.horizontal ? 'none' : 'transform 0.38s cubic-bezier(0.2, 0.8, 0.2, 1)',
        }}
      >
        {slides.map((s, n) => (
          <section key={s.img} className="relative h-full overflow-hidden" style={{ width: `${100 / slides.length}%`, background: s.bg }} aria-hidden={n !== i} aria-label={`${n + 1} of ${slides.length}`}>
            <img src={img(s.img)} alt="" width={393} height={340} className="absolute top-[65px] left-1/2 -translate-x-1/2" draggable={false} />
            <div className="absolute inset-x-0 top-[492px] px-[40px] text-center text-ink capitalize">
              <h2 className="mx-auto max-w-[290px] text-[32px] leading-[1.1] font-semibold">{s.title}</h2>
              <p className="mx-auto mt-[22px] max-w-[310px] text-[20px] leading-[1.25] font-medium">{s.body}</p>
            </div>
          </section>
        ))}
      </div>

      <button type="button" onClick={finish} className="absolute top-0 right-[5px] flex h-[50px] w-[81px] items-center justify-center rounded-[12px] text-[16px] leading-[18px] font-medium text-g900">
        Skip
      </button>

      <div className="absolute top-[427px] left-1/2 flex -translate-x-1/2 items-center gap-1" role="tablist" aria-label="Slides">
        {slides.map((s, n) => (
          <button
            key={s.img}
            type="button"
            role="tab"
            aria-selected={n === i}
            aria-label={`Slide ${n + 1}`}
            onClick={() => setI(n)}
            className={`h-2 rounded-full transition-all duration-300 ${n === i ? 'w-5 bg-ink' : 'w-2 border border-black'}`}
          />
        ))}
      </div>

      <div className="absolute inset-x-[18px] bottom-[46px]">
        <button type="button" onClick={next} className="flex h-12 w-full items-center justify-center rounded-[12px] bg-ink text-[14px] leading-[18px] font-medium text-white active:opacity-90">
          Next
        </button>
      </div>
    </div>
  )
}

// ---- Welcome ----------------------------------------------------------------------------------
function HelpLinks({ className = '' }: { className?: string }) {
  const { toast } = useApp()
  return (
    <div className={`flex flex-col items-center gap-1.5 ${className}`}>
      <p className="text-[14px] leading-[18px] text-g500">
        Need help? WhatsApp <span className="text-ok underline underline-offset-2">0916 983 9432</span>
      </p>
      <div className="flex items-center gap-2 text-[12px] leading-[16px] font-medium text-g500">
        <button type="button" className="px-1 py-3" onClick={() => toast('Terms of Service isn’t in this demo')}>
          Terms of Service
        </button>
        <span className="size-0.5 rounded-full bg-g500" aria-hidden="true" />
        <button type="button" className="px-1 py-3" onClick={() => toast('Privacy Policy isn’t in this demo')}>
          Privacy Policy
        </button>
        <span className="size-0.5 rounded-full bg-g500" aria-hidden="true" />
        <button type="button" className="px-1 py-3" onClick={() => toast('FAQs aren’t in this demo')}>
          FAQs
        </button>
      </div>
    </div>
  )
}

export function Welcome() {
  const navigate = useNavigate()
  const { toast } = useApp()
  return (
    <div className="absolute inset-0 flex flex-col bg-white anim-screen">
      <div className="px-6 pt-[52px] text-center text-ink">
        <h1 className="text-[36px] leading-[1.1] font-semibold">Welcome!</h1>
        <p className="mx-auto mt-[22px] max-w-[312px] text-[20px] leading-[1.25] font-medium capitalize">Flexible solar financing and quality solar products — all in one app.</p>
      </div>
      <img src={img('welcome-holder.png')} alt="" width={230} height={344} className="mx-auto mt-[22px]" draggable={false} />
      <div className="mt-[34px] flex flex-col gap-[9px] px-4">
        <button type="button" onClick={() => toast('Sign up isn’t in this demo')} className="flex h-12 items-center justify-center rounded-[12px] bg-mint text-[14px] leading-[18px] font-medium text-ink active:brightness-95">
          Create an account
        </button>
        <button type="button" onClick={() => navigate('/login')} className="flex h-12 items-center justify-center rounded-[12px] border border-g300 bg-white text-[14px] leading-[18px] font-medium text-g900 active:bg-g50">
          I already have an account
        </button>
      </div>
      <HelpLinks className="mt-auto mb-[26px]" />
    </div>
  )
}

// ---- Login: biometric ------------------------------------------------------------------------
export function Login() {
  const navigate = useNavigate()
  const { toast } = useApp()
  const [scan, setScan] = useState<'idle' | 'scanning' | 'done'>('idle')

  useEffect(() => {
    if (scan === 'scanning') {
      const t = window.setTimeout(() => setScan('done'), 1100)
      return () => window.clearTimeout(t)
    }
    if (scan === 'done') {
      const t = window.setTimeout(() => navigate('/home', { state: { fromLogin: true } }), 650)
      return () => window.clearTimeout(t)
    }
  }, [scan, navigate])

  return (
    <div className="absolute inset-0 flex flex-col bg-g50 px-6 pt-8 anim-screen">
      <h1 className="text-[24px] leading-[32px] font-semibold text-g900">Welcome back Isaiah!</h1>
      <p className="mt-2 text-[16px] leading-[22px] text-g600">Use your biometric to log into your account</p>

      <div className="mt-6 flex h-[488px] flex-col items-center justify-center gap-4 rounded-[24px] bg-white">
        <p className="text-[16px] leading-[22px] font-medium text-g600" aria-live="polite">
          {scan === 'idle' ? 'Login with Fingerprint' : scan === 'scanning' ? 'Scanning…' : 'Done'}
        </p>
        <button
          type="button"
          onClick={() => scan === 'idle' && setScan('scanning')}
          aria-label="Scan your fingerprint to log in"
          className="relative grid size-24 place-items-center rounded-full"
        >
          {scan === 'scanning' && <span className="pulse-ring absolute inset-0 rounded-full bg-mint-150" aria-hidden="true" />}
          {scan === 'done' ? (
            <span className="anim-pop grid size-24 place-items-center rounded-full bg-mint">
              <Ico name="check" size={40} color="#0e2316" stroke={2.4} />
            </span>
          ) : (
            <span className="relative grid size-24 place-items-center overflow-hidden rounded-full">
              <Svg name="fingerprint" size={96} />
              {scan === 'scanning' && <span className="scan-line absolute inset-x-5 top-1/2 h-0.5 rounded-full bg-leaf/70" aria-hidden="true" />}
            </span>
          )}
        </button>
      </div>

      <button
        type="button"
        onClick={() => navigate('/login/phone')}
        className="mt-[19px] flex h-12 items-center justify-center rounded-[12px] border-[0.5px] border-leaf bg-mint-50 text-[14px] leading-[24px] font-medium text-leaf active:bg-mint-100"
      >
        Use Phone Number Instead
      </button>
      <button type="button" onClick={() => toast('Signing in as a different user isn’t in this demo')} className="mt-6 flex h-12 items-center justify-center rounded-[8px] text-[14px] leading-[18px] font-medium text-g900">
        Sign in as a different user
      </button>
    </div>
  )
}

// ---- Login: phone number ---------------------------------------------------------------------
export function PhoneLogin() {
  const navigate = useNavigate()
  const { toast } = useApp()
  // Kept in this component only: nothing is stored or sent
  const [phone, setPhone] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!busy) return
    const t = window.setTimeout(() => {
      navigate('/home', { state: { fromLogin: true } })
      toast('Signed in. No code is sent in this demo')
    }, 900)
    return () => window.clearTimeout(t)
  }, [busy, navigate, toast])

  return (
    <div className="absolute inset-0 flex flex-col bg-white px-6 anim-screen">
      <div className="mt-[10px] -ml-3 flex h-11 items-center">
        <button type="button" onClick={() => navigate('/login')} aria-label="Back" className="grid size-11 place-items-center rounded-full">
          <Ico name="arrowLeft" size={20} color="#475467" stroke={1.16} />
        </button>
      </div>
      <h1 className="mt-2 text-[40px] leading-[40px] font-semibold tracking-[-0.01em] text-g900">Welcome back Isaiah!</h1>
      <p className="mt-2 text-[16px] leading-[22px] text-g600">Enter your phone number to Login</p>

      <form
        className="mt-6"
        onSubmit={(e) => {
          e.preventDefault()
          setBusy(true)
        }}
      >
        <label htmlFor="phone" className="block text-[14px] leading-[24px] font-medium text-g900">
          Phone Number
        </label>
        <div className="field mt-1.5 flex h-11 items-center gap-2 rounded-[8px] border border-g300 bg-white pr-[15px] pl-1.5">
          <button type="button" onClick={() => toast('Other countries aren’t in this demo')} className="flex h-8 shrink-0 items-center gap-2 rounded-[8px] border border-[#e5e5e5] bg-[#f2f2f2] px-1.5" aria-label="Country: Nigeria (+234)">
            <Svg name="flag_ng" size={20} />
            <Ico name="chevronDown" size={20} color="#0e2316" stroke={1.67} />
          </button>
          <input
            id="phone"
            type="tel"
            inputMode="numeric"
            autoComplete="off"
            placeholder="8107339887"
            value={phone}
            onChange={(e) => setPhone(e.target.value.replace(/[^\d ]/g, '').slice(0, 13))}
            className="h-full min-w-0 flex-1 bg-transparent text-[16px] leading-[22px] text-g900 outline-none"
          />
        </div>

        <button type="submit" disabled={busy} className="mt-12 flex h-12 w-full items-center justify-center gap-2 rounded-[12px] bg-mint text-[14px] leading-[24px] font-medium text-ink active:brightness-95">
          {busy && <Spinner />}
          Send me verification code
        </button>
      </form>
      <button type="button" onClick={() => toast('Sign up isn’t in this demo')} className="mt-1 flex h-[59px] items-center justify-center text-[14px] leading-[24px] text-g900">
        Don’t have an account?&nbsp;<span className="font-semibold">Create account</span>
      </button>

      <HelpLinks className="mt-auto mb-[26px]" />
    </div>
  )
}
