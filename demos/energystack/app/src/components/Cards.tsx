import { useNavigate } from 'react-router-dom'
import { img, type Bundle, type Product } from '../data'
import { naira, useNotInDemo } from '../state'
import { Icon } from '../ui'

const logo = img('logo')

function Heart({ className = '' }: { className?: string }) {
  const nid = useNotInDemo()
  return (
    <button type="button" onClick={() => nid('Wishlist')} aria-label="Save to wishlist" className={`grid place-items-center size-[31px] rounded-full bg-white ${className}`}>
      <Icon name="heart" size={20} />
    </button>
  )
}

/** The mint card art used for bundles: dark arc with the logo, the bundle's name, and the product photo.
 *  Everything is sized in container units so it scales like the Figma frame. */
const ART = {
  card: { W: 397, H: 278, ell: [181.7, 91.1, -124.2], logo: [124.9, 115.4, 3.1], title: [72.5, 29.65, 14.39], img: { bottom: 13 } },
  tall: { W: 298.3, H: 421, ell: [228.4, 34, -148], logo: [157, 64.6, 12], title: [106, 29.65, 14.39], img: { top: 237, w: 248 } },
  hero: { W: 945, H: 680, ell: [228.4, 343, -141], logo: [157, 373.6, 19], title: [131, 48.16, 23.37], img: { top: 287, w: 572 } },
} as const

export function BundleArt({ b, variant = 'card', className = '' }: { b: Bundle; variant?: keyof typeof ART; className?: string }) {
  const a = ART[variant]
  const u = (px: number) => `${(px / a.W) * 100}cqw`
  const imgW = 'w' in a.img ? a.img.w : b.id === 'luxe5' ? 181 : b.id === 'nova15' ? 200 : 239
  return (
    <div className={`relative overflow-hidden ${variant === 'hero' ? 'bg-mint-50' : 'bg-[#ebffe6] rounded-[12px]'} ${className}`} style={{ containerType: 'inline-size', aspectRatio: `${a.W} / ${a.H}` }}>
      <div className="absolute rounded-full bg-ink" style={{ width: u(a.ell[0]), height: u(a.ell[0]), left: u(a.ell[1]), top: u(a.ell[2]) }} />
      <img src={logo} alt="" className="absolute h-auto" style={{ width: u(a.logo[0]), left: u(a.logo[1]), top: u(a.logo[2]) }} />
      <div className="absolute inset-x-0 text-center text-ink" style={{ top: u(a.title[0]) }}>
        <p className="font-dg font-bold uppercase whitespace-nowrap" style={{ fontSize: u(a.title[1]), lineHeight: 1.25 }}>
          {b.badge}
        </p>
        <p className="font-dg font-semibold whitespace-nowrap" style={{ fontSize: u(a.title[2]), lineHeight: 1.4 }}>
          {b.kind}
        </p>
      </div>
      <img
        src={b.image}
        alt={b.name}
        className="absolute left-1/2 -translate-x-1/2 h-auto"
        style={{ width: u(imgW), ...('top' in a.img ? { top: u(a.img.top) } : { bottom: u(a.img.bottom) }) }}
        draggable={false}
      />
    </div>
  )
}

/** "You may also like" on the desktop product page */
export function AlsoLikeCard({ b }: { b: Bundle }) {
  const nav = useNavigate()
  const nid = useNotInDemo()
  const open = () => (b.hasPage ? nav(`/product/${b.slug}`) : nid(`The ${b.short} page`))
  return (
    <article className="flex flex-col min-w-0">
      <div className="relative">
        <button type="button" onClick={open} className="block w-full" aria-label={`View ${b.name}`}>
          <BundleArt b={b} variant="tall" />
        </button>
        <Heart className="absolute right-[25px] top-5" />
      </div>
      <p className="mt-[35px] font-it text-[16px] leading-[16px] uppercase text-g700 truncate">{b.name}</p>
      <div className="mt-[15px] flex items-center gap-2 flex-wrap">
        <span className="font-it text-[25px] leading-[24px] font-bold tracking-[-0.03em] text-ink">{naira(b.price / 10)}</span>
        <span className="h-[31px] px-3 rounded-full bg-breeze font-it text-[12px] leading-[31px] uppercase text-g900 whitespace-nowrap">Pay 10% upfront</span>
      </div>
      <div className="mt-[35px] grid grid-cols-2 gap-5">
        <button type="button" onClick={open} className="h-[52px] rounded-[12px] bg-mint hover:brightness-[0.97] flex items-center justify-center gap-2 font-it text-[14px] font-medium text-ink whitespace-nowrap">
          <Icon name="bag_02" size={20} /> Order Now
        </button>
        <button type="button" onClick={open} className="h-[52px] rounded-[12px] border border-g200 hover:bg-g50 font-it text-[14px] font-medium text-ink whitespace-nowrap">
          View Details
        </button>
      </div>
    </article>
  )
}

