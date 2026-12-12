import Image from "next/image";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import styles from "@/components/broadcast/broadcast.module.css";
import { Crawl } from "@/components/broadcast/Crawl";
import { GamesBoard } from "@/components/broadcast/GamesBoard";
import { LiveBug } from "@/components/broadcast/LiveBug";
import { LowerThird } from "@/components/broadcast/LowerThird";
import { NextUp } from "@/components/broadcast/NextUp";
import { PartyBand } from "@/components/broadcast/PartyBand";
import { RunOfShow } from "@/components/broadcast/RunOfShow";
import { SectionHead } from "@/components/broadcast/SectionHead";
import { WeekGuide } from "@/components/broadcast/WeekGuide";
import { fontVariables } from "@/components/broadcast/fonts";
import { DIRECTIONS_URL, PHONE, TEL } from "@/lib/business";
import { getGamesBoard } from "@/lib/games";
import { formatPrice, getMenuItem, type MenuItem } from "@/lib/menu";
import {
  businessNode,
  eventNodes,
  graph,
  pageMetadata,
  webPageNode,
  websiteNode,
} from "@/lib/seo";
import { BARTENDERS } from "@/lib/staff";
import aerial from "@/public/photos/aerial.jpg";
import bar from "@/public/photos/bar.jpg";
import beach from "@/public/photos/beach.jpg";
import mainRoom from "@/public/photos/main-room.jpg";
import storefront from "@/public/seadrift-exterior.jpg";
import pool from "@/public/photos/pool.jpg";

const TITLE = "Seadrift Sports Bar & Grill | Sports Bar in Ormond Beach, FL";
const DESCRIPTION =
  "Sports bar & grill on A1A in Ormond Beach, FL: 42 TVs, every NFL & college game, happy hour 11AM–7PM daily, karaoke, live music, pool and darts. Food till 1AM.";

export const metadata = pageMetadata({
  path: "/",
  title: TITLE,
  description: DESCRIPTION,
  shareTitle: "Seadrift Sports Bar & Grill | Ormond Beach, FL",
});

const jsonLd = graph([
  businessNode,
  websiteNode,
  webPageNode({ path: "/", name: TITLE, description: DESCRIPTION, image: "/hero-poster.jpg" }),
  ...eventNodes,
]);

const FEEDS = [
  { photo: mainRoom, cam: "Cam 1 · Main room", title: "42 screens", note: "Every NFL & college game", position: "center 30%" },
  { photo: bar, cam: "Cam 2 · Bar", title: "The bar", position: "center" },
  { photo: pool, cam: "Cam 3 · Pool", title: "Pool & darts", position: "68% center" },
  { photo: storefront, cam: "Cam 4 · Out front", title: "Out front", position: "center" },
  { photo: beach, cam: "Cam 5 · Ormond Beach", title: "The beach", position: "40% 60%" },
];

const FAVORITE_IDS = ["touchdown-wings", "seadrift-sampler", "gator-bites", "swiss-burger"];
const FAVORITES = FAVORITE_IDS.map((id) => getMenuItem(id)).filter(
  (item): item is MenuItem => item !== undefined,
);

const FACTS = [
  {
    label: "Happy hour",
    title: "$5 drafts",
    text: "Happy hour every day from 11AM to 7PM, and all day on Sunday.",
    href: "/happy-hour",
    cta: "Happy hour",
  },
  {
    label: "Game day",
    title: "42 screens",
    text: "Every NFL and college football game. Home of the Ormond Beach Browns Backers.",
    href: "/game-day",
    cta: "Game day",
  },
  {
    label: "Kitchen",
    title: "Food till 1AM",
    text: "The full menu runs 11AM to 1AM every day. From 1AM to 2AM it's fried food only.",
    href: "/menu",
    cta: "The menu",
  },
  {
    label: "Game room",
    title: "Pool & darts",
    text: "3 pool tables, 4 dartboards, pinball, air hockey and arcade games. Free pool Monday and Thursday.",
    href: "/events",
    cta: "This week",
  },
  {
    label: "Nights",
    title: "Live music",
    text: "Live entertainment Friday and Saturday on the light-up dance floor, with no cover. Karaoke Thursday and Sunday.",
    href: "/events",
    cta: "Events",
  },
  {
    label: "Inside",
    title: "Smoke-free",
    text: "The only smoke-free bar in the area, with plenty of outdoor seating for smokers.",
    href: "/about",
    cta: "About Seadrift",
  },
];

