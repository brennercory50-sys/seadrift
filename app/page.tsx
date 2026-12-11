import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Saira, Saira_Condensed } from "next/font/google";
import styles from "@/components/broadcast/broadcast.module.css";
import { Crawl } from "@/components/broadcast/Crawl";
import { LiveBug } from "@/components/broadcast/LiveBug";
import { LowerThird } from "@/components/broadcast/LowerThird";
import { NextUp } from "@/components/broadcast/NextUp";
import { OnTonight } from "@/components/broadcast/OnTonight";
import { RunOfShow } from "@/components/broadcast/RunOfShow";
import { WeekGuide } from "@/components/broadcast/WeekGuide";
import { formatPrice, getMenuItem, type MenuItem } from "@/lib/menu";
import { BARTENDERS, bartenderSubtitle } from "@/lib/staff";
import aerial from "@/public/photos/aerial.jpg";
import bar from "@/public/photos/bar.jpg";
import beach from "@/public/photos/beach.jpg";
import mainRoom from "@/public/photos/main-room.jpg";
import storefront from "@/public/seadrift-exterior.jpg";
import pool from "@/public/photos/pool.jpg";

const display = Saira_Condensed({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["600", "700", "800", "900"],
});

const text = Saira({
  variable: "--font-text",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: "Home",
  description:
    "Your favorite sports bar in Ormond Beach. Great food, ice cold drinks, karaoke, live music, pool, darts and arcade games. Every game, every Sunday. (386) 333-9786.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    siteName: "Seadrift Sports Bar & Grill",
    title: "Seadrift Sports Bar & Grill | Ormond Beach, FL",
    description:
      "Good times. Cold drinks. Great people. Your local hangout spot in Ormond Beach.",
    url: "https://www.seadriftobs.com/",
  },
  twitter: {
    card: "summary_large_image",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": ["BarOrPub", "Restaurant"],
      "@id": "https://www.seadriftobs.com/#bar",
      name: "Seadrift Sports Bar & Grill",
      url: "https://www.seadriftobs.com/",
      logo: "https://www.seadriftobs.com/brand/seadrift-logo.png",
      telephone: "+1-386-333-9786",
      email: "seadriftobs@gmail.com",
      servesCuisine: ["American", "Bar Food", "Seafood"],
      priceRange: "$",
      smokingAllowed: false,
      address: {
        "@type": "PostalAddress",
        streetAddress: "1368 Ocean Shore Blvd",
        addressLocality: "Ormond Beach",
        addressRegion: "FL",
        postalCode: "32176",
        addressCountry: "US",
      },
      openingHoursSpecification: [
        {
          "@type": "OpeningHoursSpecification",
          dayOfWeek: [
            "Monday",
            "Tuesday",
            "Wednesday",
            "Thursday",
            "Friday",
            "Saturday",
            "Sunday",
          ],
          opens: "11:00",
          closes: "02:00",
        },
      ],
      amenityFeature: [
        { "@type": "LocationFeatureSpecification", name: "Big screen TVs", value: true },
        { "@type": "LocationFeatureSpecification", name: "Pool tables", value: true },
        { "@type": "LocationFeatureSpecification", name: "Darts", value: true },
        { "@type": "LocationFeatureSpecification", name: "Arcade games", value: true },
        { "@type": "LocationFeatureSpecification", name: "Karaoke", value: true },
        { "@type": "LocationFeatureSpecification", name: "Live music", value: true },
        { "@type": "LocationFeatureSpecification", name: "Smoke-free indoors", value: true },
        { "@type": "LocationFeatureSpecification", name: "Outdoor seating", value: true },
      ],
      sameAs: ["https://www.facebook.com/seadriftsportsbarandgrill/"],
    },
    {
      "@type": "Event",
      "@id": "https://www.seadriftobs.com/#karaoke",
      name: "Karaoke Night at SeaDrift",
      description: "Karaoke every Sunday and Thursday from 9PM to 1AM.",
      eventSchedule: {
        "@type": "Schedule",
        byDay: ["https://schema.org/Sunday", "https://schema.org/Thursday"],
        startTime: "21:00",
        endTime: "01:00",
        repeatFrequency: "P1W",
      },
      eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
      location: { "@id": "https://www.seadriftobs.com/#bar" },
      organizer: { "@id": "https://www.seadriftobs.com/#bar" },
      isAccessibleForFree: true,
    },
    {
      "@type": "Event",
      "@id": "https://www.seadriftobs.com/#freepool",
      name: "Free Pool at SeaDrift",
      description: "Free pool all day every Monday and Thursday.",
      eventSchedule: {
        "@type": "Schedule",
        byDay: ["https://schema.org/Monday", "https://schema.org/Thursday"],
        startTime: "11:00",
        endTime: "02:00",
        repeatFrequency: "P1W",
      },
      eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
      location: { "@id": "https://www.seadriftobs.com/#bar" },
      organizer: { "@id": "https://www.seadriftobs.com/#bar" },
      isAccessibleForFree: true,
    },
    {
      "@type": "Event",
      "@id": "https://www.seadriftobs.com/#livemusic",
      name: "Live Entertainment at SeaDrift",
      description:
        "Live entertainment Friday and Saturday nights with a light up dance floor.",
      eventSchedule: {
        "@type": "Schedule",
        byDay: ["https://schema.org/Friday", "https://schema.org/Saturday"],
        startTime: "21:00",
        endTime: "01:00",
        repeatFrequency: "P1W",
      },
      eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
      location: { "@id": "https://www.seadriftobs.com/#bar" },
      organizer: { "@id": "https://www.seadriftobs.com/#bar" },
      isAccessibleForFree: true,
    },
    {
      "@type": "FAQPage",
      "@id": "https://www.seadriftobs.com/#faq",
      mainEntity: [
        {
          "@type": "Question",
          name: "How late is the kitchen open?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "The full menu is available from 11AM till 1AM, every day. From 1AM to 2AM we do fried food only.",
          },
        },
        {
          "@type": "Question",
          name: "Is SeaDrift smoke-free?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Yes. SeaDrift is the only smoke-free establishment in the area, with plenty of outdoor seating to accommodate smoking guests.",
          },
        },
        {
          "@type": "Question",
          name: "What nights is karaoke?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Karaoke is held Sundays and Thursdays from 9PM to 1AM.",
          },
        },
        {
          "@type": "Question",
          name: "When is free pool?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Free pool all day on Mondays and Thursdays.",
          },
        },
        {
          "@type": "Question",
          name: "Do you show all the football games?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Yes. We have all NFL and college football games across 42 flat screens throughout the bar.",
          },
        },
        {
          "@type": "Question",
          name: "Can I book a party at SeaDrift?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "We will help celebrate any party. Call 386-333-9786 and ask for a manager.",
          },
        },
      ],
    },
  ],
};

