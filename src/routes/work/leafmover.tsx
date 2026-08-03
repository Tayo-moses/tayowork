import { createFileRoute, Link } from '@tanstack/react-router'

export const Route = createFileRoute('/work/leafmover')({
  head: () => ({
    meta: [
      { title: 'Leafmover — Tayo Adebayo' },
      {
        name: 'description',
        content:
          'Helping creators turn attention into opportunity. A product story on designing ownership, commerce, and momentum at Leafmover.',
      },
    ],
  }),
  component: LeafmoverCaseStudy,
})

const sections = [
  {
    label: '01',
    title: 'Attention Is Not An Asset',
    paragraphs: [
      'Most people think the creator economy is about building an audience. We think it is about building ownership.',
      'Followers can disappear. Algorithms can change. Platforms can evolve. Attention alone is fragile — it is rented, not owned, and it can be taken away by a policy change nobody voted on.',
      'What creators truly need is a way to transform attention into something durable: a product, a service, a community, a business.',
      "Leafmover started with a simple belief: people shouldn't have to wait until they become influencers before they can create economic value online.",
    ],
  },
  {
    label: '02',
    title: 'The Missing Layer Between Content And Commerce',
    paragraphs: [
      'The internet provides endless tools for creating content. There are platforms for posting videos, platforms for writing, platforms for sharing ideas.',
      'But very few tools help people connect their audience directly to what they offer. As a result, many creators are building attention without building infrastructure.',
      'We wanted to close that gap — not by helping people get more followers, but by helping them do more with the followers they already have.',
    ],
  },
  {
    label: '03',
    title: 'A Different Way To Think About Creator Tools',
    paragraphs: [
      'Most creator tools focus on presentation. We focused on participation.',
      "The goal wasn't simply creating another website builder. The goal was helping people build a place where value can be exchanged.",
      'The website becomes more than a profile. It becomes a business engine.',
    ],
  },
  {
    label: '04',
    title: 'Teaching Before Selling',
    paragraphs: [
      "One observation kept surfacing: most people don't lack talent, expertise, or value. What they often lack is clarity.",
      "They don't know how to package what they know, how to communicate their value, or how to transform experience into something people can buy.",
      "This shaped how we thought about the product. Leafmover shouldn't only provide tools — it should help people think more intentionally about the relationship between content, audience, expertise, and commerce.",
      'Because tools alone rarely solve the problem. Understanding does.',
    ],
  },
  {
    label: '05',
    title: 'Exploring AI As A Creative Partner',
    paragraphs: [
      "Getting started is often the hardest part. Many people know what they want to do — they simply don't know where to begin: writing copy, structuring services, creating offers, organizing products, building a professional presence.",
      'This is where AI became important, not as a replacement for creativity, but as a partner that reduces friction.',
      'Leafmover explores how AI can help people move from idea to execution faster — generating websites, structuring offers, clarifying positioning, and helping people launch sooner.',
      "The objective isn't automation. The objective is momentum — helping people move from intention to action.",
    ],
  },
]

