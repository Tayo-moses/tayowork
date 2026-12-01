// The Rivy brand in motion, for the /rivy case study.
// The motion guide's clips didn't survive the Figma export, so each motion is rebuilt here in CSS and
// inline SVG from the guide's own descriptions. Paths come from the identity exports
// (demos/rivy/figma/identity/svg): the logo, and the brand pattern rounded to whole units.

import { useCallback, useEffect, useId, useRef, useState } from 'react'
import type { CSSProperties, RefObject, SyntheticEvent } from 'react'
import './rivy-brand.css'

const GREEN = '#13D9A9'
const MIDNIGHT = '#0E2316'
const MINT = '#F4FFF1'
const BREEZE = '#5CD1F4'
const BLUE = '#00294D'
const SUNRISE = '#FBC56F'
const SUNSET = '#FF7646'

function prefersReducedMotion() {
  return typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
}

/** True while the element is on screen. Starts false, so nothing runs during server rendering. */
function useInView(ref: RefObject<Element | null>, threshold = 0.15) {
  const [inView, setInView] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (typeof IntersectionObserver === 'undefined') {
      setInView(true)
      return
    }
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold })
    io.observe(el)
    return () => io.disconnect()
  }, [ref, threshold])
  return inView
}

/** An id that is safe inside url(#…) and href="#…". */
function useSvgId() {
  return 'rv' + useId().replace(/[^a-zA-Z0-9_-]/g, '')
}

const vars = (v: Record<string, string | number>) => v as CSSProperties

/* ───────────── The logo, from rivy-logo.svg (627 × 210) ───────────── */

/** The icon as it's drawn: three pieces, with the overlaps left open as the doorway. */
const ICON_PIECES = [
  'M39.8797 119.493V66.2401L4.87077 48.1601C2.63813 47.0481 0 48.6185 0 51.0962V126.567C0 129.557 1.67081 132.239 4.36268 133.61L68.1907 166.483C70.4234 167.595 73.0078 166.024 73.0078 163.547V141.326L43.9883 126.382C39.8797 123.353 39.8797 120.022 39.8797 119.493Z',
  'M94.2691 121.902V37.9202L44.7504 12.3389C42.5178 11.1732 39.8796 12.7925 39.8796 15.3287V66.2864L68.7476 81.1767C71.3857 82.5424 73.0077 85.2785 73.0077 88.2683V141.372L122.58 166.851C124.813 167.963 127.451 166.344 127.451 163.861V143.635L98.4314 128.691C95.8422 127.374 94.2691 124.741 94.2691 121.902Z',
  'M172.612 38.2712L99.1398 0.384579C96.9072 -0.781089 94.269 0.843043 94.269 3.37435V37.9201L123.293 52.9128C125.829 54.2297 127.451 56.8146 127.451 59.6483V143.63L171.947 166.524C174.18 167.636 176.872 166.017 176.872 163.534V45.2116C176.872 42.2755 175.196 39.5881 172.612 38.2712Z',
]

/** The three whole planes behind those pieces, rebuilt from the pieces' own edges and corners. */
const ICON_PLANES = [
  'M4.871 48.16L68.748 81.177C71.386 82.542 73.008 85.279 73.008 88.268V163.547C73.008 166.024 70.423 167.595 68.191 166.483L4.363 133.61C1.671 132.239 0 129.557 0 126.567V51.096C0 48.619 2.638 47.048 4.871 48.16Z',
  'M44.75 12.339L123.293 52.913C125.829 54.23 127.451 56.815 127.451 59.648V163.861C127.451 166.344 124.813 167.963 122.58 166.851L43.988 126.382C39.88 123.353 39.88 120.022 39.88 119.493V15.329C39.88 12.793 42.518 11.173 44.75 12.339Z',
  'M99.14 0.385L172.612 38.271C175.196 39.588 176.872 42.276 176.872 45.212V163.534C176.872 166.017 174.18 167.636 171.947 166.524L98.431 128.691C95.842 127.374 94.269 124.741 94.269 121.902V3.374C94.269 0.843 96.907 -0.781 99.14 0.385Z',
]

