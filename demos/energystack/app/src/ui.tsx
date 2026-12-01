import { useEffect, useId, useRef, useState, type ReactNode, type CSSProperties } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'

// ---- Icons: SVGs exported from the Figma file ------------------------------------------------
const icons = import.meta.glob('./assets/icons/*.svg', { eager: true, query: '?url', import: 'default' }) as Record<string, string>
export const iconUrl = (name: string) => icons[`./assets/icons/${name}.svg`]

export function Icon({ name, size, w, h, className, style, alt = '' }: { name: string; size?: number; w?: number; h?: number; className?: string; style?: CSSProperties; alt?: string }) {
  return <img src={iconUrl(name)} width={w ?? size} height={h ?? size} alt={alt} aria-hidden={alt ? undefined : true} className={className} style={style} draggable={false} />
}

// ---- Layout hooks ---------------------------------------------------------------------------
export function useMedia(query: string) {
  const [match, setMatch] = useState(() => typeof window !== 'undefined' && window.matchMedia(query).matches)
  useEffect(() => {
    const m = window.matchMedia(query)
    const on = () => setMatch(m.matches)
    on()
    m.addEventListener('change', on)
    return () => m.removeEventListener('change', on)
  }, [query])
  return match
}
export const useDesktop = () => useMedia('(min-width: 1024px)')

/** Stops the page behind an open sheet or modal from scrolling */
export function useLockScroll(on: boolean) {
  useEffect(() => {
    if (!on) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [on])
}

// ---- Buttons --------------------------------------------------------------------------------
/** Dark pill with a white arrow disc: "Explore All Products", "Explore All Categories" */
export function PillLink({ children, to, onClick, className = '' }: { children: ReactNode; to?: string; onClick?: () => void; className?: string }) {
  const inner = (
    <>
      <span className="font-id text-[14px] leading-[25px] font-medium text-white whitespace-nowrap">{children}</span>
      <Icon name="arrow_white_circle" size={25} />
    </>
  )
  const cls = `inline-flex items-center gap-[14px] h-[45px] pl-[14px] pr-[10px] rounded-full bg-ink hover:bg-[#173a24] transition-colors ${className}`
  return to ? (
    <Link to={to} className={cls}>
      {inner}
    </Link>
  ) : (
    <button type="button" onClick={onClick} className={cls}>
      {inner}
    </button>
  )
}

export function MintButton({ children, onClick, className = '', disabled, type = 'button', icon }: { children: ReactNode; onClick?: () => void; className?: string; disabled?: boolean; type?: 'button' | 'submit'; icon?: string }) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 rounded-[12px] bg-mint text-ink font-medium transition-[filter,background] hover:brightness-[0.97] disabled:bg-[#8aeed0] disabled:text-ink/50 disabled:cursor-not-allowed ${className}`}
    >
      {icon && <Icon name={icon} size={20} />}
      {children}
    </button>
  )
}

export function OutlineButton({ children, onClick, className = '' }: { children: ReactNode; onClick?: () => void; className?: string }) {
  return (
    <button type="button" onClick={onClick} className={`inline-flex items-center justify-center gap-2 rounded-[12px] border border-g200 bg-white text-ink font-medium hover:bg-g50 transition-colors ${className}`}>
      {children}
    </button>
  )
}