/** Mobile row for a bundle: grey tile on the left (search results, "You may also like") */
export function BundleRow({ b, image }: { b: Bundle; image?: string }) {
  const nav = useNavigate()
  const nid = useNotInDemo()
  const open = () => (b.hasPage ? nav(`/product/${b.slug}`) : nid(`The ${b.short} page`))
  return (
    <div className="flex gap-[30px]">
      <div className="relative w-[174px] h-[264px] shrink-0 rounded-[16px] bg-g75 overflow-hidden">
        <button type="button" onClick={open} className="absolute inset-0 grid place-items-center" aria-label={`View ${b.name}`}>
          <img src={image ?? b.image} alt={b.name} className="w-[150px] h-auto" />
        </button>
        <span className="absolute left-2 top-2 rounded-full bg-white px-3 font-it text-[8px] leading-[26px] uppercase text-g900">Solar bundle</span>
        <Heart className="absolute right-[10px] top-[10px] !size-[26px]" />
      </div>
      <div className="flex-1 min-w-0 flex flex-col">
        <p className="font-it text-[14px] leading-[1.29] uppercase text-g700">{b.name}</p>
        <p className="mt-3 font-it text-[26px] leading-[24px] font-bold text-ink tracking-[-0.03em]">{naira(b.price / 10)}</p>
        <p className="mt-1 font-it text-[12px] leading-[24px] text-g500 uppercase">10% &nbsp;upfront</p>
        <div className="mt-auto flex flex-col gap-4 pt-4">
          <button type="button" onClick={open} className="h-[52px] rounded-[12px] bg-mint flex items-center justify-center gap-2 font-it text-[14px] font-medium text-ink">
            <Icon name="bag_02" size={20} /> Order Now
          </button>
          <button type="button" onClick={open} className="h-[52px] rounded-[12px] border border-g200 font-it text-[14px] font-medium text-ink">
            View Details
          </button>
        </div>
      </div>
    </div>
  )
}

/** Solar Bundles listing card (desktop and mobile variants share it) */
export function BundleCard({ b, compact = false, mobile = false }: { b: Bundle; compact?: boolean; mobile?: boolean }) {
  const nav = useNavigate()
  const nid = useNotInDemo()
  const open = () => (b.hasPage ? nav(`/product/${b.slug}`) : nid(`The ${b.short} page`))
  return (
    <article className="flex flex-col">
      <div className="relative">
        <button type="button" onClick={open} className="block w-full text-left" aria-label={`View ${b.name}`}>
          <BundleArt b={b} />
        </button>
        <Heart className={`absolute top-5 ${mobile ? 'right-[15px]' : 'right-[25px]'}`} />
      </div>
      <div className={compact ? 'mt-4' : mobile ? 'mt-[35px]' : 'mt-[35px]'}>
        <p className="font-it text-[16px] leading-[16px] uppercase text-g700 truncate">{b.name}</p>
        <div className="mt-[15px] flex items-center gap-2 flex-wrap">
          <span className={`font-it font-bold tracking-[-0.03em] text-ink ${compact ? 'text-[22px] leading-[24px]' : 'text-[25px] leading-[24px]'}`}>{naira(b.price / 10)}</span>
          <span className="inline-flex items-center h-[31px] px-3 rounded-full bg-breeze font-it text-[12px] leading-[22px] uppercase text-g900 whitespace-nowrap">10% down payment</span>
        </div>
      </div>
      {mobile ? (
        <div className="mt-[35px] flex flex-col gap-[15px]">
          <button type="button" onClick={open} className="h-[52px] rounded-[12px] bg-mint flex items-center justify-center gap-2 font-it text-[14px] font-medium text-ink">
            <Icon name="bag_02" size={20} /> Order Now
          </button>
          <button type="button" onClick={open} className="h-[52px] font-it text-[14px] font-medium text-ink">
            View Details
          </button>
        </div>
      ) : (
        <div className={`${compact ? 'mt-5' : 'mt-[35px]'} grid grid-cols-2 gap-5`}>
          <button type="button" onClick={open} className="h-[52px] rounded-[12px] bg-mint hover:brightness-[0.97] flex items-center justify-center gap-2 font-it text-[14px] font-medium text-ink">
            <Icon name="bag_02" size={20} /> Order Now
          </button>
          <button type="button" onClick={open} className="h-[52px] rounded-[12px] border border-g200 hover:bg-g50 font-it text-[14px] font-medium text-ink">
            View Details
          </button>
        </div>
      )}
    </article>
  )
}

