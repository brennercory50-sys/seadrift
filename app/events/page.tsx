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
import { CoastalIcon, type CoastalIconName } from "@/components/broadcast/CoastalIcon";
import { DayStrip } from "@/components/broadcast/DayStrip";
import { fontVariables } from "@/components/broadcast/fonts";
import { DARTBOARDS, POOL_TABLES } from "@/lib/business";
import { facts } from "@/lib/server/facts";
import { upcomingEvents } from "@/lib/server/content";
import { shortDateLabel, rangeLabel, timeLabel } from "@/lib/content/time";
import {
  breadcrumbNode,
  businessNode,
  eventNodes,
  graph,
  pageMetadata,
  webPageNode,
  websiteNode,
  type Crumb,
  type Faq as FaqItem,
} from "@/lib/seo";
import bar from "@/public/photos/bar.jpg";
import pool from "@/public/photos/pool.jpg";
import tacos from "@/public/photos/tacos.jpg";

const PATH = "/events";
const TITLE = "Karaoke, Live Music & Free Pool in Ormond Beach | Seadrift";
const DESCRIPTION =
  "Karaoke Thu & Sun 9PM–1AM, live music Fri & Sat with no cover, free pool Mon & Thu and Taco Tuesday at Seadrift Sports Bar & Grill in Ormond Beach.";

export const metadata = pageMetadata({
  path: PATH,
  title: TITLE,
  description: DESCRIPTION,
  shareTitle: "This week at Seadrift: karaoke, live music & free pool",
});

const CRUMBS: Crumb[] = [
  { name: "Home", path: "/" },
  { name: "Events", path: PATH },
];

const FAQS: FaqItem[] = [
  {
    q: "What nights is karaoke at Seadrift?",
    a: "Karaoke is every Thursday and Sunday from 9PM to 1AM.",
  },
  {
    q: "Is there a cover charge for live music?",
    a: "No. Live entertainment on Friday and Saturday nights has no cover.",
  },
  {
    q: "When is free pool?",
    a: "Pool is free all day on Mondays and Thursdays, on all three pool tables.",
  },
  {
    q: "What games are there besides pool?",
    a: "Seadrift has 4 dartboards, pinball, air hockey and arcade games, plus 3 pool tables.",
  },
  {
    q: "What's on at Seadrift on Wednesday?",
    a: "There's no scheduled event on Wednesday, but happy hour runs 11AM to 7PM, the pool tables, darts and game room are open, and the kitchen serves the full menu till 1AM.",
  },
  {
    q: "Can I have a party at Seadrift?",
    a: "Yes. Call 386-333-9786 and ask for a manager to plan a birthday, a game-day party or any other celebration.",
  },
];

const NIGHTS = [
  {
    when: "Thursday & Sunday · 9PM – 1AM",
    title: "Karaoke",
    text: "Grab the mic twice a week. Karaoke runs from 9PM to 1AM every Thursday and Sunday.",
    tags: ["Thursday", "Sunday", "9PM – 1AM"],
  },
  {
    when: "Friday & Saturday nights",
    title: "Live music",
    text: "Live entertainment on the light-up dance floor every Friday and Saturday night, and never a cover charge.",
    tags: ["No cover", "Light-up dance floor"],
    tone: "paper",
  },
  {
    when: "Monday & Thursday · all day",
    title: "Free pool",
    photo: pool,
    photoAlt: "Pool tables inside SeaDrift",
    text: `All ${POOL_TABLES} pool tables are free all day, every Monday and Thursday.`,
    tags: [`${POOL_TABLES} tables`, "All day"],
    tone: "palm",
  },
  {
    when: "Every Tuesday · all day",
    title: "Taco Tuesday",
    text: "Tacos all day, every Tuesday.",
    tags: ["All day"],
    photo: tacos,
    photoAlt:
      "Two tacos piled with shredded cheese, lettuce, tomato and onion, with sour cream and salsa, in a checkered basket at Seadrift",
  },
  {
    when: "Every Friday",
    title: "Fish Friday",
    text: "Fish & chips for $13.95 every Friday: fried, grilled or blackened. Then stay for the live music.",
    tags: ["$13.95"],
  },
  {
    when: "Every day · 11AM – 2AM",
    title: "Game room",
    text: `${POOL_TABLES} pool tables, ${DARTBOARDS} dartboards, pinball, air hockey and arcade games, open whenever we are.`,
    tags: ["Darts", "Pinball", "Air hockey"],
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
      image: "/photos/pool.jpg",
    }),
    breadcrumbNode(PATH, CRUMBS),
    ...eventNodes(),
  ]);
}

const NIGHT_ICONS: Record<string, CoastalIconName> = { Karaoke:"mic", "Live music":"music", "Free pool":"pool", "Taco Tuesday":"food", "Fish Friday":"food", "Game room":"pool" };

