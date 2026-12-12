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
import { SectionHead } from "@/components/broadcast/SectionHead";
import { WeekGuide } from "@/components/broadcast/WeekGuide";
import { fontVariables } from "@/components/broadcast/fonts";
import { facts } from "@/lib/server/facts";
import { getGamesBoard } from "@/lib/games";
import { formatPrice } from "@/lib/menu";
import { featuredItems, getSports } from "@/lib/server/content";
import {
  businessNode,
  eventNodes,
  graph,
  pageMetadata,
  webPageNode,
  websiteNode,
} from "@/lib/seo";
import { TonightBoard } from "@/components/broadcast/TonightBoard";
import aerial from "@/public/photos/aerial.jpg";

const TITLE = "Seadrift Sports Bar & Grill | Sports Bar in Ormond Beach, FL";
const DESCRIPTION =
  "Sports bar & grill on A1A in Ormond Beach, FL: 42 TVs, every NFL & college game, happy hour 11AM–7PM daily, karaoke, live music, pool and darts. Food till 1AM.";

export const metadata = pageMetadata({
  path: "/",
  title: TITLE,
  description: DESCRIPTION,
  shareTitle: "Seadrift Sports Bar & Grill | Ormond Beach, FL",
});

function jsonLd() {
  return graph([
    businessNode(),
    websiteNode,
    webPageNode({ path: "/", name: TITLE, description: DESCRIPTION, image: "/hero-poster.jpg" }),
    ...eventNodes(),
  ]);
}

const FAVORITE_IDS = ["touchdown-wings", "seadrift-sampler", "gator-bites", "swiss-burger"];

export default async function Home() {
  const { DIRECTIONS_URL, PHONE, TEL } = facts();
  const FAVORITES = featuredItems(FAVORITE_IDS);
  const sports = getSports();
  const games = await getGamesBoard(new Date(), sports.leagues);

  return (
    <>
      <JsonLd data={jsonLd()} />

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
                42 screens with every NFL and college game, pool and darts all day, and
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

        <TonightBoard />

        <section
          className={styles.section}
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
            {sports.note && <p className={styles.gamesNote}>{sports.note}</p>}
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

        <section
          className={styles.section}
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
