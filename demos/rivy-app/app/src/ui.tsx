import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router-dom'
import { useApp } from './state'

// ---- Exported Figma SVGs (multi-colour tiles, illustrations, logo) ---------------------------
const files = import.meta.glob('./assets/icons/*.svg', { eager: true, query: '?url', import: 'default' }) as Record<string, string>
export const svgUrl = (name: string) => files[`./assets/icons/${name}.svg`]

export function Svg({ name, size, w, h, className, style, alt = '' }: { name: string; size?: number; w?: number; h?: number; className?: string; style?: CSSProperties; alt?: string }) {
  return <img src={svgUrl(name)} width={w ?? size} height={h ?? size} alt={alt} aria-hidden={alt ? undefined : true} className={className} style={style} draggable={false} />
}

// ---- Line icons (drawn to match the frames' Untitled UI / Phosphor icons that weren't exported) --
type IcoProps = { size?: number; color?: string; stroke?: number; className?: string }
const icoPaths: Record<string, (c: string, s: number) => ReactNode> = {
  arrowLeft: (c, s) => <path d="M16.667 10H3.334M8.334 5l-5 5 5 5" stroke={c} strokeWidth={s} strokeLinecap="round" strokeLinejoin="round" />,
  arrowRight: (c, s) => <path d="M3.333 10h13.334M11.667 5l5 5-5 5" stroke={c} strokeWidth={s} strokeLinecap="round" strokeLinejoin="round" />,
  info: (c, s) => (
    <>
      <circle cx="10" cy="10" r="8.33" stroke={c} strokeWidth={s} />
      <path d="M10 13.33V10M10 6.67h.008" stroke={c} strokeWidth={s} strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  check: (c, s) => <path d="M16.667 5 7.5 14.167 3.333 10" stroke={c} strokeWidth={s} strokeLinecap="round" strokeLinejoin="round" />,
  chevronDown: (c, s) => <path d="m5 7.5 5 5 5-5" stroke={c} strokeWidth={s} strokeLinecap="round" strokeLinejoin="round" />,
  chevronRight: (c, s) => <path d="m7.5 5 5 5-5 5" stroke={c} strokeWidth={s} strokeLinecap="round" strokeLinejoin="round" />,
  minus: (c, s) => <path d="M4.167 10h11.666" stroke={c} strokeWidth={s} strokeLinecap="round" />,
  plus: (c, s) => <path d="M10 4.167v11.666M4.167 10h11.666" stroke={c} strokeWidth={s} strokeLinecap="round" />,
  xCircle: (c, s) => (
    <>
      <circle cx="10" cy="10" r="8.33" stroke={c} strokeWidth={s} />
      <path d="m12.5 7.5-5 5m0-5 5 5" stroke={c} strokeWidth={s} strokeLinecap="round" />
    </>
  ),
  trash: (c, s) => (
    <path
      d="M3.333 5h13.334M8.333 8.333v5M11.667 8.333v5M4.167 5l.833 10a1.667 1.667 0 0 0 1.667 1.667h6.666A1.667 1.667 0 0 0 15 15l.833-10M7.5 5V3.333a.833.833 0 0 1 .833-.833h3.334a.833.833 0 0 1 .833.833V5"
      stroke={c}
      strokeWidth={s}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  ),
  file: (c, s) => (
    <path
      d="M11.667 1.892v3.441c0 .467 0 .7.09.879.08.157.208.284.365.364.178.091.412.091.878.091h3.442M11.667 14.167h-5M13.333 10.833H6.667M16.667 6.99v6.01c0 1.4 0 2.1-.273 2.635a2.5 2.5 0 0 1-1.092 1.093c-.535.272-1.235.272-2.635.272H7.333c-1.4 0-2.1 0-2.635-.272a2.5 2.5 0 0 1-1.093-1.093c-.272-.535-.272-1.235-.272-2.635V7c0-1.4 0-2.1.272-2.635a2.5 2.5 0 0 1 1.093-1.093c.535-.272 1.235-.272 2.635-.272h2.677c.611 0 .917 0 1.205.069.255.061.498.162.722.299.252.155.468.371.9.803l2.657 2.657c.432.432.648.648.803.9.137.224.238.467.3.722.068.288.068.594.068 1.205Z"
      stroke={c}
      strokeWidth={s}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  ),
  clock: (c, s) => (
    <>
      <circle cx="10" cy="10" r="8.33" stroke={c} strokeWidth={s} />
      <path d="M10 5v5l3.333 1.667" stroke={c} strokeWidth={s} strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  warning: (c, s) => (
    <path
      d="M10 7.5v3.333M10 14.167h.008M8.846 3.243 1.992 15.082c-.38.657-.57.985-.542 1.255a.833.833 0 0 0 .338.588c.22.16.6.16 1.358.16h13.708c.759 0 1.138 0 1.358-.16a.833.833 0 0 0 .338-.588c.028-.27-.162-.598-.542-1.255L11.154 3.243c-.38-.654-.569-.982-.816-1.092a.833.833 0 0 0-.676 0c-.247.11-.437.438-.816 1.092Z"
      stroke={c}
      strokeWidth={s}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  ),
  home: (c) => (
    <path
      d="M17.207 8.293 12.207 3.293a1 1 0 0 0-1.414 0l-5 5A1 1 0 0 0 5.5 9v6a.5.5 0 0 0 .5.5h4a.5.5 0 0 0 .5-.5v-3.5h2V15a.5.5 0 0 0 .5.5h4a.5.5 0 0 0 .5-.5V9a1 1 0 0 0-.293-.707ZM16.5 14.5h-3V11a.5.5 0 0 0-.5-.5h-3a.5.5 0 0 0-.5.5v3.5h-3V9l5-5 5 5v5.5Z"
      fill={c}
      transform="translate(-1.5 .5)"
    />
  ),
  pin: (c, s) => (
    <>
      <path d="M10 18.333c3.333-3.333 6.667-6.318 6.667-10a6.667 6.667 0 1 0-13.334 0c0 3.682 3.334 6.667 6.667 10Z" stroke={c} strokeWidth={s} strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="10" cy="8.333" r="2.5" stroke={c} strokeWidth={s} />
    </>
  ),
  map: (c, s) => (
    <path
      d="M7.5 15 1.667 17.5V5L7.5 2.5M7.5 15l5 2.5M7.5 15V2.5m5 15 5.833-2.5V2.5L12.5 5m0 12.5V5m0 0-5-2.5"
      stroke={c}
      strokeWidth={s}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  ),
  shield: (c, s) => (
    <path
      d="m7.5 9.583 1.667 1.667L12.917 7.5m3.75 2.5c0 4.09-4.462 7.065-6.085 8.012-.185.107-.277.161-.407.19a.948.948 0 0 1-.35 0c-.13-.029-.222-.083-.406-.19C7.795 17.065 3.333 14.09 3.333 10V6.015c0-.666 0-1 .109-1.286.096-.253.252-.478.454-.657.23-.203.542-.32 1.166-.554l4.468-1.675c.173-.066.26-.098.35-.111a.833.833 0 0 1 .24 0c.089.013.176.045.35.11l4.467 1.676c.624.234.936.351 1.166.554.202.179.358.404.454.657.11.287.11.62.11 1.286V10Z"
      stroke={c}
      strokeWidth={s}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  ),
  eye: (c, s) => (
    <>
      <path d="M2.017 10.594c-.114-.18-.17-.27-.202-.408a.98.98 0 0 1 0-.372c.032-.139.088-.229.202-.408C2.955 7.92 5.746 4.167 10 4.167s7.046 3.753 7.984 5.239c.113.18.17.27.202.408a.98.98 0 0 1 0 .372c-.032.139-.089.229-.202.408-.938 1.486-3.73 5.24-7.984 5.24s-7.045-3.754-7.983-5.24Z" stroke={c} strokeWidth={s} strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="10" cy="10" r="2.5" stroke={c} strokeWidth={s} />
    </>
  ),
  eyeOff: (c, s) => (
    <path
      d="M8.952 4.244A7.6 7.6 0 0 1 10 4.167c4.254 0 7.046 3.754 7.984 5.239.113.18.17.27.202.408a.98.98 0 0 1 0 .372c-.032.139-.089.23-.203.41-.25.395-.631.951-1.136 1.554M5.604 5.596C3.802 6.818 2.579 8.516 2.018 9.404c-.114.18-.171.271-.203.41a.98.98 0 0 0 0 .372c.032.139.088.228.202.408.938 1.485 3.729 5.24 7.983 5.24 1.716 0 3.193-.611 4.407-1.437M2.5 2.5l15 15M8.233 8.232a2.5 2.5 0 0 0 3.535 3.536"
      stroke={c}
      strokeWidth={s}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  ),
  receipt: (c) => (
    <path
      d="M4 2.5h12a.5.5 0 0 1 .5.5v14.2a.3.3 0 0 1-.45.26L14 16.25l-2 1.2-2-1.2-2 1.2-2-1.2-2.05 1.21a.3.3 0 0 1-.45-.26V3a.5.5 0 0 1 .5-.5Zm2.5 4h7v1.5h-7V6.5Zm0 3h7V11h-7V9.5Zm0 3h4.5V14H6.5v-1.5Z"
      fill={c}
      fillRule="evenodd"
    />
  ),
  copy: (c, s) => (
    <path d="M6.667 6.667V4.333c0-.933 0-1.4.181-1.756.16-.314.415-.569.729-.729.356-.181.823-.181 1.756-.181h6.334c.933 0 1.4 0 1.756.181.314.16.569.415.729.729.181.356.181.823.181 1.756v6.334c0 .933 0 1.4-.181 1.756-.16.314-.415.569-.729.729-.356.181-.823.181-1.756.181h-2.334M4.333 18.333h6.334c.933 0 1.4 0 1.756-.181.314-.16.569-.415.729-.729.181-.356.181-.823.181-1.756V9.333c0-.933 0-1.4-.181-1.756a1.667 1.667 0 0 0-.729-.729c-.356-.181-.823-.181-1.756-.181H4.333c-.933 0-1.4 0-1.756.181-.314.16-.569.415-.729.729-.181.356-.181.823-.181 1.756v6.334c0 .933 0 1.4.181 1.756.16.314.415.569.729.729.356.181.823.181 1.756.181Z" stroke={c} strokeWidth={s} strokeLinecap="round" strokeLinejoin="round" />
  ),
}

export type IcoName = keyof typeof icoPaths
export function Ico({ name, size = 20, color = 'currentColor', stroke = 1.5, className }: IcoProps & { name: IcoName }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" aria-hidden="true" className={`shrink-0 ${className ?? ''}`}>
      {icoPaths[name](color, stroke)}
    </svg>
  )
}

/** Phosphor-style "FilePdf" in the mint tile used for uploaded files */
export function PdfTile() {
  return (
    <span className="grid size-8 shrink-0 place-items-center rounded-[8px] bg-mint-50">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M4.5 12V3.75A.75.75 0 0 1 5.25 3h9l5.25 5.25V12" stroke="#00905d" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M14.25 3v5.25h5.25" stroke="#00905d" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        <text x="12" y="20.6" textAnchor="middle" fontSize="6.6" fontWeight="700" fill="#00905d" fontFamily="system-ui, sans-serif">PDF</text>
      </svg>
    </span>
  )
}

/** Mono's mark (three slanted bars), drawn for the "Connect with Mono" option */
export function MonoMark({ size = 23 }: { size?: number }) {
  return (
    <svg width={size} height={(size * 13) / 23} viewBox="0 0 23 13" fill="none" aria-hidden="true">
      <path d="M0 2.2 3.3 0l5 6.5L3.3 13 0 10.8 3.4 6.5 0 2.2Z" fill="#101828" />
      <path d="M7 2.2 10.3 0l5 6.5-5 6.5L7 10.8l3.4-4.3L7 2.2Z" fill="#101828" />
      <path d="M14 2.2 17.3 0l5 6.5-5 6.5-3.3-2.2 3.4-4.3L14 2.2Z" fill="#101828" />
    </svg>
  )
}

export function Spinner({ size = 18, color = '#0e2316' }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className="spin" aria-hidden="true">
      <circle cx="12" cy="12" r="9" stroke={color} strokeOpacity="0.2" strokeWidth="2.5" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke={color} strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  )
}

