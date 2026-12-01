import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { bundles, img, popularSearches, products } from '../data'
import { useApp, useNotInDemo } from '../state'
import { CloseButton, Icon, MintButton, useDesktop, useLockScroll } from '../ui'
import { BundleCard, BundleRow, ProductRow } from './Cards'

const logo = img('logo')

// ---- Top bar ----------------------------------------------------------------------------------
function StackButton({ size }: { size: 40 | 45 }) {
  const nid = useNotInDemo()
  return (
    <button type="button" onClick={() => nid('The stack (cart)')} className="relative grid place-items-center rounded-full bg-white shrink-0" style={{ width: size, height: size }} aria-label="Stack, 20 items">
      <Icon name="bag" size={size === 45 ? 26.5 : 24} />
      <span className="absolute -top-[7px] left-[26px] grid place-items-center h-[26px] min-w-[26px] px-[6px] rounded-full bg-mint font-dg text-[13px] font-medium text-ink leading-none">20</span>
    </button>
  )
}

type MenuKey = 'bundles' | 'inverters' | 'batteries'
const MENUS: Record<MenuKey, { title: string; items: string[]; use: string[] }> = {
  bundles: { title: 'Solar bundles', items: ['All solar bundles', '1.5kVA bundles', '3kVA bundles', '4kVA – 5kVA bundles'], use: ['Home backup', 'Business', 'Remote work'] },
  inverters: { title: 'Inverters', items: ['3.5kW Inverters', '5kW Inverters', 'Hybrid inverters', 'Solar & battery'], use: ['Home backup', 'Business', 'Solar and Battery'] },
  batteries: { title: 'Batteries', items: ['Lithium batteries', 'Power tanks', '12V batteries', '24V batteries'], use: ['Home backup', 'Business', 'Solar and Battery'] },
}

const NAV: { label: string; to?: string; menu?: MenuKey }[] = [
  { label: 'All Categories', to: '/categories' },
  { label: 'Solar Bundles', to: '/solar-bundles', menu: 'bundles' },
  { label: 'Inverters', menu: 'inverters' },
  { label: 'Batteries', menu: 'batteries' },
  { label: 'Solar Panels' },
  { label: 'Solar Generators' },
  { label: 'Electric Vehicles' },
]

