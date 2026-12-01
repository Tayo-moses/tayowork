import { useMemo, useRef, useState, useEffect } from 'react'
import { listingBundles, type Bundle } from '../data'
import { useNotInDemo } from '../state'
import { Icon, useDesktop } from '../ui'
import { BundleCard } from '../components/Cards'
import { Breadcrumb, PromoBanner, StatsStrip } from '../components/Bits'
import { usePageTitle } from '../components/Chrome'

const kva = (b: Bundle) => parseFloat(b.badge.match(/[\d.]+/)?.[0] ?? '0')

type Filter = { label: string; options?: { label: string; test: (b: Bundle) => boolean }[] }
const FILTERS: Filter[] = [
  {
    label: 'Capacity',
    options: [
      { label: 'Up to 2kVA', test: (b) => kva(b) <= 2 },
      { label: '3kVA – 4kVA', test: (b) => kva(b) >= 3 && kva(b) <= 4 },
      { label: '5kVA and above', test: (b) => kva(b) >= 5 },
    ],
  },
  { label: 'Brand' },
  {
    label: 'Range',
    options: [
      { label: 'Under ₦200,000 down', test: (b) => b.price / 10 < 200000 },
      { label: '₦200,000 – ₦500,000 down', test: (b) => b.price / 10 >= 200000 && b.price / 10 <= 500000 },
      { label: 'Over ₦500,000 down', test: (b) => b.price / 10 > 500000 },
    ],
  },
  { label: 'Battery type' },
]
const SORTS = ['Newest', 'Price: low to high', 'Price: high to low'] as const

function FilterButton({ label, active, open, onClick, children }: { label: string; active?: boolean; open?: boolean; onClick: () => void; children?: React.ReactNode }) {
  return (
    <div className="relative shrink-0">
      <button
        type="button"
        onClick={onClick}
        aria-expanded={open}
        className={`flex items-center gap-[10px] h-[50px] pl-5 pr-4 rounded-[8px] border font-it text-[16px] leading-[20px] whitespace-nowrap transition-colors ${active ? 'border-ink bg-mint-50 text-ink' : 'border-g700 text-g900 hover:bg-g50'}`}
      >
        {label}
        <Icon name="chev_down_24" size={24} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {children}
    </div>
  )
}

