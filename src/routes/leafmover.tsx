import { createFileRoute } from '@tanstack/react-router'
import { A, CaseLayout, Facts, Figure, Footnotes, Note, Ref, Swatches, caseFontLinks } from '../components/case/Case'
import { LiveDemo } from '../components/case/LiveDemo'

export const Route = createFileRoute('/leafmover')({
  head: () => ({
    meta: [
      { title: 'Leafmover — Tayo Adebayo' },
      {
        name: 'description',
        content:
          'Leafmover is where people sell what they make and what they know. Try the merchant dashboard, on phone and desktop.',
      },
    ],
    links: caseFontLinks,
  }),
  component: LeafmoverCase,
})

const jumps = [
  { label: 'Home', path: '' },
  { label: 'Website', path: 'Template_Selection' },
  { label: 'Team', path: 'settings?tab=Team' },
]

function LeafmoverCase() {
  return (
    <CaseLayout title="Leafmover" date="1 December, 2026">
      <p>
        Leafmover is where people sell what they make and what they know. Physical products, downloads,
        appointments, courses, events and paid communities all live in one shop, and the money from all of
        them lands in one place. I founded it, and I design it.
      </p>

      <Facts
        items={[
          ['Role', 'Founder, product design'],
          ['Platform', 'Web, on phone and desktop'],
          ['Site', <A href="https://leafmover.com">leafmover.com</A>],
        ]}
      />

      <Figure
        wide
        caption={
          <>
            The merchant dashboard. It's the real front end, running on sample data in your browser, so click
            anything.
            <Ref n={1} />
          </>
        }
      >
        <LiveDemo base="/leafmover/app/" domain="app.leafmover.com" title="Leafmover merchant dashboard" jumps={jumps} />
      </Figure>

      <p>
        Most of the people I had in mind already sell. They take orders in WhatsApp chats, keep an account
        number in their Instagram bio, and track it all in a notebook, if they track it at all. The selling is
        rarely the hard part. What wears them down is everything around it: confirming a payment, sending the
        file, reminding someone about Thursday's appointment, working out what came in this month.
      </p>
      <p>
        Leafmover takes that part on, without asking anyone to turn into a different kind of business first.
      </p>

      <h2>Built for the phone</h2>
      <p>
        Most of the people Leafmover is for run their business from a phone, in between everything else, so the
        phone layout isn't a squeezed version of the desktop one.
      </p>
      <p>
        On a phone, every dropdown and pop-up opens as a bottom sheet: full width, rounded at the top, with a
        handle. Stat tiles stack one per row instead of shrinking. Tables turn into lists with a line under
        every row. The copy button moves under the shop link instead of crowding it.
      </p>

      <Figure caption="The same dashboard on a phone. Try the date range at the top.">
        <LiveDemo
          base="/leafmover/app/"
          domain="app.leafmover.com"
          title="Leafmover merchant dashboard on a phone"
          views={['phone']}
          defaultView="phone"
        />
      </Figure>

      <p>
        None of these are big ideas on their own. Together they're the difference between an app you can use
        on the bus and one you put off until you're at a laptop.
      </p>

      <h2>A website in a few choices</h2>
      <p>
        Every shop gets a website. It starts from one of three looks, each named for the kind of business it
        suits: Warm for food, fashion and lifestyle, Bold for creators, coaches and tech, and Soft for beauty,
        hair and wellness.
      </p>
      <Note note="it's 2 in the demo">
        After that, the editor has four tabs: Look, Details, Links and Pages. Colour comes down to three
        choices, a main colour, a background and a highlight, and the preview beside it switches between
        desktop and phone.
      </Note>

      <h2>Help without the money</h2>
      <p>
        A shop that grows needs help, and the person helping doesn't always need to see the takings. Under
        Settings, the owner invites someone with a link and picks what they can open: products (all of them,
        or only some), customers, finance, analytics, the website and business details. Payout details and the
        team itself stay with the owner.
      </p>
      <Note note="3 in the demo">
        The rule I cared about most is easy to say and fiddly to build. Without Finance, a member sees no money
        anywhere: no revenue, no earnings, no customer spend, no payout notifications. Prices and single order
        amounts stay, because you can't help run a shop without them.
      </Note>

      <h2>One system underneath</h2>
      <p>
        Every area of the dashboard is built from the same parts and tokens: colour, type, spacing, corners,
        table rows, sheets. The brand is two colours, used flat, with no shadows.
      </p>
      <Figure caption="The two brand colours, and the page and line greys that do most of the work.">
        <Swatches
          items={[
            { name: 'Lime', hex: '#E2FB5E' },
            { name: 'Black', hex: '#070800', ink: '#E2FB5E' },
            { name: 'Page', hex: '#FAFAFA' },
            { name: 'Line', hex: '#F0F0F0' },
          ]}
        />
      </Figure>
      <p>
        Each screen was checked against the Figma file line by line, phone frames included, until the two
        matched. Where Figma had no frame, the screen was designed from the same system rather than improvised.
      </p>

      <h2>For now</h2>
      <p>
        The demo runs on sample data, so a few things stop short. Payments and emails don't go anywhere, and
        the assistant is switched off. Everything else is the code merchants use.
      </p>
      <p>
        If you'd like to try it with your own shop, it's at <A href="https://leafmover.com">leafmover.com</A>.
      </p>

      <Footnotes
        items={[
          <>
            Ada's Studio, its products, orders and customers are sample data made for this page. Nothing you do
            here reaches Leafmover, and a reload starts it fresh.
          </>,
        ]}
      />
    </CaseLayout>
  )
}
