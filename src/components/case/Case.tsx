import type { ReactNode } from 'react'

/** Fonts the case studies use: Inter (variable, so 460/560 weights work) and Caveat for margin notes. */
export const caseFontLinks = [
  { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
  { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossOrigin: 'anonymous' as const },
  {
    rel: 'stylesheet',
    href: 'https://fonts.googleapis.com/css2?family=Inter:wght@400..700&family=Caveat:wght@500&display=swap',
  },
]

export function CaseLayout({
  title,
  date,
  children,
}: {
  title: string
  date: string
  children: ReactNode
}) {
  return (
    <main className="case">
      <article className="case-article">
        <a href="/" className="case-back">
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
            <path
              d="M5.5 4L1.5 8M1.5 8L5.5 12M1.5 8H10C11.3807 8 12.5 6.88071 12.5 5.5C12.5 4.11929 11.3807 3 10 3H8.5"
              stroke="currentColor"
            />
          </svg>
          Index
        </a>
        <header>
          <h1>{title}</h1>
          <time>{date}</time>
        </header>
        {children}
      </article>
    </main>
  )
}

export function Facts({ items }: { items: [string, ReactNode][] }) {
  return (
    <dl className="case-facts">
      {items.map(([k, v]) => (
        <div key={k} style={{ display: 'contents' }}>
          <dt>{k}</dt>
          <dd>{v}</dd>
        </div>
      ))}
    </dl>
  )
}

export function A({ href, children }: { href: string; children: ReactNode }) {
  const external = /^https?:/.test(href)
  return (
    <a
      className="case-link"
      href={href}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
    >
      {children}
    </a>
  )
}

/** A paragraph with a short handwritten remark under it, like a note in the margin. */
export function Note({ children, note }: { children: ReactNode; note: string }) {
  return (
    <div className="case-note">
      <p>{children}</p>
      <div className="case-note-mark" aria-label={`Note: ${note}`}>
        <svg width="26" height="22" viewBox="0 0 26 22" fill="none" aria-hidden="true">
          <path
            d="M24 18.5C17.5 19.2 9.8 16.4 5.6 9.4M5.6 9.4C5 12 4.9 13.6 5.2 15.2M5.6 9.4C7.6 10.2 9.2 10.6 11 10.6"
            stroke="currentColor"
            strokeWidth="1.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <span>{note}</span>
      </div>
    </div>
  )
}

export function Ref({ n }: { n: number }) {
  return (
    <sup>
      <a href={`#fn-${n}`} id={`fnref-${n}`} aria-describedby="footnotes-label">
        {n}
      </a>
    </sup>
  )
}

export function Footnotes({ items }: { items: ReactNode[] }) {
  return (
    <section className="case-footnotes" aria-labelledby="footnotes-label">
      <h3 id="footnotes-label">Footnotes</h3>
      <ol>
        {items.map((item, i) => (
          <li key={i} id={`fn-${i + 1}`}>
            {item}
            <a href={`#fnref-${i + 1}`} aria-label="Back to the text">
              ↩
            </a>
          </li>
        ))}
      </ol>
    </section>
  )
}

/** A quiet panel of colour chips with their names and values. */
export function Swatches({ items }: { items: { name: string; hex: string; ink?: string }[] }) {
  return (
    <div className="case-swatches">
      {items.map((s) => (
        <div key={s.hex + s.name} className="case-swatch" style={{ background: s.hex, color: s.ink || '#111' }}>
          <span>{s.name}</span>
          <span>{s.hex.toUpperCase()}</span>
        </div>
      ))}
    </div>
  )
}

export function Figure({
  children,
  caption,
  wide,
}: {
  children: ReactNode
  caption?: ReactNode
  wide?: boolean
}) {
  return (
    <figure className={`case-figure${wide ? ' case-wide' : ''}`}>
      {children}
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  )
}
