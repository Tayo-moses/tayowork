import { useEffect, useState } from 'react'
import { Navigate, useLocation, useNavigate, useParams } from 'react-router-dom'
import { alsoLike, bundleBySlug, bundleDetails, img } from '../data'
import { estimate, monthOptions, naira, upfrontOptions, useApp, useNotInDemo } from '../state'
import { Icon, Modal, Select, useDesktop } from '../ui'
import { AlsoLikeCard, BundleArt, BundleRow } from '../components/Cards'
import { Breadcrumb } from '../components/Bits'
import { usePageTitle } from '../components/Chrome'

const scrollToId = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })

function SectionTitle({ children }: { children: string }) {
  return <h2 className="font-dg font-semibold text-[20px] leading-[24px] tracking-[-0.02em] text-g900">{children}</h2>
}

function Perk({ children }: { children: string }) {
  return (
    <span className="inline-flex items-center gap-[6px] font-it text-[13px] leading-[16px] text-g450 whitespace-nowrap">
      <Icon name="check_14" size={14} />
      {children}
    </span>
  )
}

/** "Monthly payment" card: upfront % and months; the down payment and monthly figure follow */
function MonthlyPanel({ onApply, sheet = false }: { onApply: () => void; sheet?: boolean }) {
  const { bundle, upfrontPct, months, set } = useApp()
  const nid = useNotInDemo()
  const { upfront, monthly } = estimate(bundle.price, upfrontPct, months)
  return (
    <div id="pay-monthly" className={`scroll-mt-6 rounded-[10px] bg-white ${sheet ? 'p-5' : 'p-5'} flex flex-col gap-[25px]`}>
      <p className="font-it text-[14px] leading-[17px] font-medium text-g800">Monthly payment</p>
      <div className="flex flex-col gap-[25px] -mt-[2px]">
        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col gap-[6px] min-w-0">
            <span className="font-id text-[14px] leading-[24px] text-g600">Upfront Payment</span>
            <Select label="Upfront payment" value={upfrontPct} options={upfrontOptions} render={(v) => `${v}%`} onChange={(v) => set({ upfrontPct: v })} />
          </div>
          <div className="flex flex-col gap-[6px] min-w-0">
            <span className="font-id text-[14px] leading-[24px] text-g600">Repay over</span>
            <Select label="Repay over" value={months} options={monthOptions} render={(v) => `${v} Months`} onChange={(v) => set({ months: v })} />
          </div>
        </div>
        <div className="border-t border-g200 pt-[15px] pb-[15px] border-b flex flex-wrap gap-x-4 gap-y-3 pt-[21px]">
          <Perk>No collateral</Perk>
          <Perk>Decision in 24 hrs</Perk>
          <Perk>Full repayment breakdown before you apply</Perk>
        </div>
        <div className="flex flex-col gap-[10px] -mt-[10px]">
          <div className="flex items-center justify-between gap-3">
            <span className="font-id text-[14px] leading-[18px] text-g600">{upfrontPct}% Down Payment</span>
            <span className="font-id text-[25px] leading-[20px] font-bold tracking-[-0.03em] text-g900 tnum">{naira(upfront)}</span>
          </div>
          <p className="font-it text-[14px] leading-[17px] text-g500">
            Then pay about <b className="font-semibold">{naira(monthly)}/month</b> for {months} months
          </p>
        </div>
      </div>
      <div className="flex flex-col gap-[14px]">
        <button type="button" onClick={onApply} className="h-[50px] rounded-[12px] bg-mint hover:brightness-[0.97] flex items-center justify-center gap-2 font-it text-[14px] leading-[18px] font-medium text-ink">
          <Icon name="bag_02" size={20} /> Apply to pay monthly
        </button>
        <p className="font-id text-[12px] leading-[20px] text-g600">No payment today. We check your details first, then send you an offer.</p>
      </div>
      {!sheet && (
        <button type="button" onClick={() => nid('Request a callback')} className="h-[52px] rounded-[12px] border border-g200 hover:bg-g50 flex items-center justify-center gap-[10px] font-it text-[14px] font-medium text-ink">
          <Icon name="phone" size={20} /> Request a Callback
        </button>
      )}
    </div>
  )
}

