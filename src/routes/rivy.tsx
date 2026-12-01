import { createFileRoute } from '@tanstack/react-router'
import { A, CaseLayout, Facts, Figure, Footnotes, Note, Ref, Swatches, caseFontLinks } from '../components/case/Case'
import { LiveDemo } from '../components/case/LiveDemo'
import { RivyEffects, RivyLogoBuild, RivyMotionBehaviours, RivyPattern } from '../components/case/RivyBrand'

export const Route = createFileRoute('/rivy')({
  head: () => ({
    meta: [
      { title: 'Rivy — Tayo Adebayo' },
      {
        name: 'description',
        content:
          'Rivy helps people in Nigeria pay for clean energy over time. Try the app’s loan application and the affiliates page, and see the brand in motion.',
      },
    ],
    links: caseFontLinks,
  }),
  component: RivyCase,
})

// Paths inside the demos, relative to their base
const appJumps = [
  { label: 'Log in', path: 'login' },
  { label: 'Home', path: 'home' },
  { label: 'Apply', path: 'loan/quote' },
  { label: 'Repayment plan', path: 'loan/plan' },
]

const siteJumps = [
  { label: 'Top', path: '' },
  { label: 'How it works', path: '?section=how-it-works' },
  { label: 'Earning', path: '?section=earning' },
  { label: 'Join', path: '?section=join' },
]

function RivyCase() {
  return (
    <CaseLayout title="Rivy" date="1 December, 2026">
      <p>
        Rivy helps households and businesses in Nigeria pay for clean energy over time: solar for homes and
        shops, electric vehicles, and the equipment behind them. I lead product design at Rivy, and this page
        shows three pieces of that work: the app, a page of the website, and the brand.
      </p>

      <Facts
        items={[
          ['Role', 'Lead product designer, Rivy'],
          ['Work', 'Mobile app, website, brand'],
          ['Site', <A href="https://rivy.co">rivy.co</A>],
        ]}
      />

      <p>
        Most of the people Rivy serves already want reliable power. They're tired of generators and tired of
        paying twice for electricity that still doesn't show up. What they don't have is the money upfront.
      </p>
      <p>
        That makes clean energy a cash flow problem, and cash flow problems are financing problems. Financing
        problems, it turns out, are mostly design problems: how someone applies, how long they wait, how much
        they have to prove, and how clearly they understand what they're agreeing to.
      </p>

      <h2>The app</h2>
      <p>
        The Rivy app is where people apply for financing and then live with it: repayments, offers, and the
        state of each application.
      </p>

      <Figure
        wide
        caption={
          <>
            The Rivy app, rebuilt from the design so you can click through it. Any details work, and nothing
            you enter leaves your browser.
            <Ref n={1} />
          </>
        }
      >
        <LiveDemo
          base="/rivy/app/"
          domain="Rivy"
          title="Rivy app"
          jumps={appJumps}
          defaultView="phone"
          views={['phone']}
        />
      </Figure>

      <p>
        Returning customers sign in with a fingerprint. A phone number works too, for a new phone or for
        anyone who'd rather type.
      </p>

      <p>
        Applying for asset financing takes four short steps. The first asks what you're buying and what it costs, and for the
        quote from your vendor. A small checklist says what a good quote shows, and anyone without one can
        buy the equipment from Rivy instead.
      </p>
      <Note note="4 in the demo">
        The repayment plan has two controls: how much to pay upfront and how long to repay over. The numbers
        update as you go, labelled plainly as an estimate, not an offer.
      </Note>
      <p>
        Then a bank statement, connected through Mono or uploaded as a PDF, a quick check of the address, and a review of everything
        before it's sent. After that, the app shows where the application is, step by step, so nobody has to
        call to find out.
      </p>

      <h2>The website</h2>
      <p>
        Rivy grows through people who already know someone who needs power: installers, vendors and happy
        customers. The affiliates page asks them to refer people and earn when those people convert.
      </p>

      <Figure wide caption="The affiliates page from the rivy.co redesign. Switch between phone and desktop.">
        <LiveDemo base="/rivy/affiliates/" domain="rivy.co/affiliates" title="Rivy affiliates page" jumps={siteJumps} />
      </Figure>

      <p>
        The headline sets small photos into the sentence itself, people and a lit room, so the page says what
        clean energy looks like before it says anything about commission. Further down, three steps explain
        the whole programme, and the rest of the page shows what an affiliate gets and what they'd be selling.
      </p>
      <Note note="4 in the demo">
        Near the end, joining is a swipe instead of a button: drag the knob across the "Join the network" card.
        In the demo it stops at a note saying nothing was sent.
      </Note>

      <h2>The brand, in motion</h2>
      <p>
        Rivy's logo is three rounded planes, each a copy of the last, scaled up. The guide calls the idea
        "access at scale": the overlapping planes leave an open space in the middle, like a doorway.
      </p>

      <Figure wide caption="The icon builds the way the guide describes it, one plane at a time.">
        <RivyLogoBuild />
      </Figure>

      <p>
        The motion guide grows from the same idea. Rivy moves the way energy does, in four behaviours: Glow, a
        bright spark; Swirl, things flowing where they're needed; Ripple, one action spreading; and Rivulet,
        a steady flow that keeps going.
      </p>

      <Figure wide caption="The four behaviours from the motion guide.">
        <RivyMotionBehaviours />
      </Figure>

      <p>
        Two effects sit on top. Glint is a sweep of light across an image or a line of type, like the sun off
        a solar panel. Wave is a staggered echo that moves through type like air.
      </p>

      <Figure wide caption="Glint and Wave. Hover over the type to set off a glint.">
        <RivyEffects />
      </Figure>

      <p>
        The brand pattern comes from the logo too: planes turning around a bright centre. The guide asks for it
        faded or sliced, rarely whole.
      </p>

      <Figure wide caption="The pattern, turning slowly.">
        <RivyPattern />
      </Figure>

      <Figure caption="Light Green leads, on Midnight Green and Mint, with four brighter colours for accents.">
        <Swatches
          items={[
            { name: 'Light Green', hex: '#13D9A9' },
            { name: 'Midnight Green', hex: '#0E2316', ink: '#13D9A9' },
            { name: 'Mint', hex: '#F4FFF1' },
            { name: 'Breeze', hex: '#5CD1F4' },
            { name: 'Sunrise', hex: '#FBC56F' },
            { name: 'Sunset', hex: '#FF7646' },
          ]}
        />
      </Figure>

      <h2>For now</h2>
      <p>
        Both demos are rebuilt from the designs, so they're front ends only. Signing in, uploads and bank
        checks are simulated, and nothing you type leaves your browser. Energystack, Rivy's shop for solar,
        has <A href="/energystack">its own page</A>.
      </p>

      <Footnotes
        items={[
          <>
            The app and the affiliates page were built from the Figma designs, not from Rivy's production code.
            Names and amounts are samples, the interest in the app's estimate uses a made-up rate rather than
            Rivy's, and a reload starts each demo fresh.
          </>,
        ]}
      />
    </CaseLayout>
  )
}