const lessons = [
  {
    title: 'Ownership over dependency.',
    body: 'Creators should own their audience relationships rather than depend entirely on third-party platforms.',
  },
  {
    title: 'Action over attention.',
    body: 'Attention is valuable only when it creates meaningful outcomes.',
  },
  {
    title: 'Simplicity creates momentum.',
    body: 'People are more likely to launch when complexity is removed.',
  },
  {
    title: 'Education enables growth.',
    body: 'Understanding often creates more value than features.',
  },
  {
    title: 'Build for the entire journey.',
    body: 'From discovery to conversion, every step should help users move forward with confidence.',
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
            margin: '0 0 20px',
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

function LeafmoverCaseStudy() {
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
        <span className="section-label animate-in">SaaS · Creator Commerce</span>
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
          Leafmover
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
          Helping creators turn attention into opportunity.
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
            { k: 'Role', v: 'Founder & Product' },
            {
              k: 'Company',
              v: 'Leafmover',
            },
            {
              k: 'Live product',
              v: 'leafmover.com',
              href: 'https://leafmover.com',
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
          src="/work/leafmover/cover.png"
          alt="Leafmover cover — helping creators turn attention into opportunity"
          caption="Leafmover. Helping creators turn attention into opportunity."
        />

        <Prose
          paragraphs={[
            'Leafmover helps creators turn their audience into a real business.',
            'Most creators already have the attention. The challenge was never visibility. It was conversion.',
            "Many spend years accumulating followers without a system that lets them generate income, offer services, sell products, or create long-term value from the attention they've earned.",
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
            I lead product at Leafmover — from the original thesis about
            ownership over dependency, through the AI-assisted website and
            commerce tooling, to the systems that help creators price,
            package, and sell what they know.
          </p>
        </div>
      </section>

      <Rule />

      {/* Section 1 */}
      <section style={{ maxWidth: '1100px', margin: '0 auto', padding: '80px 40px 0' }}>
        <SectionHeading label={sections[0].label} title={sections[0].title} />
        <Prose paragraphs={sections[0].paragraphs} />

        <Figure
          src="/work/leafmover/dashboard.png"
          alt="Leafmover dashboard showing revenue, visitors, and downloads"
          caption="Turning attention into something measurable and durable — a business dashboard, not a follower count."
        />
      </section>

      {/* Section 2 */}
      <section style={{ maxWidth: '1100px', margin: '0 auto', padding: '40px 40px 0' }}>
        <SectionHeading label={sections[1].label} title={sections[1].title} />
        <Prose paragraphs={sections[1].paragraphs} />

        <Figure
          src="/work/leafmover/checkout.png"
          alt="A Leafmover-powered storefront checkout screen"
          caption="The moment content becomes commerce — an audience member checking out, powered by Leafmover."
        />
      </section>

      {/* Section 3 */}
      <section style={{ maxWidth: '1100px', margin: '0 auto', padding: '80px 40px 0' }}>
        <SectionHeading label={sections[2].label} title={sections[2].title} />
        <Prose paragraphs={sections[2].paragraphs} />

        <div style={{ maxWidth: '680px', margin: '32px 0 0' }}>
          {[
            'Offer services',
            'Sell products',
            'Accept payments',
            'Receive bookings',
            'Capture leads',
            'Share expertise',
            'Build trust',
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
          src="/work/leafmover/products.png"
          alt="Leafmover product type picker — digital content or appointments"
          caption="Deciding what to build starts with what a creator actually has to offer — a product, a service, an appointment."
        />

        <Figure
          src="/work/leafmover/storefront.png"
          alt="A live Leafmover storefront built for a community of African builders and operators"
          caption="The business engine, live — a storefront built for the audience a creator already has."
        />
      </section>

      {/* Section 4 */}
      <section style={{ maxWidth: '1100px', margin: '0 auto', padding: '80px 40px 0' }}>
        <SectionHeading label={sections[3].label} title={sections[3].title} />
        <Prose paragraphs={sections[3].paragraphs} />

        <Figure
          src="/work/leafmover/business-details.png"
          alt="Leafmover onboarding step asking a creator to name and describe their business"
          caption="Packaging what you know starts with a name and a sentence — clarity before commerce."
        />
      </section>

      {/* Section 5 */}
      <section style={{ maxWidth: '1100px', margin: '0 auto', padding: '80px 40px 0' }}>
        <SectionHeading label={sections[4].label} title={sections[4].title} />
        <Prose paragraphs={sections[4].paragraphs} />

        <Figure
          src="/work/leafmover/website-templates.png"
          alt="Leafmover template picker for building a website"
          caption="Starting from a template built for the kind of business a creator is running, not a blank canvas."
        />

        <Figure
          src="/work/leafmover/website-editor.png"
          alt="Leafmover website editor with live preview and style controls"
          caption="Editing in place, with the result always visible — reducing the distance between an idea and a live site."
        />
      </section>

      {/* Section 6 */}
      <section style={{ maxWidth: '1100px', margin: '0 auto', padding: '80px 40px 0' }}>
        <SectionHeading label="06" title="What We Learned" />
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

        <Figure
          src="/work/leafmover/customers.png"
          alt="Leafmover customers page showing a creator's customer relationships"
          caption="Build for the entire journey — the relationships a creator keeps long after the first sale."
        />

        <Figure
          src="/work/leafmover/booking.png"
          alt="Leafmover appointment detail showing guest, staff, status, and booking ID"
          caption="A system around the value a creator provides — not just a sale, but a booking someone can be held to."
        />
      </section>

      <Rule />

      {/* Closing */}
      <section style={{ maxWidth: '1100px', margin: '0 auto', padding: '80px 40px 100px' }}>
        <div style={{ maxWidth: '680px' }}>
          <span className="section-label">The Future Of Online Creation</span>
          <p
            style={{
              fontSize: '17px',
              lineHeight: 1.8,
              fontWeight: 300,
              color: 'var(--ink)',
              margin: '16px 0 0',
            }}
          >
            The next generation of creators won't simply publish content.
            They'll build products, services, and communities. The platforms
            that support them best will be the ones that make that
            transition easier.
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
            Leafmover exists to help make that possible.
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
              href="https://leafmover.com"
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
              Visit leafmover.com →
            </a>
            <Link
              to="/"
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
              ← Back to portfolio
            </Link>
          </div>
        </div>
      </section>
    </main>
  )
}
