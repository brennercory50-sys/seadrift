import Link from "next/link";
import Image from "next/image";
import barPhoto from "@/public/photos/bar.jpg";
import poolPhoto from "@/public/photos/pool.jpg";
import foodPhoto from "@/public/photos/tacos.jpg";
import { JsonLd } from "@/components/JsonLd";
import styles from "@/components/broadcast/broadcast.module.css";
import pages from "@/components/broadcast/pages.module.css";
import { Explore } from "@/components/broadcast/Explore";
import { Faq } from "@/components/broadcast/Faq";
import { GamesBoard } from "@/components/broadcast/GamesBoard";
import { PageHero } from "@/components/broadcast/PageHero";
import { PartyBand } from "@/components/broadcast/PartyBand";
import { SectionHead } from "@/components/broadcast/SectionHead";
import { fontVariables } from "@/components/broadcast/fonts";
import { SCREENS } from "@/lib/business";
import { facts } from "@/lib/server/facts";
import { getGamesBoard } from "@/lib/games";
import { formatPrice } from "@/lib/menu";
import { featuredItems, getSports } from "@/lib/server/content";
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
import mainRoom from "@/public/photos/main-room.jpg";

const PATH = "/game-day";
const TITLE = "NFL & College Football in Ormond Beach | 42 TVs | Seadrift";
const DESCRIPTION =
  "Watch every NFL and college football game on 42 TVs at Seadrift in Ormond Beach, home of the Ormond Beach Browns Backers. $5 drafts and food till 1AM.";

export const metadata = pageMetadata({
  path: PATH,
  title: TITLE,
  description: DESCRIPTION,
  shareTitle: "Every NFL & college football game on 42 screens at Seadrift",
});

const CRUMBS: Crumb[] = [
  { name: "Home", path: "/" },
  { name: "Game day", path: PATH },
];

const FAQS: FaqItem[] = [
  {
    q: "Does Seadrift show every NFL game?",
    a: "Yes. Seadrift shows every NFL and college football game, on 42 flat screens throughout the bar.",
  },
  {
    q: "Is Seadrift a Browns bar?",
    a: "Yes. Seadrift is the home of the Ormond Beach Browns Backers.",
  },
  {
    q: "Are there drink specials during the games?",
    a: "Happy hour runs every day from 11AM to 7PM and all day on Sunday, with draft beers at $5 instead of $7.",
  },
  {
    q: "Can I bring a group to watch the game?",
    a: "Yes. For a big group or a game-day party, call 386-333-9786 and ask for a manager.",
  },
  {
    q: "Is the kitchen open during late games?",
    a: "The full menu is served until 1AM every day, and fried food until close at 2AM.",
  },
  {
    q: "Is Seadrift smoke-free?",
    a: "Yes. Seadrift is smoke-free inside, with outdoor seating for guests who smoke.",
  },
];

const FOOD_IDS = ["touchdown-wings", "seadrift-sampler", "firecracker-shrimp", "meat-lovers-pizza"];

const EXTRAS = [
  {
    when: "Groups & watch parties",
    title: "Bring the crew",
    text: "Coming with a big group for the game? Call 386-333-9786 and ask for a manager.",
    tags: ["Call ahead"],
  },
  {
    when: "Monday & Thursday",
    title: "Free pool",
    text: "Monday and Thursday games come with free pool: the tables are free all day both days.",
    tags: ["3 pool tables", "All day"],
    tone: "palm",
  },
  {
    when: "Inside & out",
    title: "Smoke-free",
    text: "Watch inside, smoke-free, or step out to the outdoor seating at halftime.",
    tags: ["Outdoor seating"],
    tone: "paper",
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
      image: "/photos/main-room.jpg",
    }),
    breadcrumbNode(PATH, CRUMBS),
  ]);
}