export default function Listing() {
  usePageTitle('Solar Bundles')
  const desktop = useDesktop()
  const nid = useNotInDemo()
  const [q, setQ] = useState('')
  const [open, setOpen] = useState<string | null>(null)
  const [picked, setPicked] = useState<Record<string, number | undefined>>({})
  const [sort, setSort] = useState<(typeof SORTS)[number]>('Newest')
  const bar = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const close = (e: MouseEvent) => !bar.current?.contains(e.target as Node) && setOpen(null)
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [open])

  const list = useMemo(() => {
    let l = listingBundles.map((b, i) => ({ b, i }))
    for (const f of FILTERS) {
      const p = picked[f.label]
      if (p !== undefined && f.options) l = l.filter(({ b }) => f.options![p].test(b))
    }
    const s = q.trim().toLowerCase().replace(/\s+/g, '')
    if (s) l = l.filter(({ b }) => `${b.name}${b.badge}`.toLowerCase().replace(/\s+/g, '').includes(s.replace(/kva$/, '')))
    if (sort !== 'Newest') l = [...l].sort((a, z) => (sort === 'Price: low to high' ? a.b.price - z.b.price : z.b.price - a.b.price))
    return l
  }, [picked, q, sort])

  const menu = (items: string[], current: number | undefined, onPick: (i: number | undefined) => void, clear = true) => (
    <ul className="anim-fade absolute z-20 left-0 mt-2 min-w-[220px] rounded-[10px] border border-g200 bg-white py-1 shadow-[0_12px_24px_-6px_rgba(16,24,40,0.12)]" role="menu">
      {items.map((l, i) => (
        <li key={l}>
          <button
            type="button"
            role="menuitemradio"
            aria-checked={current === i}
            onClick={() => {
              onPick(current === i && clear ? undefined : i)
              setOpen(null)
            }}
            className="w-full flex items-center justify-between gap-4 px-4 h-10 font-it text-[14px] text-g900 hover:bg-g50 text-left"
          >
            {l}
            {current === i && <Icon name="check_14" size={14} />}
          </button>
        </li>
      ))}
    </ul>
  )

  const toolbar = (
    <div ref={bar} className="relative z-20 flex items-center gap-[15px] overflow-x-auto lg:overflow-visible no-scrollbar max-lg:-mr-4 max-lg:pr-4 max-lg:pb-40 max-lg:-mb-40 max-lg:pointer-events-none [&>*]:pointer-events-auto">
      <button
        type="button"
        aria-label="Clear filters"
        title="Clear filters"
        onClick={() => {
          setPicked({})
          setSort('Newest')
          setQ('')
        }}
        className="grid place-items-center size-[50px] shrink-0 rounded-[8px] border border-g700 hover:bg-g50"
      >
        <Icon name="filter" size={24} />
      </button>
      {FILTERS.map((f) => (
        <FilterButton
          key={f.label}
          label={picked[f.label] !== undefined && f.options ? f.options[picked[f.label]!].label : f.label}
          active={picked[f.label] !== undefined}
          open={open === f.label}
          onClick={() => (f.options ? setOpen(open === f.label ? null : f.label) : nid(`The ${f.label.toLowerCase()} filter`))}
        >
          {open === f.label && f.options && menu(f.options.map((o) => o.label), picked[f.label], (i) => setPicked((p) => ({ ...p, [f.label]: i })))}
        </FilterButton>
      ))}
      <FilterButton label={sort} open={open === 'sort'} onClick={() => setOpen(open === 'sort' ? null : 'sort')}>
        {open === 'sort' && menu([...SORTS], SORTS.indexOf(sort), (i) => setSort(SORTS[i ?? 0]), false)}
      </FilterButton>
    </div>
  )

  const searchField = (
    <label className="flex items-center gap-3 h-[44px] lg:w-[374px] cursor-text">
      <Icon name="search_light" size={20} />
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder={desktop ? 'Search for capacity e.g 1kVA...' : 'Search for solar panels, batteries...'}
        className="flex-1 min-w-0 bg-transparent outline-none font-it text-[14px] leading-[18px] text-g900 placeholder:text-[#98a2b3]"
        aria-label="Search bundles"
      />
    </label>
  )

  const count = (
    <p className="font-it text-[14px] leading-[17px] text-g900">
      Showing 1 - {list.length} <span className="text-[#818a99]">out of {listingBundles.length} Products</span>
    </p>
  )

  return (
    <>
      <section className="px-2 lg:px-[15px] pt-2 lg:pt-[15px]">
        <div className="hidden lg:block pt-[25px] pb-5">
          <Breadcrumb items={[{ label: 'Home', to: '/' }, { label: 'All categories', to: '/categories' }, { label: 'Solar Bundle' }]} />
        </div>
        <div className="mx-auto max-w-[1482px]">
          <PromoBanner variant="bundles" />
        </div>
      </section>

      <section className="pb-[60px] lg:pb-[100px] pt-[30px] lg:pt-0">
        <div className="wrap">
          {desktop ? (
            <div className="pt-10">
              <div className="flex items-center justify-between pb-[10px]">
                {count}
                {searchField}
              </div>
              <div className="mt-[10px] border-t border-g200 pt-[20px] pb-[18px]">{toolbar}</div>
            </div>
          ) : (
            <div className="flex flex-col gap-[14px]">
              {count}
              {searchField}
              {toolbar}
            </div>
          )}

          {list.length ? (
            <div className="mt-[30px] lg:mt-[42px] grid grid-cols-1 lg:grid-cols-3 gap-x-[40px] max-[1200px]:lg:gap-x-[25px]">
              {list.map(({ b, i }, n) => (
                <div key={`${b.id}-${i}`} className={`min-w-0 ${desktop ? (n >= 3 ? 'pt-10 mt-10 border-t border-g200' : '') : 'pb-[30px] mb-[30px] border-b border-g200'}`}>
                  <BundleCard b={b} mobile={!desktop} />
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-16 text-center">
              <p className="font-dg text-[25px] font-semibold text-g900">No bundles match these filters</p>
              <button
                type="button"
                onClick={() => {
                  setPicked({})
                  setQ('')
                }}
                className="mt-3 font-it text-[14px] font-medium underline text-ink"
              >
                Clear filters
              </button>
            </div>
          )}

          <div className="mt-[60px] hidden lg:block">
            <StatsStrip />
          </div>
        </div>
      </section>
    </>
  )
}