function Stepper({ qty, onChange, className = '' }: { qty: number; onChange: (n: number) => void; className?: string }) {
  return (
    <div className={`flex items-center justify-between h-12 px-[14px] rounded-[12px] border border-g250 ${className}`}>
      <button type="button" aria-label="Fewer" onClick={() => onChange(Math.max(1, qty - 1))} disabled={qty <= 1} className="disabled:opacity-40">
        <Icon name="minus" size={20} />
      </button>
      <span className="font-it text-[14px] font-medium tracking-[0.03em] text-g900 tnum" aria-live="polite">
        {qty}
      </span>
      <button type="button" aria-label="More" onClick={() => onChange(Math.min(9, qty + 1))}>
        <Icon name="plus" size={20} />
      </button>
    </div>
  )
}

function FullPricePanel() {
  const { bundle, qty, set } = useApp()
  const nid = useNotInDemo()
  return (
    <div className="rounded-[16px] bg-white p-5 flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <span className="font-it text-[14px] font-medium text-g800">Pay in full</span>
        <span className="font-it text-[22px] leading-[27px] font-bold text-g900 tnum">{naira(bundle.price * qty)}</span>
      </div>
      <div className="flex gap-5">
        <Stepper qty={qty} onChange={(n) => set({ qty: n })} className="w-[41%] shrink-0" />
        <button type="button" onClick={() => nid('Checkout')} className="flex-1 h-12 rounded-[12px] bg-g900 hover:bg-black flex items-center justify-center gap-2 font-it text-[14px] font-medium text-[#f3f3f3] whitespace-nowrap">
          <Icon name="bag_02" size={20} className="invert brightness-200" /> Buy at full price
        </button>
      </div>
      <div className="flex items-center justify-between">
        <button type="button" onClick={() => nid('The stack (cart)')} className="flex items-center gap-2 font-id text-[14px] leading-[20px] text-g600 hover:text-g900">
          <Icon name="plus" size={20} /> Add to stack
        </button>
        <button type="button" onClick={() => nid('Wishlist')} className="flex items-center gap-2 font-id text-[14px] leading-[20px] text-g600 hover:text-g900">
          <Icon name="heart" size={20} /> Add to Wishlist
        </button>
      </div>
    </div>
  )
}

function PowersCard({ onSeeAll }: { onSeeAll: () => void }) {
  return (
    <div className="rounded-[14px] bg-white p-4 flex gap-[14px]">
      <Icon name="lightning_tile" size={40} className="shrink-0" />
      <div className="flex flex-col gap-[10px]">
        <div className="flex flex-col gap-1">
          <p className="font-it text-[16px] leading-[19px] font-semibold text-ink">Powers a 2–3 bedroom home</p>
          <p className="font-it text-[14px] leading-[21px] text-ink">Fridge, TV, 3 fans, 8 bulbs and Wi-Fi — about 8 hours at night without NEPA.</p>
        </div>
        <button type="button" onClick={onSeeAll} className="self-start font-it text-[14px] leading-[17px] font-semibold text-ink underline underline-offset-2">
          See everything it can power ↓
        </button>
      </div>
    </div>
  )
}

function Delivered() {
  return (
    <div className="flex items-center gap-2">
      <Icon name="truck_circle" size={30} className="shrink-0" />
      <p className="font-id text-[14px] leading-[20px] text-g600">Delivered in 2-3 days within Lagos, and 5-7 days elsewhere.</p>
    </div>
  )
}

function Features({ mobile }: { mobile: boolean }) {
  return (
    <div className={mobile ? 'flex flex-col gap-3' : 'grid grid-cols-3 gap-4'}>
      {bundleDetails.features.map((f) =>
        mobile ? (
          <div key={f.title} className="rounded-[16px] bg-g25 p-4 flex gap-[14px]">
            <Icon name={f.icon} size={40} className="shrink-0" />
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-3">
                <p className="font-it text-[16px] leading-[19px] font-semibold text-g900">{f.title}</p>
                <p className="font-dg text-[15px] leading-[19px] font-semibold text-ink whitespace-nowrap">{f.stat}</p>
              </div>
              <p className="mt-[6px] font-it text-[14px] leading-[21px] text-g600">{f.text}</p>
            </div>
          </div>
        ) : (
          <div key={f.title} className="rounded-[16px] bg-g25 p-6 flex flex-col gap-4 min-h-[192px]">
            <div className="flex items-center justify-between gap-2">
              <Icon name={f.icon} size={40} />
              <p className="font-dg text-[22px] leading-[29px] font-semibold text-ink whitespace-nowrap">{f.stat}</p>
            </div>
            <div className="flex flex-col gap-[6px]">
              <p className="font-it text-[16px] leading-[19px] font-semibold text-g900">{f.title}</p>
              <p className="font-it text-[14px] leading-[21px] text-g600">{f.text}</p>
            </div>
          </div>
        ),
      )}
    </div>
  )
}

