import Image from "next/image";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import styles from "@/components/broadcast/broadcast.module.css";
import { GamesBoard } from "@/components/broadcast/GamesBoard";
import { CoastalIcon, type CoastalIconName } from "@/components/broadcast/CoastalIcon";
import { LiveBug } from "@/components/broadcast/LiveBug";
import { PartyBand } from "@/components/broadcast/PartyBand";
import { SectionHead } from "@/components/broadcast/SectionHead";
import { fontVariables } from "@/components/broadcast/fonts";
import { facts } from "@/lib/server/facts";
import { feedIsDown, getGamesBoard } from "@/lib/games";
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
import { HeroVideo } from "@/components/broadcast/HeroVideo";
import { TonightBoard } from "@/components/broadcast/TonightBoard";
import { TOUCHTUNES_URL } from "@/lib/links";
import { CountUp } from "@/components/broadcast/CountUp";
import { DayStrip } from "@/components/broadcast/DayStrip";
import { DAY_NAMES, barTimeLabel, weeklyShow } from "@/lib/schedule";
import { getBarConfig, specialsOn, tonightOn, today } from "@/lib/server/content";
import { closureFor } from "@/lib/schedule";
import { weekdayOf } from "@/lib/content/time";
import aerial from "@/public/photos/aerial.jpg";
import barPhoto from "@/public/photos/bar.jpg";
import mainRoom from "@/public/photos/main-room.jpg";
import poolPhoto from "@/public/photos/pool.jpg";
import tacos from "@/public/photos/tacos.jpg";
import storefront from "@/public/seadrift-exterior.jpg";

/* The five photo cards under "The Seadrift experience". */
const EXPERIENCE = [
  { title: "Live sports", text: "Every NFL and college game on 42 screens.", href: "/game-day", photo: mainRoom, alt: "TVs over the main room" },
  { title: "Pool & darts", text: "3 pool tables and 4 dartboards. Free pool Mon & Thu.", href: "/events", photo: poolPhoto, alt: "Pool tables at Seadrift" },
  { title: "Entertainment", text: "Karaoke, live music and the light-up dance floor.", href: "/events", photo: storefront, alt: "The Seadrift storefront at dusk" },
  { title: "Food", text: "Full menu till 1AM, fried food till 2AM.", href: "/menu", photo: tacos, alt: "Tacos in a checkered basket" },
  { title: "Drinks", text: "Cold drafts, cocktails and happy hour every day.", href: "/drinks", photo: barPhoto, alt: "The bar at Seadrift" },
];