// ---- Buttons ------------------------------------------------------------------------------
type BtnProps = { children: ReactNode; onClick?: () => void; disabled?: boolean; className?: string; busy?: boolean; type?: 'button' | 'submit'; label?: string }

/** Mint primary ("Continue"): 56 tall, radius 12, Degular Medium 14 */
export function Primary({ children, onClick, disabled, className = '', busy, type = 'button', label }: BtnProps) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || busy}
      aria-label={label}
      aria-busy={busy || undefined}
      className={`flex h-14 w-full items-center justify-center gap-2 rounded-[12px] bg-mint text-[14px] leading-[24px] font-medium text-ink transition-[filter,opacity] active:brightness-95 disabled:opacity-50 ${busy ? 'disabled:opacity-100' : ''} ${className}`}
    >
      {busy ? <Spinner /> : null}
      {children}
    </button>
  )
}

/** Mint-tint secondary with the green outline ("I have a quote", "Don't allow") */
export function Secondary({ children, onClick, disabled, className = '' }: BtnProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`flex h-14 w-full items-center justify-center gap-2 rounded-[12px] border border-leaf bg-mint-50 text-[14px] leading-[24px] font-medium text-leaf transition-colors active:bg-mint-100 disabled:opacity-50 ${className}`}
    >
      {children}
    </button>
  )
}

