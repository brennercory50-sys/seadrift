import Link from "next/link";
import { dateLabel, rangeLabel, timeLabel, weekdayOf } from "@/lib/content/time";
import type { SpecialLine } from "@/lib/content/types";
import { getBarConfig, getSettings, getStaff, specialsOn, today, tonightOn, upcomingEvents } from "@/lib/server/content";
import { closureFor, programFor } from "@/lib/schedule";
import { SectionHead } from "./SectionHead";
import styles from "./broadcast.module.css";

/**
 * "Tonight at Seadrift": what the owner posted today, dated specials and
 * events, and any holiday notice. Only appears when there's something
 * beyond the regular weekly schedule (that's in the TV guide below).
 * Everything here expires by itself at 5 AM.
 */
export function TonightBoard() {
  const day = today();
  const cfg = getBarConfig();
  const closure = closureFor(day, cfg);
  const post = tonightOn(day);
  const specials = specialsOn(day);
  const events = upcomingEvents(day).filter((event) => event.date === day);
  if (!closure && !post && specials.length === 0 && events.length === 0) return null;

  const program = programFor(weekdayOf(day), cfg);
  const food: SpecialLine[] = [
    ...(post?.foodSpecials ?? []),
    ...specials.filter((s) => s.kind === "food").map((s) => ({ name: s.title, detail: s.detail, price: s.price })),
  ];
  const drinks: SpecialLine[] = [
    ...(post?.drinkSpecials ?? []),
    ...specials.filter((s) => s.kind === "drink").map((s) => ({ name: s.title, detail: s.detail, price: s.price })),
  ];
  const showStaff = process.env.SEADRIFT_STAFF_PUBLIC === "1" && process.env.SEADRIFT_PREVIEW_ONLY === "0" && getSettings().showBartendersTonight && post?.bartenders.length;
  const names = showStaff
    ? getStaff()
        .filter((member) => member.active && post?.bartenders.includes(member.id))
        .map((member) => member.name)
    : [];

  const stage = [
    ...(post?.entertainment ? [{ title: post.entertainment.title, when: post.entertainment.time, detail: post.entertainment.detail }] : []),
    ...events.map((event) => ({
      title: event.title,
      when: event.end ? rangeLabel(event.start, event.end) : timeLabel(event.start),
      detail: [event.channel, event.description].filter(Boolean).join(" · ") || undefined,
    })),
  ];
  if (!stage.length && program.night && !closure?.closed) {
    stage.push({ title: program.night.title, when: program.night.detail, detail: undefined });
  }

  return (
    <section className={styles.section} id="tonight-board" aria-labelledby="tonight-board-title">
      <div className="wrap">
        <SectionHead id="tonight-board-title" kick={dateLabel(day)} title="Tonight at" accent="Seadrift">
          {post?.headline ? <p>{post.headline}</p> : program.allDay ? <p>{program.allDay.title}</p> : null}
        </SectionHead>

        {closure && (
          <p className={styles.tonightNotice}>
            <b>{closure.label}</b>
            {closure.closed ? " · We're closed today. See you tomorrow!" : closure.note ? ` · ${closure.note}` : ""}
          </p>
        )}

        {!closure?.closed && (
          <div className={styles.tonightGrid}>
            {food.length > 0 && <Panel title="Food specials" lines={food} />}
            {drinks.length > 0 && <Panel title="Drink specials" lines={drinks} />}
            {stage.length > 0 && (
              <div className={styles.tonightPanel}>
                <h3>On tonight</h3>
                <ul>
                  {stage.map((item) => (
                    <li key={item.title}>
                      <span>
                        <b>{item.title}</b>
                        {item.detail && <small>{item.detail}</small>}
                      </span>
                      {item.when && <em>{item.when}</em>}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {(post?.note || names.length > 0) && !closure?.closed && (
          <p className={styles.tonightFoot}>
            {post?.note}
            {post?.note && names.length > 0 && " "}
            {names.length > 0 && <>Behind the bar tonight: {names.join(" & ")}.</>}
          </p>
        )}
        {events.length > 0 && (
          <p className={styles.tonightFoot}>
            <Link href="/events">See what else is coming up</Link>
          </p>
        )}
      </div>
    </section>
  );
}

function Panel({ title, lines }: { title: string; lines: SpecialLine[] }) {
  return (
    <div className={styles.tonightPanel}>
      <h3>{title}</h3>
      <ul>
        {lines.map((line) => (
          <li key={line.name}>
            <span>
              <b>{line.name}</b>
              {line.detail && <small>{line.detail}</small>}
            </span>
            {line.price && <em>{line.price}</em>}
          </li>
        ))}
      </ul>
    </div>
  );
}
