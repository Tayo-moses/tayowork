import { createFileRoute, Link } from '@tanstack/react-router'

export const Route = createFileRoute('/work/rivy')({
  head: () => ({
    meta: [
      { title: 'Rivy — Tayo Adebayo' },
      {
        name: 'description',
        content:
          'Climate finance infrastructure powering clean energy access in Africa. A product story on designing financing, trust, and systems at Rivy.',
      },
    ],
  }),
  component: RivyCaseStudy,
})

const sections = [
  {
    label: '01',
    title: 'Access Changes Everything',
    paragraphs: [
      'For years, the working assumption in clean energy was that adoption is an awareness problem. Tell people solar works, and they will buy it.',
      "That was never true in the markets we served. People already wanted reliable power. They were tired of generators, tired of blackouts, tired of paying twice for electricity that still didn't show up.",
      "What they didn't have was a way to pay for it.",
      'A solar system that pays for itself in two years is still unaffordable if you need to find the money today. That reframes the whole problem. Clean energy adoption is not primarily a hardware problem, or even an education problem. It is a cash flow problem.',
      'Cash flow problems are financing problems. And financing problems, it turns out, are product design problems. How someone applies. How long they wait. How much they have to prove upfront. How clearly they understand what they are agreeing to. Every one of those is a design decision before it is a financial one.',
    ],
  },
  {
    label: '02',
    title: 'Designing For Trust',
    paragraphs: [
      "Nobody applies for financing casually. Before someone shares their income, their ID, their bank details, they need to believe two things: that the company is real, and that the offer is honest.",
      'That belief has to be earned before the first form field. If a customer hesitates on question three of an application, the problem is rarely question three. It is usually everything before it that failed to build enough confidence to get there.',
      'So a lot of the work was not about the financing product itself. It was about reducing the number of moments where someone could reasonably think, wait, is this legitimate?',
      'Clear terms instead of fine print. Showing people exactly what they would pay, and when, before asking them to commit. Designing the moments where uncertainty runs highest — income verification, credit checks, deposit amounts — with more care than the moments that already felt easy.',
      'Trust is not a feeling you sprinkle on at the end. It is a structural property of how a product is built.',
    ],
  },
  {
    label: '03',
    title: 'The Journey Beyond Approval',
    paragraphs: [
      'Most financing companies optimize for one moment: approval. Get the applicant across that line, and the job is considered done.',
      'We did not see it that way. Approval is the middle of the story, not the end.',
      "A customer's relationship with Rivy starts before they have heard of financing — comparing solar options, price-checking with local vendors. It continues long after approval, through months or years of repayment, service, and the actual experience of living with the power they now have.",
      'Design only for approval, and you optimize for a moment that means nothing on its own. A loan that gets approved but never repaid comfortably, never followed by a good ongoing experience, is not a success. It is a support ticket waiting to happen.',
      'So we designed the whole arc — discovery, application, approval, repayment, and the long tail of actually using what you financed. Each stage feeds the next. A confusing repayment experience erodes trust that took months to build during onboarding. A good one reinforces it, and often turns a customer into a referral.',
    ],
  },
  {
    label: '04',
    title: 'Building Systems, Not Screens',
    paragraphs: [
      'None of this lived in a single interface. It lived across a system.',
      'Financing applications had to work for a first-time borrower and a returning one. Credit assessment experiences had to translate underwriting logic into something a customer could actually follow, not a black box that just says yes or no. Onboarding had to set expectations that repayment would later need to honor. Merchant tools had to let sales teams originate applications without a credit background. EnergyStack, our storefront, had to make choosing a solar product feel as ordinary as any other purchase. Repayment experiences had to keep working long after the excitement of a new purchase had faded.',
      'Design each of those in isolation and you end up with five well-crafted screens that quietly disagree with each other. A merchant promises something onboarding does not reflect. Repayment terms read differently from the ones shown at application. Credit language shifts from one touchpoint to the next.',
      'The real work was making all of it feel like one coherent system — one voice, one set of patterns, one shared logic — so that whichever door a customer walked through, the product behind it felt like it was built by the same team, telling the same story.',
    ],
  },
]

