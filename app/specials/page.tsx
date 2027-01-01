import Link from "next/link";
import Image from "next/image";
import { CoastalIcon } from "@/components/broadcast/CoastalIcon";
import pool from "@/public/photos/pool.jpg";
import bar from "@/public/photos/bar.jpg";
import { ShareActions } from "@/components/broadcast/ShareActions";
import { PageHero } from "@/components/broadcast/PageHero";
import { SectionHead } from "@/components/broadcast/SectionHead";
import { fontVariables } from "@/components/broadcast/fonts";
import styles from "@/components/broadcast/broadcast.module.css";
import { getBarConfig, dailyOffers, upcomingEvents, today } from "@/lib/server/content";
import { closureFor, DAY_NAMES, barTimeLabel } from "@/lib/schedule";
import { shortDateLabel, rangeLabel, timeLabel, weekdayOf, addDays } from "@/lib/content/time";
import { pageMetadata } from "@/lib/seo";
import tacos from "@/public/photos/tacos.jpg";
import cards from "./page.module.css";

export const metadata = pageMetadata({
  path: "/specials", title: "Daily Specials | Seadrift Sports Bar & Grill",
  description: "Explore weekly food and drink specials and upcoming events at Seadrift in Ormond Beach."
});

export default function SpecialsPage() {
  const day = today();
  const config = getBarConfig();
  const closed = closureFor(day, config)?.closed;
  const offers = dailyOffers(day);
  const events = upcomingEvents(day).slice(0, 4);
  return (
    <main id="main" className={`${styles.home} ${fontVariables}`}>
      <PageHero crumbs={[{name:"Home",path:"/"},{name:"Specials",path:"/specials"}]}
        eyebrow="Food · drinks · good times" title="Daily" accent="specials."
        intro="Check the weekly lineup and current specials straight from the bar."
        photo={bar} stats={[{label:"Happy hour",value:config.labels.happyHour}]}
        ctas={<Link className={`${styles.btn} ${styles.btnTeal}`} href="/menu">Full menu</Link>} />
      <section className={styles.section} aria-labelledby="week-title">
        <div className="wrap">
          <SectionHead id="week-title" title="This week's" accent="specials" kick="Weekly lineup" />
          <div className={cards.week}>
            {([1,2,3,4,5,6,0] as const).map(n => {
              const entry = config.week.find(e => e.day === n);
              const date = addDays(day, (n - weekdayOf(day) + 7) % 7);
              const closure = closureFor(date, config);
              return <article key={n} className={cards.card} data-today={n === weekdayOf(day) || undefined}>
                <h3>{DAY_NAMES[n]}</h3>
                <div className={cards.weekArt}>{/taco/i.test(entry?.allDay?.title ?? "") ? <Image src={tacos} alt="" fill sizes="180px" /> : /pool/i.test(entry?.allDay?.title ?? "") ? <Image src={pool} alt="" fill sizes="180px" /> : <CoastalIcon name={/music|entertainment/i.test(entry?.night?.title ?? "") ? "music" : /karaoke/i.test(entry?.night?.title ?? "") ? "mic" : /fish|food/i.test(entry?.allDay?.title ?? "") ? "food" : "drinks"} />}</div>
                {closure?.closed ? <><b>Closed · {closure.label}</b>{closure.note && <p>{closure.note}</p>}</> : <>
                {closure && <p>{closure.label}{closure.note ? ` · ${closure.note}` : ""}</p>}
                {entry?.allDay && <><b>{entry.allDay.title}</b><p>{entry.allDay.detail}</p></>}
                {entry?.night && <><b>{entry.night.title}</b><p>{entry.night.detail}</p>{entry.stage && !entry.stage.approximate && <p>{barTimeLabel(entry.stage.from)} – {barTimeLabel(entry.stage.to)}</p>}</>}
                <p>{n === 0 && config.happyHourAllDaySunday ? "All-day happy hour" : config.labels.happyHour}</p></>}
              </article>;
            })}
          </div>
        </div>
      </section>
      <section className={styles.section} aria-labelledby="offers-title">
        <div className="wrap">
          <SectionHead id="offers-title" title="Featured" accent="promotions" kick="Today at Seadrift" />
          <ShareActions path="/specials#offers-title" title="SeaDrift daily specials" text="Check the current food and drink specials at SeaDrift. Offers change daily." />
          <div className={cards.offers}>
            {closed ? <p>Closed today. Check back for our next specials.</p> :
              offers.map((s,i) => <article className={cards.card} key={i}><h3>{s.name}</h3><small>{s.kind === "venue" ? "At SeaDrift" : s.kind === "food" ? "Food special" : "Drink special"}</small><p>{s.detail}</p>{s.price && <strong>{s.price}</strong>}</article>)}
            {!closed && <article className={cards.card}><div className={cards.offerArt}><Image src={bar} alt="" fill sizes="360px" /></div><h3>Happy hour</h3><p>{config.happyHourDeal} · {weekdayOf(day) === 0 && config.happyHourAllDaySunday ? "All day" : config.labels.happyHour}</p><Link href="/happy-hour">View happy hour</Link></article>}
          </div>
        </div>
      </section>
      <section className={styles.section} aria-labelledby="upcoming-title">
        <div className="wrap">
          <SectionHead id="upcoming-title" title="Upcoming" accent="events" kick="Entertainment" />
          {events.length === 0 && <p>No dated events have been posted. See the weekly entertainment schedule.</p>}
          <div className={cards.offers}>{events.map(e => <article className={cards.card} key={e.id}><h3>{e.title}</h3><p>{shortDateLabel(e.date)} · {e.end ? rangeLabel(e.start,e.end) : timeLabel(e.start)}</p><p>{e.description}</p></article>)}</div>
          <Link className={`${styles.btn} ${styles.btnWhite}`} href="/events">See entertainment calendar</Link>
        </div>
      </section>
    </main>
  );
}

// Date-sensitive information must not serve yesterday’s cached HTML.
export const dynamic = "force-dynamic";
