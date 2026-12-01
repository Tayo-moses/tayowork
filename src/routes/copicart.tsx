import { createFileRoute } from '@tanstack/react-router'
import { A, CaseLayout, Facts, Figure, Footnotes, Note, Ref, Swatches, caseFontLinks } from '../components/case/Case'
import { LiveDemo } from '../components/case/LiveDemo'

export const Route = createFileRoute('/copicart')({
  head: () => ({
    meta: [
      { title: 'Copicart — Tayo Adebayo' },
      {
        name: 'description',
        content:
          "Copicart is Nigeria's personal shopper. Try the storefront customers shop on and the app shops use to run their orders.",
      },
    ],
    links: caseFontLinks,
  }),
  component: CopicartCase,
})

const storeJumps = [
  { label: 'Home', path: '' },
  { label: 'Shop', path: 'shop' },
  { label: 'Deals', path: 'deals' },
  { label: 'Cart', path: 'cart' },
]

const businessJumps = [
  { label: 'Dashboard', path: '' },
  { label: 'Orders', path: 'orders' },
]

function CopicartCase() {
  return (
    <CaseLayout title="Copicart" date="1 December, 2026">
      <p>
        Copicart calls itself Nigeria's personal shopper. Customers buy from real shops in one place, and a
        Copicart Pilot brings the order to their door. I designed the storefront customers shop on, and Copicart
        Business, the app shops use to take those orders.
      </p>

      <Facts
        items={[
          ['Role', 'Product design'],
          ['Platform', 'Web, on phone and desktop'],
          ['Site', <A href="https://copicart.com">copicart.com</A>],
        ]}
      />

      <Figure
        wide
        caption={
          <>
            The storefront, with a snapshot of the real catalogue. Checkout stops before payment, so nothing is
            charged and nothing is ordered.
            <Ref n={1} />
          </>
        }
      >
        <LiveDemo base="/copicart/store/" domain="copicart.com" title="Copicart storefront" jumps={storeJumps} />
      </Figure>

      <h2>A marketplace that acts like a person</h2>
      <p>
        Behind the storefront, Copicart is a marketplace. Shops list what's on their shelves, customers order
        from them, and Pilots deliver. That part is ordinary. What we want it to feel like is someone who knows
        your home.
      </p>
      <p>
        The idea we're building toward goes like this. Copicart learns what your household buys and how often.
        When something is about to run out, it reminds you, finds the nearest shop that has it, and charges your
        saved card once you say yes. Nothing is charged without your go-ahead. A Pilot picks it up and brings it
        over.
      </p>
      <p>
        Parts of that are still being built,
        <Ref n={2} /> so the storefront you can try today is the groundwork: finding things, trusting the shop,
        and knowing when it will arrive.
      </p>

      <h2>Finding things</h2>
      <p>
        Most people arrive knowing roughly what they want, so the home page gets to the point: the day's offers
        at the top, then categories, then the best deals and everyday essentials. The Shop menu opens every category at once, and
        today's deals have a page of their own.
      </p>
      <Note note="2 and 3 in the demo">
        Adding something turns its button into a quantity stepper right on the card, so you can keep browsing
        instead of being sent to the cart.
      </Note>

      <h2>Checking out</h2>
      <p>
        Checkout is one page. It asks where to bring the order, how you'd like to pay, and whether there's
        anything the Pilot should know. Before you pay, delivery shows up as a time and a fee, worked out from
        how far the shop is from you.
      </p>
      <Note note="the demo stops before payment">
        Add something to the cart and go all the way through. You'll land on the order page, and nothing is
        charged.
      </Note>

      <h2>The other side of the counter</h2>
      <p>
        An order is only as quick as the shop that accepts it. Copicart Business is where shops see new orders,
        accept them with a preparation time, decline them with a reason, and mark them ready for the Pilot.
      </p>

      <Figure wide caption="Copicart Business, signed in to a demo shop. Open a new order, accept it, then mark it ready.">
        <LiveDemo
          base="/copicart/business/"
          domain="business.copicart.com"
          title="Copicart Business"
          jumps={businessJumps}
          start="orders"
        />
      </Figure>

      <p>
        The preparation time matters more than it looks. It tells Copicart when the order will be packed, so a
        Pilot can arrive around then instead of waiting at the counter. Once the shop marks it ready, the order
        shows a pickup code and the Pilot who's coming to collect it.
      </p>

      <h2>Flat, cool and friendly</h2>
      <p>
        The look is flat on purpose: solid colours, no gradients, no glows, no shadows on cards. Purple carries
        the brand. Selected tabs and chips use a soft purple fill, so the main button stays the only loud thing
        on a screen.
      </p>
      <Figure caption="Brand purple for buttons, the deepest plum for dark bands, with orchid and lime as accents.">
        <Swatches
          items={[
            { name: 'Purple', hex: '#5D16A6', ink: '#fff' },
            { name: 'Plum', hex: '#1E0735', ink: '#E7B7FF' },
            { name: 'Orchid', hex: '#E7B7FF' },
            { name: 'Lime', hex: '#D4F02E' },
          ]}
        />
      </Figure>
      <p>
        The browser's own dropdowns and date pickers are replaced with ours. On a phone they open as bottom
        sheets, and long lists get a search box.
      </p>

      <h2>For now</h2>
      <p>
        The storefront demo uses a snapshot of the catalogue, so prices and stock may have moved since. Signing in
        works with any details, and checkout ends on the order page without charging anything. The Business demo
        runs on a sample shop.
      </p>
      <p>
        The real thing is at <A href="https://copicart.com">copicart.com</A>.
      </p>

      <Footnotes
        items={[
          <>
            Products and prices come from copicart.com. Your cart, orders and sign-in stay in your browser, and a
            reload starts the demo fresh.
          </>,
          <>Reminders, restocking and go-ahead payments are still in progress, and aren't in this demo.</>,
        ]}
      />
    </CaseLayout>
  )
}