export function TextButton({ children, onClick, className = '', underline }: BtnProps & { underline?: boolean }) {
  return (
    <button type="button" onClick={onClick} className={`text-[14px] leading-[24px] font-medium text-g900 ${underline ? 'underline underline-offset-[3px]' : ''} ${className}`}>
      {children}
    </button>
  )
}

export function Tag({ children, tone = 'blue' }: { children: ReactNode; tone?: 'blue' | 'grey' | 'amber' | 'green' }) {
  const tones = {
    blue: 'bg-tag text-tagtext',
    grey: 'bg-g100 text-g500',
    amber: 'bg-warn-50 text-warn',
    green: 'bg-ok-50 text-ok-700',
  }
  return <span className={`inline-flex h-[22px] shrink-0 items-center rounded-full px-2 text-[12px] leading-[18px] font-semibold whitespace-nowrap ${tones[tone]}`}>{children}</span>
}

// ---- Screen scaffolding ------------------------------------------------------------------------
/** A full-height screen: optional fixed header, a scrolling body and an optional fixed footer, all inside the 794px viewport */
export function Screen({ bg = '#fff', header, footer, children, bodyClass = '', bodyRef }: { bg?: string; header?: ReactNode; footer?: ReactNode; children: ReactNode; bodyClass?: string; bodyRef?: React.Ref<HTMLDivElement> }) {
  return (
    <div className="absolute inset-0 flex flex-col anim-screen" style={{ background: bg }}>
      {header}
      <div ref={bodyRef} className={`min-h-0 flex-1 overflow-y-auto overscroll-contain no-scrollbar ${bodyClass}`}>
        {children}
      </div>
      {footer}
    </div>
  )
}