const PHONE = "386-333-9786";
const TEL = "tel:+13863339786";
const DIRECTIONS =
  "https://www.google.com/maps/dir/?api=1&destination=1368+Ocean+Shore+Blvd%2C+Ormond+Beach%2C+FL+32176";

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
    label: "Game day",
    title: "42 screens",
    text: "Every NFL and college football game, on 42 flat screens throughout the bar.",
  },
  {
    label: "Kitchen",
    title: "Food till 1AM",
    text: "The full menu runs 11AM to 1AM every day. From 1AM to 2AM it's fried food only.",
  },
  {
    label: "Inside",
    title: "Smoke-free",
    text: "The only smoke-free bar in the area, with plenty of outdoor seating for smokers.",
  },
  {
    label: "Games",
    title: "Pool, darts & arcade",
    text: "Pool tables and darts all day, every day, plus arcade games.",
  },
];

function SectionHead({
  kick,
  title,
  accent,
  children,
}: {
  kick: string;
  title: string;
  accent: string;
  children?: React.ReactNode;
}) {
  return (
    <div className={styles.head}>
      <div>
        <span className={styles.kick}>{kick}</span>
        <h2>
          {title} <em>{accent}</em>
        </h2>
      </div>
      {children}
    </div>
  );
}

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />

      <main id="main" className={`${styles.home} ${display.variable} ${text.variable}`}>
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
                kitchen open till 1AM on Ocean Shore Blvd.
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
                  {person.days && <OnTonight days={person.days} />}
                  <span className={styles.big} aria-hidden="true">
                    {person.name.charAt(0)}
                  </span>
                  <span className={styles.pos}>Bartender</span>
                  <h3>{person.name}</h3>
                  <p>{bartenderSubtitle(person) || "Behind the bar"}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className={styles.section} id="events" aria-label="Weekly schedule">
          <div className="wrap">
            <SectionHead kick="Schedule" title="The week's" accent="programming">
              <a className={`${styles.btn} ${styles.btnTeal} ${styles.btnSm}`} href={TEL}>
                Book a party
              </a>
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
                for the game, the music or just to hang with friends, you&apos;re always welcome.
              </p>
            </SectionHead>
            <ul className={styles.facts}>
              {FACTS.map((fact) => (
                <li className={styles.fact} key={fact.title}>
                  <span className={styles.factLabel}>{fact.label}</span>
                  <h3>{fact.title}</h3>
                  <p>{fact.text}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className={styles.section} aria-label="Location">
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
                  Kitchen till 1AM
                </div>
              </div>
              <div className={styles.locbtns}>
                <a className={`${styles.btn} ${styles.btnTeal}`} href={DIRECTIONS}>
                  Get directions
                </a>
                <a className={`${styles.btn} ${styles.btnWhite}`} href={TEL}>
                  Call
                </a>
              </div>
            </div>
          </div>
        </section>

        <section className={styles.party} aria-labelledby="party-title">
          <div className={styles.stripe} aria-hidden="true" />
          <div className={`wrap ${styles.partyInner}`}>
            <div>
              <h2 id="party-title">Bring the whole crew</h2>
              <p>
                We&apos;ll help celebrate any party: birthdays, game days, whatever you&apos;ve
                got. Call and ask for a manager.
              </p>
            </div>
            <a className={`${styles.btn} ${styles.btnInk}`} href={TEL}>
              Call {PHONE}
            </a>
          </div>
          <div className={styles.stripe} aria-hidden="true" />
        </section>
      </main>
    </>
  );
}
