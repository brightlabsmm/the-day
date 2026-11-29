/* eslint-disable @next/next/no-img-element -- small pre-cropped static pictures */
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense, type CSSProperties, type ReactNode } from "react";
import "./landing.css";
import { Reveal } from "@/components/templates/reveal";
import { LandingNavNew } from "@/components/landing-nav-new";
import { CurrentYear } from "@/components/current-year";
import { fmt, startingPrice, LEVELS, type Currency } from "@/lib/pricing";
import { Levels } from "@/components/pricing-levels";
import { visitorCurrency } from "@/lib/currency";
import { TEMPLATES as DESIGNS } from "@/lib/templates";
import { TemplateCarousel, type TemplateCard } from "@/components/landing-carousel";
import { FACEBOOK_URL, MESSENGER_URL } from "@/components/site-chrome";
import { SITE_URL } from "@/lib/site";

const TITLE = "Digital Invitations for Weddings, Birthdays & Every Celebration";
const DESCRIPTION =
  "Animated online invitations for weddings, birthdays, engagements, baby showers, parties and every celebration, in Burmese, English and more. RSVP, countdown, photos, maps and guest wishes in one link.";

export const metadata: Metadata = {
  title: { absolute: `${TITLE} | The Day` },
  description: DESCRIPTION,
  // The new design, published beside the current homepage for the team to compare. Kept out of search results until it replaces "/".
  alternates: { canonical: "/new" },
  robots: { index: false, follow: true },
  openGraph: {
    type: "website",
    url: "/new",
    siteName: "The Day",
    title: TITLE,
    description: DESCRIPTION,
    locale: "en_US",
    alternateLocale: ["my_MM"],
    images: [{ url: "/og-the-day.jpg", width: 1200, height: 630, alt: "The Day: digital invitations for weddings, birthdays and every celebration" }],
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: ["/og-the-day.jpg"] },
};

/** Real designs only, each with its live demo. */
const CAROUSEL: TemplateCard[] = [
  { name: "Watercolour Bloom", img: "shot-bloom", event: "Birthday", demo: "/w/showcase-bloom?lang=en" },
  { name: "Love Letters", img: "shot-letters", event: "Wedding · Save the date", demo: "/w/showcase-letters?lang=en" },
  { name: "Sepia Garden", img: "shot-garden", event: "Wedding", demo: "/w/showcase-garden?lang=en" },
  { name: "Golden Renewal", img: "shot-renewal", event: "Anniversary · Vow renewal", demo: "/w/showcase-renewal?lang=en" },
  { name: "Blue Ribbon", img: "shot-ribbon", event: "Wedding", demo: "/w/showcase-ribbon?lang=en" },
  { name: "Pressed Scrapbook", img: "shot-scrapbook", event: "Wedding", demo: "/w/showcase-scrapbook?lang=en" },
];

/** Place a device on the 800 × 415 hero canvas (sizes in canvas units; r = corner, b = bezel, r2 = screen corner). */
const dv = (x: number, y: number, w: number, h: number, r?: number, b?: number, r2?: number) =>
  ({ "--x": x, "--y": y, "--w": w, "--h": h, "--r": r, "--b": b, "--r2": r2 }) as CSSProperties;

const Svg = ({ children, className = "" }: { children: ReactNode; className?: string }) => (
  <svg viewBox="0 0 44 44" fill="none" stroke="currentColor" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
    {children}
  </svg>
);

/** The whole Love Letters demo as one tall phone screenshot (585 × 8204), scrolled slowly inside the Features phone. */
const SCROLL_DEMO = { src: "/landing/feature-scroll.webp", w: 585, h: 8204 };

/** A four-point gold sparkle, drawn like the ones around the ribbon envelope. */
const Sparkle = ({ className }: { className: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.2} strokeLinejoin="round" className={className} aria-hidden>
    <path d="M12 1.5c.7 6.3 3.200 9.300 10.500 10.500-7.300 1.200-9.800 4.200-10.500 10.500-.7-6.300-3.200-9.300-10.500-10.500C8.800 10.800 11.300 7.800 12 1.500z" />
  </svg>
);

