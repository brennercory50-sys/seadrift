"use client";

import { DAY_SHORT, WEEK, featuredDay, featuredWord, type Slot } from "@/lib/schedule";
import { useBarMoment } from "@/lib/useBarMoment";
import styles from "./broadcast.module.css";

const DAYS = WEEK.filter((entry) => entry.allDay || entry.night);

function SlotCell({ slot, label }: { slot?: Slot; label: string }) {
  if (!slot) {
    return (
      <div className={styles.slot} data-empty>
        <span className={styles.sr}>{label}: nothing scheduled</span>
        <span aria-hidden="true">—</span>
      </div>
    );
  }
  return (
    <div className={styles.slot}>
      <span className={styles.sr}>{label}: </span>
      <b>{slot.title}</b>
      <small>{slot.detail}</small>
    </div>
  );
}

/** The weekly schedule, styled as a TV guide, with today's row lit up. */
export function WeekGuide() {
  const now = useBarMoment();
  const today = now ? featuredDay(now) : null;

  return (
    <div className={styles.guide}>
      <div className={styles.guideHead} aria-hidden="true">
        <span>Day</span>
        <span>All day</span>
        <span>At night</span>
      </div>
      <ul className={styles.guideList}>
        {DAYS.map((entry) => {
          const isToday = entry.day === today;
          return (
            <li className={styles.guideRow} key={entry.day} data-today={isToday || undefined}>
              <span className={styles.guideDay}>
                {DAY_SHORT[entry.day]}
                {isToday && now && <em>{featuredWord(now)}</em>}
              </span>
              <SlotCell slot={entry.allDay} label="All day" />
              <SlotCell slot={entry.night} label="At night" />
            </li>
          );
        })}
      </ul>
    </div>
  );
}