/** Desktop product card (Best Sellers) */
export function ProductCard({ p }: { p: Product }) {
  const nid = useNotInDemo()
  const open = () => nid('Single product pages')
  return (
    <article className="flex flex-col gap-[30px] min-w-0">
      <div className="relative rounded-[12px] bg-white overflow-hidden" style={{ aspectRatio: '397 / 421' }}>
        <button type="button" onClick={open} className="absolute inset-0 grid place-items-center" aria-label={`View ${p.name}`}>
          <img src={p.image} alt={p.name} className="w-[64%] h-auto max-h-[78%] object-contain" draggable={false} />
        </button>
        {p.bestSeller && <span className="absolute left-5 top-5 h-[31px] px-3 rounded-full bg-white font-it text-[12px] leading-[31px] uppercase text-g900">Best seller</span>}
        <Heart className="absolute right-[25px] top-5" />
      </div>
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-[15px]">
          <p className="font-it text-[16px] leading-[16px] uppercase text-g700 truncate">{p.name}</p>
          <div className="flex items-center gap-5">
            <div className="flex items-end gap-2">
              <span className="font-it text-[25px] leading-[24px] font-bold tracking-[-0.03em] text-ink">{naira(p.price)}</span>
              {p.was && <span className="font-it text-[14px] leading-[24px] text-g500 line-through">{naira(p.was)}</span>}
            </div>
            {p.off && <span className="h-[31px] px-3 rounded-full bg-amber font-it text-[12px] leading-[31px] uppercase text-g900 whitespace-nowrap">{p.off}</span>}
          </div>
        </div>
        <div className="grid grid-cols-[47%_1fr] gap-5">
          <button type="button" onClick={() => nid('The stack (cart)')} className="h-[52px] rounded-[12px] bg-mint hover:brightness-[0.97] flex items-center justify-center gap-2 font-it text-[16px] leading-[18px] font-medium text-ink whitespace-nowrap">
            <Icon name="bag_02" size={20} /> Add to Stack
          </button>
          <button type="button" onClick={open} className="h-[52px] rounded-[12px] border border-g200 hover:bg-g50 font-it text-[14px] font-medium text-ink">
            View Details
          </button>
        </div>
      </div>
    </article>
  )
}

/** Mobile product row: grey image tile on the left, price and buttons on the right */
export function ProductRow({ p, compact = false }: { p: Product; compact?: boolean }) {
  const nid = useNotInDemo()
  const open = () => nid('Single product pages')
  if (compact) {
    // used in the desktop search results
    return (
      <article className="flex flex-col">
        <button type="button" onClick={open} className="relative rounded-[12px] bg-g75 grid place-items-center" style={{ aspectRatio: '397 / 278' }}>
          <img src={p.image} alt={p.name} className="w-[46%] h-auto max-h-[80%] object-contain" />
        </button>
        <p className="mt-4 font-it text-[16px] leading-[16px] uppercase text-g700 truncate">{p.name}</p>
        <div className="mt-[15px] flex items-end gap-2">
          <span className="font-it text-[22px] leading-[24px] font-bold tracking-[-0.03em] text-ink">{naira(p.price)}</span>
          {p.was && <span className="font-it text-[14px] leading-[24px] text-g500 line-through">{naira(p.was)}</span>}
        </div>
        <div className="mt-5 grid grid-cols-2 gap-5">
          <button type="button" onClick={() => nid('The stack (cart)')} className="h-[52px] rounded-[12px] bg-mint flex items-center justify-center gap-2 font-it text-[14px] font-medium text-ink">
            <Icon name="bag_02" size={20} /> Add to Stack
          </button>
          <button type="button" onClick={open} className="h-[52px] rounded-[12px] border border-g200 font-it text-[14px] font-medium text-ink">
            View Details
          </button>
        </div>
      </article>
    )
  }
  return (
    <article className="flex flex-col gap-[15px] min-w-0">
      <p className="font-it text-[14px] leading-[18px] uppercase text-g700 truncate">{p.name}</p>
      <div className="flex gap-5">
        <div className="relative w-[174px] h-[230px] shrink-0 rounded-[12px] bg-g75 overflow-hidden">
          <button type="button" onClick={open} className="absolute inset-0 grid place-items-center" aria-label={`View ${p.name}`}>
            <img src={p.image} alt={p.name} className="w-[81%] max-h-[56%] object-contain" />
          </button>
          {p.bestSeller && <span className="absolute left-3 top-[9px] h-[31px] px-3 rounded-full bg-white font-it text-[8px] leading-[31px] uppercase text-g900">Best seller</span>}
          <Heart className="absolute right-[10px] top-[10px]" />
        </div>
        <div className="flex-1 min-w-0 flex flex-col justify-between">
          <div className="flex flex-col gap-3">
            <div>
              <p className="font-it text-[18px] leading-[24px] font-bold tracking-[-0.03em] text-ink">{naira(p.price)}</p>
              {p.was && <p className="font-it text-[14px] leading-[24px] text-g500 line-through">{naira(p.was)}</p>}
            </div>
            {p.off && <span className="self-start h-[27px] px-2 rounded-full bg-amber font-it text-[9px] leading-[27px] uppercase text-g900">{p.off}</span>}
          </div>
          <div className="flex flex-col gap-[15px]">
            <button type="button" onClick={() => nid('The stack (cart)')} className="h-[45px] rounded-[12px] bg-mint flex items-center justify-center gap-2 font-it text-[14px] font-medium text-ink whitespace-nowrap">
              <Icon name="bag_02" size={20} /> Add to Stack
            </button>
            <button type="button" onClick={open} className="h-[45px] rounded-[12px] font-it text-[14px] font-medium text-ink">
              View Details
            </button>
          </div>
        </div>
      </div>
    </article>
  )
}