export default async function GameDayPage() {
  const { HAPPY_HOUR, HOURS, PHONE, TEL } = facts();
  const FOOD = featuredItems(FOOD_IDS);
  const sports = getSports();
  const games = await getGamesBoard(new Date(), sports.leagues);

  return (
    <>
      <JsonLd data={jsonLd()} />
      <main id="main" className={`${styles.home} ${fontVariables}`}>
        <PageHero
          crumbs={CRUMBS}
          eyebrow="NFL & college football · Ormond Beach"
          title="Live"
          accent="sports."
          intro={
            <>
              Every NFL and college football game, on 42 flat screens throughout the bar, with
              wings from the kitchen and $5 drafts at happy hour.
            </>
          }
          ctas={
            <>
              <Link className={`${styles.btn} ${styles.btnTeal}`} href="/menu">
                Game-day menu
              </Link>
              <a className={`${styles.btn} ${styles.btnWhite}`} href={TEL}>
                Call {PHONE}
              </a>
            </>
          }
          photo={mainRoom}
          photoPosition="center 30%"
          stats={[
            { label: "Screens", value: String(SCREENS) },
            { label: "NFL", value: "Every game" },
            { label: "College", value: "Every game" },
            { label: "Kitchen", value: "Till 1AM" },
          ]}
        />

        {/* Keep the board mounted so it can recover from temporary feed failure. */}
          <section
            className={styles.section}
            id="games"
            aria-labelledby="games-title"
          >
            <div className="wrap">
              <SectionHead id="games-title" kick="On the screens" title="Today's" accent="games">
                <p>
                  Today&apos;s games with kickoff and tip-off times, channels and live scores.
                  Want yours on? Just ask the bar.
                </p>
              </SectionHead>
              <GamesBoard initial={games} detailed />
              {sports.note && <p className={styles.gamesNote}>{sports.note}</p>}
            </div>
          </section>

        <nav className={`wrap ${pages.sportsLinks}`} aria-label="Explore game day at SeaDrift">
          {[{title:"Game day specials",href:"/specials",photo:barPhoto},{title:"Pool & billiards",href:"/events",photo:poolPhoto},{title:"Food & drink menu",href:"/menu",photo:foodPhoto}].map(card => <Link key={card.href} href={card.href}>
            <Image src={card.photo} alt="" fill sizes="(max-width: 760px) 90vw, 400px" /><b>{card.title}</b><span aria-hidden="true">›</span>
          </Link>)}
        </nav>
        <section className={styles.section} aria-labelledby="watch-title">
          <div className="wrap">
            <SectionHead id="watch-title" kick="Game day" title="Every game," accent="every screen" />
            <div className={pages.split}>
              <div className={pages.prose}>
                <h3>Every NFL and college game</h3>
                <p>
                  Seadrift shows every NFL and college football game, on 42 flat screens
                  throughout the bar. Whoever you root for, there&apos;s a screen with your game
                  on it.
                </p>
                <p>
                  Come for the early kickoff and stay for the night game: the bar is open from
                  11AM to 2AM every day, and the kitchen serves the full{" "}
                  <Link href="/menu">menu</Link> until 1AM.
                </p>
                <h3>Sundays at Seadrift</h3>
                <p>
                  Sunday is football day, and happy hour runs all day long: $5 drafts from open
                  to close. Then karaoke starts at 9PM.{" "}
                  <Link href="/happy-hour">More on happy hour</Link>.
                </p>
              </div>

              <div className={pages.board}>
                <div className={pages.boardHead}>
                  <span>Game day board</span>
                  <span>Seadrift</span>
                </div>
                <dl className={pages.boardRows}>
                  <div className={pages.boardRow}>
                    <dt>Screens</dt>
                    <dd>{SCREENS} flat screens</dd>
                  </div>
                  <div className={pages.boardRow}>
                    <dt>NFL</dt>
                    <dd>Every game</dd>
                  </div>
                  <div className={pages.boardRow}>
                    <dt>College football</dt>
                    <dd>Every game</dd>
                  </div>
                  <div className={pages.boardRow} data-hot>
                    <dt>Sunday</dt>
                    <dd>Happy hour all day</dd>
                  </div>
                  <div className={pages.boardRow}>
                    <dt>Happy hour</dt>
                    <dd>{HAPPY_HOUR.daily}</dd>
                  </div>
                  <div className={pages.boardRow}>
                    <dt>Full menu</dt>
                    <dd>{HOURS.kitchen}</dd>
                  </div>
                </dl>
              </div>
            </div>
          </div>
        </section>

        <section className={styles.section} aria-labelledby="browns-title">
          <div className="wrap">
            <div className={pages.banner}>
              <span className={styles.kick}>Browns fans</span>
              <h2 id="browns-title">
                Home of the <em>Ormond Beach Browns Backers</em>
              </h2>
              <p>
                Seadrift is the home of the Ormond Beach Browns Backers. Cleveland fans in
                Volusia County, this is where to watch the Browns.
              </p>
            </div>
          </div>
        </section>

        <section className={styles.section} aria-labelledby="food-title">
          <div className="wrap">
            <SectionHead id="food-title" kick="Halftime" title="Game-day" accent="menu">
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

        <section className={styles.section} aria-labelledby="extras-title">
          <div className="wrap">
            <SectionHead id="extras-title" kick="Good to know" title="Before" accent="kickoff" />
            <ul className={pages.cards}>
              {EXTRAS.map((extra) => (
                <li className={pages.card} key={extra.title} data-tone={extra.tone}>
                  <span className={pages.cardWhen}>{extra.when}</span>
                  <h3>{extra.title}</h3>
                  <p>{extra.text}</p>
                  <ul className={pages.tags}>
                    {extra.tags.map((tag) => (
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
            <SectionHead id="faq-title" kick="Questions" title="Game day" accent="FAQ" />
            <Faq faqs={FAQS} />
          </div>
        </section>

        <section className={styles.section} aria-labelledby="explore-title">
          <div className="wrap">
            <SectionHead id="explore-title" kick="Keep going" title="More at" accent="Seadrift" />
            <Explore current={PATH} />
          </div>
        </section>

        <PartyBand
          title="Game-day party?"
          text="Birthdays, watch parties, a whole fantasy league: we'll help you celebrate. Call and ask for a manager."
        />
      </main>
    </>
  );
}
