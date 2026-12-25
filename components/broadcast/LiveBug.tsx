"use client";

import { closureFor, isOpen } from "@/lib/schedule";
import { useBarConfig } from "@/components/SiteData";
import { useBarMoment } from "@/lib/useBarMoment";
import styles from "./broadcast.module.css";

/** The on-screen score box: open or closed, the hours, and the bar's clock. */
export function LiveBug() {
  const now = useBarMoment();
  const cfg = useBarConfig();
  const state = now === null ? "idle" : isOpen(now, cfg) ? "open" : "closed";
  const closedToday = now ? closureFor(now.date, cfg)?.closed : false;
  const status =
    state === "idle" ? "Open daily" : state === "open" ? "Open now" : closedToday ? "Closed today" : "Closed";
  const kitchen = now && isOpen(now, cfg) ? now.minute < cfg.kitchenCloses ? "Full menu" : "Late-night fried food" : null;
  const short = (label: string) => label.replace(/M$/, "").replace(/:00/, "");

  return (
    <div className={styles.bug} role="group" aria-label="Seadrift right now">
      <span className={styles.bugStatus} data-state={state}>
        <i aria-hidden="true" />
        {status}
      </span>
      <span className={styles.bugHours}>
        <span aria-hidden="true">
          {short(cfg.labels.opens)} – {short(cfg.labels.closes)}
        </span>
        <span className={styles.sr}>
          Hours {cfg.labels.opens} to {cfg.labels.closes}
        </span>
      </span>
      <span className={styles.bugClock}>{kitchen ?? (now ? now.clock : "Ormond Beach")}</span>
    </div>
  );
}