/** The wordmark, left to right: r, the stem of the i, v, y. */
const WORD_LETTERS = [
  'M258.204 72.0464H258.673C260.276 68.2763 262.406 64.7695 265.137 61.5457C267.843 58.3218 270.941 55.5661 274.448 53.2738C277.956 51.001 281.689 49.2208 285.67 47.9625C289.652 46.7041 293.795 46.075 298.104 46.075C300.341 46.075 302.803 46.4603 305.51 47.2504V78.4113C303.907 78.1089 302.002 77.8211 299.765 77.5821C297.527 77.3383 295.373 77.2358 293.301 77.2358C287.087 77.2358 281.835 78.2698 277.526 80.2988C273.217 82.3472 269.754 85.1468 267.125 88.6926C264.502 92.2383 262.631 96.3743 261.502 101.081C260.393 105.807 259.821 110.913 259.821 116.43V167.212H226.64V47.7771H249.083L258.204 72.0464Z',
  'M322.101 47.777V167.207H355.283V47.777H322.101Z',
  'M371.883 47.777H404.415L434.793 128.535H435.262L465.649 47.777H498.181L453.26 167.207H416.824L371.883 47.777Z',
  'M576.597 95.2527L564.774 126.677H564.398L555.741 103.578L534.807 47.7627H502.275L539.575 146.537L544.563 159.735C544.69 160.033 544.798 160.316 544.896 160.613C545.633 162.72 546 164.934 546 167.275C546 170.889 544.93 174.191 542.775 177.191C541.705 178.683 540.352 179.864 538.701 180.742C538.701 180.802 535.353 182.304 532.863 182.39C530.611 182.468 528.363 182.468 526.096 182.361C526.096 182.392 523.138 182.18 522.853 182.156C522.491 182.127 522.115 182.078 521.748 182.044L511.724 208.683C513.976 208.903 517.547 209.23 519.765 209.386C520.991 209.478 522.203 209.556 523.434 209.654C526.864 209.873 530.327 210 533.84 210C543.283 210 551.027 208.586 557.104 205.806C558.765 205.046 560.14 204.219 561.052 203.635C562.688 202.582 564.232 201.343 565.678 199.929C566.814 198.816 569.396 196.31 570.715 193.769C572.855 190.516 574.726 186.731 576.333 182.39L627 47.7578H594.468L576.597 95.2527Z',
]

/** The dot of the i is a small slanted plane of its own. */
const WORD_DOT = 'M322.096 11.9537V23.8982L355.282 41.7685V11.9537H322.096Z'

function RivyLogo({ className, word = MINT }: { className?: string; word?: string }) {
  return (
    <svg className={className} viewBox="0 0 627 210" aria-hidden="true">
      {ICON_PIECES.map((d) => (
        <path key={d} d={d} fill={GREEN} />
      ))}
      {[...WORD_LETTERS, WORD_DOT].map((d) => (
        <path key={d} d={d} fill={word} />
      ))}
    </svg>
  )
}

/* ───────────── 1. Logo build ───────────── */

