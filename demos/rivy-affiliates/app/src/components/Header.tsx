import { useEffect, useRef, useState } from 'react'
import { Burger, ChevronDown, Close, Logo } from '../icons'
import { scrollToId, scrollToTop, useToast } from '../lib'

type Item = { label: string; to?: string; page?: string }
// Products lead to the ecosystem cards on this page; the company pages aren't part of the demo
const MENUS: { label: string; items: Item[] }[] = [
  {
    label: 'Products',
    items: [
      { label: 'Solar Finance', to: 'ecosystem' },
      { label: 'EV Finance', to: 'ecosystem' },
      { label: 'Energystack', to: 'ecosystem' },
    ],
  },
  {
    label: 'Company',
    items: [
      { label: 'About us', page: 'About us' },
      { label: 'Careers', page: 'Careers' },
      { label: 'Testimonials', page: 'Testimonials' },
      { label: 'Blog', page: 'The blog' },
      { label: 'FAQ', to: 'questions' },
    ],
  },
]

export function Header() {
  const { notInDemo } = useToast()
  const [open, setOpen] = useState<string | null>(null) // desktop dropdown
  const [sheet, setSheet] = useState(false) // phone menu
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
    if (!open && !sheet) return
    const onDown = (e: PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(null)
        setSheet(false)
      }
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(null)
        setSheet(false)
      }
    }
    // a desktop dropdown shouldn't hang over the page once the visitor scrolls on
    const onScroll = () => setOpen(null)
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('keydown', onKey)
    if (open) window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('keydown', onKey)
      window.removeEventListener('scroll', onScroll)
    }
  }, [open, sheet])

  const pick = (item: Item) => {
    setOpen(null)
    setSheet(false)
    if (item.to) scrollToId(item.to)
    else if (item.page) notInDemo(item.page)
  }
  const contact = () => pick({ label: 'Contact us', to: 'contact' })

  return (
    <header className="hdr" ref={ref}>
      <nav className="hdr-bar" aria-label="Main">
        <button
          type="button"
          className="hdr-logo"
          aria-label="Rivy, back to the top"
          onClick={() => {
            setSheet(false)
            scrollToTop()
          }}
        >
          <Logo />
        </button>

        <ul className="hdr-menu">
          {MENUS.map((m) => (
            <li key={m.label} className="hdr-dd">
              <button
                type="button"
                className="hdr-link"
                aria-expanded={open === m.label}
                aria-haspopup="true"
                onClick={() => setOpen(open === m.label ? null : m.label)}
              >
                {m.label}
                <ChevronDown className="hdr-chev" />
              </button>
              {open === m.label && (
                <ul className="hdr-pop">
                  {m.items.map((it) => (
                    <li key={it.label}>
                      <button type="button" onClick={() => pick(it)}>
                        {it.label}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
          <li>
            <button type="button" className="hdr-link" onClick={contact}>
              Contact us
            </button>
          </li>
        </ul>

        <div className="hdr-cta">
          <button type="button" className="btn-login" onClick={() => notInDemo('Logging in')}>
            Login
          </button>
          <button type="button" className="btn-open" onClick={() => notInDemo('Opening an account')}>
            Open an account
          </button>
        </div>

        <button type="button" className="hdr-burger" aria-expanded={sheet} aria-controls="phone-menu" aria-label={sheet ? 'Close menu' : 'Open menu'} onClick={() => setSheet((s) => !s)}>
          {sheet ? <Close /> : <Burger />}
        </button>
      </nav>

      {sheet && (
        <div id="phone-menu" className="hdr-sheet">
          {MENUS.map((m) => (
            <div key={m.label} className="sheet-group">
              <p className="sheet-label">{m.label}</p>
              <ul>
                {m.items.map((it) => (
                  <li key={it.label}>
                    <button type="button" onClick={() => pick(it)}>
                      {it.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <button type="button" className="sheet-contact" onClick={contact}>
            Contact us
          </button>
          <div className="sheet-cta">
            <button type="button" className="btn-login" onClick={() => notInDemo('Logging in')}>
              Login
            </button>
            <button type="button" className="btn-open" onClick={() => notInDemo('Opening an account')}>
              Open an account
            </button>
          </div>
        </div>
      )}
    </header>
  )
}
