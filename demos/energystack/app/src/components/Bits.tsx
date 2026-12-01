import { Fragment, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { img } from '../data'
import { Icon } from '../ui'

export function Breadcrumb({ items, className = '' }: { items: { label: string; to?: string }[]; className?: string }) {
  return (
    <nav aria-label="Breadcrumb" className={`flex items-center gap-1 flex-wrap ${className}`}>
      {items.map((it, i) => (
        <Fragment key={i}>
          {i > 0 && <Icon name="chev_right_18" size={18} />}
          {it.to ? (
            <Link to={it.to} className="font-dg text-[16px] leading-[20px] tracking-[0.03em] text-g600 hover:text-ink">
              {it.label}
            </Link>
          ) : (
            <span className="font-dg text-[16px] leading-[20px] tracking-[0.03em] text-ink-900" aria-current="page">
              {it.label}
            </span>
          )}
        </Fragment>
      ))}
    </nav>
  )
}

/** "4,000+ homes & businesses powered · Installation in 48hrs · 24/7 Support…" */
export function StatsStrip() {
  const items: [string, ReactNode][] = [
    ['stat_home', <><b className="font-bold">4,000+</b>&nbsp; homes &amp; businesses powered</>],
    ['stat_tools', <>Installation in&nbsp; <b className="font-bold">48hrs</b></>],
    ['stat_support', <><b className="font-bold">24/7</b>&nbsp; Support pre &amp; post installation</>],
  ]
  return (
    <div className="rounded-[10px] bg-[#f1f1f1] px-5 py-[30px] lg:py-0 lg:h-[100px] flex flex-col lg:flex-row lg:items-center lg:justify-center gap-[32px] max-lg:gap-[30px]">
      {items.map(([icon, text], i) => (
        <Fragment key={i}>
          {i > 0 && <span className="hidden lg:block size-[6px] rounded-full bg-[#98a2b3] shrink-0" />}
          <p className="flex items-center gap-2 font-dg font-medium text-[17px] lg:text-[24px] leading-[31px] tracking-[0.03em] text-[#181818] whitespace-nowrap max-[1200px]:lg:text-[20px]">
            <Icon name={icon} size={24} className="shrink-0" />
            <span>{text}</span>
          </p>
        </Fragment>
      ))}
    </div>
  )
}

/** The 1482 × 653 promo banners (Solar Bundle listing, All categories). They scale as one piece, like the frames. */
export function PromoBanner({ variant }: { variant: 'bundles' | 'categories' }) {
  const u = (px: number) => `${(px / 1482) * 100}cqw`
  const cat = variant === 'categories'
  return (
    <div
      className={`relative overflow-hidden ${cat ? 'bg-[#1a1817]' : 'bg-mint'}`}
      style={{ containerType: 'inline-size', aspectRatio: '1482 / 653', borderRadius: 'clamp(12px, 2cqw, 30px)' }}
    >
      {cat ? (
        <>
          <img src={img('cat-hero-illus')} alt="" className="absolute left-0 top-0 h-auto" style={{ width: u(1482) }} />
          <img src={img('cat-hero-house')} alt="" className="absolute h-auto" style={{ width: u(462), left: u(980.6), top: u(392) }} />
        </>
      ) : (
        <img src={img('list-hero-illus')} alt="" className="absolute h-auto" style={{ width: u(758), left: u(724), top: u(86.6) }} />
      )}
      <div className="absolute" style={{ left: u(cat ? 111 : 100), top: u(cat ? 335.7 : 271), width: u(598.5), color: cat ? '#fff' : '#000201' }}>
        <p className="font-dg font-semibold whitespace-nowrap" style={{ fontSize: u(60), lineHeight: 1.2, letterSpacing: '-0.035em' }}>
          {cat ? (
            <>
              Power Now, <span className="text-[#fbc56f]">Pay later.</span>
            </>
          ) : (
            'Solar Bundle'
          )}
        </p>
        <div style={{ marginTop: u(cat ? 40 : 79) }}>
          <p className="font-it" style={{ fontSize: u(18), lineHeight: 1.6 }}>
            Get everything you need with just
          </p>
          <p className="font-dg whitespace-nowrap" style={{ marginTop: u(4) }}>
            <span className="font-bold" style={{ fontSize: u(130.3), lineHeight: 0.85, letterSpacing: '-0.04em', color: cat ? '#fbc56f' : undefined }}>
              10%
            </span>{' '}
            <span className="font-medium" style={{ fontSize: u(43.4), letterSpacing: '-0.03em' }}>
              down payment.
            </span>
          </p>
          <p className="font-it uppercase" style={{ fontSize: u(14), lineHeight: 1.6, marginTop: u(22) }}>
            Terms &amp; conditions apply.
          </p>
        </div>
      </div>
    </div>
  )
}
