import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import styles from "@/components/broadcast/broadcast.module.css";
import pages from "@/components/broadcast/pages.module.css";
import { Explore } from "@/components/broadcast/Explore";
import { Faq } from "@/components/broadcast/Faq";
import { PageHero } from "@/components/broadcast/PageHero";
import { PartyBand } from "@/components/broadcast/PartyBand";
import { SectionHead } from "@/components/broadcast/SectionHead";
import { fontVariables } from "@/components/broadcast/fonts";
import { DARTBOARDS, POOL_TABLES, SCREENS } from "@/lib/business";
import { facts, type Facts } from "@/lib/server/facts";
import {
  breadcrumbNode,
  businessNode,
  graph,
  pageMetadata,
  webPageNode,
  websiteNode,
  type Crumb,
  type Faq as FaqItem,
} from "@/lib/seo";
import aerial from "@/public/photos/aerial.jpg";

const PATH = "/sports-bar-ormond-beach";
const TITLE = "Sports Bar in Ormond Beach, FL | Seadrift Sports Bar & Grill";
const DESCRIPTION =
  "Smoke-free sports bar on A1A in Ormond Beach, FL: 42 TVs, every NFL & college game, happy hour 11AM–7PM, pool, darts, karaoke, live music, food till 1AM.";

export const metadata = pageMetadata({
  path: PATH,
  title: TITLE,
  description: DESCRIPTION,
  shareTitle: "Seadrift: the sports bar on A1A in Ormond Beach",
});

const CRUMBS: Crumb[] = [
  { name: "Home", path: "/" },
  { name: "Sports bar in Ormond Beach", path: PATH },
];

const FAQS: FaqItem[] = [
  {
    q: "What are Seadrift's hours?",
    a: "Seadrift is open every day from 11AM to 2AM. The kitchen serves the full menu until 1AM, then fried food until close.",
  },
  {
    q: "Where is Seadrift Sports Bar & Grill?",
    a: "Seadrift is at 1368 Ocean Shore Blvd, Ormond Beach, FL 32176, on A1A.",
  },
  {
    q: "Does Seadrift show NFL and college football?",
    a: "Yes. Seadrift shows every NFL and college football game, on 42 flat screens.",
  },
  {
    q: "Does Seadrift have a happy hour?",
    a: "Yes. Happy hour is every day from 11AM to 7PM and all day on Sunday, with $5 drafts.",
  },
  {
    q: "Does Seadrift have pool tables and darts?",
    a: "Yes: 3 pool tables and 4 dartboards, plus pinball, air hockey and arcade games. Pool is free all day on Mondays and Thursdays.",
  },
  {
    q: "Is Seadrift smoke-free?",
    a: "Yes. Seadrift is smoke-free inside, with outdoor seating for guests who smoke.",
  },
  {
    q: "How do I contact Seadrift?",
    a: "Call 386-333-9786 or email seadriftobs@gmail.com.",
  },
];

function glance(f: Facts) {
  const { ADDRESS, HOURS, HAPPY_HOUR } = f;
  return [
    { label: "Address", value: ADDRESS.street },
    { label: "Open daily", value: HOURS.open },
    { label: "Full menu", value: HOURS.kitchen },
    { label: "Happy hour", value: HAPPY_HOUR.daily },
    { label: "TVs", value: String(SCREENS) },
    { label: "Pool tables", value: String(POOL_TABLES) },
    { label: "Dartboards", value: String(DARTBOARDS) },
    { label: "Inside", value: "Smoke-free" },
  ];
}

function jsonLd() {
  return graph([
    businessNode(),
    websiteNode,
    webPageNode({
      path: PATH,
      name: TITLE,
      description: DESCRIPTION,
      faqs: FAQS,
      image: "/photos/aerial.jpg",
    }),
    breadcrumbNode(PATH, CRUMBS),
  ]);
}