/** The logo: the icon's three planes arrive one after another, each scaled up from the last, then the wordmark. */
export function RivyLogoBuild() {
  const ref = useRef<HTMLDivElement>(null)
  // 'still' is the finished logo (server render, no JS, reduced motion); 'ready' is set up and waiting to be seen
  const [phase, setPhase] = useState<'still' | 'ready' | 'play'>('still')
  const [take, setTake] = useState(0)

  useEffect(() => {
    const el = ref.current
    if (!el || prefersReducedMotion()) return
    if (typeof IntersectionObserver === 'undefined') {
      setPhase('play')
      return
    }
    setPhase('ready')
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setPhase('play')
          io.disconnect()
        }
      },
      { threshold: 0.5 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const replay = useCallback(() => {
    if (prefersReducedMotion()) return
    setTake((t) => t + 1)
    setPhase('play')
  }, [])

  return (
    <div
      ref={ref}
      className="rv rv-build"
      data-phase={phase}
      role="group"
      aria-label="The Rivy logo building itself: one rounded plane is drawn, two copies of it grow out one after another, each larger than the last, then the planes fill in and the wordmark settles beside them."
      onClick={replay}
    >
      <svg key={take} className="rv-build-logo" viewBox="0 0 627 210" aria-hidden="true">
        {ICON_PLANES.map((d, i) => (
          <path key={d} className={`rv-build-outline rv-build-o${i + 1}`} d={d} pathLength={1} />
        ))}
        {ICON_PIECES.map((d, i) => (
          <path key={d} className="rv-build-piece" d={d} style={vars({ '--i': i })} />
        ))}
        {WORD_LETTERS.map((d, i) => (
          <path key={d} className="rv-build-letter" d={d} style={vars({ '--i': i })} />
        ))}
        <path className="rv-build-letter rv-build-dot" d={WORD_DOT} />
      </svg>
      <button
        type="button"
        className="rv-replay"
        onClick={(e) => {
          e.stopPropagation()
          replay()
        }}
      >
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
          <path
            d="M10.5 6A4.5 4.5 0 1 1 9.18 2.82M10.5 1.5V3.5H8.5"
            stroke="currentColor"
            strokeWidth="1.3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        Replay
      </button>
    </div>
  )
}

/* ───────────── 2. Motion behaviours ───────────── */

/** One rounded plane of the icon, centred on 0,0: 49 wide and 100 tall at scale 1. */
const PLANE =
  'M-21.8 -49.7L22.1 -27C23.7 -26.2 24.7 -24.6 24.7 -22.9V47.8C24.7 49.3 23.1 50.3 21.7 49.6L-22.2 27C-23.7 26.2 -24.7 24.6 -24.7 22.9V-47.9C-24.7 -49.4 -23.1 -50.3 -21.8 -49.7Z'
const plane = (scale: number) => PLANE.replace(/-?\d+(\.\d+)?/g, (n) => String(Math.round(parseFloat(n) * scale * 100) / 100))

const TILE_BOX = '-200 -125 400 250'

function GlowArt() {
  const id = useSvgId()
  const d = plane(1)
  const delay = { animationDelay: '-1.8s' }
  return (
    <svg viewBox={TILE_BOX} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <radialGradient id={id}>
          <stop offset="0" stopColor={GREEN} stopOpacity="0.5" />
          <stop offset="0.4" stopColor={GREEN} stopOpacity="0.16" />
          <stop offset="1" stopColor={GREEN} stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle className="rv-glow-bloom" r="150" fill={`url(#${id})`} style={delay} />
      <path className="rv-glow-plane" d={d} style={delay} />
      <path className="rv-glow-trail" d={d} pathLength={1} style={delay} />
      <path className="rv-glow-spark" d={d} pathLength={1} style={delay} />
    </svg>
  )
}

const SWIRL_COUNT = 14
const SWIRL_SECONDS = 9
const swirlPlanes = Array.from({ length: SWIRL_COUNT }, (_, i) => {
  const p = i / SWIRL_COUNT
  const opacity = p < 0.14 ? p / 0.14 : p > 0.82 ? (1 - p) / 0.18 : 1
  // Where this plane sits when the loop is still, matching its frame in the animation
  return {
    animationDelay: `${(-p * SWIRL_SECONDS).toFixed(2)}s`,
    transform: `rotate(${(300 * p).toFixed(1)}deg) translateX(${(214 - 208 * p).toFixed(1)}px) scale(${(0.85 - 0.79 * p).toFixed(3)})`,
    opacity: Number(opacity.toFixed(2)),
  } as CSSProperties
})

function SwirlArt() {
  const id = useSvgId()
  const d = plane(0.5)
  return (
    <svg viewBox={TILE_BOX} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <radialGradient id={id}>
          <stop offset="0" stopColor={SUNRISE} stopOpacity="0.55" />
          <stop offset="1" stopColor={SUNRISE} stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle className="rv-swirl-core" r="72" fill={`url(#${id})`} />
      {[0, 180].map((arm) => (
        <g key={arm} transform={`rotate(${arm})`}>
          {swirlPlanes.map((style, i) => (
            <g key={i} className="rv-swirl-p" style={style}>
              <path d={d} transform="rotate(62)" />
            </g>
          ))}
        </g>
      ))}
    </svg>
  )
}

const ripples = [0, 1, 2, 3].map((i) => {
  const p = i / 4
  const eased = 1 - Math.pow(1 - p, 2.4)
  return {
    animationDelay: `-${i}s`,
    transform: `scale(${(0.42 + 3.18 * eased).toFixed(3)})`,
    opacity: Number((p < 0.06 ? p / 0.06 : 1 - p).toFixed(2)),
  } as CSSProperties
})

function RippleArt() {
  const ring = plane(1)
  return (
    <svg viewBox={TILE_BOX} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      {ripples.map((style, i) => (
        <path key={i} className="rv-ripple-ring" d={ring} style={style} />
      ))}
      <path className="rv-ripple-core" d={plane(0.42)} />
    </svg>
  )
}

/** Upright planes along a gentle wave, 30 apart; the wave repeats every 240, so the stream loops seamlessly. */
function streamPlaces(amp: number, phase: number) {
  const places: string[] = []
  for (let x = -480; x <= 300; x += 30) {
    const y = amp * Math.sin((x / 240) * Math.PI * 2 + phase)
    places.push(`translate(${x} ${y.toFixed(1)})`)
  }
  return places
}
const RIVULET_MAIN = streamPlaces(22, 0)
const RIVULET_FAR = streamPlaces(14, Math.PI)

function RivuletArt() {
  const main = plane(0.36)
  const far = plane(0.24)
  return (
    <svg viewBox={TILE_BOX} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      {[-56, 56].map((dy) => (
        <g key={dy} transform={`translate(0 ${dy})`}>
          <g className="rv-riv-stream is-far">
            {RIVULET_FAR.map((t) => (
              <path key={t} d={far} transform={t} />
            ))}
          </g>
        </g>
      ))}
      <g className="rv-riv-stream">
        {RIVULET_MAIN.map((t) => (
          <path key={t} d={main} transform={t} />
        ))}
      </g>
    </svg>
  )
}

const BEHAVIOURS = [
  { name: 'Glow', colour: GREEN, Art: GlowArt },
  { name: 'Swirl', colour: SUNRISE, Art: SwirlArt },
  { name: 'Ripple', colour: BREEZE, Art: RippleArt },
  { name: 'Rivulet', colour: SUNSET, Art: RivuletArt },
]

/** The four motion behaviours from the motion guide: Glow, Swirl, Ripple and Rivulet. */
export function RivyMotionBehaviours() {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref)
  return (
    <div
      ref={ref}
      className="rv rv-mb"
      data-run={inView ? 'on' : 'off'}
      role="img"
      aria-label="Rivy's four motion behaviours, each looping on a black tile with its coloured label. Glow: a spark runs round a rounded plane until it lights up and blooms. Swirl: planes flow round and in toward a warm centre. Ripple: outlines of the plane spread out from a point. Rivulet: steady streams of planes moving at an even pace."
    >
      {BEHAVIOURS.map(({ name, colour, Art }) => (
        <div key={name} className="rv-mb-tile">
          <Art />
          <span className="rv-tag" style={{ background: colour }}>
            {name}
          </span>
        </div>
      ))}
    </div>
  )
}

