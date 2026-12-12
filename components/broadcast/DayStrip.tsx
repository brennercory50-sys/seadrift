"use client";

import { DAY_SHORT, featuredDay } from "@/lib/schedule";
import { useBarMoment } from "@/lib/useBarMoment";
import { useBarConfig } from "@/components/SiteData";
import styles from "./broadcast.module.css";

/**
 * The week as a row of short day cards (the homepage's "Something
 * every night"), read from the owner's weekly schedule. Today is lit.
 * Days with nothing scheduled are left out, as in the TV guide.
 */
export function DayStrip() {
  const now = useBarMoment();
  const cfg = useBarConfig();
  const days = cfg.week.filter((entry) => entry.allDay || entry.night);
  const today = now ? featuredDay(now, cfg) : null;

  return (
    <ul className={styles.dayStrip}>
      {days.map((entry) => (
        <li className={styles.dayCard} key={entry.day} data-today={entry.day === today || undefined}>
          <span className={styles.dayName}>{DAY_SHORT[entry.day]}</span>
          {entry.allDay && (
            <span className={styles.dayItem}>
              <b>{entry.allDay.title}</b>
              {entry.allDay.detail && <small>{entry.allDay.detail}</small>}
            </span>
          )}
          {entry.night && (
            <span className={styles.dayItem}>
              <b>{entry.night.title}</b>
              {entry.night.detail && <small>{entry.night.detail}</small>}
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}
