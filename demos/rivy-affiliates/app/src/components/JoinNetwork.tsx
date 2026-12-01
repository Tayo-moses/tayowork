import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { ChevronDouble } from '../icons'
import { prefersReducedMotion, useToast } from '../lib'
import { Photo, img } from '../ui'

export function JoinNetwork() {
  return (
    <div id="join" className="join">
      <h2 className="join-title">Join Rivy’s growing network of energy partners</h2>
      <div className="join-stage">
        <figure className="pcard pcard-chioma">
          <Photo className="pcard-photo" src={img('partner-chioma.webp')} width={640} height={491} />
          <figcaption>Chioma — Solar Finance, Asaba</figcaption>
        </figure>
        <figure className="pcard pcard-moses">
          <Photo className="pcard-photo" src={img('partner-moses.webp')} width={640} height={491} />
          <figcaption>Moses — EV Finance, Lagos</figcaption>
        </figure>
        <div className="jcard">
          <svg className="jcard-stamp" aria-hidden focusable={false}>
            <rect width="100%" height="100%" rx="17" />
          </svg>
          <p className="jcard-title">Join the network</p>
          <SwipeToJoin />
        </div>
      </div>
    </div>
  )
}

/**
 * A real slider: drag the knob (mouse, pen or touch) or use the keyboard. Reaching the end doesn't sign anyone up:
 * it says so, then slides back.
 */
function SwipeToJoin() {
  const { toast } = useToast()
  const track = useRef<HTMLDivElement>(null)
  const knob = useRef<HTMLButtonElement>(null)
  const drag = useRef<{ startX: number; from: number } | null>(null)
  const timer = useRef<number | undefined>(undefined)
  const [x, setX] = useState(0)
  const [dragging, setDragging] = useState(false)
  const [done, setDone] = useState(false)
  const [hint, setHint] = useState(false)

  const max = useCallback(() => {
    const t = track.current
    const k = knob.current
    if (!t || !k) return 0
    const cs = getComputedStyle(t)
    return Math.max(0, t.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingLeft) - k.offsetWidth)
  }, [])

  const reset = useCallback(() => {
    setDone(false)
    setX(0)
  }, [])

  const finish = useCallback(() => {
    setX(max())
    setDone(true)
    toast('Sign-up isn’t part of this demo, so nothing was sent')
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(reset, 2800)
  }, [max, reset, toast])

  useEffect(() => () => window.clearTimeout(timer.current), [])

  // "Become a Rivy affiliate" scrolls here and asks the slider to show what to do
  useEffect(() => {
    const onNudge = () => {
      knob.current?.focus({ preventScroll: true })
      if (prefersReducedMotion() || done) return
      setHint(true)
      window.setTimeout(() => setHint(false), 900)
    }
    window.addEventListener('rivy:nudge-join', onNudge)
    return () => window.removeEventListener('rivy:nudge-join', onNudge)
  }, [done])

  // Keep the knob at the end if the layout changes size while it's there
  useEffect(() => {
    if (!done) return
    const onResize = () => setX(max())
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [done, max])

  const onPointerDown = (e: PointerEvent<HTMLButtonElement>) => {
    if (done || (e.pointerType === 'mouse' && e.button !== 0)) return
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = { startX: e.clientX, from: x }
    setDragging(true)
  }
  const onPointerMove = (e: PointerEvent<HTMLButtonElement>) => {
    if (!drag.current) return
    setX(Math.min(max(), Math.max(0, drag.current.from + e.clientX - drag.current.startX)))
  }
  const onPointerEnd = () => {
    if (!drag.current) return
    drag.current = null
    setDragging(false)
    if (x >= max() * 0.85) finish()
    else setX(0)
  }
  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (done) return
    const step = max() / 5
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault()
      const nx = Math.min(max(), x + step)
      if (nx >= max() - 0.5) finish()
      else setX(nx)
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault()
      setX(Math.max(0, x - step))
    } else if (e.key === 'Home') {
      e.preventDefault()
      setX(0)
    } else if (e.key === 'End' || e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      finish()
    }
  }

  const m = max() || 1
  const progress = Math.min(1, x / m)
  return (
    <div ref={track} className={`swipe ${dragging ? 'is-dragging' : ''} ${done ? 'is-done' : ''} ${hint ? 'is-hint' : ''}`}>
      <span className="swipe-fill" style={{ width: `calc(${x}px + var(--knob))` }} aria-hidden />
      <button
        ref={knob}
        type="button"
        className="swipe-knob"
        role="slider"
        aria-label="Swipe to join"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(progress * 100)}
        aria-valuetext={done ? 'Sign-up isn’t part of this demo' : `${Math.round(progress * 100)}%`}
        style={{ transform: `translateX(${x}px)` }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
        onLostPointerCapture={onPointerEnd}
        onKeyDown={onKeyDown}
      >
        <ChevronDouble strokeWidth={1.5} />
      </button>
      <span className="swipe-label" style={{ opacity: done ? 0 : Math.max(0, 1 - progress * 1.6) }} aria-hidden>
        Swipe to join
      </span>
      <span className="swipe-done" aria-hidden>
        Demo only
      </span>
    </div>
  )
}