export default async function Home() {
  const games = await getGamesBoard();

  return (
    <>
      <JsonLd data={jsonLd} />

      <main id="main" className={`${styles.home} ${fontVariables}`}>
        <section className={styles.hero} aria-labelledby="hero-title">
          <div className={styles.heroMedia} aria-hidden="true">
            <video
              className={styles.heroVideo}
              autoPlay
              muted
              loop
              playsInline
              poster="/hero-poster.jpg"
            >
              <source src="/hero.mp4" type="video/mp4" />
            </video>
          </div>

          <div className={`wrap ${styles.heroTop}`}>
            <LiveBug />
            <NextUp />
          </div>

          <div className={`wrap ${styles.heroBody}`}>
            <div className={styles.copy}>
              <h1 id="hero-title">
                <span className={styles.eyebrow}>Seadrift Sports Bar &amp; Grill · Ormond Beach</span>
                <span className={styles.h1Line}>Game</span>
                <span className={`${styles.h1Line} ${styles.h1Accent}`}>on.</span>
              </h1>
              <p>
                42 screens with every NFL and college game, pool and darts all day, and a
                the full menu till 1AM and fried food till 2AM on Ocean Shore Blvd.
              </p>
              <div className={styles.ctas}>
                <Link className={`${styles.btn} ${styles.btnTeal}`} href="/menu">
                  View the menu
                </Link>
                <a className={`${styles.btn} ${styles.btnWhite}`} href={TEL}>
                  Call {PHONE}
                </a>
              </div>
            </div>
            <LowerThird />
          </div>

          <Crawl />
        </section>

        <section
          className={`${styles.section} ${styles.photoSection}`}
          id="games"
          aria-labelledby="games-title"
        >
          <div className="wrap">
            <SectionHead id="games-title" kick="On the screens" title="Who's" accent="playing">
              <p>
                Today&apos;s games with start times, channels and live scores, updated all day.
                Want yours on? Just ask the bar.
              </p>
            </SectionHead>
            <GamesBoard initial={games} />
          </div>
        </section>

        <section className={styles.section} id="tonight" aria-labelledby="tonight-title">
          <div className="wrap">
            <div className={styles.head}>
              <div>
                <span className={styles.kick}>Today</span>
                <h2 id="tonight-title">
                  Run of <em>show</em>
                </h2>
              </div>
              <p>Everything happening at the bar today, from open to close.</p>
            </div>
            <RunOfShow />
          </div>
        </section>

        <section className={styles.section} id="gallery" aria-label="Inside Seadrift">
          <div className="wrap">
            <SectionHead kick="Multiview" title="Inside" accent="Seadrift">
              <p>The screens, the bar, the pool tables, the patio out front and the beach.</p>
            </SectionHead>
            <div className={styles.mv}>
              {FEEDS.map((feed, index) => (
                <figure className={styles.feed} key={feed.cam}>
                  <Image
                    src={feed.photo}
                    alt=""
                    fill
                    placeholder="blur"
                    sizes={
                      index === 0
                        ? "(max-width: 760px) 93vw, 620px"
                        : "(max-width: 760px) 46vw, 310px"
                    }
                    style={{ objectPosition: feed.position }}
                  />
                  <span className={styles.cam}>
                    <i aria-hidden="true" />
                    {feed.cam}
                  </span>
                  <figcaption>
                    {feed.title}
                    {feed.note && <small>{feed.note}</small>}
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>

        <section className={styles.section} aria-label="Bartenders">
          <div className="wrap">
            <SectionHead kick="The crew" title="Starting" accent="lineup">
              <p>The bartenders running the show at Seadrift.</p>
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

        <section className={styles.section} id="events" aria-label="Weekly schedule">
          <div className="wrap">
            <SectionHead kick="Schedule" title="The week's" accent="programming">
              <div className={styles.ctas}>
                <Link className={`${styles.btn} ${styles.btnWhite} ${styles.btnSm}`} href="/events">
                  All events
                </Link>
                <a className={`${styles.btn} ${styles.btnTeal} ${styles.btnSm}`} href={TEL}>
                  Book a party
                </a>
              </div>
            </SectionHead>
            <WeekGuide />
          </div>
        </section>

        <section className={styles.section} aria-label="Fan favorites">
          <div className="wrap">
            <SectionHead kick="Halftime" title="Fan" accent="favorites">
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
              {FAVORITES.map((item, index) => (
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

        <section className={styles.section} id="about" aria-label="Good to know">
          <div className="wrap">
            <SectionHead kick="Scouting report" title="Good to" accent="know">
              <p>
                Your local hangout for good food, cold drinks and games. Whether you&apos;re here
                for the game, the music or just to hang with friends, you&apos;re always welcome.{" "}
                <Link href="/sports-bar-ormond-beach">Everything at Seadrift</Link>.
              </p>
            </SectionHead>
            <ul className={styles.facts}>
              {FACTS.map((fact) => (
                <li className={styles.fact} key={fact.title}>
                  <span className={styles.factLabel}>{fact.label}</span>
                  <h3>{fact.title}</h3>
                  <p>{fact.text}</p>
                  <Link className={styles.factLink} href={fact.href}>
                    {fact.cta}
                    <span className={styles.sr}>: {fact.title}</span>
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M5 12h12m-5-6 6 6-6 6" />
                    </svg>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section
          className={`${styles.section} ${styles.photoSection} ${styles.photoShore}`}
          aria-label="Location"
        >
          <div className="wrap">
            <SectionHead kick="Location" title="Where to" accent="find us">
              <p>On Ocean Shore Blvd in Ormond Beach, open every day from 11AM to 2AM.</p>
            </SectionHead>
            <div className={styles.shot}>
              <div className={styles.shotMedia}>
              <Image
                src={aerial}
                alt="Aerial view of the Seadrift building on Ocean Shore Blvd with the ocean behind it"
                fill
                placeholder="blur"
                sizes="(max-width: 1240px) 93vw, 1240px"
              />
              <svg
                className={styles.tele}
                viewBox="0 0 1600 900"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <path d="M612 556 C650 470 1120 462 1178 548 C1228 628 860 712 668 684 C560 668 560 598 640 540" />
                <path d="M300 236 C350 350 440 440 560 520" />
                <path d="M560 520 L512 512 M560 520 L546 474" />
                <text x="150" y="214">
                  WE&apos;RE RIGHT HERE
                </text>
                <path d="M1300 196 C1296 230 1300 262 1306 296" />
                <path d="M1306 296 L1282 262 M1306 296 L1322 260" />
                <text x="1210" y="176">
                  THE BEACH
                </text>
              </svg>
              </div>
              <div className={styles.locbar}>
                <address className={styles.locAddress}>
                  <b>1368 Ocean Shore Blvd</b>
                  <span>Ormond Beach, FL 32176</span>
                </address>
                <div className={styles.locHours}>
                  Open daily 11AM – 2AM
                  <br />
                  Full menu till 1AM
                  <br />
                  Fried food till 2AM
                </div>
              </div>
              <div className={styles.locbtns}>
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

        <PartyBand />
      </main>
    </>
  );
}
