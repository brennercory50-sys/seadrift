"use client";

import { isOpen } from "@/lib/schedule";
import { useBarMoment } from "@/lib/useBarMoment";
import styles from "./broadcast.module.css";

/** The on-screen score box: open or closed, the hours, and the bar's clock. */
export function LiveBug() {
  const now = useBarMoment();
  const state = now === null ? "idle" : isOpen(now.minute) ? "open" : "closed";
  const status = state === "idle" ? "Open daily" : state === "open" ? "Open now" : "Closed";

  return (
    <div className={styles.bug} role="group" aria-label="Seadrift right now">
      <span className={styles.bugStatus} data-state={state}>
        <i aria-hidden="true" />
        {status}
      </span>
      <span className={styles.bugHours}>
        <span aria-hidden="true">11A – 2A</span>
        <span className={styles.sr}>Hours 11AM to 2AM</span>
      </span>
      <span className={styles.bugClock}>{now ? now.clock : "Ormond Beach"}</span>
    </div>
  );
}