/** What every invitation can do, said plainly. */
const FEATURES: { t: string; s: string; icon: ReactNode }[] = [
  { t: "Your guests’ languages", s: "Burmese, English and more. Guests switch language with one tap.", icon: <><path d="M6 11h18M15 7v4M10 11c1 6 5 10 11 12M20 11c-1 6-5 10-11 12" /><path d="M24 37l7-16 7 16M27 31h8" /></> },
  { t: "RSVP in a tap", s: "Guests reply from their phone. You see who is coming, and who has opened it.", icon: <><rect x="8" y="6" width="28" height="32" rx="3" /><path d="M15 22l5 5 9-10" /></> },
  { t: "Countdown and schedule", s: "Each part of the day with its time, place and a map link.", icon: <><circle cx="22" cy="24" r="14" /><path d="M22 16v8l5 4M17 5h10" /></> },
  { t: "Your photos and story", s: "A gallery of your favourite photos, and the story of how you met.", icon: <><rect x="6" y="9" width="32" height="26" rx="2" /><circle cx="16" cy="18" r="3" /><path d="M6 31l10-9 7 6 6-5 9 8" /></> },
  { t: "Wishes and gifts", s: "A wishes wall for blessings, and your gift QR codes for guests far away.", icon: <><rect x="8" y="18" width="28" height="18" rx="1" /><path d="M6 13h32v5H6zM22 13v23M22 13c-3-6-10-6-8-1 1 2 5 1 8 1zM22 13c3-6 10-6 8-1-1 2-5 1-8 1z" /></> },
  { t: "One link, every app", s: "Share it in Messenger, Viber, Telegram or by text. No app to download.", icon: <><path d="M18 26a7 7 0 0010 0l6-6a7 7 0 00-10-10l-2 2" /><path d="M26 18a7 7 0 00-10 0l-6 6a7 7 0 0010 10l2-2" /></> },
];

/** Every kind of celebration: designs we have open their live demo; the rest start a chat about a custom design. */
const EVENTS: { name: string; img: string; href: string; icon: ReactNode }[] = [
  { name: "Wedding", img: "wedding", href: "#designs", icon: <><circle cx="16" cy="26" r="9" /><circle cx="28" cy="26" r="9" /><path d="M22 7l-2.800 4h5.600z" /></> },
  { name: "Birthday", img: "birthday", href: "/w/showcase-bloom?lang=en", icon: <><rect x="9" y="24" width="26" height="12" rx="1" /><path d="M9 30q3.250 3 6.500 0t6.500 0 6.500 0 6.500 0M22 24v-7M22 8c-2.500 3-1.500 5.500 0 6.500 1.500-1 2.500-3.500 0-6.500z" /></> },
  { name: "Engagement", img: "engagement", href: "/w/showcase-letters?lang=en", icon: <><circle cx="22" cy="28" r="9" /><path d="M16 15l3-6h6l3 6-6 6z" /><path d="M16 15h12" /></> },
  { name: "Anniversary", img: "anniversary", href: "/w/showcase-renewal?lang=en", icon: <><path d="M16 33C4 25 6 13 13 13c2.500 0 4 1.500 5 3.500M28 33C16 25 18 13 25 13c7 0 9 12-3 20z" /></> },
  { name: "Baby Celebration", img: "baby", href: MESSENGER_URL, icon: <><ellipse cx="15" cy="28" rx="5" ry="8" /><ellipse cx="29" cy="23" rx="5" ry="8" /><circle cx="10.500" cy="16" r="1.400" /><circle cx="14.500" cy="14" r="1.400" /><circle cx="18.500" cy="16" r="1.400" /><circle cx="24.500" cy="10" r="1.400" /><circle cx="28.500" cy="8" r="1.400" /><circle cx="32.500" cy="10" r="1.400" /></> },
  { name: "Party", img: "party", href: MESSENGER_URL, icon: <><ellipse cx="16" cy="17" rx="7" ry="9" /><ellipse cx="29" cy="15" rx="7" ry="9" /><path d="M16 26q5 7 13 9M29 24q-3 7-7 11" /></> },
  { name: "Corporate Event", img: "corporate", href: MESSENGER_URL, icon: <><rect x="7" y="15" width="30" height="20" rx="2" /><path d="M16 15v-4h12v4M7 25h30" /><rect x="19.500" y="23" width="5" height="4" /></> },
  { name: "Cultural Celebration", img: "cultural", href: MESSENGER_URL, icon: <><path d="M16 12h12M18 8h8v4M14 12l-2 7v11l5 5h10l5-5V19l-2-7M12 21h20M12 29h20M22 21v8" /></> },
  { name: "Custom Event", img: "custom", href: MESSENGER_URL, icon: <><path d="M28 10H11a2 2 0 00-2 2v21a2 2 0 002 2h21a2 2 0 002-2V22M26 26l-7 1.500L20.500 20 32 9l5 5z" /></> },
];

