import Image from "next/image";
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
import { facts } from "@/lib/server/facts";
import { formatPrice } from "@/lib/menu";
import { featuredItems } from "@/lib/server/content";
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
import bar from "@/public/photos/bar.jpg";
import tacos from "@/public/photos/tacos.jpg";

const PATH = "/happy-hour";
const TITLE = "Happy Hour in Ormond Beach | $5 Drafts 11AM–7PM | Seadrift";
const DESCRIPTION =
  "Happy hour every day 11AM–7PM and all day Sunday at Seadrift Sports Bar & Grill in Ormond Beach: $5 drafts, wings, burgers and food till 1AM.";

export const metadata = pageMetadata({
  path: PATH,
  title: TITLE,
  description: DESCRIPTION,
  shareTitle: "Happy hour at Seadrift: $5 drafts, 11AM to 7PM daily",
});

const CRUMBS: Crumb[] = [
  { name: "Home", path: "/" },
  { name: "Happy hour", path: PATH },
];

const FAQS: FaqItem[] = [
  {
    q: "When is happy hour at Seadrift?",
    a: "Happy hour is every day from 11AM to 7PM, and all day on Sunday.",
  },
  {
    q: "How much are drafts during happy hour?",
    a: "Draft beers are $5 during happy hour, down from $7.",
  },
  {
    q: "Is there happy hour on Sunday?",
    a: "Yes. On Sundays happy hour runs all day, from open at 11AM to close at 2AM.",
  },
  {
    q: "How late is the kitchen open?",
    a: "The full menu is served from 11AM to 1AM every day. From 1AM until close at 2AM, the kitchen does fried food only.",
  },
  {
    q: "Are there food specials during the week?",
    a: "Yes. Every Tuesday is Taco Tuesday, with tacos all day, and every Friday is Fish Friday. Ask the bar about the current special and price.",
  },
  {
    q: "Where is Seadrift?",
    a: "Seadrift is at 1368 Ocean Shore Blvd (A1A) in Ormond Beach, FL 32176. Call 386-333-9786.",
  },
];

const FOOD_IDS = ["touchdown-wings", "gator-bites", "cheese-wave-curds", "swiss-burger"];

const SPECIALS = [
  {
    when: "Every Tuesday · all day",
    title: "Taco Tuesday",
    text: "Tacos all day, every Tuesday. Pair them with a $5 draft before 7PM.",
    tags: ["All day"],
    photo: tacos,
    photoAlt:
      "Two tacos piled with shredded cheese, lettuce, tomato and onion, with sour cream and salsa, in a checkered basket at Seadrift",
  },
  {
    when: "Every Friday",
    title: "Fish Friday",
    text: "Fish Friday is a weekly tradition. Ask the bar about the current special and price.",
    tags: ["Call for details"],
  },
  {
    when: "Every Sunday · open to close",
    title: "All-day happy hour",
    text: "Sunday happy hour never stops: $5 drafts all day, with every NFL game on and karaoke at 9PM.",
    tags: ["$5 drafts", "Karaoke 9PM"],
    tone: "palm",
  },
];

function jsonLd() {
  return graph([
    businessNode(),
    websiteNode,
    webPageNode({
      path: PATH,
      name: TITLE,
      description: DESCRIPTION,
      faqs: FAQS,
      image: "/photos/bar.jpg",
    }),
    breadcrumbNode(PATH, CRUMBS),
  ]);
}

