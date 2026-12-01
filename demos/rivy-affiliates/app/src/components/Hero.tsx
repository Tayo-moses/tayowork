import { ArrowUp, BankNote } from '../icons'
import { goToJoin } from '../lib'
import { Photo, Pill, img } from '../ui'

export function Hero() {
  return (
    <section className="hero">
      <div className="wrap hero-top">
        <h1 className="hero-title">
          <span className="sr-only">Earn by connecting people to clean energy?</span>
          {/* Desktop breaks after "People"; the phone design breaks before it */}
          <span className="hero-line" aria-hidden>
            <span>Earn by connecting</span>
            <Photo className="hero-pic hero-pic-1" src={img('hero-family.webp')} width={296} height={149} loading="eager" />
            <span className="d-only">People</span>
          </span>
          <span className="hero-line" aria-hidden>
            <span>
              <span className="m-only">People </span>to clean
            </span>
            <Photo className="hero-pic hero-pic-2" src={img('hero-lamp.webp')} width={315} height={149} loading="eager" />
            <span>Energy?</span>
          </span>
        </h1>
        <p className="hero-sub">Know someone looking for solar financing or clean-energy solutions? Refer them to Rivy and earn rewards when they convert.</p>
        <Pill tone="green" className="hero-cta" onClick={goToJoin}>
          Become a Rivy affiliate
        </Pill>
      </div>

      <div className="wrap hero-cards">
        <figure className="hcard hcard-left">
          <Photo className="hcard-photo" src={img('card-payout.webp')} width={810} height={1068} loading="eager" />
          <figcaption className="glass">
            <span className="glass-label">Recent transaction</span>
            <span className="glass-label glass-gap">Payout</span>
            <span className="glass-amount">₦1,600,000</span>
          </figcaption>
        </figure>

        <span className="hero-note" aria-hidden>
          <BankNote />
        </span>

        <figure className="hcard hcard-right">
          <Photo className="hcard-photo hcard-solar" src={img('card-solar.webp')} width={1694} height={1068} loading="eager" />
          <figcaption className="hcard-caption">Help more people access reliable power</figcaption>
          <span className="ref-chip">
            <span className="ref-disc">
              <ArrowUp strokeWidth={1.1} />
            </span>
            <span className="ref-text">
              <span className="ref-label">Recent referral</span>
              <span className="ref-amount">₦15,600,000</span>
            </span>
          </span>
        </figure>
      </div>
    </section>
  )
}
