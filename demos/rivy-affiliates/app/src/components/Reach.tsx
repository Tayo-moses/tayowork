import disbursement from '../assets/stat-disbursement.svg'
import loans from '../assets/stat-loans.svg'
import users from '../assets/stat-users.svg'
import emissions from '../assets/stat-emissions.svg'
import { useCountUp, useInView } from '../lib'

type Stat = { key: string; to: number; format: (n: number) => string; label: string; art: string; w: number; h: number }
const nf = new Intl.NumberFormat('en-NG')
// Rivy's own figures from the design, kept as written
const STATS: Stat[] = [
  { key: 'a', to: 35, format: (n) => `₦${n}B`, label: 'in disbursement', art: disbursement, w: 267, h: 104 },
  { key: 'b', to: 36, format: (n) => `${n}k`, label: 'loans approved', art: loans, w: 267, h: 101 },
  { key: 'c', to: 5000, format: (n) => nf.format(n), label: 'users on the platform', art: users, w: 268, h: 82 },
  { key: 'd', to: 2900, format: (n) => `${nf.format(n)}+`, label: 'CO₂ emissions saved', art: emissions, w: 185, h: 125 },
]

function StatCard({ s, i, run }: { s: Stat; i: number; run: boolean }) {
  const n = useCountUp(s.to, run, i * 140)
  return (
    <li className={`stat stat-${s.key}`}>
      <p className="stat-num">
        <span className="sr-only">{s.format(s.to)}</span>
        <span aria-hidden>{s.format(n)}</span>
      </p>
      <p className="stat-label">{s.label}</p>
      <img className="stat-art" src={s.art} alt="" width={s.w} height={s.h} />
    </li>
  )
}

export function Reach() {
  const [ref, seen] = useInView<HTMLUListElement>(0.25)
  return (
    <section id="reach" className="reach" aria-labelledby="reach-title">
      <div className="wrap">
        <h2 id="reach-title" className="sec-title reach-title">
          Rivy’s reach gives you confidence to sell.
        </h2>
        <ul className="stats" ref={ref}>
          {STATS.map((s, i) => (
            <StatCard key={s.key} s={s} i={i} run={seen} />
          ))}
        </ul>
      </div>
    </section>
  )
}