function DesktopNav() {
  const [open, setOpen] = useState<MenuKey | null>(null)
  const nav = useNavigate()
  const nid = useNotInDemo()
  const loc = useLocation()
  const t = useRef<number | undefined>(undefined)
  useEffect(() => setOpen(null), [loc.pathname])

  const enter = (k?: MenuKey) => {
    window.clearTimeout(t.current)
    setOpen(k ?? null)
  }
  const leave = () => {
    t.current = window.setTimeout(() => setOpen(null), 120)
  }
  const go = (item: { label: string; to?: string }) => (item.to ? nav(item.to) : nid(item.label))

  return (
    <nav className="bg-nav" onMouseLeave={leave}>
      <div className="wrap flex items-center h-[72px]">
        <ul className="flex items-center gap-1 -ml-3">
          {NAV.map((item) => {
            const active = item.to && loc.pathname.startsWith(item.to)
            return (
              <li key={item.label} className="relative" onMouseEnter={() => enter(item.menu)}>
                <button
                  type="button"
                  onClick={() => (item.menu && !item.to ? setOpen(open === item.menu ? null : item.menu) : go(item))}
                  aria-expanded={item.menu ? open === item.menu : undefined}
                  className={`flex items-center gap-[10px] h-10 px-3 rounded-[8px] font-id text-[16px] leading-[20px] font-medium whitespace-nowrap transition-colors ${active ? 'text-mint' : 'text-navtext hover:text-[#9ad893]'}`}
                >
                  {item.label}
                  {item.menu && <Icon name="chev_down_green" size={19} className={`transition-transform ${open === item.menu ? 'rotate-180' : ''}`} />}
                </button>
                {item.menu && open === item.menu && (
                  <div className="anim-fade absolute left-[-4px] top-[44px] z-40 rounded-[20px] bg-white p-[34px] shadow-[0_20px_40px_-12px_rgba(16,24,40,0.18)]" onMouseEnter={() => enter(item.menu)}>
                    <div className="flex gap-10">
                      {[
                        { head: MENUS[item.menu].title, list: MENUS[item.menu].items },
                        { head: 'Shop by use', list: MENUS[item.menu].use },
                      ].map((col) => (
                        <div key={col.head} className="w-[157px]">
                          <p className="font-it text-[14px] leading-[18px] font-medium uppercase text-[#595959]">{col.head}</p>
                          <ul className="mt-[18px] flex flex-col gap-[12px]">
                            {col.list.map((l) => (
                              <li key={l}>
                                <button
                                  type="button"
                                  onClick={() => (item.menu === 'bundles' ? nav('/solar-bundles') : nid(l))}
                                  className="font-it text-[14px] leading-[18px] font-medium text-ink hover:text-[#0b8f6c] text-left"
                                >
                                  {l}
                                </button>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      </div>
    </nav>
  )
}

export function Header({ onSearch }: { onSearch: () => void }) {
  const desktop = useDesktop()
  const [menu, setMenu] = useState(false)
  const nid = useNotInDemo()
  const loc = useLocation()
  useEffect(() => setMenu(false), [loc.pathname])

  if (desktop) {
    return (
      <header className="relative z-30">
        <div className="bg-ink">
          <div className="wrap flex items-center justify-between pt-4 pb-[25px]">
            <Link to="/" aria-label="Energystack home" className="shrink-0">
              <img src={logo} alt="energystack by rivy" width={211.5} height={47} />
            </Link>
            <div className="flex items-center gap-[30px]">
              <button type="button" onClick={onSearch} className="grid place-items-center size-10" aria-label="Search">
                <Icon name="search_white" size={40} />
              </button>
              <div className="flex items-center gap-[15px]">
                <StackButton size={45} />
                <span className="font-id text-[14px] leading-[20px] text-white">Stack</span>
              </div>
              <button type="button" onClick={() => nid('Sign in')} className="flex items-center gap-[15px]">
                <Icon name="user_circle" size={45} />
                <span className="font-id text-[14px] leading-[20px] text-white whitespace-nowrap">Sign In Account</span>
              </button>
            </div>
          </div>
        </div>
        <DesktopNav />
      </header>
    )
  }

  return (
    <header className="sticky top-0 z-30 bg-ink">
      <div className="flex items-center justify-between h-[72px] px-4">
        <Link to="/" aria-label="Energystack home">
          <img src={logo} alt="energystack by rivy" width={121.5} height={27} />
        </Link>
        <div className="flex items-center gap-[30px]">
          <StackButton size={40} />
          <button type="button" onClick={() => setMenu(true)} aria-label="Open menu">
            <Icon name="menu_circle" size={40} />
          </button>
        </div>
      </div>
      {menu && <MobileMenu onClose={() => setMenu(false)} onSearch={onSearch} />}
    </header>
  )
}

function MobileMenu({ onClose, onSearch }: { onClose: () => void; onSearch: () => void }) {
  const nav = useNavigate()
  const nid = useNotInDemo()
  useLockScroll(true)
  const items: { label: string; to?: string; hash?: string }[] = [
    { label: 'Best Sellers', to: '/', hash: 'best-sellers' },
    { label: 'EV Vehicles' },
    { label: 'Solar Bundles', to: '/solar-bundles' },
    { label: 'Inverters' },
    { label: 'Batteries' },
    { label: 'Solar Panel' },
    { label: 'Solar generator' },
  ]
  return (
    <div className="anim-fade fixed inset-0 z-50 bg-white flex flex-col" role="dialog" aria-modal="true" aria-label="Menu">
      <div className="bg-ink h-[75px] px-4 flex items-center justify-between shrink-0">
        <button type="button" onClick={() => nid('Sign in')} className="flex items-center gap-[13px]">
          <Icon name="user_circle_40" size={40} />
          <span className="font-id text-[14px] leading-[18px] text-white">Sign In Account</span>
        </button>
        <div className="flex items-center gap-[30px]">
          <button
            type="button"
            onClick={() => {
              onClose()
              onSearch()
            }}
            aria-label="Search"
          >
            <Icon name="search_white" size={40} />
          </button>
          <button type="button" onClick={onClose} aria-label="Close menu" className="grid place-items-center size-10 rounded-full bg-white">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path d="M2 2l12 12M14 2L2 14" stroke="#0e2316" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </button>
        </div>
      </div>
      <ul className="px-4 pt-[30px] flex flex-col gap-5">
        {items.map((it) => (
          <li key={it.label}>
            <button
              type="button"
              onClick={() => {
                if (!it.to) return nid(it.label)
                onClose()
                nav(it.to + (it.hash ? `#${it.hash}` : ''))
              }}
              className="h-10 font-id text-[16px] leading-[20px] font-medium text-ink"
            >
              {it.label}
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}

// ---- Search -----------------------------------------------------------------------------------
type Hit = { kind: 'bundle'; b: (typeof bundles)[string] } | { kind: 'product'; p: (typeof products)[string] }
const catalogue: Hit[] = [
  ...[bundles.hybrid4, bundles.luxe5, bundles.nova15, bundles.powerpulse3].map((b) => ({ kind: 'bundle' as const, b })),
  ...Object.values(products).map((p) => ({ kind: 'product' as const, p })),
]
const words: Record<string, string[]> = {
  bundles: ['bundle'],
  batteries: ['battery', 'tank', 'lithium', 'kwh'],
  'solar generator': ['tank', 'bundle'],
  'charger controller': ['inverter'],
  'electric vehicles': ['__none__'],
}
function search(q: string): Hit[] {
  const s = q.trim().toLowerCase()
  if (!s) return []
  const terms = words[s] ?? s.split(/\s+/)
  return catalogue.filter((h) => {
    const text = (h.kind === 'bundle' ? `${h.b.name} ${h.b.kind} bundle solar` : `${h.p.name} ${h.p.category}`).toLowerCase()
    return words[s] ? terms.some((t) => text.includes(t)) : terms.every((t) => text.includes(t.replace(/s$/, '')))
  })
}

export function SearchOverlay({ onClose }: { onClose: () => void }) {
  const desktop = useDesktop()
  const [q, setQ] = useState('')
  const [submitted, setSubmitted] = useState('')
  const input = useRef<HTMLInputElement>(null)
  useLockScroll(true)
  useEffect(() => {
    input.current?.focus()
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [onClose])
  const hits = useMemo(() => search(q), [q])
  const showNone = q.trim().length > 1 && hits.length === 0
  const loc = useLocation()
  const first = useRef(loc.pathname)
  useEffect(() => {
    if (loc.pathname !== first.current) onClose()
  }, [loc.pathname, onClose])

  const field = (
    <div className={`flex items-center gap-3 h-[44px] ${desktop ? '' : 'px-0'}`}>
      <Icon name="search_light" size={20} />
      <input
        ref={input}
        value={q}
        onChange={(e) => {
          setQ(e.target.value)
          setSubmitted('')
        }}
        onKeyDown={(e) => e.key === 'Enter' && setSubmitted(q)}
        placeholder={desktop ? 'Search for solar panels, batteries, inverters…' : 'Search for solar panels, batteries…'}
        aria-label="Search products"
        enterKeyHint="search"
        className="flex-1 min-w-0 bg-transparent outline-none font-it text-[14px] leading-[18px] text-g900 placeholder:text-[#98a2b3]"
      />
      {q && (
        <button type="button" onClick={() => setQ('')} className="font-it text-[13px] text-g500 hover:text-g900">
          Clear
        </button>
      )}
    </div>
  )

  const popular = (
    <>
      <div className="bg-g200 h-[55px] flex items-center px-4 lg:px-[50px]">
        <p className="font-it text-[16px] leading-[20px] text-ink">Popular Searches</p>
      </div>
      <div className="flex flex-wrap gap-2 px-4 lg:px-[50px] pt-5 pb-2">
        {popularSearches.map((p) => (
          <button key={p} type="button" onClick={() => setQ(p)} className="h-10 px-3 rounded-[8px] bg-g200 hover:bg-[#dfe2e8] font-it text-[13px] leading-[20px] text-ink">
            {p}
          </button>
        ))}
      </div>
    </>
  )

  const none = (
    <div className="flex flex-col items-center text-center px-4 lg:px-[50px] py-8">
      <div className="grid place-items-center size-[72px] rounded-full bg-g100">
        <Icon name="cart_empty" size={36} />
      </div>
      <p className="mt-5 font-dg text-[25px] leading-[32px] font-semibold text-g900">Oops! We couldn’t find anything.</p>
      <p className="mt-2 max-w-[440px] font-dg text-[16px] leading-[20px] text-g600">Looks like there are no products that match your search. Maybe try different keywords or explore our popular categories below.</p>
      <div className="mt-6 w-full max-w-[600px] rounded-[12px] bg-g100 text-left px-5 py-4">
        <p className="font-it text-[14px] leading-[1.4] font-medium text-g900">Try our tips below :</p>
        <ul className="mt-1 list-disc pl-5 font-it text-[14px] leading-[1.4] text-[#98a2b3]">
          <li>Try checking for typos</li>
          <li>Use more general terms</li>
          <li>Explore categories or trending searches</li>
        </ul>
      </div>
      <div className="mt-6 flex gap-3">
        <button type="button" onClick={() => setQ('')} className="h-10 px-4 rounded-full border border-g900 font-it text-[14px] font-medium text-g900 hover:bg-g50">
          See What’s Popular
        </button>
        <MintButton
          className="h-10 px-4 !rounded-full text-[14px]"
          onClick={() => {
            setQ('')
            input.current?.focus()
          }}
        >
          Try Again
        </MintButton>
      </div>
    </div>
  )

  const results = (
    <div className="px-4 lg:px-[50px] pt-5 pb-6">
      <p className="font-it text-[13px] text-g500 mb-4">
        {hits.length} result{hits.length === 1 ? '' : 's'} for “{q.trim()}”
      </p>
      {desktop ? (
        <div className="grid grid-cols-3 gap-5">
          {hits.map((h, i) => (h.kind === 'bundle' ? <BundleCard key={i} b={h.b} compact /> : <ProductRow key={i} p={h.p} compact />))}
        </div>
      ) : (
        <div className="flex flex-col divide-y divide-g200">
          {hits.map((h, i) => (
            <div key={i} className="py-4 first:pt-0">
              {h.kind === 'bundle' ? <BundleRow b={h.b} /> : <ProductRow p={h.p} />}
            </div>
          ))}
        </div>
      )}
    </div>
  )

  const body = showNone ? none : hits.length ? results : popular
  void submitted

  if (desktop) {
    return (
      <div className="fixed inset-0 z-50 overflow-auto" role="dialog" aria-modal="true" aria-label="Search">
        <div className="anim-fade fixed inset-0 bg-[rgba(12,17,29,0.55)]" onClick={onClose} />
        <div className={`anim-pop relative mx-auto mt-[120px] mb-10 w-[calc(100%-48px)] rounded-[20px] bg-white pt-5 pb-6 ${hits.length ? 'max-w-[1004px]' : 'max-w-[808px]'}`}>
          <CloseButton onClick={onClose} size={50} className="!absolute right-[22px] top-[22px] !bg-white hover:!bg-g50 z-10" />
          <div className="pl-[50px] pr-[86px] pb-[30px] border-b border-g200 pt-5">{field}</div>
          {body}
        </div>
      </div>
    )
  }
  return (
    <div className="anim-fade fixed inset-0 z-50 bg-white flex flex-col" role="dialog" aria-modal="true" aria-label="Search">
      <div className="bg-ink h-[72px] px-4 flex items-center justify-between shrink-0">
        <p className="font-dg text-[25px] font-bold text-white tracking-[-0.02em]">Search</p>
        <button type="button" onClick={onClose} aria-label="Close search" className="grid place-items-center size-10 rounded-full bg-white">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path d="M2 2l12 12M14 2L2 14" stroke="#0e2316" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </button>
      </div>
      <div className="flex-1 overflow-auto">
        <div className="px-4 pt-[34px] pb-[34px]">{field}</div>
        {body}
      </div>
    </div>
  )
}

// ---- Footer -----------------------------------------------------------------------------------
export function Footer() {
  const nid = useNotInDemo()
  const nav = useNavigate()
  const col = (head: string, links: { l: string; to?: string }[]) => (
    <div className="flex flex-col gap-[25px] lg:gap-[25px]">
      <p className="font-it text-[14px] leading-[18px] font-medium text-[#747474]">{head}</p>
      <ul className="flex flex-col gap-5 lg:gap-[20px] -mt-[5px] lg:mt-0">
        {links.map((x) => (
          <li key={x.l} className="flex">
            <button type="button" onClick={() => (x.to ? nav(x.to) : nid(x.l))} className="font-it text-[14px] leading-[10px] lg:leading-[10px] font-medium text-[#031109] hover:text-[#0b8f6c] text-left">
              {x.l}
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
  const socials = ['tiktok', 'facebook', 'linkedin', 'whatsapp', 'x_social', 'instagram']
  return (
    <footer className="bg-footer">
      <div className="wrap pt-[100px] pb-[60px] lg:pt-[120px] lg:pb-[60px]">
        <div className="flex flex-col lg:flex-row lg:justify-between gap-[100px] lg:gap-[70px]">
          <div className="grid grid-cols-2 gap-x-[30px] gap-y-[45px] lg:flex lg:gap-[100px]">
            {col('Categories', [{ l: 'Solar Bundles', to: '/solar-bundles' }, { l: 'Solar Generators' }, { l: 'Inverters' }, { l: 'Accessories' }])}
            {col('Company', [{ l: 'About Us' }, { l: 'Careers' }, { l: 'Contact Us' }, { l: 'Blog' }])}
            <div className="col-span-2">{col('Customer Care', [{ l: 'Help Center' }, { l: 'Terms & Conditions' }, { l: 'Privacy Policy' }, { l: 'Returns & Refunds' }, { l: 'FAQs' }])}</div>
          </div>
          <div className="lg:w-[441px] flex flex-col gap-[50px] lg:pt-[6px]">
            <div className="flex flex-col lg:flex-row gap-[50px]">
              <div className="flex flex-col gap-[15px] lg:w-[195px]">
                <p className="font-it text-[14px] leading-[10px] font-medium text-[#747474]">Phone us</p>
                <p className="font-it text-[16px] leading-[12px] font-medium text-[#031109]">+234 201 889 1860</p>
              </div>
              <div className="flex flex-col gap-[15px]">
                <p className="font-it text-[14px] leading-[10px] font-medium text-[#747474]">Email us</p>
                <p className="font-it text-[16px] leading-[12px] font-medium text-[#031109]">help@rivy.co</p>
              </div>
            </div>
            <div className="flex flex-col gap-5">
              <p className="font-it text-[14px] leading-[10px] font-medium text-[#747474]">Follow us on social media</p>
              <div className="flex gap-[7.9px]">
                {socials.map((s) => (
                  <button key={s} type="button" onClick={() => nid('Social links')} aria-label={s.replace('_social', '')}>
                    <Icon name={s} size={36.4} />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}

/** "3 years Warranty · Nationwide Delivery · …" strip under the desktop nav on the home page */
export function TrustStrip() {
  const items = [
    ['shield_check', '3 years Warranty'],
    ['truck', 'Nationwide Delivery'],
    ['tool', 'Installation Support'],
    ['phone_call', '24/7 expert assistance'],
  ]
  return (
    <div className="hidden lg:block bg-white">
      <div className="wrap flex items-center justify-center gap-[50px] pt-4 pb-[5px]">
        {items.map(([icon, label]) => (
          <div key={label} className="flex items-center gap-3">
            <Icon name={icon} size={24} />
            <span className="font-it text-[14px] leading-[24px] text-ink whitespace-nowrap">{label}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

/** Keeps app alive in iframes: open search from anywhere */
export function useSearch() {
  const [open, setOpen] = useState(false)
  return { open, show: () => setOpen(true), hide: () => setOpen(false) }
}

export const usePageTitle = (t: string) =>
  useEffect(() => {
    document.title = `${t} · Energystack (demo)`
  }, [t])

export function useAppToast() {
  return useApp().toast
}