export default function SportsBarPage() {
  const { ADDRESS, DIRECTIONS_URL, HAPPY_HOUR, HOURS, PHONE, TEL } = facts();
  return (
    <>
      <JsonLd data={jsonLd()} />
      <main id="main" className={`${styles.home} ${fontVariables}`}>
        <PageHero
          crumbs={CRUMBS}
          eyebrow="Sports bar & grill · Ormond Beach, FL"
          title="The sports bar"
          accent="on A1A."
          intro={
            <>
              Seadrift is a sports bar and grill on Ocean Shore Blvd in Ormond Beach: 42
              screens, a full kitchen till 1AM, pool and darts, karaoke and live music, open
              every day until 2AM.
            </>
          }
          ctas={
            <>
              <a className={`${styles.btn} ${styles.btnTeal}`} href={DIRECTIONS_URL}>
                Get directions
              </a>
              <a className={`${styles.btn} ${styles.btnWhite}`} href={TEL}>
                Call {PHONE}
              </a>
            </>
          }
          photo={aerial}
          stats={[
            { label: "Open daily", value: HOURS.open },
            { label: "TVs", value: String(SCREENS) },
            { label: "Happy hour", value: HAPPY_HOUR.daily },
            { label: "Kitchen", value: "Till 1AM" },
          ]}
        />

        <section className={styles.section} aria-labelledby="guide-title">
          <div className="wrap">
            <SectionHead id="guide-title" kick="Scouting report" title="Everything at" accent="Seadrift" />
            <div className={pages.split}>
              <div className={pages.prose}>
                <h3>A sports bar for Ormond Beach</h3>
                <p>
                  Seadrift Sports Bar &amp; Grill is at 1368 Ocean Shore Blvd, on A1A in Ormond
                  Beach, along the Ormond-by-the-Sea stretch of the coast. It&apos;s a local
                  hangout first: good food, cold drinks and great people, with a game on
                  wherever you look.
                </p>

                <h3>Every game, on 42 screens</h3>
                <p>
                  Every NFL and college football game plays on 42 flat screens throughout the
                  bar, and Seadrift is the home of the Ormond Beach Browns Backers.{" "}
                  <Link href="/game-day">Game day at Seadrift</Link>.
                </p>

                <h3>Happy hour and a late kitchen</h3>
                <p>
                  Happy hour runs every day from 11AM to 7PM, and all day on Sunday, with $5
                  drafts. The kitchen serves wings, burgers, handhelds, pizza and seafood
                  starters until 1AM, then fried food until close at 2AM. See{" "}
                  <Link href="/happy-hour">happy hour</Link> and the{" "}
                  <Link href="/menu">full menu</Link>.
                </p>

                <h3>Pool, darts and a game room</h3>
                <p>
                  Three pool tables, four dartboards, pinball, air hockey and arcade games,
                  with free pool all day on Mondays and Thursdays.
                </p>

                <h3>Karaoke and live music</h3>
                <p>
                  Karaoke runs every Thursday and Sunday from 9PM to 1AM. On Friday and Saturday
                  nights there&apos;s live entertainment on the light-up dance floor, with no
                  cover. See <Link href="/events">this week&apos;s events</Link>.
                </p>

                <h3>Smoke-free inside</h3>
                <p>
                  Seadrift is smoke-free inside, with outdoor seating for guests who&apos;d
                  rather be out there.
                </p>
              </div>

              <div className={pages.board}>
                <div className={pages.boardHead}>
                  <span>At a glance</span>
                  <span>Seadrift</span>
                </div>
                <dl className={pages.boardRows}>
                  {glance(facts()).map((row) => (
                    <div className={pages.boardRow} key={row.label}>
                      <dt>{row.label}</dt>
                      <dd>{row.value}</dd>
                    </div>
                  ))}
                </dl>
                <p className={pages.boardNote}>
                  {ADDRESS.street}, {ADDRESS.city}, {ADDRESS.region} {ADDRESS.postalCode} ·{" "}
                  <a href={TEL}>{PHONE}</a>
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className={styles.section} aria-labelledby="getting-title">
          <div className="wrap">
            <div className={pages.banner}>
              <span className={styles.kick}>Getting here</span>
              <h2 id="getting-title">
                Ocean Shore Blvd, <em>on A1A</em>
              </h2>
              <p>
                Seadrift is on Ocean Shore Blvd (A1A) in Ormond Beach, a short drive from
                Daytona Beach and Holly Hill, and right in the neighborhood for
                Ormond-by-the-Sea.
              </p>
              <div className={`${styles.ctas} ${pages.bannerCtas}`}>
                <a className={`${styles.btn} ${styles.btnTeal}`} href={DIRECTIONS_URL}>
                  Get directions
                </a>
                <a className={`${styles.btn} ${styles.btnWhite}`} href={TEL}>
                  Call
                </a>
              </div>
            </div>
          </div>
        </section>

        <section className={styles.section} aria-labelledby="faq-title">
          <div className="wrap">
            <SectionHead id="faq-title" kick="Questions" title="Seadrift" accent="FAQ" />
            <Faq faqs={FAQS} />
          </div>
        </section>

        <section className={styles.section} aria-labelledby="explore-title">
          <div className="wrap">
            <SectionHead id="explore-title" kick="Keep going" title="More at" accent="Seadrift" />
            <Explore current={PATH} />
          </div>
        </section>

        <PartyBand />
      </main>
    </>
  );
}
