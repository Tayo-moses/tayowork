import type { ReactNode } from 'react'
import { ArrowRight, BankNote } from './icons'

/** "Become a Rivy affiliate": a pill with a dark arrow disc. Green on white, white on Midnight Green */
export function Pill({ children, tone, onClick, className = '' }: { children: ReactNode; tone: 'green' | 'white'; onClick: () => void; className?: string }) {
  return (
    <button type="button" className={`pill pill-${tone} ${className}`} onClick={onClick}>
      <span>{children}</span>
      <span className="pill-disc">
        <ArrowRight strokeWidth={1.5} />
      </span>
    </button>
  )
}

/** ₦ amount with the bank-note disc: dark on the referral hub, white on the payouts photo */
export function AmountChip({ amount, tone, className = '' }: { amount: string; tone: 'dark' | 'light'; className?: string }) {
  return (
    <span className={`amt-chip amt-${tone} ${className}`}>
      <span className="amt-disc">
        <BankNote />
      </span>
      <span className="amt-text">{amount}</span>
    </span>
  )
}

/** A photo with the motion guide's "Glint" (a soft sweep of light on hover) */
export function Photo({ src, alt = '', className = '', width, height, loading = 'lazy', sources }: { src: string; alt?: string; className?: string; width: number; height: number; loading?: 'lazy' | 'eager'; sources?: { media: string; srcSet: string }[] }) {
  const img = <img src={src} alt={alt} width={width} height={height} loading={loading} decoding="async" draggable={false} />
  return (
    <span className={`photo glint ${className}`}>
      {sources ? (
        <picture>
          {sources.map((s) => (
            <source key={s.media} media={s.media} srcSet={s.srcSet} />
          ))}
          {img}
        </picture>
      ) : (
        img
      )}
    </span>
  )
}

export const img = (name: string) => `${import.meta.env.BASE_URL}img/${name}`