export default function HappyHourPage() {
  const { HAPPY_HOUR, HOURS, PHONE, TEL } = facts();
  const FOOD = featuredItems(FOOD_IDS);
  return (
    <>
      <JsonLd data={jsonLd()} />
      <main id="main" className={`${styles.home} ${fontVariables}`}>
        <PageHero
          crumbs={CRUMBS}
          eyebrow="Happy hour & late-night food · Ormond Beach"
          title="Happy hour"
          accent="11 to 7."
          intro={
            <>
              $5 drafts every day from 11AM to 7PM, and all day on Sunday. Then the kitchen
              keeps going: the full menu till 1AM, fried food till close.
            </>
          }
          ctas={
            <>
              <Link className={`${styles.btn} ${styles.btnTeal}`} href="/menu">
                View the menu
              </Link>
              <a className={`${styles.btn} ${styles.btnWhite}`} href={TEL}>
                Call {PHONE}
              </a>
            </>
          }
          photo={bar}
          stats={[
            { label: "Happy hour", value: HAPPY_HOUR.daily },
            { label: "Sunday", value: HAPPY_HOUR.sunday },
            { label: "Drafts", value: HAPPY_HOUR.draft },
            { label: "Kitchen", value: "Till 1AM" },
          ]}
        />

        <section className={styles.section} aria-labelledby="deal-title">
          <div className="wrap">
            <SectionHead id="deal-title" kick="Happy hour" title="The" accent="deal" />
            <div className={pages.split}>
              <div className={pages.prose}>
                <h3>Every day, 11AM to 7PM</h3>
                <p>
                  Happy hour at Seadrift starts when we open at 11AM and runs until 7PM, Monday
                  through Saturday. On Sundays it doesn&apos;t stop: happy hour pricing runs
                  all day, through every game and into karaoke at 9PM.
                </p>
                <p>
                  During happy hour, draft beers drop from <strong>$7 to $5</strong>. Pull up a
                  seat at the bar, find your game on one of 42 screens and settle in.
                </p>
                <h3>Then stay for dinner</h3>
                <p>
                  The kitchen serves the full <Link href="/menu">menu</Link>{" "}
                  from 11AM to 1AM, so happy hour turns into dinner without moving: wings,
                  burgers, handhelds, pizza and seafood starters. From 1AM until close it&apos;s
                  fried food only.
                </p>
                <p>
                  Happy hour is a good warm-up for the night, too. See what&apos;s on{" "}
                  <Link href="/events">this week</Link>: karaoke, live entertainment and free
                  pool.
                </p>
              </div>

              <div className={pages.board}>
                <div className={pages.boardHead}>
                  <span>Happy hour</span>
                  <span>Seadrift</span>
                </div>
                <dl className={pages.boardRows}>
                  <div className={pages.boardRow}>
                    <dt>Mon – Sat</dt>
                    <dd>{HAPPY_HOUR.daily}</dd>
                  </div>
                  <div className={pages.boardRow} data-hot>
                    <dt>Sunday</dt>
                    <dd>All day</dd>
                  </div>
                </dl>
                <div className={pages.deal}>
                  <span className={pages.dealPrice}>{HAPPY_HOUR.draft}</span>
                  <span className={pages.dealText}>
                    <b>Draft beer</b>
                    <span>Usually {HAPPY_HOUR.draftRegular}</span>
                  </span>
                </div>
                <dl className={pages.boardRows}>
                  <div className={pages.boardRow}>
                    <dt>Full menu</dt>
                    <dd>{HOURS.kitchen}</dd>
                  </div>
                  <div className={pages.boardRow}>
                    <dt>Fried food</dt>
                    <dd>{HOURS.lateKitchen}</dd>
                  </div>
                </dl>
              </div>
            </div>
          </div>
        </section>

        <section className={styles.section} aria-labelledby="food-title">
          <div className="wrap">
            <SectionHead id="food-title" kick="Kitchen" title="Food till" accent="1AM">
              <div className={styles.ctas}>
                <Link className={`${styles.btn} ${styles.btnWhite} ${styles.btnSm}`} href="/menu">
                  Full menu
                </Link>
                <a className={`${styles.btn} ${styles.btnTeal} ${styles.btnSm}`} href={TEL}>
                  Call to order
                </a>
              </div>
            </SectionHead>
            <ol className={styles.favorites}>
              {FOOD.map((item, index) => (
                <li className={styles.food} key={item.id}>
                  <span className={styles.rank} aria-hidden="true">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  {item.hot && <span className={styles.popular}>Popular</span>}
                  <h3>{item.name}</h3>
                  {item.desc && <p>{item.desc}</p>}
                  <span className={styles.price}>{formatPrice(item.priceCents)}</span>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className={styles.section} aria-labelledby="specials-title">
          <div className="wrap">
            <SectionHead id="specials-title" kick="Every week" title="Weekly" accent="specials">
              <p>Food and drink deals worth planning the week around.</p>
            </SectionHead>
            <ul className={pages.cards}>
              {SPECIALS.map((special) => (
                <li className={pages.card} key={special.title} data-tone={special.tone}>
                  {special.photo && (
                    <Image
                      className={pages.cardPhoto}
                      src={special.photo}
                      alt={special.photoAlt}
                      sizes="(max-width: 760px) 100vw, (max-width: 1100px) 50vw, 400px"
                      placeholder="blur"
                    />
                  )}
                  <span className={pages.cardWhen}>{special.when}</span>
                  <h3>{special.title}</h3>
                  <p>{special.text}</p>
                  <ul className={pages.tags}>
                    {special.tags.map((tag) => (
                      <li key={tag}>{tag}</li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className={styles.section} aria-labelledby="faq-title">
          <div className="wrap">
            <SectionHead id="faq-title" kick="Questions" title="Happy hour" accent="FAQ" />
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
