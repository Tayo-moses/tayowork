import { useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { brands, gridProducts, homeCategories, img, lifestyle, mainBundle, railProducts, recentlyViewed, testimonials } from '../data'
import { naira, useNotInDemo } from '../state'
import { Icon, PillLink, useDesktop } from '../ui'
import { ProductCard, ProductRow } from '../components/Cards'
import { TrustStrip, usePageTitle } from '../components/Chrome'

function Eyebrow({ children, dark = false }: { children: string; dark?: boolean }) {
  return <p className={`font-dg font-semibold uppercase tracking-[0.1em] text-[16px] lg:text-[20px] leading-[20px] ${dark ? 'text-white/60 !text-[18px]' : 'text-[#00905d]'}`}>{children}</p>
}
function H2({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <h2 className={`font-dg font-semibold text-[25px] leading-[30px] lg:text-[56px] lg:leading-[56px] lg:tracking-[-0.045em] text-ink lg:text-black ${className}`}>{children}</h2>
}

function Hero() {
  const nav = useNavigate()
  const desktop = useDesktop()
  const toPdp = () => nav(`/product/${mainBundle.slug}`)
  const howItWorks = () => nav(`/product/${mainBundle.slug}#pay-monthly`)
  const dots = (
    <div className="flex items-center gap-[6px] rounded-full bg-black/10 p-[10px] max-lg:p-[6px] max-lg:gap-[4px]">
      <span className="h-[10px] w-[30px] max-lg:h-[6px] max-lg:w-[18px] rounded-full bg-white" />
      <span className="size-[10px] max-lg:size-[6px] rounded-full bg-white/50" />
      <span className="size-[10px] max-lg:size-[6px] rounded-full bg-white/50" />
    </div>
  )
  if (desktop) {
    return (
      <section className="px-[15px] pb-[60px]">
        <div className="relative mx-auto max-w-[1482px] min-h-[730px] rounded-[30px] bg-g100 overflow-hidden flex items-stretch justify-between px-[95px] py-[80px] max-[1300px]:px-[64px]">
          <div className="relative z-10 flex flex-col justify-between w-[685px] max-w-[58%]">
            <div className="flex flex-col gap-[45px]">
              <h1 className="font-dg font-bold text-[80.5px] leading-[85px] tracking-[-0.045em] text-ink max-[1300px]:text-[68px] max-[1300px]:leading-[74px]">
                Power your
                <br />
                home. Smarter.
              </h1>
              <p className="font-id text-[25.1px] leading-[42px] uppercase text-black max-[1300px]:text-[22px] max-[1300px]:leading-[36px]">4kVA hybrid solar bundle with 5kWh lithium battery</p>
            </div>
            <div className="flex flex-col gap-[45px]">
              <div className="flex flex-col gap-[12.5px]">
                <p className="font-id text-[25.1px] leading-[36px] uppercase text-ink">Get it for</p>
                <p className="flex items-baseline gap-2">
                  <span className="font-id text-[52.5px] leading-[44px] font-bold tracking-[-0.01em] text-ink">₦37,000</span>
                  <span className="font-id text-[18.8px] leading-[44px] uppercase text-g600">per month</span>
                </p>
              </div>
              <div className="flex items-center gap-[29px]">
                <button type="button" onClick={toPdp} className="flex items-center gap-[14.4px] h-[54px] pl-[18px] pr-[10.8px] rounded-full bg-mint hover:brightness-[0.97]">
                  <span className="font-id text-[16px] leading-[25px] font-medium text-navy">Order Now</span>
                  <Icon name="arrow_dark_circle" size={32.5} />
                </button>
                <button type="button" onClick={howItWorks} className="h-[54px] px-[21.65px] rounded-full border-[0.9px] border-black font-id text-[16px] font-medium text-ink hover:bg-white/60">
                  See how payment works
                </button>
              </div>
            </div>
          </div>
          <img src={img('hero')} alt="4kVA hybrid inverter, lithium battery and two solar panels" className="absolute right-[150px] top-[128px] w-[577px] h-auto max-[1300px]:right-[80px] max-[1300px]:w-[500px] max-[1300px]:top-[150px]" />
          <div className="absolute right-[95px] bottom-[80px]">{dots}</div>
        </div>
      </section>
    )
  }
  return (
    <section className="p-2">
      <div className="relative rounded-[20px] bg-g100 overflow-hidden p-[25px] min-h-[628px] flex flex-col justify-between">
        <div className="flex flex-col gap-5">
          <h1 className="font-dg font-semibold text-[40px] leading-[38px] tracking-[-0.04em] text-ink">
            Power your
            <br />
            home. Smarter.
          </h1>
          <p className="font-id text-[14px] leading-[22px] uppercase text-black max-w-[265px]">4kVA hybrid solar bundle with 5kWh lithium battery</p>
        </div>
        <img src={img('hero')} alt="4kVA hybrid inverter, lithium battery and two solar panels" className="mx-auto w-[264px] h-auto my-4" />
        <div className="flex flex-col gap-[30px]">
          <div className="flex flex-col gap-[8.5px]">
            <p className="font-dg text-[17px] leading-[24px] uppercase text-ink">Get it for</p>
            <p className="font-dg text-ink flex items-baseline gap-1">
              <span className="text-[35.5px] leading-[30px] font-bold tracking-[-0.03em]">₦37,000</span>
              <span className="text-[17px] font-semibold"> 10% upfront</span>
            </p>
          </div>
          <div className="flex items-center gap-5">
            <button type="button" onClick={toPdp} className="shrink-0 flex items-center gap-[8px] h-[45px] pl-4 pr-[6px] rounded-full bg-mint whitespace-nowrap">
              <span className="font-dg text-[16px] font-semibold text-navy tracking-[-0.01em]">Order Now</span>
              <Icon name="arrow_dark_circle_35" size={35} />
            </button>
            <button type="button" onClick={howItWorks} className="flex-1 min-w-0 h-[45px] px-2 rounded-full border-[0.5px] border-ink bg-white/10 font-dg text-[16px] font-medium tracking-[0] text-ink whitespace-nowrap">
              How payment works?
            </button>
          </div>
          <div className="flex justify-end">{dots}</div>
        </div>
      </div>
    </section>
  )
}

function BestSellersRail() {
  return (
    <section className="hidden lg:block pt-[100px] pb-[120px]" id="best-sellers">
      <div className="wrap">
        <H2>Best Sellers</H2>
      </div>
      <div className="wrap !pr-0 mt-[60px]">
        <div className="flex gap-10 overflow-x-auto no-scrollbar snap-x pr-[var(--g)]">
          {railProducts.map((p, i) => (
            <div key={i} className="snap-start shrink-0 w-[calc((min(100vw,1272px+2*var(--g))-2*var(--g)-80px)/3)]">
              <ProductCard p={p} />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function BestSellersGrid() {
  const nav = useNavigate()
  return (
    <section className="hidden lg:block py-[120px]">
      <div className="wrap">
        <div className="flex items-center justify-between gap-10">
          <H2>Best Sellers</H2>
          <PillLink onClick={() => nav('/categories')}>Explore All Product</PillLink>
        </div>
        <div className="mt-[60px] grid grid-cols-3 gap-x-10 gap-y-10">
          {gridProducts.map((p, i) => (
            <ProductCard key={i} p={p} />
          ))}
        </div>
      </div>
    </section>
  )
}

function MobileProducts() {
  return (
    <section className="lg:hidden px-4 pt-[96px] pb-[56px] flex flex-col gap-20">
      <div className="flex flex-col gap-[30px]">
        <H2>Your recently viewed items</H2>
        <div className="-mr-4 flex gap-[15px] overflow-x-auto no-scrollbar snap-x pr-4">
          {recentlyViewed.map((p, i) => (
            <div key={i} className="snap-start shrink-0 w-[min(350px,calc(100vw-48px))]">
              <ProductRow p={p} />
            </div>
          ))}
        </div>
      </div>
      <div className="flex flex-col gap-[30px]" id="best-sellers">
        <H2>Best Sellers</H2>
        <PillLink to="/categories" className="w-full justify-between">
          Explore All Products
        </PillLink>
        <div className="flex flex-col">
          {gridProducts.map((p, i) => (
            <div key={i} className="py-[30px] border-b border-g200 first:pt-0 last:border-0">
              <ProductRow p={p} />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function Bundles() {
  const nav = useNavigate()
  const nid = useNotInDemo()
  return (
    <section className="py-[60px] lg:py-[120px]">
      <div className="wrap">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-[30px] lg:gap-10">
          <div className="flex flex-col gap-5 lg:gap-[20px] flex-1 min-w-0 max-w-[1056px]">
            <Eyebrow>Solar bundles</Eyebrow>
            <H2 className="lg:max-w-[960px]">
              Curated bundles for your home or business. <br className="max-lg:block" />
              Get started with just 10% down payment.
            </H2>
          </div>
          <PillLink to="/solar-bundles" className="shrink-0 max-lg:w-full max-lg:justify-between">
            Explore All Products
          </PillLink>
        </div>
        <div className="mt-[40px] lg:mt-[60px] grid grid-cols-1 lg:grid-cols-3 gap-10">
          {lifestyle.map((l) => (
            <article key={l.title} className="flex flex-col min-w-0">
              <button type="button" onClick={() => nav('/solar-bundles')} className="relative block rounded-[12px] overflow-hidden bg-g75" style={{ aspectRatio: '397 / 487' }}>
                <img src={l.image} alt="" className="absolute inset-0 size-full object-cover" loading="lazy" />
                <span className="absolute left-5 top-5 h-[31px] px-3 rounded-full bg-white font-it text-[12px] leading-[31px] uppercase text-g900">{l.tag}</span>
              </button>
              <p className="mt-[35px] font-it text-[18px] leading-[18px] uppercase text-g700">{l.title}</p>
              <p className="mt-5 flex items-baseline gap-[10px] whitespace-nowrap">
                <span className="font-it text-[12px] uppercase text-g500">Starting from</span>
                <span className="font-it text-[35px] leading-[24px] font-bold tracking-[-0.03em] text-ink">{naira(l.from)}</span>
                <span className="font-it text-[12px] uppercase text-g500">Upfront</span>
              </p>
              <div className="mt-[35px] grid grid-cols-[47%_1fr] gap-5">
                <button type="button" onClick={() => nav('/solar-bundles')} className="h-[52px] rounded-[12px] bg-mint hover:brightness-[0.97] flex items-center justify-center gap-2 font-it text-[14px] font-medium text-ink whitespace-nowrap">
                  <Icon name="bag_02" size={20} /> Explore bundles
                </button>
                <button type="button" onClick={() => nid('Request a callback')} className="h-[52px] rounded-[12px] border border-g200 hover:bg-g50 font-it text-[14px] font-medium text-ink whitespace-nowrap">
                  Request a Callback
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

function Calculator() {
  const nid = useNotInDemo()
  return (
    <section className="py-[60px] lg:py-[120px]">
      <div className="wrap">
        <div className="relative overflow-hidden rounded-[16px] bg-ink min-h-[457px] lg:min-h-[435px] px-4 py-6 lg:p-[60px]">
          <img src={img('calc-illus')} alt="" className="absolute h-auto max-lg:w-[440px] max-lg:left-[-30px] max-lg:bottom-[24px] lg:right-[calc(58px*1)] lg:top-0 lg:w-[760px] max-[1300px]:lg:right-[-40px]" loading="lazy" />
          <div className="relative flex flex-col gap-[30px] lg:gap-[52px] lg:w-[465px]">
            <div className="flex flex-col gap-[10px]">
              <h2 className="font-dg font-semibold text-[50px] leading-[68px] lg:text-[85px] lg:leading-[78px] tracking-[-0.04em] text-white">
                Solar <br className="hidden lg:block" />
                <span className="text-mint">Calculator</span>
              </h2>
              <p className="font-it text-[16px] lg:text-[19px] leading-[26px] tracking-[-0.02em] text-white max-w-[338px] lg:max-w-[311px]">Find the right solar system for your home or business</p>
            </div>
            <button type="button" onClick={() => nid('The solar calculator')} className="flex items-center justify-between gap-[14px] h-[45px] pl-[14px] pr-[10px] rounded-full bg-white w-full lg:w-auto lg:self-start">
              <span className="font-id text-[14px] lg:text-[16px] font-medium text-ink">Calculate Now</span>
              <span className="grid place-items-center size-[25px] rounded-full bg-mint">
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                  <path d="M2.9 7h8.2M7.6 3.5L11.1 7l-3.5 3.5" stroke="#0e2316" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}

function Categories() {
  const nav = useNavigate()
  const nid = useNotInDemo()
  return (
    <section className="py-[60px] lg:py-[120px]">
      <div className="wrap">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-[30px]">
          <div className="flex flex-col gap-5">
            <Eyebrow>Categories</Eyebrow>
            <H2>Explore Our Popular Categories</H2>
          </div>
          <PillLink to="/categories" className="self-start lg:self-auto">
            Explore All Categories
          </PillLink>
        </div>
      </div>
      <div className="wrap max-lg:!pr-0 mt-10 lg:mt-[60px]">
        <div className="flex lg:grid lg:grid-cols-4 gap-5 overflow-x-auto no-scrollbar snap-x max-lg:pr-4">
          {homeCategories.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => (c.to ? nav(c.to) : nid(c.name))}
              className="relative snap-start shrink-0 w-[294px] lg:w-auto rounded-[12px] overflow-hidden bg-g75 text-left"
              style={{ aspectRatio: '303 / 362' }}
            >
              <img src={c.home} alt="" className="absolute inset-0 size-full object-cover" loading="lazy" />
              <span className="absolute left-[30px] top-[24px] font-dg font-semibold text-[28px] lg:text-[35px] leading-[1.3] tracking-[-0.02em] text-white">{c.name}</span>
              <span className="absolute right-[30px] bottom-[30px] flex items-center gap-[10px] h-[47.6px] pl-[19px] pr-[11px] rounded-full bg-white/15 border-[0.8px] border-g300 backdrop-blur-md">
                <span className="font-it text-[16px] text-white">See more</span>
                <Icon name="arrow_white_circle" size={25} />
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}

function Brands() {
  return (
    <section className="py-[60px] lg:py-[120px]">
      <div className="wrap">
        <div className="lg:p-10 rounded-[16px]">
          <p className="font-dg font-semibold text-[25px] leading-[30px] lg:text-[40px] lg:leading-[40px] tracking-[-0.02em] text-ink text-center">Authentic products, sourced directly from trusted brands:</p>
        </div>
      </div>
      <div className="mt-[50px] lg:mt-[40px] overflow-hidden">
        <div className="wrap max-lg:!pr-0">
          <div className="flex items-center gap-10 overflow-x-auto no-scrollbar lg:px-10">
            {brands.map((b) => (
              <img key={b.alt} src={b.src} alt={b.alt} className="h-[30px] w-auto shrink-0" loading="lazy" />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

function Stories() {
  return (
    <section className="bg-ink py-[96px] lg:py-[120px]">
      <div className="wrap flex flex-col items-center gap-10 text-center">
        <Eyebrow dark>Customer stories</Eyebrow>
        <h2 className="font-dg font-semibold text-[35px] leading-[35px] lg:text-[56px] lg:leading-[56px] tracking-[-0.03em] text-[#fffafa] max-w-[370px] lg:max-w-[495px]">See how customers use EnergyStack.</h2>
      </div>
      <div className="mt-[70px] relative">
        <div className="flex gap-5 overflow-x-auto no-scrollbar snap-x px-4 lg:px-[max(var(--g),calc((100vw-1272px)/2))] lg:[mask-image:linear-gradient(to_right,transparent,#000_8%,#000_92%,transparent)]">
          {testimonials.map((t) => (
            <figure
              key={t.who}
              className="snap-center shrink-0 w-[333px] lg:w-[414px] rounded-[12px] p-[31px] flex flex-col lg:flex-row gap-[35px] lg:gap-[30px] text-left"
              style={{ background: 'linear-gradient(#122d1c,#122d1c) padding-box, linear-gradient(135deg,#73ebcb,#fbc56f) border-box', border: '1px solid transparent' }}
            >
              <svg width="44.6" height="31" viewBox="0 0 45 31" className="shrink-0" aria-hidden="true">
                <path d="M0 31V19.2C0 8.6 4.6 2.2 13.7 0l2.2 4.1C11.1 5.6 8.6 8.7 8.2 13.3h7.7V31H0zm28.7 0V19.2C28.7 8.6 33.3 2.2 42.4 0l2.2 4.1c-4.8 1.5-7.3 4.6-7.7 9.2h7.7V31H28.7z" fill="#15dda9" />
              </svg>
              <figcaption className="opacity-90 font-it text-[14px] leading-[23px] tracking-[-0.03em] text-mint-50">
                <span className="uppercase">{t.who}</span>
                <br />
                <br />
                {t.text}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}

export default function Home() {
  usePageTitle('Home')
  const loc = useLocation()
  useEffect(() => {
    if (loc.hash === '#best-sellers') document.getElementById('best-sellers')?.scrollIntoView()
  }, [loc.hash])
  return (
    <>
      <TrustStrip />
      <div className="lg:pt-[15px]">
        <Hero />
      </div>
      <BestSellersRail />
      <BestSellersGrid />
      <MobileProducts />
      <Bundles />
      <Calculator />
      <Categories />
      <Brands />
      <Stories />
    </>
  )
}