/** The CTA bar under a step: white, 16px gutters, room at the bottom for the phone's home indicator */
export function Footer({ children, border = false }: { children: ReactNode; border?: boolean }) {
  return <div className={`shrink-0 bg-white px-4 pt-4 pb-[34px] ${border ? 'border-t border-g100' : ''}`}>{children}</div>
}

/** "Need help getting a quote? Chat with us on WhatsApp" ticker with the number pinned right. The number is display-only. */
export function HelpBanner() {
  const item = (
    <span className="flex shrink-0 items-center gap-1 pr-3 text-[14px] leading-[18px] font-medium whitespace-nowrap">
      <span className="text-white/70">Need help getting a quote?</span>
      <span className="text-white">Chat with us on WhatsApp</span>
    </span>
  )
  return (
    <div className="relative mt-2 flex h-[35px] items-center overflow-hidden bg-forest" aria-label="Need help getting a quote? Chat with us on WhatsApp: 0916 983 9432">
      <span className="relative z-10 flex h-full w-[39px] shrink-0 items-center justify-center bg-forest pl-1">
        <Ico name="info" size={14} color="#fff" stroke={1.2} />
      </span>
      <div className="min-w-0 flex-1 overflow-hidden" aria-hidden="true">
        <div className="marquee flex w-max">
          {item}
          {item}
          {item}
          {item}
        </div>
      </div>
      <span className="relative z-10 flex h-full shrink-0 items-center gap-1 bg-forest pr-4 pl-3" aria-hidden="true">
        <span className="text-[14px] leading-[18px] font-medium text-white underline underline-offset-2">09169839432</span>
        <Ico name="copy" size={14} color="#fff" stroke={1.4} />
      </span>
    </div>
  )
}