function Powers({ mobile }: { mobile: boolean }) {
  return (
    <div className={`grid gap-[15px] ${mobile ? 'grid-cols-2' : 'grid-cols-3'}`}>
      {bundleDetails.powers.map((p) =>
        mobile ? (
          <div key={p.name} className="rounded-[15px] border-[0.57px] border-g220 p-5 flex flex-col gap-[25px]">
            <img src={p.image} alt="" style={{ width: p.w, height: p.h }} className="object-contain" loading="lazy" />
            <div className="flex flex-col gap-5">
              <p className="font-it text-[12px] leading-[12px] uppercase text-g600">{p.name}</p>
              <p className="font-it text-[14px] leading-[14px] font-medium text-ink">{p.qty}</p>
            </div>
          </div>
        ) : (
          <div key={p.name} className="rounded-[15px] border-[0.57px] border-g220 px-5 py-5 flex items-center justify-between gap-4 min-h-[84px]">
            <div className="flex flex-col gap-5">
              <p className="font-it text-[12px] leading-[12px] uppercase text-g600">{p.name}</p>
              <p className="font-it text-[14px] leading-[14px] font-medium text-ink">{p.qty}</p>
            </div>
            <img src={p.image} alt="" style={{ width: p.w, height: p.h }} className="object-contain shrink-0" loading="lazy" />
          </div>
        ),
      )}
    </div>
  )
}

function Specs({ mobile }: { mobile: boolean }) {
  if (mobile)
    return (
      <div className="grid grid-cols-2 gap-[15px]">
        {bundleDetails.specs.map(([k, v]) => (
          <div key={k} className="rounded-[15px] border-[0.57px] border-g220 p-[15px] flex flex-col gap-5">
            <p className="font-it text-[12px] leading-[12px] uppercase text-g600">{k}:</p>
            <p className="font-it text-[12px] leading-[16px] font-medium text-ink">{v}</p>
          </div>
        ))}
      </div>
    )
  return (
    <div className="rounded-[16px] overflow-hidden">
      {bundleDetails.specs.map(([k, v], i) => (
        <div key={k} className={`flex items-center gap-4 px-5 py-4 ${i % 2 ? 'bg-white' : 'bg-g25'}`}>
          <span className="w-[170px] shrink-0 font-it text-[14px] leading-[17px] text-g450">{k}</span>
          <span className="font-it text-[14px] leading-[17px] font-medium text-g800">{v}</span>
        </div>
      ))}
    </div>
  )
}

function Card({ children, id, mobile }: { children: React.ReactNode; id?: string; mobile: boolean }) {
  return <section id={id} className={`scroll-mt-6 ${mobile ? '' : 'rounded-[20px] border border-g220 p-[50px]'} flex flex-col gap-[30px] max-lg:gap-5`}>{children}</section>
}

