import { Apple, ArrowRightLine, GooglePlay, Logo, MailMark, People, SOCIALS, SocialIcon } from '../icons'
import { useToast } from '../lib'
import { Photo, img } from '../ui'

const PRODUCTS = ['Asset Financing', 'Clean Energy Appliances', 'Inventory Financing', 'Microgrid Financing']
const COMPANY = ['About Us', 'Careers', 'Testimonials', 'Blog', 'Solar Calculator']

export function Footer() {
  const { notInDemo } = useToast()
  return (
    <footer className="foot">
      <div className="foot-wrap">
        <div id="team" className="team">
          <Photo
            className="team-photo"
            src={img('team.webp')}
            width={2000}
            height={738}
            sources={[{ media: '(max-width: 1023px)', srcSet: img('team-phone.webp') }]}
          />
          <button type="button" className="team-card" onClick={() => notInDemo('Careers')}>
            <span className="team-small">Join our</span>
            <span className="team-big">team</span>
          </button>
          <People className="team-people" />
          <button type="button" className="team-arrow" aria-label="See open roles" onClick={() => notInDemo('Careers')}>
            <ArrowRightLine />
          </button>
        </div>

        <div className="foot-main">
          <div id="contact" className="foot-contact">
            <div>
              <p className="fc-label">Address:</p>
              <p className="fc-value">174B Corporation Drive, Dolphin Estate, Ikoyi</p>
            </div>
            <div>
              <p className="fc-label">Customer Support</p>
              <p className="fc-value">+234 201 889 1860</p>
            </div>
          </div>
          <div className="foot-apps">
            <button type="button" className="app-btn app-google" onClick={() => notInDemo('The Google Play listing')}>
              <GooglePlay className="app-icon" />
              Get on Google play
            </button>
            <button type="button" className="app-btn app-apple" onClick={() => notInDemo('The App Store listing')}>
              <Apple className="app-icon" />
              Get on App Store
            </button>
          </div>
          <nav className="foot-links" aria-label="Footer">
            {[
              { title: 'Products', items: PRODUCTS },
              { title: 'Company', items: COMPANY },
            ].map((g) => (
              <div key={g.title} className="fl-group">
                <p className="fl-title">{g.title}</p>
                <ul>
                  {g.items.map((it) => (
                    <li key={it}>
                      <button type="button" onClick={() => notInDemo(it)}>
                        {it}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="foot-bar">
          <div className="fb-brand">
            <Logo mark="#ffffff" className="fb-logo" />
            <span className="fb-rule" aria-hidden />
            <p className="fb-mail">
              <MailMark className="fb-mail-icon" />
              help@rivy.co
            </p>
          </div>
          <ul className="fb-social">
            {SOCIALS.map((s) => (
              <li key={s.name} style={{ ['--mo' as string]: s.mobileOrder }}>
                <button type="button" aria-label={`Rivy on ${s.name}`} onClick={() => notInDemo(`Rivy’s ${s.name} page`)}>
                  <SocialIcon box={s.box} d={s.d} />
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="foot-legal">
          <p>© 2025 Rivy. All rights reserved</p>
          <p className="fl-policies">
            <button type="button" onClick={() => notInDemo('The privacy policy')}>
              Privacy Policy
            </button>
            <span className="fl-dot" aria-hidden />
            <button type="button" onClick={() => notInDemo('The terms of use')}>
              Terms of Use
            </button>
          </p>
        </div>
      </div>
    </footer>
  )
}
