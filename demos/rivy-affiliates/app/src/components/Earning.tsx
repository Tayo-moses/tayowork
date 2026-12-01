import { EarningsChart, Folder } from '../art'
import { useDesktop, useInView } from '../lib'
import { AmountChip, Photo, img } from '../ui'

export function Earning() {
  const desktop = useDesktop()
  const [chartRef, drawn] = useInView<HTMLDivElement>(0.45)
  return (
    <section id="earning" className="earn" aria-labelledby="earn-title">
      <div className="wrap">
        <h2 id="earn-title" className="sec-title earn-title">
          Everything you need <br className="d-only" />
          to start earning
        </h2>
        <div className="earn-grid">
          <article className="ecard ecard-hub">
            <div className="widget" ref={chartRef}>
              <div className="widget-head">
                <p className="widget-title">Monitoring your earnings</p>
                <AmountChip tone="dark" amount="₦1,600,000" />
              </div>
              <div className="widget-chart">
                <EarningsChart phone={!desktop} drawn={drawn} />
              </div>
            </div>
            <div className="ecard-text">
              <h3>Your referral hub</h3>
              <p>See your referral activity, monitor progress, and stay on top of your commissions from your personal dashboard.</p>
            </div>
          </article>

          <article className="ecard ecard-res">
            <div className="res-art">
              <Folder className="folder" />
            </div>
            <div className="ecard-text">
              <h3>Resources that help you sell</h3>
              <p>Access practical guides, product information, and useful tips to help you make better referrals.</p>
            </div>
          </article>

          <article className="ecard ecard-pay">
            <div className="pay-frame">
              <Photo className="pay-photo" src={img('payouts.webp')} width={1042} height={746} />
            </div>
            <AmountChip tone="light" amount="₦1,600,000" className="pay-chip" />
            <div className="ecard-text">
              <h3>Simple, reliable payouts</h3>
              <p>Track what you’ve earned and receive your commission through your preferred payout method.</p>
            </div>
          </article>
        </div>
      </div>
    </section>
  )
}
