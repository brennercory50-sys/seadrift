import Image from "next/image";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import styles from "@/components/broadcast/broadcast.module.css";
import pages from "@/components/broadcast/pages.module.css";
import { Explore } from "@/components/broadcast/Explore";
import { PageHero } from "@/components/broadcast/PageHero";
import { PartyBand } from "@/components/broadcast/PartyBand";
import { SectionHead } from "@/components/broadcast/SectionHead";
import { fontVariables } from "@/components/broadcast/fonts";
import {
  ADDRESS,
  DIRECTIONS_URL,
  EMAIL,
  FACEBOOK_URL,
  HAPPY_HOUR,
  HOURS,
  INSTAGRAM_URL,
  PHONE,
  SCREENS,
  TEL,
} from "@/lib/business";
import {
  breadcrumbNode,
  businessNode,
  graph,
  pageMetadata,
  webPageNode,
  websiteNode,
  type Crumb,
} from "@/lib/seo";
import { BARTENDERS } from "@/lib/staff";
import beach from "@/public/photos/beach.jpg";
import storefront from "@/public/seadrift-exterior.jpg";

const PATH = "/about";
const TITLE = "About Seadrift Sports Bar & Grill | Ormond Beach, FL";
const DESCRIPTION =
  "Seadrift is a local sports bar and grill on Ocean Shore Blvd in Ormond Beach, FL. Good times, cold drinks, great people. Meet the crew and come see us.";

export const metadata = pageMetadata({
  path: PATH,
  title: TITLE,
  description: DESCRIPTION,
  shareTitle: "About Seadrift: good times, cold drinks, great people",
});

const CRUMBS: Crumb[] = [
  { name: "Home", path: "/" },
  { name: "About", path: PATH },
];

const VALUES = [
  {
    when: "Everyone's welcome",
    title: "Local hangout",
    text: "Whether you're here for the game, the music or just to hang with friends, you're always welcome.",
    tags: ["Regulars", "Visitors", "Browns Backers"],
  },
  {
    when: "Inside & out",
    title: "Smoke-free",
    text: "Seadrift is smoke-free inside, with plenty of outdoor seating for guests who smoke.",
    tags: ["Outdoor seating"],
    tone: "paper",
  },
  {
    when: "Seven days a week",
    title: "Open late",
    text: "Open 11AM to 2AM every day, with the full menu until 1AM and happy hour from 11 to 7.",
    tags: ["11AM – 2AM", "Kitchen till 1AM"],
    tone: "palm",
  },
];

const jsonLd = graph([
  businessNode,
  websiteNode,
  webPageNode({
    path: PATH,
    name: TITLE,
    description: DESCRIPTION,
    type: "AboutPage",
    image: "/seadrift-exterior.jpg",
  }),
  breadcrumbNode(PATH, CRUMBS),
]);