/* ───────────── 3. Effects ───────────── */

// A solar panel for the image card, tilted back toward the sun
const PANEL = { tl: [40, 60], tr: [206, 36], br: [224, 112], bl: [22, 140] } as const
const lerp = (a: readonly number[], b: readonly number[], t: number) =>
  `${(a[0] + (b[0] - a[0]) * t).toFixed(1)} ${(a[1] + (b[1] - a[1]) * t).toFixed(1)}`
const PANEL_OUTLINE = `M${PANEL.tl.join(' ')}L${PANEL.tr.join(' ')}L${PANEL.br.join(' ')}L${PANEL.bl.join(' ')}Z`
const PANEL_GRID = [
  ...[1, 2, 3, 4, 5].map((k) => `M${lerp(PANEL.tl, PANEL.tr, k / 6)}L${lerp(PANEL.bl, PANEL.br, k / 6)}`),
  ...[1, 2].map((k) => `M${lerp(PANEL.tl, PANEL.bl, k / 3)}L${lerp(PANEL.tr, PANEL.br, k / 3)}`),
].join('')

function SolarArt() {
  const id = useSvgId()
  return (
    <svg viewBox="0 0 240 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <clipPath id={`${id}c`}>
          <path d={PANEL_OUTLINE} />
        </clipPath>
        <linearGradient id={`${id}g`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0.85" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width="240" height="180" fill="#FDE3B8" />
      <circle cx="56" cy="34" r="26" fill={SUNRISE} opacity="0.35" />
      <circle cx="56" cy="34" r="15" fill={SUNRISE} />
      <path d="M0 146C60 136 150 134 240 142V180H0Z" fill={MIDNIGHT} />
      <path d="M58 136V156M200 108V150" stroke="#9DB3BE" strokeWidth="3" strokeLinecap="round" />
      <path d={PANEL_OUTLINE} fill={BLUE} />
      <path d={PANEL_GRID} stroke="#2E6496" strokeWidth="1.2" fill="none" />
      <g clipPath={`url(#${id}c)`}>
        <g transform="skewX(-20)">
          <rect className="rv-solar-glint" x="0" y="0" width="46" height="180" fill={`url(#${id}g)`} />
        </g>
      </g>
      <path d={PANEL_OUTLINE} fill="none" stroke="#E4ECEF" strokeWidth="3" strokeLinejoin="round" />
    </svg>
  )
}

const WAVE_WORDS = 'Own your power'
const ECHOES = [
  { e: 3, o: 0.16 },
  { e: 2, o: 0.32 },
  { e: 1, o: 0.55 },
]

/** The two effects: Glint (a sweep of light) and Wave (a staggered echo on type). */
export function RivyEffects() {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref)

  // Hover or focus sets off a glint straight away, on top of the slow interval
  const glint = useCallback((e: SyntheticEvent<HTMLDivElement>) => {
    const el = e.currentTarget
    if (typeof el.getAnimations !== 'function') return
    for (const a of el.getAnimations({ subtree: true })) a.currentTime = 0
  }, [])

  return (
    <div
      ref={ref}
      className="rv rv-fx"
      data-run={inView ? 'on' : 'off'}
      role="group"
      aria-label="Rivy's two motion effects, Glint and Wave."
    >
      <div
        className="rv-fx-panel rv-fx-glint"
        tabIndex={0}
        role="img"
        aria-label="Glint: a band of light sweeps across the words “Access at scale” and then across a solar panel in an image card, like the sun off the glass. It runs every few seconds, and on hover or focus."
        onPointerEnter={glint}
        onFocus={glint}
      >
        <span className="rv-fx-label">
          <i style={{ background: BREEZE }} />
          Glint
        </span>
        <p className="rv-glint-text">Access at scale</p>
        <div className="rv-card">
          <div className="rv-card-img">
            <SolarArt />
          </div>
          <div className="rv-card-cap">
            <i />
            Feranmi’s rooftop
          </div>
        </div>
      </div>

      <div
        className="rv-fx-panel rv-fx-wave"
        role="img"
        aria-label="Wave: a wave passes through the words “Own your power”, and each letter leaves fading green echoes behind it."
      >
        <span className="rv-fx-label">
          <i style={{ background: SUNSET }} />
          Wave
        </span>
        <p className="rv-wave">
          {Array.from(WAVE_WORDS).map((ch, i) => {
            const glyph = ch === ' ' ? ' ' : ch
            return (
              <span key={i} className="rv-wave-l" style={vars({ '--i': i })}>
                {ECHOES.map(({ e, o }) => (
                  <span key={e} className="rv-wave-e" style={vars({ '--e': e, '--o': o })}>
                    {glyph}
                  </span>
                ))}
                <span className="rv-wave-m">{glyph}</span>
              </span>
            )
          })}
        </p>
      </div>
    </div>
  )
}

