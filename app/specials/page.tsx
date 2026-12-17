import Link from "next/link";
import { PageHero } from "@/components/broadcast/PageHero";
import { SectionHead } from "@/components/broadcast/SectionHead";
import { fontVariables } from "@/components/broadcast/fonts";
import styles from "@/components/broadcast/broadcast.module.css";
import { getBarConfig, specialsOn, tonightOn, upcomingEvents, today } from "@/lib/server/content";
import { closureFor, DAY_NAMES } from "@/lib/schedule";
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
  const tonight = tonightOn(day);
  const offers = closed ? [] : [
    ...specialsOn(day).map(s => ({ name: s.title, detail: s.detail, price: s.price })),
    ...(tonight?.foodSpecials ?? []),
    ...(tonight?.drinkSpecials ?? [])
  ];
  const events = upcomingEvents(day).slice(0, 4);
  return (
    <main id="main" className={`${styles.home} ${fontVariables}`}>
      <PageHero crumbs={[{name:"Home",path:"/"},{name:"Specials",path:"/specials"}]}
        eyebrow="Food · drinks · good times" title="Daily" accent="specials."
        intro="Check the weekly lineup and current specials straight from the bar."
        photo={tacos} stats={[{label:"Happy hour",value:config.labels.happyHour}]}
        ctas={<Link className={`${styles.btn} ${styles.btnTeal}`} href="/menu">Full menu</Link>} />
      <section className={styles.section} aria-labelledby="week-title">
        <div className="wrap">
          <SectionHead id="week-title" title="This week's" accent="specials" kick="Weekly lineup" />
          <div className={cards.week}>
            {([1,2,3,4,5,6,0] as const).map(n => {
              const entry = config.week.find(e => e.day === n);
              return <article key={n} className={cards.card}>
                <h3>{DAY_NAMES[n]}</h3>
                {entry?.allDay && <><b>{entry.allDay.title}</b><p>{entry.allDay.detail}</p></>}
                {entry?.night && <><b>{entry.night.title}</b><p>{entry.night.detail}</p></>}
                <p>{n === 0 && config.happyHourAllDaySunday ? "All-day happy hour" : config.labels.happyHour}</p>
              </article>;
            })}
          </div>
        </div>
      </section>
      <section className={styles.section} aria-labelledby="offers-title">
        <div className="wrap">
          <SectionHead id="offers-title" title="Featured" accent="promotions" kick="Today at Seadrift" />
          <div className={cards.offers}>
            {closed ? <p>Closed today. Check back for our next specials.</p> :
              offers.map((s,i) => <article className={cards.card} key={i}><h3>{s.name}</h3><p>{s.detail}</p>{s.price && <strong>{s.price}</strong>}</article>)}
            {!closed && <article className={cards.card}><h3>Happy hour</h3><p>{config.happyHourDeal}</p><Link href="/happy-hour">View happy hour</Link></article>}
          </div>
        </div>
      </section>
      <section className={styles.section} aria-labelledby="upcoming-title">
        <div className="wrap">
          <SectionHead id="upcoming-title" title="Upcoming" accent="events" kick="Entertainment" />
          <div className={cards.offers}>{events.map(e => <article className={cards.card} key={e.id}><h3>{e.title}</h3><p>{e.date}</p><p>{e.description}</p></article>)}</div>
          <Link className={`${styles.btn} ${styles.btnWhite}`} href="/events">See entertainment calendar</Link>
        </div>
      </section>
    </main>
  );
}