const STEPS = [
  { n: "01", t: "Choose a design", s: "Try every design live, on your own phone, in the languages you need." },
  { n: "02", t: "Send us your details", s: "Names, date, places and photos, on Messenger. We set everything up for you." },
  { n: "03", t: "Share one link", s: "Send it to every guest, or give each one a personal link with their name." },
];

const FAQ: { q: string; a: string }[] = [
  { q: "Do my guests need to download an app?", a: "No. Your invitation opens from one link in Messenger, Viber, Telegram or any web browser, on any phone or computer." },
  { q: "Which languages can my invitation be in?", a: "Burmese and English as standard, and we can set it up in the other languages your guests read. Guests switch language with one tap, or it can be in one language only." },
  { q: "How do guests reply?", a: "With the Signature or Premium plan, each guest gets a personal link that greets them by name and lets them RSVP in a tap. You see the replies, and who has opened the invitation, as they come in." },
  { q: "Can I change the details after I share it?", a: "Yes. The link stays the same, so guests always see the latest details. Your plan includes 3, 5 or unlimited rounds of changes." },
  { q: "Is it only for weddings?", a: "We have designs for weddings, birthdays, engagements and vow renewals. For any other celebration, message us and we can design one for you." },
  { q: "Where do you work, and how do I pay?", a: "We serve couples and families in Myanmar (prices in kyat), Thailand and Taiwan (prices in US dollars). Guests can open the invitation anywhere in the world. Message us on Messenger to get started." },
];

const Heart = () => (
  <svg viewBox="0 0 24 22" fill="currentColor" aria-hidden>
    <path d="M12 21C-4 9.5 3 .5 8.2 2.4 10.2 3.2 11.4 4.600 12 6c.6-1.400 1.800-2.800 3.800-3.600C21 .5 28 9.500 12 21Z" />
  </svg>
);

/** A section heading: small label, large serif title, gold rule. */
function Heading({ label, id, children, sub }: { label: string; id: string; children: ReactNode; sub?: ReactNode }) {
  return (
    <Reveal className="lx-head">
      <p className="caps2 lx-label">{label}</p>
      <h2 id={id} className="font-display lx-h2">
        {children}
      </h2>
      <div className="rule mx-auto mt-5" style={{ fontSize: 14 }} aria-hidden>
        <Heart />
      </div>
      {sub && <p className="lx-sub">{sub}</p>}
    </Reveal>
  );
}

/** "Launch prices from ..." in the visitor's currency. */
function PriceLine({ currency }: { currency: Currency }) {
  return (
    <p className="lx-price">
      Launch prices from <strong>{fmt(startingPrice(currency))} {currency}</strong>
      <span className="text-[#b8913f]"> &middot; </span>
      <Link href="/pricing">See pricing</Link>
    </p>
  );
}

async function VisitorPriceLine() {
  return <PriceLine currency={await visitorCurrency()} />;
}