/** Back arrow + "STEP n of 4" pill, with the step's title underneath */
export function StepHeader({ back, pill, title, sub, banner, bordered = true }: { back?: string | (() => void); pill?: string; title?: string; sub?: string; banner?: boolean; bordered?: boolean }) {
  const navigate = useNavigate()
  const goBack = () => (typeof back === 'function' ? back() : back && navigate(back))
  return (
    <header className={`shrink-0 bg-white ${bordered ? 'border-b border-g100' : ''}`}>
      {banner && <HelpBanner />}
      <div className={`flex h-[25px] items-center justify-between px-4 ${banner ? 'mt-[28px]' : 'mt-[22px]'} ${title ? '' : 'mb-[14px]'}`}>
        {back ? (
          <button type="button" onClick={goBack} aria-label="Back" className="-m-3 grid size-11 place-items-center rounded-full">
            <Ico name="arrowLeft" size={20} color="#475467" stroke={1.16} />
          </button>
        ) : (
          <span />
        )}
        {pill && <span className="flex h-[25px] items-center rounded-full border border-mint-100 bg-mint-50 px-3 text-[12px] leading-[16px] font-medium text-g600">{pill}</span>}
      </div>
      {title && (
        <div className={`px-4 ${banner ? 'pt-[30px]' : 'pt-[30px]'} pb-[14px]`}>
          <h1 className="text-[24px] leading-[28px] font-semibold text-ink">{title}</h1>
          {sub && <p className="mt-1 text-[16px] leading-[18px] font-medium text-g900/60">{sub}</p>}
        </div>
      )}
    </header>
  )
}

// ---- Overlays --------------------------------------------------------------------------------
/** Bottom sheet inside the phone viewport: handle, close button, slide-up panel */
export function Sheet({ open, onClose, children, label, closeButton = true }: { open: boolean; onClose: () => void; children: ReactNode; label: string; closeButton?: boolean }) {
  const panel = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k)
    panel.current?.focus({ preventScroll: true })
    return () => window.removeEventListener('keydown', k)
  }, [open, onClose])
  if (!open) return null
  // Rendered into the phone column so it always covers the whole screen, whatever scrolls underneath
  const host = document.getElementById('shell') ?? document.body
  return createPortal(
    <div className="absolute inset-0 z-40 flex items-end" role="dialog" aria-modal="true" aria-label={label}>
      <div className="anim-fade absolute inset-0 bg-black/45" onClick={onClose} />
      <div ref={panel} tabIndex={-1} className="anim-sheet relative max-h-[calc(100%-24px)] w-full overflow-y-auto rounded-t-[24px] bg-white pb-[34px] outline-none no-scrollbar">
        <span className="absolute top-[18px] left-1/2 h-1 w-[37px] -translate-x-1/2 rounded-full bg-g200" aria-hidden="true" />
        {closeButton && (
          <button type="button" onClick={onClose} aria-label="Close" className="absolute top-[11px] right-[10px] z-10 grid size-[37px] place-items-center rounded-full">
            <Svg name="close_circle" size={25} />
          </button>
        )}
        {children}
      </div>
    </div>,
    host,
  )
}

/** The ringed icon at the top of the info, success and error sheets */
export function RingIcon({ tone, children }: { tone: 'mint' | 'red'; children: ReactNode }) {
  return (
    <span className={`mx-auto grid size-[86px] place-items-center rounded-full ${tone === 'mint' ? 'bg-mint-50' : 'bg-danger-50'}`}>
      <span className={`grid size-[53px] place-items-center rounded-full ${tone === 'mint' ? 'bg-mint' : 'bg-danger'}`}>{children}</span>
    </span>
  )
}

export function Toast() {
  const { toastMsg } = useApp()
  if (!toastMsg) return null
  return (
    <div
      role="status"
      className="absolute bottom-[118px] left-1/2 z-[60] w-max max-w-[calc(100%-32px)] rounded-full bg-ink px-4 py-2.5 text-center text-[13px] leading-[17px] font-medium text-white shadow-[0_8px_20px_-6px_rgba(14,35,22,0.35)]"
      style={{ transform: 'translateX(-50%)', animation: 'toast-in 0.2s ease-out both' }}
    >
      {toastMsg}
    </div>
  )
}