// ---- Select (custom, styled like the design's DS 4.0 select) -----------------------------------
export function Select<T extends string | number>({
  value,
  options,
  onChange,
  render = (v) => String(v),
  placeholder = 'Select',
  className = '',
  fieldClass = '',
  textClass = 'font-dg text-[15px] leading-[20px] font-medium tracking-[0.3px] text-g600',
  label,
  error,
  chevron = 'chev_down_trailing',
}: {
  value: T | '' | undefined
  options: T[]
  onChange: (v: T) => void
  render?: (v: T) => string
  placeholder?: string
  className?: string
  fieldClass?: string
  textClass?: string
  label?: string
  error?: boolean
  chevron?: string
}) {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const ref = useRef<HTMLDivElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const id = useId()
  const has = value !== '' && value !== undefined

  useEffect(() => {
    if (!open) return
    const close = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [open])

  useEffect(() => {
    if (!open) return
    const i = Math.max(0, options.findIndex((o) => o === value))
    setActive(i)
    requestAnimationFrame(() => {
      const el = listRef.current?.children[i] as HTMLElement | undefined
      el?.scrollIntoView({ block: 'nearest' })
    })
  }, [open])

  const pick = (v: T) => {
    onChange(v)
    setOpen(false)
  }

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') return setOpen(false)
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      if (!open) return setOpen(true)
      const n = Math.min(options.length - 1, Math.max(0, active + (e.key === 'ArrowDown' ? 1 : -1)))
      setActive(n)
      ;(listRef.current?.children[n] as HTMLElement | undefined)?.scrollIntoView({ block: 'nearest' })
    }
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      if (open) pick(options[active])
      else setOpen(true)
    }
  }

  return (
    <div ref={ref} className={`relative ${className}`}>
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={id}
        aria-label={label}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={onKey}
        data-error={error ? 'true' : undefined}
        className={`field w-full flex items-center justify-between gap-2 h-[48px] px-4 rounded-[8px] bg-g50 border border-g100 text-left ${open ? 'border-mint shadow-[0_0_0_4px_rgba(21,221,169,0.14)]' : ''} ${fieldClass}`}
      >
        <span className={`truncate ${textClass} ${has ? '' : 'opacity-70'}`}>{has ? render(value as T) : placeholder}</span>
        <Icon name={chevron} size={20} className={`shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <ul
          id={id}
          ref={listRef}
          role="listbox"
          className="anim-fade absolute z-30 left-0 right-0 mt-1 max-h-[240px] overflow-auto rounded-[10px] border border-g200 bg-white py-1 shadow-[0_12px_24px_-6px_rgba(16,24,40,0.12),0_4px_8px_-4px_rgba(16,24,40,0.06)]"
        >
          {options.map((o, i) => (
            <li
              key={String(o)}
              role="option"
              aria-selected={o === value}
              onMouseEnter={() => setActive(i)}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => pick(o)}
              className={`flex items-center justify-between px-4 h-[40px] cursor-pointer font-it text-[14px] text-g900 ${i === active ? 'bg-g50' : ''}`}
            >
              {render(o)}
              {o === value && <Icon name="check_14" size={14} />}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

// ---- Overlays ---------------------------------------------------------------------------------
/** Centred card on desktop, bottom sheet on phones (as in the mobile frames) */
export function Modal({ open, onClose, children, width = 520, label, sheetOnMobile = true, className = '' }: { open: boolean; onClose: () => void; children: ReactNode; width?: number; label: string; sheetOnMobile?: boolean; className?: string }) {
  const desktop = useDesktop()
  useLockScroll(open)
  useEffect(() => {
    if (!open) return
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [open, onClose])
  if (!open) return null
  const sheet = sheetOnMobile && !desktop
  return createPortal(
    <div className={`fixed inset-0 z-50 flex ${sheet ? 'items-end' : 'items-center justify-center p-4'}`} role="dialog" aria-modal="true" aria-label={label}>
      <div className="anim-fade absolute inset-0 bg-[rgba(12,17,29,0.7)]" onClick={onClose} />
      <div
        className={`relative bg-white overflow-auto ${sheet ? 'anim-sheet w-full max-h-[92vh] rounded-t-[24px]' : 'anim-pop w-full max-h-[calc(100vh-32px)] rounded-[20px]'} ${className}`}
        style={sheet ? undefined : { maxWidth: width }}
      >
        {children}
      </div>
    </div>,
    document.body,
  )
}

export function CloseButton({ onClick, className = '', size = 28 }: { onClick: () => void; className?: string; size?: number }) {
  return (
    <button type="button" onClick={onClick} aria-label="Close" className={`grid place-items-center rounded-full bg-[#f2fdf9] hover:bg-mint-100 transition-colors ${className}`} style={{ width: size, height: size }}>
      <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
        <path d="M1 1l10 10M11 1L1 11" stroke="#475467" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    </button>
  )
}

export function Toast({ msg }: { msg: string | null }) {
  if (!msg) return null
  return createPortal(
    <div role="status" className="fixed left-1/2 bottom-6 z-[70] -translate-x-1/2 rounded-full bg-ink px-4 py-2.5 font-it text-[13px] text-white shadow-lg whitespace-nowrap" style={{ animation: 'toast-in 0.2s ease-out both' }}>
      {msg}
    </div>,
    document.body,
  )
}

export function Spinner({ size = 14, className = '' }: { size?: number; className?: string }) {
  return <Icon name="loading" size={size} className={`spin ${className}`} />
}