const FEATURES: {icon: CoastalIconName; title:string; text:string; href:string}[] = [
  {icon:"food",title:"Great food",text:"Burgers, wings, seafood & more",href:"/menu"},
  {icon:"sports",title:"Live sports",text:"Games on our big screens",href:"/game-day"},
  {icon:"pool",title:"Pool & games",text:"Billiards, darts & good company",href:"/events"},
  {icon:"drinks",title:"Cold drinks",text:"Full bar, cocktails & daily specials",href:"/drinks"}
];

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
  const { DIRECTIONS_URL, PHONE, TEL, ADDRESS, HOURS } = facts();
  const FAVORITES = featuredItems(FAVORITE_IDS);
  const sports = getSports();
  const games = await getGamesBoard(new Date(), sports.leagues);
  const cfg = getBarConfig();
  const day = today();
  const closed = closureFor(day, cfg)?.closed;
  const weekly = cfg.week.find(entry => entry.day === weekdayOf(day));
  const tonight = tonightOn(day);
  const daily = closed ? [] : [
    ...specialsOn(day).map(s => ({ name: s.title, detail: s.detail, price: s.price })),
    ...(tonight?.foodSpecials ?? []), ...(tonight?.drinkSpecials ?? []),
    ...(weekly?.allDay ? [{ name: weekly.allDay.title, detail: weekly.allDay.detail, price: undefined }] : [])
  ];
  const show = weeklyShow(cfg);
  const recurring = cfg.week.flatMap(entry => {
    const slot = entry.night ?? entry.allDay;
    if (!slot) return [];
    const isPool = /pool/i.test(slot.title);
    const icon: CoastalIconName = isPool ? "pool" : /karaoke/i.test(slot.title) ? "mic" : /music|entertainment/i.test(slot.title) ? "music" : /football|sports/i.test(slot.title) ? "sports" : "food";
    const time = entry.night && entry.stage && !entry.stage.approximate ? `${barTimeLabel(entry.stage.from)} – ${barTimeLabel(entry.stage.to)}` : slot.detail;
    return [{title:slot.title, icon, day:DAY_NAMES[entry.day], time}];
  });
  const eventPreview = recurring.filter((item,index) => recurring.findIndex(other => other.title === item.title) === index).filter(item => ["mic","music","pool"].includes(item.icon)).slice(0,3);
  const liveDays = cfg.week
    .filter((entry) => /live/i.test(entry.night?.title ?? ""))
    .map((entry) => DAY_NAMES[entry.day].slice(0, 3))
    .join(" & ");

  return (
    <>
      <JsonLd data={jsonLd()} />

      <main id="main" className={`${styles.home} ${styles.homeFinal} ${fontVariables}`}>
        <section className={styles.hero} aria-labelledby="hero-title">
          <HeroVideo />

          <div className={`wrap ${styles.heroTop}`}>
            <LiveBug />
          </div>

          <div className={`wrap ${styles.heroBody}`}>
            <div className={styles.copy}>
              <h1 id="hero-title">
                <span className={styles.eyebrow}>Seadrift Sports Bar &amp; Grill · Ormond Beach</span>
                <span className={styles.h1Line}>Good food</span>
                <span className={styles.h1Script}>Cold drinks</span>
                <span className={styles.h1Line}>Live sports</span>
              </h1>
              <div className={styles.heroLocation}><CoastalIcon name="pin" /> {ADDRESS.city}, {ADDRESS.region}</div>
              <p>
                42 screens with every NFL and college game, pool and darts all day, and
                the full menu till 1AM and fried food till 2AM on Ocean Shore Blvd.
              </p>
              <div className={styles.ctas}>
                <Link className={`${styles.btn} ${styles.btnTeal}`} href="/menu">
                  View the menu
                </Link>
                {feedIsDown(games) ? (
                  <a className={`${styles.btn} ${styles.btnWhite}`} href={TEL}>
                    Call {PHONE}
                  </a>
                ) : (
                  <a className={`${styles.btn} ${styles.btnWhite}`} href="#games">
                    Today&apos;s games
                  </a>
                )}
              </div>
            </div>
          </div>

        </section>

        <nav className={styles.featureStrip} aria-label="Explore SeaDrift">
          <ul className="wrap">{FEATURES.map(feature => <li key={feature.href}><Link href={feature.href}>
            <CoastalIcon name={feature.icon} /><b>{feature.title}</b><span>{feature.text}</span>
          </Link></li>)}</ul>
        </nav>

        <section className={styles.stats} aria-label="Seadrift at a glance">
          <ul className="wrap">
            <li><CountUp to={42} /><span>TV screens</span></li>
            <li><CountUp to={3} /><span>Pool tables</span></li>
            <li><CountUp to={4} /><span>Dartboards</span></li>
            {show && <li><b>{show.title}</b><span>{show.days}</span></li>}
            {liveDays && <li><b>Live music</b><span>{liveDays}</span></li>}
            <li><b>{cfg.labels.closes}</b><span>Open till</span></li>
          </ul>
        </section>

        <section className={styles.section} aria-labelledby="daily-preview">
          <div className={`wrap ${styles.specialPreview}`}>
            <div>
              <SectionHead id="daily-preview" kick="What's on today" title="Daily" accent="specials" />
              <Link className={`${styles.btn} ${styles.btnWhite}`} href="/specials">See all specials</Link>
            </div>
            <div className={styles.specialPreviewGrid}>
              {closed ? <p>Closed today. See the weekly lineup for upcoming specials.</p> : <>
                {daily.slice(0,2).map((offer,index) => <Link href="/specials" className={styles.specialPreviewCard} key={index}>
                  {/taco/i.test(offer.name) ? <Image src={tacos} alt="" fill sizes="(max-width: 760px) 90vw, 300px" /> : /pool/i.test(offer.name) ? <Image src={poolPhoto} alt="" fill sizes="(max-width: 760px) 90vw, 300px" /> : <CoastalIcon name={/draft|drink|beer/i.test(offer.name) ? "drinks" : "food"} className={styles.offerIcon} />}
                  <b>{offer.name}</b>{offer.detail && <small>{offer.detail}</small>}{offer.price && <strong>{offer.price}</strong>}
                </Link>)}
                <Link href="/happy-hour" className={styles.specialPreviewCard}>
                  <Image src={barPhoto} alt="" fill sizes="(max-width: 760px) 90vw, 300px" />
                  <b>Happy hour</b><small>{cfg.happyHourDeal} · {weekly?.day === 0 && cfg.happyHourAllDaySunday ? "All day" : cfg.labels.happyHour}</small>
                </Link>
              </>}
            </div>
          </div>
        </section>

        {/* If the scoreboard feed is down, show nothing instead of an error. */}
        {!feedIsDown(games) && (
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
              <GamesBoard initial={games} compact />
              <div className={styles.previewMore}><Link className={`${styles.btn} ${styles.btnWhite}`} href="/game-day">Full sports schedule &amp; TV channels</Link></div>
              {sports.note && <p className={styles.gamesNote}>{sports.note}</p>}
            </div>
          </section>
        )}

        <section className={styles.happy} aria-labelledby="happy-title">
          <Image src={barPhoto} alt="" fill placeholder="blur" sizes="100vw" className={styles.happyImg} />
          <div className={`wrap ${styles.happyBody}`}>
            <h2 id="happy-title" className={styles.happyScript}>Happy hour</h2>
            {cfg.happyHourDeal && <p className={styles.happyDeal}>{cfg.happyHourDeal}</p>}
            <p className={styles.happyWhen}>
              <span>Every day<b>{cfg.labels.happyHour}</b></span>
              {cfg.happyHourAllDaySunday && <span>All day<b>Sunday</b></span>}
            </p>
          </div>
        </section>

        <TonightBoard />
        

        {eventPreview.length > 0 && <section className={styles.section} aria-labelledby="event-preview">
          <div className={`wrap ${styles.specialPreview}`}>
            <div><SectionHead id="event-preview" kick="Entertainment" title="Weekly" accent="events" /><Link className={`${styles.btn} ${styles.btnWhite}`} href="/events">Full event calendar</Link></div>
            <div className={styles.specialPreviewGrid}>{eventPreview.map(event => <Link href="/events" key={event.title} className={`${styles.specialPreviewCard} ${styles.eventPreviewCard}`}>
              {event.icon === "pool" ? <Image src={poolPhoto} alt="" fill sizes="(max-width: 760px) 90vw, 300px" /> : <CoastalIcon name={event.icon} />}
              <b>{event.title}</b><small>{event.day}{event.time ? ` · ${event.time}` : ""}</small>
            </Link>)}</div>
          </div>
        </section>}
        <section className={styles.section} id="events" aria-label="Weekly schedule">
          <div className="wrap">
            <SectionHead kick="The weekly lineup" title="Something" accent="every night">
              <div className={styles.ctas}>
                <Link className={`${styles.btn} ${styles.btnWhite} ${styles.btnSm}`} href="/events">
                  All events
                </Link>
                <a className={`${styles.btn} ${styles.btnTeal} ${styles.btnSm}`} href={TEL}>
                  Book a party
                </a>
              </div>
            </SectionHead>
            <DayStrip />
            <a className={styles.jukebox} href={TOUCHTUNES_URL} target="_blank" rel="noopener">
              <span aria-hidden="true">♫</span>
              <span>
                <b>Pick the next song</b>
                <small>Play the jukebox from your phone with the TouchTunes app</small>
              </span>
              <i aria-hidden="true">›</i>
            </a>
          </div>
        </section>

        <section className={styles.section} aria-labelledby="menu-showcase-title">
          <div className={`wrap ${styles.menuShowcase}`}>
            <Link href="/menu" className={styles.menuShowcasePhoto} aria-label="Explore the food menu"><Image src={tacos} alt="Tacos from the existing SeaDrift photo collection" fill sizes="(max-width: 760px) 92vw, 420px" /></Link>
            <Link href="/drinks" className={styles.menuShowcasePhoto} aria-label="Explore the drinks menu"><Image src={barPhoto} alt="SeaDrift bar interior" fill sizes="(max-width: 760px) 92vw, 420px" /></Link>
            <div className={styles.menuShowcaseCopy}><h2 id="menu-showcase-title">Our <em>menu</em></h2><p>Burgers · wings · seafood · sandwiches &amp; more</p><Link href="/menu" className={`${styles.btn} ${styles.btnTeal}`}>Browse the menu</Link></div>
          </div>
        </section>

        <section className={styles.section} aria-labelledby="exp-title">
          <div className="wrap">
            <p className={styles.kicker}>Your night. Your way.</p>
            <h2 id="exp-title" className={styles.bigTitle}>The Seadrift experience</h2>
            <ul className={styles.expGrid}>
              {EXPERIENCE.map((card) => (
                <li key={card.title}>
                  <Link className={styles.expCard} href={card.href}>
                    <Image src={card.photo} alt={card.alt} fill placeholder="blur" sizes="(max-width: 700px) 92vw, (max-width: 1100px) 46vw, 240px" />
                    <span className={styles.expText}>
                      <b>{card.title}</b>
                      <small>{card.text}</small>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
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
                  <b>{ADDRESS.street}</b>
                  <span>{ADDRESS.city}, {ADDRESS.region} {ADDRESS.postalCode}</span>
                </address>
                <div className={styles.locHours}>
                  Open daily {HOURS.open}
                  <br />
                  Full menu {HOURS.kitchen}
                  <br />
                  Fried food only {HOURS.lateKitchen}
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