/** The pricing page's own level cards, in the visitor's currency (kyat in Myanmar, US dollars elsewhere). */
async function VisitorLevels() {
  return <Levels currency={await visitorCurrency()} heading="h3" />;
}

/** Search engines: who we are, what we offer and the questions above, as structured data. */
function StructuredData() {
  const site = SITE_URL;
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Organization", "@id": `${site}/#org`, name: "The Day", alternateName: "The Day Digital Invitations", url: site, logo: `${site}/icon.png`, sameAs: [FACEBOOK_URL] },
      { "@type": "WebSite", "@id": `${site}/#site`, name: "The Day", url: site, inLanguage: ["en", "my"], publisher: { "@id": `${site}/#org` } },
      {
        "@type": "Service",
        name: "Digital invitations for weddings, birthdays and every celebration",
        serviceType: "Digital invitation design",
        provider: { "@id": `${site}/#org` },
        areaServed: ["Myanmar", "Thailand", "Taiwan"],
        availableLanguage: ["Burmese", "English"],
        offers: LEVELS.map((l) => ({ "@type": "Offer", name: l.name, price: l.prices.USD.launch, priceCurrency: "USD", url: `${site}/pricing` })),
      },
      { "@type": "FAQPage", mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
    ],
  };
  // Escape "<" so nothing in the data can close the script tag.
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