const KIND = { music: "Live music", sports: "Watch party", party: "Party", other: "Event" };

export default function EventsPage() {
  const { PHONE, TEL } = facts();
  const calendar = upcomingEvents().slice(0, 12);
  return (
    <>
      <JsonLd data={jsonLd()} />
      <main id="main" className={`${styles.home} ${fontVariables}`}>
        <PageHero
          crumbs={CRUMBS}
          eyebrow="Events in Ormond Beach · Karaoke, live music & free pool"
          title="Live"
          accent="entertainment."
          intro={
            <>
              Karaoke twice a week, live entertainment on the light-up dance floor every Friday
              and Saturday with no cover, and free pool on Mondays and Thursdays.
            </>
          }
          ctas={
            <>
              <a className={`${styles.btn} ${styles.btnTeal}`} href="#schedule">
                See the schedule
              </a>
              <a className={`${styles.btn} ${styles.btnWhite}`} href={TEL}>
                Call {PHONE}
              </a>
            </>
          }
          photo={bar}
          photoPosition="68% center"
          stats={[
            { label: "Karaoke", value: "Thu & Sun" },
            { label: "Live music", value: "Fri & Sat" },
            { label: "Free pool", value: "Mon & Thu" },
            { label: "Cover charge", value: "None" },
          ]}
        />

        <section className={styles.section} aria-labelledby="nights-title">
          <div className="wrap">
            <SectionHead id="nights-title" kick="Every week" title="What's" accent="on" />
            <ul className={pages.cards}>
              {NIGHTS.map((night) => (
                <li className={`${pages.card} ${pages.nightCard}`} key={night.title} data-tone={night.tone}>
                  {night.photo ? (
                    <Image
                      className={pages.cardPhoto}
                      src={night.photo}
                      alt={night.photoAlt}
                      sizes="(max-width: 760px) 100vw, (max-width: 1100px) 50vw, 400px"
                      placeholder="blur"
                    />
                  ) : <div className={pages.nightArt} data-kind={NIGHT_ICONS[night.title]}><CoastalIcon name={NIGHT_ICONS[night.title] ?? "calendar"} /></div>}
                  <span className={pages.cardWhen}>{night.when}</span>
                  <h3>{night.title}</h3>
                  <p>{night.text}</p>
                  <ul className={pages.tags}>
                    {night.tags.map((tag) => (
                      <li key={tag}>{tag}</li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className={styles.section} id="schedule" aria-labelledby="schedule-title">
          <div className="wrap">
            <SectionHead id="schedule-title" kick="Schedule" title="Weekly entertainment" accent="schedule">
              <p>
                Today is lit up. Happy hour runs 11AM to 7PM every day, and all day on Sunday:{" "}
                <Link href="/happy-hour">$5 drafts</Link>.
              </p>
            </SectionHead>
            <DayStrip />
          </div>
        </section>

        {calendar.length > 0 && (
          <section className={styles.section} id="calendar" aria-labelledby="calendar-title">
            <div className="wrap">
              <SectionHead id="calendar-title" kick="Coming up" title="Upcoming" accent="events">
                <p>One-off nights on top of the weekly schedule.</p>
              </SectionHead>
              <ul className={pages.cards}>
                {calendar.map((event) => (
                  <li className={pages.card} key={event.id}>
                    {event.photo && (
                      // eslint-disable-next-line @next/next/no-img-element -- owner upload, already resized
                      <img className={pages.cardPhoto} src={event.photo} alt="" loading="lazy" />
                    )}
                    <span className={pages.cardWhen}>
                      {shortDateLabel(event.date)} · {event.end ? rangeLabel(event.start, event.end) : timeLabel(event.start)}
                    </span>
                    <h3>{event.title}</h3>
                    {event.description && <p>{event.description}</p>}
                    <ul className={pages.tags}>
                      <li>{KIND[event.category]}</li>
                      {event.channel && <li>{event.channel}</li>}
                    </ul>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        <section className={styles.section} aria-labelledby="sundays-title">
          <div className="wrap">
            <div className={pages.banner}>
              <span className={styles.kick}>Sundays</span>
              <h2 id="sundays-title">
                Football, happy hour <em>and karaoke</em>
              </h2>
              <p>
                The best-stacked day of the week: every NFL game on 42 screens, happy hour
                pricing all day long, and karaoke from 9PM to 1AM.{" "}
                <Link href="/game-day">Game day at Seadrift</Link>.
              </p>
            </div>
          </div>
        </section>

        <section className={styles.section} aria-labelledby="faq-title">
          <div className="wrap">
            <SectionHead id="faq-title" kick="Questions" title="Events" accent="FAQ" />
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
