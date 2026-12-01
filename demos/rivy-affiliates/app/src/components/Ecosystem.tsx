import ev from '../assets/eco-ev.svg'
import turbines from '../assets/eco-turbines.svg'
import { Conveyor } from '../art'

export function Ecosystem() {
  return (
    <section id="ecosystem" className="eco" aria-labelledby="eco-title">
      <div className="wrap">
        <h2 id="eco-title" className="sec-title">
          Rivy’s entire ecosystem
        </h2>
        <div className="eco-grid">
          <article className="eco-card eco-solar">
            <h3>Solar Finance</h3>
            <p>
              Access financing to transition to <br className="d-only" />
              solar for your homes and businesses
            </p>
            <Conveyor className="eco-art" />
          </article>
          <article className="eco-card eco-ev">
            <h3>EV Finance</h3>
            <p>You shouldn’t have to break the bank to finance your electric vehicle.</p>
            <img className="eco-art" src={ev} alt="" width={354} height={282} />
          </article>
          <article className="eco-card eco-stack">
            <h3>Energystack</h3>
            <p>Buy high-quality and authentic solar equipment for your home, business or energy projects.</p>
            <img className="eco-art" src={turbines} alt="" width={348} height={257} />
          </article>
        </div>
      </div>
    </section>
  )
}
