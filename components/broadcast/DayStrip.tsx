"use client";

import { DAY_SHORT, barTimeLabel, featuredDay } from "@/lib/schedule";
import { useBarMoment } from "@/lib/useBarMoment";
import { useBarConfig } from "@/components/SiteData";
import styles from "./broadcast.module.css";

/**
 * The week as a row of short day cards (the homepage's "Something
 * every night"), read from the owner's weekly schedule. Today is lit.
 * Days with nothing scheduled are left out, as in the TV guide.
 */
/** A night show's time, e.g. "9PM – 1AM", when the owner has set one. */
function showTime(entry: { stage?: { from: number; to: number; approximate?: boolean } }) {
  const stage = entry.stage;
  return stage && !stage.approximate ? `${barTimeLabel(stage.from)} – ${barTimeLabel(stage.to)}` : undefined;
}

export function DayStrip({ photographic = false }: { photographic?: boolean } = {}) {
  const now = useBarMoment();
  const cfg = useBarConfig();
  const days = photographic ? cfg.week : cfg.week.filter((entry) => entry.allDay || entry.night);
  const today = now ? featuredDay(now, cfg) : null;

  return (
    <ul className={styles.dayStrip}>
      {days.map((entry) => (
        <li className={`${styles.dayCard}${photographic ? ` ${styles.referenceDay}` : ""}`} key={entry.day} data-day={entry.day} data-scene={/taco/i.test(entry.allDay?.title ?? "") ? "food" : entry.freePool ? "pool" : entry.night ? "bar" : "room"} data-today={entry.day === today || undefined}>
          <span className={styles.dayName}>{DAY_SHORT[entry.day]}</span>
          {photographic && !entry.allDay && !entry.night && <span className={styles.dayItem}><b>{entry.freePool ? "Free pool" : "At SeaDrift"}</b><small>Sports, food &amp; good company</small></span>}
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
        </li>
      ))}
    </ul>
  );
}