export default function Product() {
  const { slug } = useParams()
  const b = bundleBySlug(slug)
  const desktop = useDesktop()
  const nav = useNavigate()
  const loc = useLocation()
  const app = useApp()
  const [sheet, setSheet] = useState(false)
  const [mode, setMode] = useState<'monthly' | 'full'>('monthly')
  usePageTitle(b?.name ?? 'Product')

  useEffect(() => {
    if (b && app.bundle.id !== b.id) app.set({ bundle: b })
  }, [b])

  useEffect(() => {
    if (loc.hash === '#pay-monthly') {
      if (desktop) setTimeout(() => scrollToId('pay-monthly'), 50)
      else setSheet(true)
    }
  }, [loc.hash, desktop])

  // The bar mirrors the panel the visitor last touched
  const prevQty = useState(app.qty)[0]
  useEffect(() => {
    if (app.qty !== prevQty) setMode('full')
  }, [app.qty])
  useEffect(() => setMode('monthly'), [app.upfrontPct, app.months])

  if (!b || !b.hasPage) return <Navigate to="/solar-bundles" replace />

  const apply = () => {
    setSheet(false)
    nav('/apply/delivery')
  }
  const { upfront, monthly } = estimate(b.price, app.upfrontPct, app.months)
  const crumbs = [{ label: 'Home', to: '/' }, { label: 'Bundles', to: '/solar-bundles' }, { label: b.name }]

  const content = (
    <div className="flex flex-col gap-[25px] max-lg:gap-[60px]">
      <Card mobile={!desktop}>
        <SectionTitle>Product Details</SectionTitle>
        <div className="flex flex-col gap-5 font-id text-[14px] leading-[20px] text-g600">
          {bundleDetails.about.map((p) => (
            <p key={p.slice(0, 20)}>{p}</p>
          ))}
        </div>
      </Card>
      <Card mobile={!desktop}>
        <SectionTitle>Key Features</SectionTitle>
        <Features mobile={!desktop} />
      </Card>
      <Card mobile={!desktop}>
        <SectionTitle>Specifications</SectionTitle>
        <Specs mobile={!desktop} />
      </Card>
      <Card mobile={!desktop} id="what-it-can-power">
        <SectionTitle>What it can power</SectionTitle>
        <Powers mobile={!desktop} />
      </Card>
    </div>
  )

  if (desktop) {
    return (
      <div className="mx-auto max-w-[1512px] px-[30px] pt-[30px] pb-[120px]">
        <div className="grid grid-cols-[minmax(0,1fr)_clamp(380px,34vw,482px)] gap-[25px] items-start">
          <div className="min-w-0">
            <div className="pt-[25px] pb-5">
              <Breadcrumb items={crumbs} />
            </div>
            <div className="flex flex-col gap-[25px]">
              <div className="relative">
                <BundleArt b={b} variant="hero" />
                <div className="absolute left-1/2 -translate-x-1/2 bottom-[5%] flex items-center gap-[6px] rounded-full bg-black/10 p-[10px]">
                  <span className="h-[10px] w-[30px] rounded-full bg-white" />
                  <span className="size-[10px] rounded-full bg-white/50" />
                  <span className="size-[10px] rounded-full bg-white/50" />
                </div>
              </div>
              <div className="pt-[30px]">{content}</div>
              <section className="mt-[50px] flex flex-col gap-[50px]">
                <h2 className="font-dg font-semibold text-[56px] leading-[56px] tracking-[-0.03em] text-black max-[1200px]:text-[44px]">You may also like</h2>
                <div className="grid grid-cols-3 gap-[25px]">
                  {alsoLike.map((x, i) => (
                    <AlsoLikeCard key={i} b={x} />
                  ))}
                </div>
              </section>
            </div>
          </div>
          <aside className="bg-g75 py-[30px] flex flex-col gap-[15px]">
            <div className="px-[30px] max-[1300px]:px-6 flex flex-col gap-5">
              <h1 className="font-dg font-medium text-[26px] leading-[30px] tracking-[-0.02em] text-g900">{b.name}</h1>
              <PowersCard onSeeAll={() => scrollToId('what-it-can-power')} />
            </div>
            <div className="px-[30px] max-[1300px]:px-6 flex flex-col gap-[15px]">
              <MonthlyPanel onApply={apply} />
              <FullPricePanel />
              <Delivered />
            </div>
          </aside>
        </div>
      </div>
    )
  }

  // ---- Phone -------------------------------------------------------------------------------
  return (
    <div className="pb-[157px]">
      <div className="px-4 pt-5">
        <button type="button" onClick={() => (loc.key !== 'default' ? nav(-1) : nav('/solar-bundles'))} aria-label="Back" className="grid place-items-center size-[45px] rounded-full bg-g100">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path d="M12.5 15l-5-5 5-5" stroke="#101828" strokeWidth="1.67" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>
      <div className="px-4 pt-[25px] pb-5 flex flex-col gap-5">
        <Breadcrumb items={crumbs} className="[&>span:last-child]:truncate [&>span:last-child]:max-w-[200px]" />
        <h1 className="font-dg font-medium text-[26px] leading-[30px] tracking-[-0.02em] text-g900">{b.name}</h1>
        <div className="flex items-center justify-between">
          <span className="font-id text-[16px] leading-[28px] tracking-[0.03em] uppercase text-g900">Full price</span>
          <span className="font-id text-[18px] leading-[28px] font-semibold tracking-[-0.04em] text-g900">{naira(b.price)}</span>
        </div>
      </div>
      <div className="px-4">
        <div className="relative">
          <BundleArt b={b} variant="card" />
          <div className="absolute left-1/2 -translate-x-1/2 bottom-[10px] flex items-center gap-1 rounded-full bg-black/10 p-[6.5px]">
            <span className="h-[6.5px] w-[19.6px] rounded-full bg-white" />
            <span className="size-[6.5px] rounded-full bg-white/50" />
            <span className="size-[6.5px] rounded-full bg-white/50" />
          </div>
        </div>
      </div>
      <div className="px-4 pt-[40px] pb-[60px]">{content}</div>
      <section className="px-4 pb-[60px] flex flex-col gap-[30px]">
        <h2 className="font-dg font-semibold text-[35px] leading-[40px] tracking-[-0.03em] text-ink">You may also like</h2>
        <div className="flex flex-col gap-10">
          {alsoLike.map((x, i) => (
            <BundleRow key={i} b={x} image={i === 1 ? img('bundle-luxe') : undefined} />
          ))}
        </div>
      </section>

      {/* Bottom bar: monthly or full price */}
      <div className="fixed inset-x-0 bottom-0 z-20 bg-g75 pt-[15px] pb-[30px] px-4">
        <div className="flex flex-col gap-[10px]">
          <div className="flex items-center justify-between">
            <button type="button" onClick={() => setSheet(true)} className="flex items-center gap-2 font-id text-[14px] leading-[20px] text-g600" aria-haspopup="dialog">
              {mode === 'monthly' ? `${app.upfrontPct}% Down Payment` : 'Full price'}
              <Icon name="chev_down_20" size={20} />
            </button>
            <span className="font-id text-[25px] leading-[20px] font-bold tracking-[-0.03em] text-g900 tnum">{mode === 'monthly' ? naira(upfront) : naira(b.price * app.qty)}</span>
          </div>
          {mode === 'monthly' ? (
            <>
              <p className="font-it text-[14px] leading-[17px] text-g500">
                Then pay about <b className="font-semibold">{naira(monthly)}/month</b> for {app.months} months
              </p>
              <button type="button" onClick={apply} className="mt-[5px] h-[50px] rounded-[12px] bg-mint flex items-center justify-center gap-2 font-it text-[14px] font-medium text-ink">
                <Icon name="bag_02" size={20} /> Apply to pay monthly
              </button>
            </>
          ) : (
            <div className="mt-[5px] flex gap-5">
              <Stepper qty={app.qty} onChange={(n) => app.set({ qty: n })} className="w-[43%] shrink-0" />
              <button type="button" onClick={() => app.toast('Checkout isn’t in this demo')} className="flex-1 h-12 rounded-[12px] bg-g900 flex items-center justify-center gap-2 font-it text-[14px] font-medium text-[#f3f3f3] whitespace-nowrap">
                <Icon name="bag_02" size={20} className="invert brightness-200" /> Buy at full price
              </button>
            </div>
          )}
        </div>
      </div>

      <Modal open={sheet} onClose={() => setSheet(false)} label="Payment options" className="!bg-g75">
        <div className="px-4 pt-5 pb-8 flex flex-col gap-5">
          <div className="flex justify-end">
            <button type="button" onClick={() => setSheet(false)} aria-label="Close" className="grid place-items-center size-[45px] rounded-full bg-[#eef0f4]">
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                <path d="M1.5 1.5l11 11M12.5 1.5l-11 11" stroke="#101828" strokeWidth="1.7" strokeLinecap="round" />
              </svg>
            </button>
          </div>
          <h2 className="-mt-2 font-dg font-medium text-[26px] leading-[30px] tracking-[-0.02em] text-g900">{b.name}</h2>
          <PowersCard
            onSeeAll={() => {
              setSheet(false)
              setTimeout(() => scrollToId('what-it-can-power'), 250)
            }}
          />
          <MonthlyPanel onApply={apply} sheet />
          <FullPricePanel />
          <Delivered />
        </div>
      </Modal>
    </div>
  )
}
