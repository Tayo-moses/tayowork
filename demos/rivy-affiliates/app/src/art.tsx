import { useId, type SVGProps } from 'react'
import { FOLDER_PATHS, LOGO_MARK } from './paths'

const INK = '#0e2316'
const PAPER = '#f4fff1'

/**
 * Solar Finance card: a conveyor of Rivy coins carrying a stack of panels. This one illustration was not in the
 * export, so it is redrawn here from the 1x frame (same geometry, same 1.2px ink line).
 * Drawn on the card's own grid: 334 wide (the visible part, the belt runs off the card's right edge) by 212.
 */
export function Conveyor(p: SVGProps<SVGSVGElement>) {
  const wheels = [50.5, 113, 175.5, 238, 300.5]
  const cy = 139.5
  const ticksTop: number[] = []
  for (let x = 66; x < 336; x += 16) ticksTop.push(x)
  // radial ticks around the rounded end of the belt
  const arcTicks: [number, number, number, number][] = []
  for (let a = 100; a <= 260; a += 20) {
    const r = (a * Math.PI) / 180
    arcTicks.push([50.5 + 38 * Math.cos(r), cy - 38 * Math.sin(r), 50.5 + 50 * Math.cos(r), cy - 50 * Math.sin(r)])
  }
  return (
    <svg viewBox="0 0 334 212" fill="none" stroke={INK} strokeWidth={1.2} strokeLinejoin="round" aria-hidden focusable={false} {...p}>
      {/* box of panels */}
      <rect x="175.5" y="0.6" width="25" height="59" rx="3" fill={INK} />
      <path d="M183.5 3v54M188.5 3v54M193.5 3v54" stroke={PAPER} strokeWidth={1} />
      <rect x="123" y="0.6" width="56" height="59" rx="3" fill={PAPER} />
      <path d="M144 0.6v59M152 0.6v59" />
      <path d="M195 33l6-2 19 28.5h-12z" fill={INK} />
      <path d="M189 35l6-2 13 26.5h-6.5z" fill={PAPER} />
      {/* plates */}
      <rect x="196" y="59.5" width="49" height="11" rx="3" fill={INK} />
      <rect x="194" y="69.5" width="40" height="10" fill={INK} />
      <rect x="194" y="79.5" width="49" height="10" rx="3" fill={INK} />
      <rect x="83" y="59.5" width="120" height="10" rx="3" fill={PAPER} />
      <rect x="69" y="69.5" width="127" height="10" rx="3" fill={PAPER} />
      <rect x="82" y="79.5" width="119" height="10" rx="3" fill={PAPER} />
      {/* belt */}
      <path d="M340 89.5H50.5a50 50 0 0 0 0 100H340" fill={PAPER} />
      <path d="M340 101.5H50.5a38 38 0 0 0 0 76H340" fill={PAPER} />
      <path d="M340 108H50.5a31.5 31.5 0 0 0 0 63H340" strokeWidth={0.9} />
      {ticksTop.map((x) => (
        <path key={x} d={`M${x} 89.5v12M${x} 177.5v12`} strokeWidth={0.9} />
      ))}
      {arcTicks.map(([x1, y1, x2, y2], i) => (
        <path key={i} d={`M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}`} strokeWidth={0.9} />
      ))}
      {/* coin wheels */}
      {wheels.map((cx) => (
        <g key={cx}>
          <circle cx={cx + 6} cy={cy} r="27.5" fill={INK} />
          <circle cx={cx} cy={cy} r="27.5" fill={PAPER} />
          <circle cx={cx} cy={cy} r="21" fill={PAPER} />
          <circle cx={cx + 1.5} cy={cy} r="17" fill="none" stroke={INK} strokeWidth={3} />
          <g transform={`translate(${cx - 8} ${cy - 7.6}) scale(0.0905)`} fill={INK} stroke="none">
            {LOGO_MARK.map((d) => (
              <path key={d} d={d} />
            ))}
          </g>
        </g>
      ))}
    </svg>
  )
}

/** "Resources that help you sell": the folder from the export, split into layers so the sheets can lift on hover */
export function Folder(p: SVGProps<SVGSVGElement>) {
  const fills = ['#14251B', '#2D4B39', '#4F745E', '#588269', '#78AB8D']
  return (
    <svg viewBox="0 0 596 357" aria-hidden focusable={false} {...p}>
      {FOLDER_PATHS.map((d, i) => (
        <path key={i} d={d} fill={fills[i]} fillRule={i === 1 ? 'evenodd' : undefined} className={i >= 2 ? `sheet sheet-${i - 1}` : undefined} />
      ))}
    </svg>
  )
}

// ---- Earnings line -------------------------------------------------------------------------------------
type Pt = [number, number]
/** A polyline with each corner rounded off, which is how the design draws the earnings line */
function rounded(pts: Pt[], r: number) {
  let d = `M${pts[0][0]} ${pts[0][1]}`
  for (let i = 1; i < pts.length - 1; i++) {
    const [x0, y0] = pts[i - 1]
    const [x1, y1] = pts[i]
    const [x2, y2] = pts[i + 1]
    const d1 = Math.hypot(x1 - x0, y1 - y0)
    const d2 = Math.hypot(x2 - x1, y2 - y1)
    const rr = Math.min(r, d1 / 2, d2 / 2)
    const ax = x1 + ((x0 - x1) * rr) / d1
    const ay = y1 + ((y0 - y1) * rr) / d1
    const bx = x1 + ((x2 - x1) * rr) / d2
    const by = y1 + ((y2 - y1) * rr) / d2
    d += ` L${ax.toFixed(1)} ${ay.toFixed(1)} Q${x1} ${y1} ${bx.toFixed(1)} ${by.toFixed(1)}`
  }
  const last = pts[pts.length - 1]
  return d + ` L${last[0]} ${last[1]}`
}
// Points read off the frames: desktop chart area is 1192 x 310, phone 368 x 278
const DESKTOP: { w: number; h: number; pts: Pt[]; r: number } = {
  w: 1192,
  h: 310,
  r: 30,
  pts: [[-6, 318], [2, 278], [162, 238], [335, 128], [497, 80], [682, 250], [845, 207], [1020, 78], [1162, 28], [1196, 52]],
}
const PHONE: typeof DESKTOP = {
  w: 368,
  h: 278,
  r: 42,
  pts: [[-4, 236], [26, 210], [100, 60], [130, 60], [184, 188], [212, 190], [300, 30], [336, 30], [370, 280]],
}

export function EarningsChart({ phone, drawn }: { phone: boolean; drawn: boolean }) {
  const c = phone ? PHONE : DESKTOP
  const line = rounded(c.pts, c.r)
  const first = c.pts[0]
  const last = c.pts[c.pts.length - 1]
  const area = `${line} L${last[0]} ${c.h + 10} L${first[0]} ${c.h + 10} Z`
  const id = useId().replace(/:/g, '')
  return (
    <svg className={`chart ${drawn ? 'is-drawn' : ''}`} viewBox={`0 0 ${c.w} ${c.h}`} preserveAspectRatio="none" aria-hidden focusable={false}>
      <defs>
        <linearGradient id={`fade${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0a1b11" stopOpacity="0.85" />
          <stop offset="1" stopColor="#0a1b11" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#fade${id})`} />
      <path d={line} fill="none" stroke="#15dda9" strokeWidth={1.25} strokeDasharray="2 2.4" vectorEffect="non-scaling-stroke" />
    </svg>
  )
}
