import { useNavigate } from 'react-router-dom'
import { categories } from '../data'
import { useNotInDemo } from '../state'
import { PillLink } from '../ui'
import { Breadcrumb, PromoBanner, StatsStrip } from '../components/Bits'
import { usePageTitle } from '../components/Chrome'

export default function Categories() {
  usePageTitle('All categories')
  const nav = useNavigate()
  const nid = useNotInDemo()
  return (
    <>
      <section className="px-4 lg:px-[15px] pt-4 lg:pt-[5px]">
        <div className="hidden lg:block pt-[25px] pb-[25px] wrap">
          <Breadcrumb items={[{ label: 'Home', to: '/' }, { label: 'All categories' }]} />
        </div>
        <div className="mx-auto max-w-[1482px] lg:pb-[40px]">
          <PromoBanner variant="categories" />
        </div>
      </section>
      <section className="pt-[60px] pb-[96px] lg:pb-[100px]">
        <div className="wrap">
          <h1 className="font-dg font-semibold text-[30px] leading-[36px] lg:text-[40px] lg:leading-[52px] tracking-[-0.02em] text-[#192230] max-lg:text-g900">All categories</h1>
          <div className="mt-[30px] lg:mt-[80px] grid grid-cols-1 lg:grid-cols-2 gap-x-[50px] gap-y-[60px]">
            {categories.map((c) => {
              const go = () => (c.to ? nav(c.to) : nid(c.name))
              return (
                <article key={c.id} className="flex flex-col gap-[30px] lg:gap-[45px] min-w-0">
                  <button type="button" onClick={go} className="relative block rounded-[12px] overflow-hidden bg-g75 max-lg:aspect-[370/385] lg:aspect-[611/500]" aria-label={c.name}>
                    <img src={c.image} alt="" className="absolute inset-0 size-full object-cover" loading="lazy" />
                  </button>
                  <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-[25px] lg:gap-[50px]">
                    <div className="flex flex-col gap-[14px] lg:gap-[25px] max-w-[457px]">
                      <h2 className="font-dg font-semibold text-[25px] leading-[30px] lg:text-[40px] lg:leading-[40px] tracking-[-0.03em] text-black">{c.name}</h2>
                      <p className="font-it text-[14px] lg:text-[16px] leading-[1.3] text-g700">{c.blurb}</p>
                    </div>
                    <PillLink onClick={go} className="self-start lg:self-auto shrink-0">
                      {c.cta}
                    </PillLink>
                  </div>
                </article>
              )
            })}
          </div>
          <div className="mt-[80px]">
            <StatsStrip />
          </div>
        </div>
      </section>
    </>
  )
}