export default function NewHome() {
  return (
    <div id="top" lang="en" className="landing lp lx overflow-x-clip">
      <StructuredData />
      <LandingNavNew contactUrl={MESSENGER_URL} />

      <main>
        {/* 1 · Hero: what it is, for whom, and a real invitation playing */}
        <section className="lx-hero" aria-labelledby="hero-h">
          <div className="lx-wrap lx-hero-in">
            <div className="lx-hero-copy">
              <img src="/landing/leaf-a.webp" alt="" className="lx-hero-leaf" />
              <p className="caps2 lx-label">Weddings · Birthdays · Every celebration</p>
              <h1 id="hero-h" className="font-display lx-h1">
                Digital invitations <em>your guests will love to open</em>
              </h1>
              <p className="lx-lead">
                <span className="lx-lead-long">
                  Beautiful animated invitations for weddings, birthdays, engagements, baby showers, parties and every celebration in between, with RSVP, countdown, photos and guest wishes in one link. In Burmese, English and more.
                </span>
                <span className="lx-lead-short">Animated invitations for every celebration, with RSVP, photos and wishes in one link. In Burmese, English and more.</span>
              </p>
              <div className="lx-ctas">
                <a href="#designs" className="gbtn">
                  See live designs
                </a>
                <a href={MESSENGER_URL} target="_blank" rel="noopener noreferrer" className="obtn">
                  Message us
                </a>
              </div>
              <Suspense fallback={<PriceLine currency="MMK" />}>
                <VisitorPriceLine />
              </Suspense>
              <ul className="lx-ticks" aria-label="Included">
                <li>No app needed</li>
                <li>Burmese, English &amp; more</li>
                <li>Change details any time</li>
              </ul>
            </div>
            {/* Monitor, tablet and phone with the vase, placed on their own 800 × 415 canvas so they scale together. */}
            <Reveal variant="drift" className="lx-devices">
              <div className="dv" style={dv(94, -2, 480, 413)}>
                <img src="/landing/monitor.webp" alt="" fetchPriority="high" />
                {/* A real invitation (Pressed Scrapbook) on the monitor's screen. */}
                <img src="/landing/monitor-screen.webp" alt="" className="lx-monitor-screen" />
              </div>
              <div className="dv bezel" style={dv(-5, 178, 152, 214, 12, 7, 5)}>
                <img src="/landing/tablet-peony.webp" alt="" />
              </div>
              <div className="dv bezel" style={dv(549, 212, 101, 193, 17, 6, 12)}>
                <img src="/landing/phone.webp" alt="" />
              </div>
              <div className="dv" style={dv(642, 152, 152, 263)}>
                <img src="/landing/vase.webp" alt="" className="lx-vase" />
              </div>
            </Reveal>
          </div>
          <dl className="lx-wrap lx-stats">
            <div>
              <dt>Designs to choose from</dt>
              <dd className="font-display">{DESIGNS.length}</dd>
            </div>
            <div>
              <dt>Languages, Burmese and English included</dt>
              <dd className="font-display">2+</dd>
            </div>
            <div>
              <dt>Countries we serve</dt>
              <dd className="font-display">3</dd>
            </div>
            <div>
              <dt>Apps your guests need</dt>
              <dd className="font-display">0</dd>
            </div>
          </dl>
        </section>

        {/* 2 · Designs: real designs, each opens its live demo */}
        <section id="designs" className="lx-sec lx-designs" aria-labelledby="designs-h">
          <img src="/landing/celebrate-line.webp" alt="" className="lx-deco lx-deco-designs" />
          <div className="lx-wrap">
            <Heading id="designs-h" label="Designs" sub="Tap a design to try it live, just as your guests will see it.">
              Choose your design
            </Heading>
            <Reveal variant="photo">
              <TemplateCarousel cards={CAROUSEL} contactUrl={MESSENGER_URL} />
            </Reveal>
            <p className="mt-6 text-center">
              <Link href="/showcase" className="obtn">
                See all {DESIGNS.length} designs
              </Link>
            </p>
          </div>
        </section>

        {/* 3 · Every kind of celebration: the wedding tablet and baby-shower phone beside nine occasions */}
        <section id="occasions" className="lx-sec lx-celebrate" aria-labelledby="occ-h">
          <img src="/landing/bouq-gold.webp" alt="" className="lx-deco lx-celebrate-bouq" loading="lazy" />
          <div className="lx-celebrate-in">
            <Reveal variant="left" className="lx-mockups">
              <div aria-hidden className="contents">
              <img src="/landing/leaf-dried.webp" alt="" className="lx-mock-leaf" loading="lazy" />
              <div className="lx-mock lx-mock-tablet">
                <img src="/landing/tablet-frame.webp" alt="" loading="lazy" />
                <div className="lx-mock-text">
                  <span className="caps2 lx-m-xs">Together with their families</span>
                  <span className="lx-m-name">SOPHIA</span>
                  <span className="lx-m-name">JAMES</span>
                  <span className="caps2 lx-m-xxs">Invite you to celebrate</span>
                  <span className="script lx-m-script">their wedding</span>
                  <span className="caps2 lx-m-xxs">Saturday, 12 June 2027<br />at four in the afternoon<br /><br />Villa del Sol<br />Ravello, Italy</span>
                </div>
              </div>
              <div className="lx-mock lx-mock-phone">
                <img src="/landing/phone-frame.webp" alt="" loading="lazy" />
                <div className="lx-mock-text">
                  <span className="caps2 lx-m-xs">Please join us for a</span>
                  <span className="lx-m-word">BABY</span>
                  <span className="script lx-m-script">Shower</span>
                  <span className="lx-m-person">Emily Smith</span>
                  <span className="caps2 lx-m-xxs">Sunday, 20 June · 2 pm</span>
                  <span className="caps2 lx-m-xxs">The Grand Hotel<br />Garden Room</span>
                </div>
              </div>
              </div>
            </Reveal>
            <div className="lx-celebrate-main">
              <Heading id="occ-h" label="Occasions" sub="Beautiful digital invitations for every moment.">
                For Every Kind of Celebration
              </Heading>
              <p className="-mt-4 mb-10 text-center">
                <a href="#designs" className="gbtn">
                  See templates
                </a>
              </p>
              <ul className="lx-ev-grid">
                {EVENTS.map((e, i) => {
                  const away = !e.href.startsWith("#");
                  return (
                    <Reveal as="li" key={e.name} delay={(i % 3) * 70}>
                      <a href={e.href} className="lx-ev" {...(away ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                        <img src={`/landing/${e.img}.webp`} alt="" className="lx-ev-pic" loading="lazy" />
                        <Svg>{e.icon}</Svg>
                        <span>{e.name}</span>
                        <i aria-hidden />
                        {away && <span className="sr-only"> (opens in a new tab)</span>}
                      </a>
                    </Reveal>
                  );
                })}
              </ul>
            </div>
          </div>
        </section>

        {/* 4 · Features: a real invitation scrolling on a phone, the six features around it */}
        <section id="features" className="lx-sec lx-features" aria-labelledby="features-h">
          <div className="lx-wrap">
            <Heading id="features-h" label="Features" sub="Everything your guests need, in one link.">
              More than a pretty card
            </Heading>
            <div className="lx-feat-stage">
              {[FEATURES.slice(0, 3), FEATURES.slice(3)].map((list, side) => (
                <ul key={side} className={`lx-feat-list ${side === 0 ? "lx-feat-left" : "lx-feat-right"}`}>
                  {list.map((f, i) => (
                    <Reveal as="li" key={f.t} variant={side === 0 ? "left" : "right"} delay={i * 90} className="lx-feat">
                      <Svg className="lx-feat-ic">{f.icon}</Svg>
                      <div>
                        <h3 className="font-display">{f.t}</h3>
                        <p>{f.s}</p>
                      </div>
                    </Reveal>
                  ))}
                </ul>
              ))}
              <Reveal as="figure" variant="photo" className="lx-feat-phone">
                <Sparkle className="lx-spark lx-spark-1" />
                <Sparkle className="lx-spark lx-spark-2" />
                <Sparkle className="lx-spark lx-spark-3" />
                <div className="lx-phone-shell">
                  <div className="lx-phone-screen">
                    <img
                      src={SCROLL_DEMO.src}
                      alt="A wedding invitation in the Love Letters design, showing the couple’s photos, the plan for the day, practical details, a gift QR code, RSVP, a seat finder, questions and wishes"
                      width={SCROLL_DEMO.w}
                      height={SCROLL_DEMO.h}
                      loading="lazy"
                      style={{ "--end": `${-(1 - 844 / 390 / (SCROLL_DEMO.h / SCROLL_DEMO.w)) * 100}%` } as CSSProperties}
                    />
                  </div>
                </div>
                <figcaption>
                  <a href="/w/showcase-letters?lang=en" target="_blank" rel="noopener noreferrer">
                    Try Love Letters live<span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </figcaption>
              </Reveal>
            </div>
          </div>
        </section>

        {/* 5 · How it works: a dark band with the gold ribbon envelope */}
        <section id="process" className="lx-sec lx-process" aria-labelledby="process-h">
          <img src="/landing/leaf-a.webp" alt="" className="lx-deco lx-process-leaf" loading="lazy" />
          <div className="lx-wrap lx-process-in">
            <Reveal variant="zoom" className="lx-envelope">
              <img src="/landing/envelope-line.webp" alt="" loading="lazy" />
            </Reveal>
            <div>
              <Heading id="process-h" label="How it works">
                Ready in three easy steps
              </Heading>
              <ol className="lx-steps">
                {STEPS.map((s, i) => (
                  <Reveal as="li" key={s.n} delay={i * 100}>
                    <span className="font-display lx-step-n">{s.n}</span>
                    <div>
                      <h3 className="font-display">{s.t}</h3>
                      <p>{s.s}</p>
                    </div>
                  </Reveal>
                ))}
              </ol>
              <p className="lx-process-cta">
                <a href={MESSENGER_URL} target="_blank" rel="noopener noreferrer" className="gbtn lx-btn-light">
                  Start on Messenger
                </a>
              </p>
            </div>
          </div>
        </section>

        {/* 6 · Pricing */}
        <section id="pricing" className="lx-sec lx-pricing" aria-labelledby="pricing-h">
          <div className="lx-wrap">
            <Heading id="pricing-h" label="Pricing" sub="One payment per invitation, in Burmese, English or the languages your guests read. Save up to 50% at launch.">
              Simple, honest prices
            </Heading>
            {/* Prices depend on the visitor's country, from their IP: kyat in Myanmar, US dollars elsewhere. */}
            <Suspense fallback={<Levels currency="MMK" heading="h3" />}>
              <VisitorLevels />
            </Suspense>
            <p className="mt-10 text-center">
              <Link href="/pricing" className="obtn">
                Compare every plan
              </Link>
            </p>
          </div>
        </section>

        {/* 7 · Questions: heading and The Day card on its plate beside the answers */}
        <section id="faq" className="lx-sec lx-faq" aria-labelledby="faq-h">
          <div className="lx-wrap lx-faq-in">
            <div className="lx-faq-side">
              <Heading id="faq-h" label="FAQ">
                Questions, answered
              </Heading>
              <div className="lx-process-pic" aria-hidden>
                <img src="/landing/plate.webp" alt="" loading="lazy" />
                <div className="lx-plate-card">
                  <img src="/landing/bouq-line.webp" alt="" loading="lazy" />
                  <span className="script">The Day</span>
                  <span className="caps2">Digital Invitations</span>
                </div>
              </div>
            </div>
            <div>
              <div className="lx-faq-list">
                {FAQ.map((f) => (
                  <details key={f.q}>
                    <summary className="font-display">{f.q}</summary>
                    <p>{f.a}</p>
                  </details>
                ))}
              </div>
              <p className="lx-faq-more">
                Still have a question?{" "}
                <a href={MESSENGER_URL} target="_blank" rel="noopener noreferrer">
                  Ask us on Messenger
                </a>
              </p>
            </div>
          </div>
        </section>

        {/* 8 · Contact */}
        <section id="contact" className="lx-sec lx-contact" aria-labelledby="contact-h">
          <div className="lx-wrap lx-contact-in">
            <Reveal className="lx-contact-copy">
              <p className="caps2 lx-label">Let&rsquo;s begin</p>
              <h2 id="contact-h" className="font-display lx-h2">
                Let&rsquo;s make your day unforgettable
              </h2>
              <div className="rule mt-5 lx-rule-left" style={{ fontSize: 14 }} aria-hidden>
                <Heart />
              </div>
              <p className="lx-sub lx-sub-left">Tell us about your celebration on Messenger. We&rsquo;ll help you choose a design and set up your invitation.</p>
              <div className="lx-ctas lx-ctas-left">
                <a href={MESSENGER_URL} target="_blank" rel="noopener noreferrer" className="gbtn">
                  Message us on Messenger
                </a>
                <a href="#designs" className="obtn">
                  See live designs
                </a>
              </div>
            </Reveal>
            <Reveal variant="zoom" className="lx-contact-pic">
              <img src="/landing/dried.webp" alt="" className="lx-dried lx-dried-back" loading="lazy" />
              <div className="lx-wreath-card">
                <img src="/landing/wreath-line.webp" alt="" loading="lazy" />
                <span className="script">The Day</span>
              </div>
              <img src="/landing/dried.webp" alt="" className="lx-dried lx-dried-front" loading="lazy" />
            </Reveal>
          </div>
        </section>
      </main>

      <footer className="lx-footer">
        <div className="lx-wrap lx-footer-in">
          <a href="#top" className="flex items-baseline gap-2.5">
            <span className="script text-[1.9rem] leading-none text-[#3b3632]">The Day</span>
            <span className="caps2 text-[0.68rem] text-[#5c524b]">Digital Invitations</span>
          </a>
          <nav className="font-display" aria-label="Footer">
            <Link href="/showcase">Designs</Link>
            <Link href="/pricing">Pricing</Link>
            <a href="#faq">FAQ</a>
            <a href={MESSENGER_URL} target="_blank" rel="noopener noreferrer">
              Messenger
            </a>
          </nav>
          <p className="text-sm text-[#5c524b]">
            &copy; <CurrentYear /> The Day. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
