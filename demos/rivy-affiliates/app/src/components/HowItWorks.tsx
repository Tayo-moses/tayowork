import pattern from '../assets/pattern.svg'
import { goToJoin } from '../lib'
import { Pill } from '../ui'

const STEPS = ['Sign up to become a Rivy referral partner.', 'Send your referral link to people.', 'Get paid on qualified referrals.']

export function HowItWorks() {
  return (
    <section id="how-it-works" className="hiw" aria-labelledby="hiw-title">
      <img className="hiw-pattern" src={pattern} alt="" aria-hidden />
      <div className="wrap hiw-inner">
        <p className="eyebrow">How it works</p>
        <h2 id="hiw-title" className="hiw-title">
          At Rivy, our mission is to make <span className="tint-green">reliable</span> <span className="tint-sun">energy accessible to everyone.</span>
        </h2>

        <div className="hiw-head">
          <h3 className="hiw-sub">Start earning today</h3>
          <Pill tone="white" onClick={goToJoin}>
            Become a Rivy affiliate
          </Pill>
        </div>

        <ol className="steps">
          {STEPS.map((s, i) => (
            <li key={s} className="step">
              <span className="step-num" aria-hidden>
                {String(i + 1).padStart(2, '0')}
              </span>
              <p className="step-text">{s}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
