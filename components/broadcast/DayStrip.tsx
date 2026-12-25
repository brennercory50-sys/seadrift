"use client";

import { DAY_SHORT, barTimeLabel, featuredDay, featuredDate, closureFor } from "@/lib/schedule";
import { addDays } from "@/lib/content/time";
import { useBarMoment } from "@/lib/useBarMoment";
import { useBarConfig } from "@/components/SiteData";
import styles from "./broadcast.module.css";

/**
 * The week as a row of short day cards (the homepage's "Something
 * every night"), read from the owner's weekly schedule. Today is lit.
 * All seven days are visible; empty days show only configured happy hour.
 */
/** A night show's time, e.g. "9PM – 1AM", when the owner has set one. */
function showTime(entry: { stage?: { from: number; to: number; approximate?: boolean } }) {
  const stage = entry.stage;
  return stage && !stage.approximate ? `${barTimeLabel(stage.from)} – ${barTimeLabel(stage.to)}` : undefined;
}

export function DayStrip() {
  const now = useBarMoment();
  const cfg = useBarConfig();
  const days = cfg.week;
  const today = now ? featuredDay(now, cfg) : null;
  const date = now ? featuredDate(now, cfg) : null;

  return (
    <ul className={styles.dayStrip}>
      {days.map((entry) => {
        const on = date && today !== null ? addDays(date, (entry.day - today + 7) % 7) : null;
        const closure = on ? closureFor(on, cfg) : undefined;
        return (
        <li className={styles.dayCard} key={entry.day} data-today={entry.day === today || undefined}>
          <span className={styles.dayName}>{DAY_SHORT[entry.day]}</span>
          {closure?.closed ? <span className={styles.dayItem}><b>Closed · {closure.label}</b>{closure.note && <small>{closure.note}</small>}</span> : <>
          {closure && <span className={styles.dayItem}><b>{closure.label}</b>{closure.note && <small>{closure.note}</small>}</span>}
          {entry.allDay && (
            <span className={styles.dayItem}>
              <b>{entry.allDay.title}</b>
              {entry.allDay.detail && <small>{entry.allDay.detail}</small>}
            </span>
          )}
          {entry.night && (
            <span className={styles.dayItem}>
              <b>{entry.night.title}</b>
              <time className={styles.dayTime}>
                {showTime(entry) ?? "Times TBA"}
              </time>
              {entry.night.detail && entry.night.detail !== showTime(entry) && <small>{entry.night.detail}</small>}
            </span>
          )}
          {!/happy hour/i.test(`${entry.allDay?.detail ?? ""} ${entry.night?.detail ?? ""}`) && (
            <span className={styles.dayHappy}>
              Happy hour
              <b>{entry.day === 0 && cfg.happyHourAllDaySunday ? "All day" : cfg.labels.happyHour}</b>
            </span>
          )}
          </>}
        </li>
      );})}
    </ul>
  );
}
