import { createFileRoute, Link } from '@tanstack/react-router'

export const Route = createFileRoute('/work/leafmover')({
  head: () => ({
    meta: [
      { title: 'Leafmover — Tayo Adebayo' },
      {
        name: 'description',
        content:
          'Helping creators turn attention into opportunity. A product essay on the beliefs, observations, and design principles behind Leafmover.',
      },
    ],
  }),
  component: LeafmoverCaseStudy,
})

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

function Statement({ children }: { children: React.ReactNode }) {
  return (
    <p
      style={{
        fontFamily: 'var(--font-display)',
        fontSize: 'clamp(22px, 2.8vw, 32px)',
        fontWeight: 400,
        lineHeight: 1.35,
        letterSpacing: '-0.01em',
        color: 'var(--ink)',
        margin: '36px 0',
        maxWidth: '680px',
      }}
    >
      {children}
    </p>
  )
}

function BigWords({ words }: { words: string[] }) {
  return (
    <div style={{ maxWidth: '520px', margin: '32px 0' }}>
      {words.map((w, i) => (
        <div
          key={w}
          style={{
            padding: '18px 0',
            borderTop: i === 0 ? '1px solid var(--rule)' : 'none',
            borderBottom: '1px solid var(--rule)',
            fontFamily: 'var(--font-display)',
            fontSize: 'clamp(20px, 2.4vw, 26px)',
            color: 'var(--ink)',
          }}
        >
          {w}
        </div>
      ))}
    </div>
  )
}