const lessons = [
  {
    title: 'People choose confidence over complexity.',
    body: "Nobody wants more options presented at once. They want to feel certain about the one option in front of them.",
  },
  {
    title: 'Trust compounds.',
    body: 'Every interaction either adds to it or spends it. There is no neutral moment in a financing journey.',
  },
  {
    title: 'Good products remove friction before users notice it exists.',
    body: 'The best moments in the flow were the ones customers never mentioned, because nothing went wrong.',
  },
  {
    title: "Access is often a design problem wearing a financial problem's clothes.",
    body: 'Fix the experience, and the financial barrier gets smaller than anyone expected.',
  },
  {
    title: 'Design is most valuable when it helps two sides move forward together.',
    body: 'A business managing risk, and a customer who just wants reliable power. The best solutions here were never about picking one side. They were about finding the version that let both move at the same time.',
  },
]

function Prose({ paragraphs }: { paragraphs: string[] }) {
  return (
    <div style={{ maxWidth: '680px' }}>
      {paragraphs.map((text, i) => (
        <p
          key={i}
          style={{
            fontSize: '17px',
            lineHeight: 1.8,
            color: 'var(--ink)',
            fontWeight: 300,
            margin: i === 0 ? '0 0 20px' : '0 0 20px',
          }}
        >
          {text}
        </p>
      ))}
    </div>
  )
}

function Figure({
  src,
  alt,
  caption,
}: {
  src: string
  alt: string
  caption: string
}) {
  return (
    <figure style={{ margin: '56px 0', maxWidth: '900px' }}>
      <div
        style={{
          border: '1px solid var(--rule)',
          borderRadius: '8px',
          overflow: 'hidden',
          backgroundColor: '#101410',
        }}
      >
        <img
          src={src}
          alt={alt}
          style={{ width: '100%', display: 'block' }}
          loading="lazy"
        />
      </div>
      <figcaption
        style={{
          fontSize: '13px',
          color: 'var(--ink-tertiary)',
          marginTop: '12px',
          lineHeight: 1.5,
          maxWidth: '560px',
        }}
      >
        {caption}
      </figcaption>
    </figure>
  )
}

function Placeholder({ label }: { label: string }) {
  return (
    <div
      style={{
        margin: '40px 0',
        padding: '28px 24px',
        border: '1px dashed var(--rule-dark)',
        borderRadius: '8px',
        fontSize: '13px',
        letterSpacing: '0.02em',
        color: 'var(--ink-tertiary)',
        maxWidth: '900px',
      }}
    >
      {label}
    </div>
  )
}

function SectionHeading({ label, title }: { label: string; title: string }) {
  return (
    <div style={{ marginBottom: '28px' }}>
      <span className="section-label">{label}</span>
      <h2
        style={{
          fontFamily: 'var(--font-display)',
          fontSize: 'clamp(26px, 3vw, 34px)',
          fontWeight: 400,
          letterSpacing: '-0.015em',
          color: 'var(--ink)',
          margin: '10px 0 0',
        }}
      >
        {title}
      </h2>
    </div>
  )
}

function Rule() {
  return (
    <div
      style={{
        maxWidth: '1100px',
        margin: '0 auto',
        padding: '0 40px',
      }}
    >
      <div style={{ height: '1px', backgroundColor: 'var(--rule)' }} />
    </div>
  )
}