export default function AboutPage() {
  return (
    <>
      <JsonLd data={jsonLd} />
      <main id="main" className={`${styles.home} ${fontVariables}`}>
        <PageHero
          crumbs={CRUMBS}
          eyebrow="About Seadrift Sports Bar & Grill · Ormond Beach"
          title="Good times."
          accent="Great people."
          intro={
            <>
              Seadrift Sports Bar &amp; Grill is a local hangout on Ocean Shore Blvd in Ormond
              Beach. Whether you&apos;re here for the game, the music or just to hang with
              friends, you&apos;re always welcome.
            </>
          }
          ctas={
            <>
              <Link className={`${styles.btn} ${styles.btnTeal}`} href="/menu">
                View the menu
              </Link>
              <a className={`${styles.btn} ${styles.btnWhite}`} href={DIRECTIONS_URL}>
                Get directions
              </a>
            </>
          }
          photo={beach}
          photoPosition="40% 60%"
          stats={[
            { label: "Open", value: "Every day" },
            { label: "Hours", value: HOURS.open },
            { label: "Screens", value: String(SCREENS) },
            { label: "Inside", value: "Smoke-free" },
          ]}
        />

        <section className={styles.section} aria-labelledby="sign-title">
          <div className="wrap">
            <div className={pages.feature}>
              <div className={pages.featureMedia}>
                <Image
                  src={storefront}
                  alt="The front of Seadrift Sports Bar & Grill, with its sign reading Food, Drinks, Pool, Darts, and picnic tables outside"
                  fill
                  placeholder="blur"
                  sizes="(max-width: 1100px) 93vw, 650px"
                  style={{ objectPosition: "6% center" }}
                />
              </div>
              <div className={pages.featureBody}>
                <span className={styles.kick}>Out front</span>
                <h2 id="sign-title">
                  Food. Drinks. <em>Pool. Darts.</em>
                </h2>
                <p>
                  That&apos;s what the sign out front on Ocean Shore Blvd says, and it&apos;s a
                  fair summary. Seadrift is a sports bar and grill: a full kitchen serving
                  wings, burgers, handhelds and pizza until 1AM, a bar with $5 drafts at happy
                  hour, three pool tables and four dartboards.
                </p>
                <p>
                  Add 42 TVs with every NFL and college football game, karaoke twice a week,
                  live entertainment on the light-up dance floor every weekend, pinball, air
                  hockey and arcade games, and you&apos;ve got the rest.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className={styles.section} aria-labelledby="house-title">
          <div className="wrap">
            <SectionHead id="house-title" kick="The house" title="What we're" accent="about" />
            <ul className={pages.cards}>
              {VALUES.map((value) => (
                <li className={pages.card} key={value.title} data-tone={value.tone}>
                  <span className={pages.cardWhen}>{value.when}</span>
                  <h3>{value.title}</h3>
                  <p>{value.text}</p>
                  <ul className={pages.tags}>
                    {value.tags.map((tag) => (
                      <li key={tag}>{tag}</li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className={styles.section} aria-labelledby="crew-title">
          <div className="wrap">
            <SectionHead id="crew-title" kick="The crew" title="Behind the" accent="bar">
              <p>The bartenders who keep Seadrift running.</p>
            </SectionHead>
            <ul className={styles.lineup}>
              {BARTENDERS.map((person) => (
                <li className={styles.player} key={person.id}>
                  <span className={styles.big} aria-hidden="true">
                    {person.name.charAt(0)}
                  </span>
                  <span className={styles.pos}>Bartender</span>
                  <h3>{person.name}</h3>
                  <p>{person.role ?? "Behind the bar"}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className={styles.section} id="visit" aria-labelledby="visit-title">
          <div className="wrap">
            <SectionHead id="visit-title" kick="Visit" title="Come" accent="see us">
              <div className={styles.ctas}>
                <a className={`${styles.btn} ${styles.btnTeal} ${styles.btnSm}`} href={DIRECTIONS_URL}>
                  Get directions
                </a>
                <a className={`${styles.btn} ${styles.btnWhite} ${styles.btnSm}`} href={TEL}>
                  Call
                </a>
              </div>
            </SectionHead>
            <dl className={pages.visit}>
              <div>
                <dt>Address</dt>
                <dd>
                  <b>{ADDRESS.street}</b>
                  {ADDRESS.city}, {ADDRESS.region} {ADDRESS.postalCode}
                  <br />
                  On A1A in Ormond Beach
                </dd>
              </div>
              <div>
                <dt>Hours</dt>
                <dd>
                  <b>Daily {HOURS.open}</b>
                  Full menu {HOURS.kitchen}, fried food till 2AM
                  <br />
                  Happy hour {HAPPY_HOUR.daily}, all day Sunday
                </dd>
              </div>
              <div>
                <dt>Contact</dt>
                <dd>
                  <b>
                    <a href={TEL}>{PHONE}</a>
                  </b>
                  <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
                  <br />
                  <a href={FACEBOOK_URL}>Facebook</a> · <a href={INSTAGRAM_URL}>Instagram</a>
                </dd>
              </div>
            </dl>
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