function ItemList({ items }: { items: string[] }) {
  return (
    <div style={{ maxWidth: '680px', margin: '32px 0 0' }}>
      {items.map((item, i) => (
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
    <figure style={{ margin: 0 }}>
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
    <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '0 40px' }}>
      <div style={{ height: '1px', backgroundColor: 'var(--rule)' }} />
    </div>
  )
}

function Split({
  reverse,
  text,
  image,
}: {
  reverse?: boolean
  text: React.ReactNode
  image: React.ReactNode
}) {
  return (
    <div className={`split-grid${reverse ? ' reverse' : ''}`}>
      <div className="split-text">{text}</div>
      <div className="split-image">{image}</div>
    </div>
  )
}

const principles = [
  {
    title: 'Ownership Over Dependency',
    body: 'Creators should own their audience relationships rather than depend entirely on third-party platforms.',
  },
  {
    title: 'Action Over Attention',
    body: 'Attention is valuable only when it creates meaningful outcomes.',
  },
  {
    title: 'Simplicity Creates Momentum',
    body: 'People are more likely to launch when complexity is removed.',
  },
  {
    title: 'Education Enables Growth',
    body: 'Understanding often creates more value than features.',
  },
  {
    title: 'Build For The Entire Journey',
    body: 'From discovery to conversion, every step should help users move forward with confidence.',
  },
]

function Principles() {
  return (
    <div className="principles-grid">
      {principles.map((p, i) => (
        <div key={p.title}>
          <div
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: '13px',
              color: 'var(--ink-tertiary)',
              marginBottom: '12px',
            }}
          >
            {String(i + 1).padStart(2, '0')}
          </div>
          <h3
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: '20px',
              fontWeight: 400,
              color: 'var(--ink)',
              margin: '0 0 8px',
              letterSpacing: '-0.01em',
            }}
          >
            {p.title}
          </h3>
          <p
            style={{
              fontSize: '15px',
              lineHeight: 1.7,
              color: 'var(--ink-secondary)',
              fontWeight: 300,
              margin: 0,
            }}
          >
            {p.body}
          </p>
        </div>
      ))}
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
      <section style={{ maxWidth: '1100px', margin: '0 auto', padding: '64px 40px 40px' }}>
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
            { k: 'Company', v: 'Leafmover' },
            { k: 'Live product', v: 'leafmover.com', href: 'https://leafmover.com' },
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
                  style={{ fontSize: '15px', color: 'var(--ink)', textDecoration: 'none' }}
                >
                  {item.v}
                </a>
              ) : (
                <div style={{ fontSize: '15px', color: 'var(--ink)' }}>{item.v}</div>
              )}
            </div>
          ))}
        </div>

        <Figure
          src="/work/leafmover/cover.png"
          alt="Leafmover cover — helping creators turn attention into opportunity"
          caption="Leafmover. Helping creators turn attention into opportunity."
        />

        <div style={{ marginTop: '56px' }}>
          <Prose
            paragraphs={[
              "Most people think the creator economy is about building an audience.",
            ]}
          />
          <Statement>We think it's about building ownership.</Statement>
          <Prose
            paragraphs={[
              'Every day, millions of people create content online. They share ideas, build communities, teach skills, showcase expertise, and grow audiences.',
              'But growing an audience and building a business are not the same thing.',
              'Many creators spend years accumulating followers without creating a system that allows them to generate income, offer services, sell products, or create long-term value from the attention they earn.',
            ]}
          />
          <Statement>
            The challenge isn't visibility.
            <br />
            The challenge is conversion.
          </Statement>
        </div>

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
          <p style={{ fontSize: '17px', lineHeight: 1.8, fontWeight: 300, color: 'var(--ink)', margin: 0 }}>
            I lead product at Leafmover — from the original thesis about ownership over
            dependency, through the AI-assisted website and commerce tooling, to the systems
            that help creators price, package, and sell what they know.
          </p>
        </div>
      </section>

      <Rule />

      {/* 01 — Attention Is Not An Asset */}
      <section style={{ maxWidth: '1100px', margin: '0 auto', padding: '80px 40px 0' }}>
        <SectionHeading label="01" title="Attention Is Not An Asset" />
        <Prose paragraphs={['Followers can disappear.', 'Algorithms can change.', 'Platforms can evolve.']} />
        <Statement>Attention alone is fragile.</Statement>
        <Prose
          paragraphs={['What creators truly need is a way to transform attention into something durable.']}
        />
        <BigWords words={['A product.', 'A service.', 'A community.', 'A business.']} />
        <Prose paragraphs={['Leafmover started with a simple belief:']} />
        <Statement>
          People shouldn't have to wait until they become influencers before they can create
          economic value online.
        </Statement>

        <div style={{ marginTop: '48px' }}>
          <Figure
            src="/work/leafmover/dashboard.png"
            alt="Leafmover dashboard showing revenue, visitors, and downloads"
            caption="Turning attention into something measurable and durable — a business dashboard, not a follower count."
          />
        </div>
      </section>

      {/* 02 — The Missing Layer Between Content And Commerce */}
      <section style={{ maxWidth: '1100px', margin: '0 auto', padding: '96px 40px 0' }}>
        <SectionHeading label="02" title="The Missing Layer Between Content And Commerce" />

        <Split
          text={
            <div>
              <Prose
                paragraphs={[
                  'The internet provides endless tools for creating content.',
                  'There are platforms for posting videos.',
                  'Platforms for writing.',
                  'Platforms for sharing ideas.',
                  "But very few tools help people connect their audience directly to what they offer.",
                  'As a result, many creators are building attention without building infrastructure.',
                  'We wanted to close that gap.',
                ]}
              />
              <Statement>
                Not by helping people get more followers.
                <br />
                But by helping them do more with the followers they already have.
              </Statement>
            </div>
          }
          image={
            <Figure
              src="/work/leafmover/checkout.png"
              alt="A Leafmover-powered storefront checkout screen"
              caption="The moment content becomes commerce — an audience member checking out, powered by Leafmover."
            />
          }
        />
      </section>

      {/* 03 — A Different Way To Think About Creator Tools */}
      <section style={{ maxWidth: '1100px', margin: '0 auto', padding: '96px 40px 0' }}>
        <SectionHeading label="03" title="A Different Way To Think About Creator Tools" />
        <Prose paragraphs={['Most creator tools focus on presentation.']} />
        <Statement>We focused on participation.</Statement>
        <Prose
          paragraphs={[
            "The goal wasn't simply creating another website builder.",
            'The goal was helping people build a place where value can be exchanged.',
            'A place where someone can:',
          ]}
        />
        <ItemList
          items={[
            'Offer services',
            'Sell products',
            'Accept payments',
            'Receive bookings',
            'Capture leads',
            'Share expertise',
            'Build trust',
          ]}
        />
        <Statement>
          The website becomes more than a profile.
          <br />
          It becomes a business engine.
        </Statement>

        <div style={{ marginTop: '48px', display: 'flex', flexDirection: 'column', gap: '48px' }}>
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
        </div>
      </section>

      {/* 04 — Teaching Before Selling */}
      <section style={{ maxWidth: '1100px', margin: '0 auto', padding: '96px 40px 0' }}>
        <SectionHeading label="04" title="Teaching Before Selling" />

        <Split
          reverse
          text={
            <div>
              <Prose
                paragraphs={[
                  'One observation continued to surface.',
                  "Most people don't lack talent.",
                  "Most people don't lack expertise.",
                  "Most people don't lack value.",
                ]}
              />
              <Statement>What they often lack is clarity.</Statement>
              <Prose
                paragraphs={[
                  "They don't know how to package what they know.",
                  "They don't know how to communicate their value.",
                  "They don't know how to transform experience into something people can buy.",
                  'This influenced how we thought about the product.',
                  "Leafmover shouldn't only provide tools.",
                  'It should help people think more intentionally about the relationship between content, audience, expertise, and commerce.',
                ]}
              />
              <Statement>
                Because tools alone rarely solve the problem.
                <br />
                Understanding does.
              </Statement>
            </div>
          }
          image={
            <Figure
              src="/work/leafmover/business-details.png"
              alt="Leafmover onboarding step asking a creator to name and describe their business"
              caption="Packaging what you know starts with a name and a sentence — clarity before commerce."
            />
          }
        />
      </section>

      {/* 05 — Exploring AI As A Creative Partner */}
      <section style={{ maxWidth: '1100px', margin: '0 auto', padding: '96px 40px 0' }}>
        <SectionHeading label="05" title="Exploring AI As A Creative Partner" />
        <Prose
          paragraphs={[
            'Getting started is often the hardest part.',
            'Many people know what they want to do.',
            "They simply don't know where to begin.",
          ]}
        />
        <ItemList
          items={['Writing copy.', 'Structuring services.', 'Creating offers.', 'Organizing products.', 'Building a professional presence.']}
        />
        <Prose
          paragraphs={[
            'These small decisions often prevent people from taking action.',
            'This is where AI became important.',
          ]}
        />
        <Statement>
          Not as a replacement for creativity.
          <br />
          But as a partner that reduces friction.
        </Statement>
        <Prose
          paragraphs={[
            'Leafmover explores how AI can help people move from idea to execution faster.',
            'Helping users:',
          ]}
        />
        <ItemList
          items={['Generate websites', 'Structure offers', 'Create content', 'Organize services', 'Clarify positioning', 'Launch faster']}
        />
        <Statement>
          The objective isn't automation.
          <br />
          The objective is momentum.
        </Statement>
        <Prose paragraphs={['Helping people move from intention to action.']} />

        <div style={{ marginTop: '48px' }}>
          <Split
            text={
              <Figure
                src="/work/leafmover/website-templates.png"
                alt="Leafmover template picker for building a website"
                caption="Starting from a template built for the kind of business a creator is running, not a blank canvas."
              />
            }
            image={
              <Figure
                src="/work/leafmover/website-editor.png"
                alt="Leafmover website editor with live preview and style controls"
                caption="Editing in place, with the result always visible — reducing the distance between an idea and a live site."
              />
            }
          />
        </div>
      </section>

      <Rule />

      {/* Design Principles */}
      <section style={{ maxWidth: '1100px', margin: '0 auto', padding: '96px 40px 0' }}>
        <SectionHeading label="06" title="Design Principles" />
        <p
          style={{
            fontSize: '17px',
            lineHeight: 1.8,
            fontWeight: 300,
            color: 'var(--ink-secondary)',
            maxWidth: '680px',
            margin: '0 0 48px',
          }}
        >
          Five beliefs kept surfacing as the product took shape. They became the principles we
          measured every decision against.
        </p>
        <Principles />

        <div style={{ marginTop: '56px' }}>
          <Figure
            src="/work/leafmover/customers.png"
            alt="Leafmover customers page showing a creator's customer relationships"
            caption="Build for the entire journey — the relationships a creator keeps long after the first sale."
          />
        </div>
      </section>

      {/* 07 — What We Learned */}
      <section style={{ maxWidth: '1100px', margin: '0 auto', padding: '96px 40px 0' }}>
        <SectionHeading label="07" title="What We Learned" />
        <Prose paragraphs={['Building an audience is not the destination.']} />
        <Statement>It's the beginning.</Statement>
        <Prose
          paragraphs={[
            'The creators who thrive are often not the ones with the largest following.',
            "They're the ones who build systems around the value they create.",
            'Leafmover was designed around that belief.',
          ]}
        />
        <Statement>
          Not simply helping people grow online.
          <br />
          Helping them grow with purpose.
        </Statement>

        <div style={{ marginTop: '48px' }}>
          <Figure
            src="/work/leafmover/booking.png"
            alt="Leafmover appointment detail showing guest, staff, status, and booking ID"
            caption="A system around the value a creator provides — not just a sale, but a booking someone can be held to."
          />
        </div>
      </section>

      <Rule />

      {/* Closing */}
      <section style={{ maxWidth: '1100px', margin: '0 auto', padding: '96px 40px 100px' }}>
        <div style={{ maxWidth: '680px' }}>
          <span className="section-label">The Future Of Online Creation</span>
          <Prose
            paragraphs={[
              "The next generation of creators won't simply publish content.",
              "They'll build products.",
              "They'll build businesses.",
              "They'll build communities.",
              'The platforms that support them best will be the ones that make that transition easier.',
            ]}
          />
          <Statement>Leafmover exists to help make that possible.</Statement>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', marginTop: '36px' }}>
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
