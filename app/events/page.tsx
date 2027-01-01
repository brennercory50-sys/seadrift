import Image from "next/image";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import styles from "@/components/broadcast/broadcast.module.css";
import pages from "@/components/broadcast/pages.module.css";
import { Explore } from "@/components/broadcast/Explore";
import { Faq } from "@/components/broadcast/Faq";
import { ShareActions } from "@/components/broadcast/ShareActions";
import { PageHero } from "@/components/broadcast/PageHero";
import { PartyBand } from "@/components/broadcast/PartyBand";
import { SectionHead } from "@/components/broadcast/SectionHead";
import { CoastalIcon, type CoastalIconName } from "@/components/broadcast/CoastalIcon";
import { DayStrip } from "@/components/broadcast/DayStrip";
import { fontVariables } from "@/components/broadcast/fonts";
import { DARTBOARDS, POOL_TABLES } from "@/lib/business";
import { facts } from "@/lib/server/facts";
import { upcomingEvents, getBarConfig } from "@/lib/server/content";
import { DAY_NAMES, barTimeLabel, type BarConfig } from "@/lib/schedule";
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
  "Explore the current weekly entertainment schedule and upcoming events at Seadrift Sports Bar & Grill in Ormond Beach.";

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

function eventFaqs(phone: string): FaqItem[] {
  return [
    { q: "Where can I see the weekly entertainment schedule?", a: "See the current weekly schedule on this page. Dates and times may change; contact the bar to confirm." },
    { q: "What games are there besides pool?", a: `Seadrift has ${DARTBOARDS} dartboards, pinball, air hockey and arcade games, plus ${POOL_TABLES} pool tables.` },
    { q: "Can I have a party at Seadrift?", a: `Call ${phone} and ask for a manager about your event.` },
  ];
}

type NightCard = { title: string; when: string; text: string; tags: string[]; icon: CoastalIconName; photo?: typeof pool; photoAlt?: string; tone?: string };
function weeklyCards(cfg: BarConfig): NightCard[] {
  const map = new Map<string, NightCard>();
  for (const entry of cfg.week) {
    for (const kind of ["allDay", "night"] as const) {
      const slot = entry[kind];
      if (!slot) continue;
      const key = slot.title.trim().toLowerCase();
      const icon: CoastalIconName = /karaoke/i.test(key) ? "mic" : /music|entertainment|band|dj/i.test(key) ? "music" : /pool/i.test(key) ? "pool" : /taco|fish|food/i.test(key) ? "food" : "calendar";
      const time = kind === "allDay" ? "All day" : entry.stage && !entry.stage.approximate ? `${barTimeLabel(entry.stage.from)} – ${barTimeLabel(entry.stage.to)}` : "Times TBA";
      const tag = `${DAY_NAMES[entry.day]} · ${time}`;
      const existing = map.get(key);
      if (existing) {
        if (!existing.tags.includes(tag)) existing.tags.push(tag);
        if (slot.detail && !existing.text.includes(slot.detail)) existing.text = [existing.text, slot.detail].filter(Boolean).join(" · ");
      } else {
        map.set(key, { title: slot.title, when: "Weekly lineup", text: slot.detail || "See the schedule below.", tags: [tag], icon, ...(/taco/i.test(key) ? {photo:tacos,photoAlt:"SeaDrift tacos"} : icon === "pool" ? {photo:pool,photoAlt:"Pool tables at SeaDrift",tone:"palm"} : {}) });
      }
    }
  }
  return [...map.values(), {title:"Game room",when:"During opening hours",text:`${POOL_TABLES} pool tables, ${DARTBOARDS} dartboards, pinball, air hockey and arcade games.`,tags:[cfg.labels.hours],icon:"pool",tone:"palm"}];
}

function jsonLd(faqs: FaqItem[]) {
  return graph([
    businessNode(),
    websiteNode,
    webPageNode({
      path: PATH,
      name: TITLE,
      description: DESCRIPTION,
      faqs,
      image: "/photos/pool.jpg",
    }),
    breadcrumbNode(PATH, CRUMBS),
    ...eventNodes(),
  ]);
}

const KIND = { music: "Live music", sports: "Watch party", party: "Party", other: "Event" };

export default function EventsPage() {
  const { PHONE, TEL } = facts();
  const calendar = upcomingEvents().slice(0, 12);
  const cfg = getBarConfig();
  const nights = weeklyCards(cfg);
  const faqs = eventFaqs(PHONE);
  return (
    <>
      <JsonLd data={jsonLd(faqs)} />
      <main id="main" className={`${styles.home} ${fontVariables}`}>
        <PageHero
          crumbs={CRUMBS}
          eyebrow="Events in Ormond Beach · Karaoke, live music & free pool"
          title="Live"
          accent="entertainment."
          intro={
            <>
              Discover our current entertainment, weekly specials and upcoming events. Check the schedule for the latest times.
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
            { label: "Opening hours", value: cfg.labels.hours },
            { label: "Happy hour", value: cfg.labels.happyHour },
            { label: "Pool tables", value: String(POOL_TABLES) },
          ]}
        />

        <section className={styles.section} aria-labelledby="nights-title">
          <div className="wrap">
            <SectionHead id="nights-title" kick="Every week" title="What's" accent="on" />
            <ul className={pages.cards}>
              {nights.map((night) => (
                <li className={`${pages.card} ${pages.nightCard}`} key={night.title} data-tone={night.tone}>
                  {night.photo ? (
                    <Image
                      className={pages.cardPhoto}
                      src={night.photo}
                      alt={night.photoAlt ?? ""}
                      sizes="(max-width: 760px) 100vw, (max-width: 1100px) 50vw, 400px"
                      placeholder="blur"
                    />
                  ) : <div className={pages.nightArt} data-kind={night.icon}><CoastalIcon name={night.icon} /></div>}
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
                Today is lit up. Happy hour: {cfg.labels.happyHour}{cfg.happyHourAllDaySunday ? ", all day Sunday" : ""}.{" "}
                <Link href="/happy-hour">{cfg.happyHourDeal || "See current happy hour"}</Link>.
              </p>
            </SectionHead>
            <DayStrip />
            <ShareActions path="/events#schedule" title="SeaDrift weekly entertainment" text="See the current weekly entertainment schedule at SeaDrift." />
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
                  <li className={pages.card} id={"event-"+encodeURIComponent(event.id)} key={event.id}>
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
                    <ShareActions path={"/events#event-"+encodeURIComponent(event.id)} title={event.title} text={`${event.title} · ${shortDateLabel(event.date)} · ${rangeLabel(event.start,event.end)} at SeaDrift. Confirm with the venue before visiting.`} />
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
                Sunday <em>at SeaDrift</em>
              </h2>
              <p>
                Check the current schedule for Sunday specials, entertainment and game coverage.{" "}
                <Link href="/game-day">Game day at Seadrift</Link>.
              </p>
            </div>
          </div>
        </section>

        <section className={styles.section} aria-labelledby="faq-title">
          <div className="wrap">
            <SectionHead id="faq-title" kick="Questions" title="Events" accent="FAQ" />
            <Faq faqs={faqs} />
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

// Date-sensitive information must not serve yesterday’s cached HTML.
export const dynamic = "force-dynamic";