function RivyCaseStudy() {
  return (
    <main style={{ backgroundColor: 'var(--bg)', minHeight: '100vh' }}>
      {/* Top nav */}
      <nav
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 50,
          backgroundColor: 'rgba(245, 245, 243, 0.88)',
          backdropFilter: 'blur(12px)',
          borderBottom: '1px solid var(--rule)',
        }}
      >
        <div
          style={{
            maxWidth: '1100px',
            margin: '0 auto',
            padding: '0 40px',
            height: '60px',
            display: 'flex',
            alignItems: 'center',
          }}
        >
          <Link
            to="/"
            className="link-underline"
            style={{
              fontSize: '14px',
              color: 'var(--ink-secondary)',
              textDecoration: 'none',
            }}
          >
            ← Tayo Adebayo
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section
        style={{
          maxWidth: '1100px',
          margin: '0 auto',
          padding: '64px 40px 40px',
        }}
      >
        <span className="section-label animate-in">Climate · Finance</span>
        <h1
          className="animate-in delay-1"
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'clamp(40px, 7vw, 72px)',
            fontWeight: 400,
            lineHeight: 1.05,
            letterSpacing: '-0.02em',
            color: 'var(--ink)',
            margin: '16px 0 20px',
          }}
        >
          Rivy
        </h1>
        <p
          className="animate-in delay-2"
          style={{
            fontSize: 'clamp(18px, 2.2vw, 22px)',
            fontWeight: 300,
            lineHeight: 1.5,
            color: 'var(--ink-secondary)',
            maxWidth: '640px',
            margin: '0 0 40px',
          }}
        >
          Climate finance infrastructure powering clean energy access in
          Africa.
        </p>

        <div
          className="animate-in delay-3"
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '32px',
            paddingTop: '28px',
            borderTop: '1px solid var(--rule)',
            marginBottom: '48px',
          }}
        >
          {[
            { k: 'Role', v: 'Lead Product Design' },
            { k: 'Company', v: 'Rivy' },
            {
              k: 'Live product',
              v: 'app.rivy.co',
              href: 'https://app.rivy.co',
            },
          ].map((item) => (
            <div key={item.k}>
              <div
                style={{
                  fontSize: '11px',
                  fontWeight: 500,
                  letterSpacing: '0.1em',
                  textTransform: 'uppercase',
                  color: 'var(--ink-tertiary)',
                  marginBottom: '6px',
                }}
              >
                {item.k}
              </div>
              {item.href ? (
                <a
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-underline"
                  style={{
                    fontSize: '15px',
                    color: 'var(--ink)',
                    textDecoration: 'none',
                  }}
                >
                  {item.v}
                </a>
              ) : (
                <div style={{ fontSize: '15px', color: 'var(--ink)' }}>
                  {item.v}
                </div>
              )}
            </div>
          ))}
        </div>

        <Figure
          src="/work/rivy/cover.png"
          alt="Rivy — Asset and Inventory Financing project cover"
          caption="Rivy. Asset and inventory financing for clean energy, built with product, engineering, operations, credit, and sales."
        />

        <Prose
          paragraphs={[
            'Rivy helps businesses and households access clean energy through financing.',
            'Most people already want reliable power. The challenge was never awareness. It was access.',
            "Solar adoption is often limited by high upfront costs, fragmented purchasing experiences, trust concerns, and financing barriers most companies aren't built to solve. Rivy exists to take those barriers apart, one at a time.",
          ]}
        />

        <div style={{ marginTop: '32px', maxWidth: '680px' }}>
          <div
            style={{
              fontSize: '11px',
              fontWeight: 500,
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              color: 'var(--ink-tertiary)',
              marginBottom: '10px',
            }}
          >
            My Role
          </div>
          <p
            style={{
              fontSize: '17px',
              lineHeight: 1.8,
              fontWeight: 300,
              color: 'var(--ink)',
              margin: 0,
            }}
          >
            I led product design across Rivy's core initiatives — financing
            journeys, credit experiences, onboarding, commerce, and the
            design system underneath all of it. I worked closely with
            product, engineering, operations, credit, sales, and leadership,
            because a financing product like this doesn't get designed
            inside a design tool alone. It gets designed in the room with
            everyone who has to make it work.
          </p>
        </div>
      </section>

      <Rule />

      {/* Section 1 */}
      <section style={{ maxWidth: '1100px', margin: '0 auto', padding: '80px 40px 0' }}>
        <SectionHeading label={sections[0].label} title={sections[0].title} />
        <Prose paragraphs={sections[0].paragraphs} />

        <Figure
          src="/work/rivy/access.png"
          alt="Illustration showing the shift from scattered clean energy sources to a fully powered, solar-equipped home"
          caption="The shift Rivy's financing exists to unlock — from scattered, unreliable power to a home fully equipped with clean energy."
        />
      </section>

      {/* Section 2 */}
      <section style={{ maxWidth: '1100px', margin: '0 auto', padding: '40px 40px 0' }}>
        <SectionHeading label={sections[1].label} title={sections[1].title} />
        <Prose paragraphs={sections[1].paragraphs} />
      </section>

      {/* Section 3 */}
      <section style={{ maxWidth: '1100px', margin: '0 auto', padding: '80px 40px 0' }}>
        <SectionHeading label={sections[2].label} title={sections[2].title} />
        <Prose paragraphs={sections[2].paragraphs} />

        <Figure
          src="/work/rivy/journey.png"
          alt="Three step journey: apply, get approved, hit the road"
          caption="Apply. Get approved. Hit the road. The shape of a financing journey when every step is designed on purpose, not just the approval in the middle."
        />

        <Placeholder label="Placeholder — customer story. A short account from a household or business owner on what changed after financing, once one can be shared publicly." />
      </section>

      {/* Section 4 */}
      <section style={{ maxWidth: '1100px', margin: '0 auto', padding: '80px 40px 0' }}>
        <SectionHeading label={sections[3].label} title={sections[3].title} />
        <Prose paragraphs={sections[3].paragraphs} />

        <div style={{ maxWidth: '680px', margin: '32px 0 0' }}>
          {[
            'Financing applications',
            'Credit assessment experiences',
            'Customer onboarding',
            'Merchant tools',
            'EnergyStack storefront integration',
            'Repayment experiences',
          ].map((item, i) => (
            <div
              key={item}
              style={{
                padding: '16px 0',
                borderTop: i === 0 ? '1px solid var(--rule)' : 'none',
                borderBottom: '1px solid var(--rule)',
                fontSize: '15px',
                color: 'var(--ink-secondary)',
              }}
            >
              {item}
            </div>
          ))}
        </div>

        <Figure
          src="/work/rivy/product.png"
          alt="Rivy app store listing showing financing offers and EnergyStack storefront screens"
          caption="The financing experience end to end — from receiving a loan offer to shopping solar equipment through EnergyStack, inside the Rivy app."
        />

        <Placeholder label="Placeholder — systems map. A diagram of how financing, credit, onboarding, merchant tools, and repayment connect across the product." />
      </section>

      {/* Section 5 */}
      <section style={{ maxWidth: '1100px', margin: '0 auto', padding: '80px 40px 0' }}>
        <SectionHeading label="05" title="What We Learned" />
        <div style={{ maxWidth: '680px' }}>
          {lessons.map((lesson) => (
            <div key={lesson.title} style={{ marginBottom: '28px' }}>
              <p
                style={{
                  fontSize: '17px',
                  fontWeight: 500,
                  color: 'var(--ink)',
                  margin: '0 0 6px',
                  lineHeight: 1.5,
                }}
              >
                {lesson.title}
              </p>
              <p
                style={{
                  fontSize: '16px',
                  fontWeight: 300,
                  color: 'var(--ink-secondary)',
                  margin: 0,
                  lineHeight: 1.7,
                }}
              >
                {lesson.body}
              </p>
            </div>
          ))}
        </div>

        <Placeholder label="Placeholder — impact metrics. e.g. applications processed, approval time, repayment performance, households and businesses served, once cleared for public sharing." />
      </section>

      <Rule />

      {/* Closing / NDA + links */}
      <section style={{ maxWidth: '1100px', margin: '0 auto', padding: '80px 40px 100px' }}>
        <div style={{ maxWidth: '680px' }}>
          <span className="section-label">A Note On What's Shown Here</span>
          <p
            style={{
              fontSize: '17px',
              lineHeight: 1.8,
              fontWeight: 300,
              color: 'var(--ink)',
              margin: '16px 0 0',
            }}
          >
            Rivy's financing systems are live and still evolving, and much of
            this work is covered by an NDA. I can't publish detailed
            interface walkthroughs, underwriting logic, or internal metrics
            here.
          </p>
          <p
            style={{
              fontSize: '17px',
              lineHeight: 1.8,
              fontWeight: 300,
              color: 'var(--ink)',
              margin: '16px 0 0',
            }}
          >
            What I can share is the design work itself, and the product it
            shaped.
          </p>

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '16px',
              marginTop: '36px',
            }}
          >
            <a
              href="https://www.figma.com/design/nslxilFxHdFpuLBDXIJqbH/Asset-and-Inventory-Financing--Copy-?node-id=9497-30857&t=DwaZsFSH4rGq7MsP-1"
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '12px 20px',
                border: '1px solid var(--ink)',
                borderRadius: '6px',
                fontSize: '14px',
                color: 'var(--ink)',
                textDecoration: 'none',
              }}
            >
              View design on Figma →
            </a>
            <a
              href="https://app.rivy.co"
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '12px 20px',
                border: '1px solid var(--rule-dark)',
                borderRadius: '6px',
                fontSize: '14px',
                color: 'var(--ink-secondary)',
                textDecoration: 'none',
              }}
            >
              Open the Rivy app →
            </a>
            <a
              href="https://rivy.co"
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '12px 20px',
                border: '1px solid var(--rule-dark)',
                borderRadius: '6px',
                fontSize: '14px',
                color: 'var(--ink-secondary)',
                textDecoration: 'none',
              }}
            >
              rivy.co →
            </a>
          </div>
        </div>
      </section>
    </main>
  )
}
