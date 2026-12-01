import { createFileRoute } from '@tanstack/react-router'
import { A, CaseLayout, Facts, Figure, Footnotes, Note, Ref, caseFontLinks } from '../components/case/Case'
import { LiveDemo } from '../components/case/LiveDemo'

export const Route = createFileRoute('/energystack')({
  head: () => ({
    meta: [
      { title: 'Energystack — Tayo Adebayo' },
      {
        name: 'description',
        content:
          "Energystack is Rivy's shop for solar, where you can pay part now and the rest monthly. Try the storefront, on phone and desktop.",
      },
    ],
    links: caseFontLinks,
  }),
  component: EnergystackCase,
})

// Paths inside the demo, relative to /energystack/app/
const jumps = [
  { label: 'Home', path: '' },
  { label: 'Solar bundles', path: 'solar-bundles' },
  { label: 'A bundle', path: 'product/4kva-hybrid-solar-bundle' },
  { label: 'Apply', path: 'apply/delivery' },
]

function EnergystackCase() {
  return (
    <CaseLayout title="Energystack" date="1 December, 2026">
      <p>
        Energystack is Rivy's shop for solar: bundles, inverters, batteries and panels, with the option to pay
        part now and the rest monthly. I lead product design at Rivy, and this is the storefront we designed for it.
      </p>

      <Facts
        items={[
          ['Role', 'Lead product designer, Rivy'],
          ['Platform', 'Web, on phone and desktop'],
          ['Site', <A href="https://energystack.rivy.co">energystack.rivy.co</A>],
        ]}
      />

      <Figure
        wide
        caption={
          <>
            The storefront, rebuilt from the design so you can click through it. The products and prices are the
            ones in the design.
            <Ref n={1} />
          </>
        }
      >
        <LiveDemo base="/energystack/app/" domain="energystack.rivy.co" title="Energystack storefront" jumps={jumps} />
      </Figure>

      <p>
        Most people shopping for solar in Nigeria aren't comparing panels. They're tired of NEPA and of buying
        fuel, and they want to know two things: will this run my house, and can I afford it?
      </p>
      <p>The storefront tries to answer both on every product, before anything technical.</p>

      <h2>Will it run my house?</h2>
      <p>
        Under a bundle's name, a small card says what it powers in plain terms: a 2–3 bedroom home, with a
        fridge, a TV, three fans, eight bulbs and Wi-Fi, for about eight hours at night without NEPA.
      </p>
      <Note note="it's 3 in the demo">
        The inverter size, the battery chemistry and the panel wattage are all still there, further down the
        page, for the people who want them. They just don't come first.
      </Note>

      <h2>Can I afford it?</h2>
      <p>
        Next to it sits the monthly payment panel. You pick how much to pay upfront and how many months to spread
        the rest over, and the down payment and the monthly amount change as you go. Three short lines sit under
        it: no collateral, a decision in 24 hours, and the full repayment breakdown before you apply.
      </p>
      <p>Paying in full is right below, for anyone who'd rather not borrow.</p>

      <h2>Applying, step by step</h2>
      <p>
        A credit application can easily feel like an interrogation. This one is four short steps, delivery
        details, your plan, verification and consent, with a tracker down the side and a "Progress saved" badge,
        so leaving halfway doesn't mean starting again.
      </p>
      <Note note="4 in the demo, then keep going">
        The plan step brings back the choice from the product page as two sliders, from 10% to 80% upfront and
        from 3 to 18 months, and labels the result plainly: your estimate, not an offer. Nothing is charged until
        you accept one.
      </Note>
      <p>
        Verification gives three ways to share a bank statement: connect the account, upload a PDF, or use the
        express option, where you pick your bank and the statement is requested for you. If your bank isn't on
        the supported list, the screen says so straight away.
      </p>

      <h2>For now</h2>
      <p>
        The demo is rebuilt from the design, so it's a front end only. Verification is simulated, and nothing you
        type leaves your browser.
      </p>
      <p>
        The live shop is at <A href="https://energystack.rivy.co">energystack.rivy.co</A>.
      </p>

      <Footnotes
        items={[
          <>
            This demo was built from the Figma design for this page, not from Rivy's production code. Nothing you
            enter is sent anywhere, and a reload starts it fresh.
          </>,
        ]}
      />
    </CaseLayout>
  )
}
