import type { SVGProps } from 'react'
import { LOGO_MARK, LOGO_WORD, PEOPLE_PATHS, SOCIAL_PATHS } from './paths'

type P = SVGProps<SVGSVGElement>
const base = (p: P) => ({ 'aria-hidden': true, focusable: false, ...p }) as P

// ---- Rivy logo (from the identity file). The mark keeps Light Green; the wordmark takes currentColor --------
export function Logo({ mark = '#13D9A9', ...p }: P & { mark?: string }) {
  return (
    <svg viewBox="0 0 627 210" fill="currentColor" {...base(p)}>
      <g fill={mark}>
        {LOGO_MARK.map((d) => (
          <path key={d} d={d} />
        ))}
      </g>
      {LOGO_WORD.map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  )
}
/** The mark alone, as drawn on the coins in the ecosystem illustrations */
export const markPaths = LOGO_MARK

// ---- Untitled UI line icons used in the design (24px grid, stroke) --------------------------------------
const line = (d: string) =>
  function LineIcon({ strokeWidth = 1.5, ...p }: P) {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...base(p)}>
        <path d={d} />
      </svg>
    )
  }
export const ArrowRight = line('M4 12h16m0 0-6-6m6 6-6 6')
export const ArrowUp = line('M12 20V4m0 0-6 6m6-6 6 6')
export const ChevronDouble = line('m6 17 5-5-5-5m7 10 5-5-5-5')
export const BankNote = line(
  'M6 11v4m12-6v4m-1-9c2.45 0 3.77.37 4.43.67.09.04.13.06.26.18.08.07.21.28.25.38.06.17.06.26.06.44v10.75c0 .91 0 1.36-.14 1.6-.14.23-.27.35-.53.44-.25.09-.77-.01-1.8-.21-.72-.14-1.57-.24-2.53-.24-3 0-6 2-10 2-2.45 0-3.77-.37-4.43-.67-.09-.04-.13-.06-.26-.18a1.2 1.2 0 0 1-.25-.38C2 18.6 2 18.52 2 18.34V7.59c0-.91 0-1.36.14-1.6.14-.24.27-.35.53-.44.25-.09.77.01 1.8.21C5.19 5.9 6.04 6 7 6c3 0 6-2 10-2Zm-2.5 8a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Z',
)
export const Check = line('M20 6 9 17l-5-5')

// ---- Remix icons (filled) ------------------------------------------------------------------------------
export function ChevronDown(p: P) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" {...base(p)}>
      <path d="m12 13.17 4.95-4.95 1.41 1.41L12 16 5.64 9.64l1.41-1.42L12 13.17Z" />
    </svg>
  )
}
export function ArrowRightLine(p: P) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" {...base(p)}>
      <path d="M16.17 11 10.8 5.64l1.42-1.42L20 12l-7.78 7.78-1.42-1.42L16.17 13H4v-2h12.17Z" />
    </svg>
  )
}

/** Plus that turns into a minus when open (the design's "Minus&Plus" component) */
export function PlusMinus({ open, ...p }: P & { open: boolean }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" {...base(p)}>
      <path d="M1 8h14" />
      <path d="M8 1v14" style={{ transform: open ? 'scaleY(0)' : 'none', transformOrigin: '8px 8px', transition: 'transform .25s ease' }} />
    </svg>
  )
}

export function Burger(p: P) {
  return (
    <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth={1.2} strokeLinecap="round" {...base(p)}>
      <path d="M4 9h21M10 14h15M14 19h11" />
    </svg>
  )
}
export function Close(p: P) {
  return (
    <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth={1.4} strokeLinecap="round" {...base(p)}>
      <path d="m8 8 12 12M20 8 8 20" />
    </svg>
  )
}

// ---- Footer and "Join our team" -------------------------------------------------------------------------
export function People(p: P) {
  return (
    <svg viewBox="0 0 63 57" fill="currentColor" {...base(p)}>
      {PEOPLE_PATHS.map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  )
}
/** Two overlapping squares beside the support email */
export function MailMark(p: P) {
  return (
    <svg viewBox="0 0 32 28" fill="currentColor" {...base(p)}>
      <path fillRule="evenodd" d="M11 0h21v20H21v8H0V8h11V0Zm0 8v12h10V8H11Z" />
    </svg>
  )
}
export function GooglePlay(p: P) {
  return (
    <svg viewBox="0 0 24 24" {...base(p)}>
      <path d="M3.6 2.2 13.4 12l-9.8 9.8c-.36-.22-.6-.64-.6-1.17V3.37c0-.53.24-.95.6-1.17Z" fill="#00c3ff" />
      <path d="m16.6 8.8-3.2 3.2-9.8-9.8c.33-.2.77-.23 1.2.02L16.6 8.8Z" fill="#00f076" />
      <path d="m16.6 15.2-11.8 6.78c-.43.25-.87.22-1.2.02l9.8-9.8 3.2 3Z" fill="#ff3a44" />
      <path d="m16.6 8.8 3.66 2.1c.85.49.85 1.71 0 2.2l-3.66 2.1-3.2-3.2 3.2-3.2Z" fill="#ffd400" />
    </svg>
  )
}
export function Apple(p: P) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" {...base(p)}>
      <path d="M11.67 7.22c-.87 0-2.23-1-3.66-.96-1.88.02-3.61 1.09-4.58 2.78-1.96 3.4-.5 8.41 1.4 11.17.94 1.35 2.04 2.86 3.5 2.81 1.41-.06 1.94-.91 3.64-.91 1.69 0 2.17.91 3.66.88 1.51-.03 2.47-1.37 3.4-2.73 1.06-1.56 1.5-3.07 1.53-3.15-.04-.02-2.94-1.13-2.98-4.49-.02-2.81 2.29-4.15 2.4-4.21-1.32-1.93-3.35-2.15-4.06-2.2-1.85-.14-3.4 1.01-4.25 1.01Zm3.12-2.83c.78-.94 1.3-2.24 1.15-3.54-1.11.05-2.46.74-3.26 1.68-.72.83-1.35 2.16-1.18 3.43 1.24.1 2.51-.63 3.29-1.57Z" />
    </svg>
  )
}

// Social icons, cut from the footer's exported strip (each drawn on a 32px grid inside a 70px tile)
const SOCIAL_META = [
  { name: 'TikTok', mobileOrder: 6 },
  { name: 'Facebook', mobileOrder: 5 },
  { name: 'LinkedIn', mobileOrder: 4 },
  { name: 'WhatsApp', mobileOrder: 1 },
  { name: 'X', mobileOrder: 2 },
  { name: 'Instagram', mobileOrder: 3 },
]
export const SOCIALS = SOCIAL_META.map((m, i) => ({ ...m, box: i * 90, d: SOCIAL_PATHS[i] }))
export function SocialIcon({ box, d, ...p }: P & { box: number; d: string }) {
  return (
    <svg viewBox={`${box + 19} 19 32 32`} fill="currentColor" {...base(p)}>
      <path d={d} />
    </svg>
  )
}