/* ───────────── 4. Pattern ───────────── */

/** Brand pattern (pattern-3480-1927.svg), its 63 planes in one path, rounded to whole units. Centre ≈ 681, 462. */
const PATTERN = 
  'M162 944l144-103l23-153c1-6-5-12-12-10l-108 36l-39 81c-2 3-5 5-8 5l-131 3l-33 216c-1 7 6 13 12 11l152-51l-3-26c-1-3 1-7 3-9zM41 770l168-56l67-139c3-6-1-13-8-13l-114 2l-62 66c-2 3-6 4-9 3l-125-36l-96 197c-3 6 2 13 9 13l160-4l4-26c1-3 3-6 6-7zM-23 568l177-4l105-113c5-5 3-13-4-15l-110-31l-78 44c-3 2-7 2-10 0l-109-71l-149 160c-5 5-2 13 4 15l155 44l11-24c2-3 5-5 8-5zM-25 356l170 48l134-77c6-3 6-12 1-15l-96-63l-88 20c-3 1-7 0-9-3l-83-100l-190 109c-6 3-6 12 0 16l134 87l18-19c2-3 6-4 9-3zM36 153l148 96l151-34c7-1 9-9 5-15l-73-87l-90-7c-3-1-6-3-8-6l-50-120l-213 48c-7 1-10 10-5 15l103 123l22-13c3-2 7-2 10 0zM154-23l113 136l154 11c7 1 12-6 9-12l-44-106l-83-33c-4-1-6-4-6-7l-13-130l-218-17c-7-1-12 6-9 13l62 148l26-6c3-1 6 0 9 3zM318-157l68 163l144 57c7 3 14-2 13-9l-11-114l-70-56c-3-2-4-6-4-9l27-128l-204-80c-6-3-13 2-12 9l15 160l26 2c4 0 7 2 8 5zM515-236l17 176l121 97c5 4 13 1 15-6l22-112l-50-74c-2-3-2-7 0-10l62-114l-170-136c-6-5-14-2-15 5l-32 157l24 10c3 1 5 4 6 7zM726-253l-36 172l87 129c4 5 13 5 16-1l55-100l-26-86c-1-4 0-7 2-10l94-90l-123-181c-4-6-12-6-16 0l-77 141l21 16c2 3 4 6 3 10zM933-208l-85 155l45 148c2 6 11 8 16 4l82-80v-90c0-3 2-6 5-8l116-59l-64-209c-2-7-10-9-15-4l-115 112l14 21c2 3 2 7 1 10zM1117-104l-126 123l-1 155c0 7 8 11 14 8l102-52l26-86c1-3 4-5 8-6l128-22v-219c0-7-7-11-13-8l-143 73l8 25c1 3 0 7-3 9zM1263 50l-157 80l-46 148c-2 7 3 13 10 12l113-20l51-74c1-3 5-4 8-4l130 17l64-209c2-6-3-13-10-12l-158 28v26c0 3-2 7-5 8zM1357 240l-174 30l-88 128c-4 6 0 14 7 15l113 14l70-56c3-2 7-2 10-1l119 54l123-180c4-6 0-14-6-15l-159-20l-8 25c-1 3-4 6-7 6zM1560 490l-146-66l-15 22c-2 2-6 4-9 4l-175-23l-121 96c-6 5-5 13 2 16l104 47l83-32c4-2 7-1 10 1l97 87l172-136c5-4 4-13-2-16zM1360 659l-160-73l-145 57c-6 2-8 11-2 15l85 76l90-7c3 0 6 2 8 5l68 111l203-79c7-3 8-11 3-16l-120-106l-20 16c-3 2-7 3-10 1zM1270 851l-132-117l-154 11c-7 1-11 8-8 14l60 98l87 20c4 1 6 3 7 7l32 126l218-16c7 0 11-8 7-14l-83-137l-24 10c-4 1-7 0-10-2zM1127 1008l-91-151l-151-35c-7-1-13 5-11 11l28 111l77 45c3 2 5 5 5 9l-7 130l213 49c7 2 13-5 11-11l-39-156l-26 2c-4 0-7-1-9-4zM945 1115l-43-171l-134-78c-6-3-14 1-14 8l-6 114l61 66c2 3 3 6 2 10l-45 122l189 110c6 3 13-1 14-8l8-160l-25-6c-4-1-6-3-7-7zM739 1164l9-176l-105-114c-5-5-13-3-16 3l-39 108l39 81c1 3 1 7-1 9l-79 104l148 161c5 5 13 3 16-4l55-150l-23-13c-3-2-5-5-4-9zM527 1150l61-165l-67-140c-3-6-11-7-16-2l-69 91l13 89c1 4-1 7-3 9l-106 76l94 197c3 6 11 7 16 2l97-128l-18-19c-2-3-3-6-2-10zM329 1075l107-141l-23-153c-1-7-9-10-14-6l-93 66l-14 89c0 4-3 7-6 8l-124 41l33 216c1 7 8 10 14 6l131-93l-12-24c-1-3-1-7 1-9zM428 696l70-50l11-75c1-3-2-6-5-5l-53 18l-19 39c-1 2-3 3-4 3l-64 1l-16 105c-1 4 3 6 6 5l74-24l-2-13c0-2 1-3 2-4zM369 611l82-27l32-68c2-3 0-7-4-7l-55 1l-30 32c-1 2-3 2-5 2l-61-18l-46 96c-2 3 0 7 4 7l78-2l2-13c0-1 1-3 3-3zM338 512l86-2l51-55c2-2 1-6-2-7l-54-16l-38 22c-1 1-3 1-4 0l-54-34l-72 78c-3 2-1 6 2 7l75 21l6-11c0-2 2-3 4-3zM337 409l82 23l66-37c3-2 3-6 0-8l-47-30l-42 9c-2 1-4 0-5-1l-40-49l-93 53c-3 2-3 6 0 8l65 43l9-10c1-1 3-1 5-1zM366 310l72 47l74-17c3-1 5-5 3-7l-36-43l-44-3c-2 0-3-2-4-3l-24-59l-104 24c-3 1-5 5-3 7l51 60l11-6c1-1 3-1 4 0zM424 224l55 66l75 6c4 0 6-3 5-6l-22-52l-41-16c-1 0-2-2-2-4l-7-63l-106-8c-3 0-6 3-4 6l30 72l12-2c2-1 4 0 5 1zM504 159l33 79l70 28c4 1 7-1 7-5l-6-55l-34-28c-1-1-2-2-2-4l13-62l-99-39c-3-2-7 1-6 4l7 78l13 1c2 0 3 1 4 3zM600 120l8 86l59 47c3 2 7 1 7-3l12-54l-25-36c-1-2-1-4 0-5l30-56l-83-66c-3-3-7-1-7 2l-16 77l12 5c2 0 3 2 3 3zM703 112l-17 84l42 62c2 3 6 3 8 0l26-49l-12-42c-1-1 0-3 1-4l45-45l-59-88c-2-3-7-2-8 1l-38 68l10 8c2 1 2 3 2 5zM804 134l-42 75l23 72c1 4 5 5 7 2l40-39v-43c0-2 1-4 3-4l56-29l-31-102c-1-3-5-4-7-2l-57 54l8 11c0 1 1 3 0 5zM894 185l-62 59v76c0 3 3 6 6 4l50-25l13-42c1-2 2-3 4-3l62-11v-107c0-3-3-5-6-4l-70 36l4 12c0 2 0 3-1 5zM965 260l-77 39l-22 72c-1 3 1 6 5 6l55-10l24-36c1-1 3-2 5-2l63 8l31-102c1-3-1-6-5-6l-77 14v13c0 1-1 3-2 4zM1010 352l-84 15l-43 62c-2 3 0 7 3 7l55 7l35-27c1-1 3-1 4 0l58 26l60-88c2-3 1-7-3-7l-77-10l-4 12c-1 2-2 3-4 3zM1109 474l-71-32l-7 11c-1 1-3 2-4 1l-86-10l-59 47c-2 2-2 6 1 7l51 23l41-16c1 0 3 0 4 1l48 42l83-66c3-2 2-6-1-8zM1012 557l-78-36l-70 28c-4 1-4 5-2 7l42 37l44-3c1 0 3 1 4 2l33 54l99-38c3-1 4-6 1-8l-58-52l-10 8c-1 1-3 1-5 1zM968 650l-64-57l-76 6c-3 0-5 4-3 6l29 48l43 10c1 0 3 2 3 3l16 62l106-8c3 0 5-4 3-7l-40-67l-12 5c-2 1-4 0-5-1zM899 727l-45-74l-74-17c-3-1-6 2-5 6l14 54l37 22c2 1 3 2 3 4l-4 63l104 24c4 1 6-2 6-5l-19-76l-13 1c-2 0-4-1-4-2zM810 779l-21-83l-66-38c-3-2-6 0-7 3l-3 56l30 32c1 2 2 3 1 5l-22 60l92 53c3 2 7 0 7-4l4-78l-12-3c-2 0-3-1-3-3zM709 803l5-86l-52-55c-2-3-6-2-7 1l-19 52l18 40c1 1 1 3 0 5l-39 50l73 79c2 2 6 1 7-2l27-73l-11-7c-1-1-2-2-2-4zM606 796l30-81l-33-68c-2-3-6-3-8 0l-34 44l7 43c0 2-1 4-2 5l-52 37l46 96c2 3 6 3 8 0l47-62l-8-9c-1-1-2-3-1-5zM509 759l52-68l-11-75c0-3-4-5-7-3l-45 33l-7 43c0 2-1 3-3 4l-60 20l16 105c0 3 4 5 7 3l63-45l-5-12c-1-1-1-3 0-5zM568 565l31-22l5-34c0-1-1-3-3-2l-23 8l-9 17c0 1-1 2-2 2h-28l-7 47c0 2 1 3 2 3l34-11l-1-6c0-1 0-2 1-2zM541 527l37-12l15-31c0-1-1-3-2-3l-25 1l-14 14c0 1-1 1-2 1l-27-8l-21 43c0 1 0 3 2 3l35-1l1-5c0-1 1-2 1-2zM527 483l39-1l23-25c1-1 0-3-1-3l-24-7l-17 10c-1 0-2 0-2 0l-24-16l-33 35c-1 1 0 3 1 4l34 9l2-5c1-1 1-1 2-1zM527 437l37 10l29-17c1 0 2-2 0-3l-21-14l-19 5c-1 0-1 0-2-1l-18-22l-41 24c-2 1-2 2-1 3l30 19l4-4c0 0 1-1 2 0zM540 392l32 21l33-7c2 0 2-2 1-3l-16-19l-19-2c-1 0-2-1-2-1l-11-26l-46 10c-2 0-2 2-1 3l22 27l5-3c1 0 1 0 2 0zM566 354l24 29l34 3c2 0 3-1 2-3l-9-23l-19-7c0 0-1-1-1-2l-3-28l-47-4c-2 0-3 2-2 3l13 32l6-1c1 0 1 0 2 1zM602 325l15 35l31 13c1 0 3-1 3-2l-3-25l-15-13c-1 0-1-1-1-1l6-28l-44-18c-2 0-3 1-3 2l3 35l6 1c1 0 1 0 2 1zM645 307l3 39l27 21c1 1 3 0 3-1l5-25l-11-16c0-1 0-1 0-2l14-25l-38-30c-1-1-3 0-3 1l-7 35l5 2c1 0 2 1 2 1zM691 304l-8 37l19 28c1 2 3 1 3 0l12-22l-5-19c-1 0 0-1 0-2l21-19l-27-40c-1-1-3-1-4 0l-17 31l5 4c1 0 1 1 1 2zM736 313l-19 34l10 33c1 1 2 1 4 0l17-17v-20c0 0 1-1 2-1l25-13l-14-46c-1-1-2-2-3-1l-25 25l3 4c0 1 0 2 0 3v-1zM776 336l-28 27v34c0 1 2 2 3 2l23-12l5-18c1-1 1-2 2-2l28-5v-47c0-2-2-3-3-2l-31 16l2 5c0 1 0 2-1 2zM808 370l-34 17l-11 33c0 1 1 2 3 2l24-4l11-16c1-1 2-1 2-1l29 3l14-45c0-2-1-3-3-3l-34 6v6c0 1-1 1-1 2zM828 411l-38 7l-19 28c-1 1 0 3 2 3l24 3l16-12c0-1 1-1 2 0l26 11l27-39c1-1 0-3-2-3l-34-5l-2 6c0 1-1 1-2 1zM873 466l-32-15l-3 5c-1 1-2 1-2 1l-39-5l-26 21c-1 1-1 3 0 4l23 10l18-7c1-1 2 0 2 0l22 19l37-30c1-1 1-2 0-3zM829 503l-35-16l-31 12c-2 1-2 3-1 4l19 16l19-1c1 0 2 0 2 1l15 24l44-17c2-1 2-3 1-4l-26-23l-5 4c0 0-1 0-2 0zM809 545l-28-26l-34 3c-2 0-2 1-2 3l13 21l19 4c1 1 2 1 2 2l7 27l47-3c2 0 3-2 2-3l-18-30l-5 2c-1 0-2 0-3 0zM778 579l-20-33l-33-8c-1 0-2 1-2 3l6 24l17 10c1 0 1 1 1 2l-2 28l47 11c1 0 3-1 2-3l-8-34l-6 1c-1 0-1 0-2-1zM738 602l-9-37l-29-17c-2-1-3 0-3 2l-2 25l14 14c0 1 0 1 0 2l-10 27l42 24c1 0 3 0 3-2l1-35l-5-1c-1 0-1-1-2-2zM693 613l2-38l-22-25c-1-1-3-1-4 0l-8 24l8 17c0 1 0 2 0 3l-17 22l32 35c1 1 3 1 3 0l12-33l-5-3c0-1-1-1-1-2zM647 610l14-36l-15-31c-1-1-3-1-3 0l-16 20l3 19c0 1 0 2-1 2l-23 17l21 43c1 1 2 1 3 0l22-28l-4-4c-1-1-1-1-1-2zM604 593l23-30l-5-34c0-1-2-2-3-1l-20 15l-3 19c0 1-1 1-1 2l-27 9l7 47c0 1 2 2 3 1l28-20l-2-5c0-1 0-2 0-2v-1z'
/** A square around the pattern's centre, inside which the planes reach every direction. */
const PATTERN_BOX = '81 -138 1200 1200'

function PatternLayer({ href }: { href: string }) {
  return (
    <div className="rv-pat-layer">
      <svg viewBox="0 0 1 1" aria-hidden="true">
        <use href={`#${href}`} width="1" height="1" />
      </svg>
    </div>
  )
}

/** The brand pattern, turning slowly (Swirl), shown faded or sliced as the guide asks. */
export function RivyPattern() {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref)
  const id = useSvgId()
  return (
    <div
      ref={ref}
      className="rv rv-pat"
      data-run={inView ? 'on' : 'off'}
      role="img"
      aria-label="Rivy's brand pattern, rounded planes swirling round a bright centre, turning slowly in three frames: faded behind the Rivy logo, as a border round a mint panel holding the icon, and sliced into a half circle rising from the bottom of a dark green frame."
    >
      <svg className="rv-pat-defs" aria-hidden="true">
        <symbol id={id} viewBox={PATTERN_BOX}>
          <rect x="81" y="-138" width="1200" height="1200" fill={GREEN} />
          <path d={PATTERN} fill={MIDNIGHT} />
        </symbol>
      </svg>

      <div className="rv-pat-frame rv-pat-faded">
        <PatternLayer href={id} />
        <RivyLogo className="rv-logo" />
      </div>

      <div className="rv-pat-frame rv-pat-framed">
        <PatternLayer href={id} />
        <div className="rv-pat-window">
          <svg viewBox="0 0 177 167" aria-hidden="true">
            {ICON_PIECES.map((d) => (
              <path key={d} d={d} fill={GREEN} />
            ))}
          </svg>
        </div>
      </div>

      <div className="rv-pat-frame rv-pat-sliced">
        <div className="rv-pat-slice">
          <PatternLayer href={id} />
        </div>
      </div>
    </div>
  )
}
