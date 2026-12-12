"use client";

import { countdownLabel, nextUp, weeklyShow } from "@/lib/schedule";
import { useBarConfig } from "@/components/SiteData";
import { useBarMoment } from "@/lib/useBarMoment";
import styles from "./broadcast.module.css";

/**
 * The corner "Next up" box. Before hydration it shows the weekly karaoke
 * nights, which are true at any hour; once the visitor's clock is known
 * it counts down to the next thing happening.
 */
export function NextUp() {
  const now = useBarMoment();
  const cfg = useBarConfig();
  const next = now ? nextUp(now, cfg) : null;

  if (!next) {
    const show = weeklyShow(cfg);
    if (!show) return null;
    return (
      <aside className={styles.next} aria-label={`${show.title} nights`}>
        <div className={styles.nextTop}>
          <span>Every week</span>
          <span>{show.time}</span>
        </div>
        <b className={styles.nextTitle}>{show.title}</b>
        <div className={styles.nextFoot}>
          <strong data-size="word">{show.days}</strong>
        </div>
      </aside>
    );
  }

  return (
    <aside className={styles.next} aria-label={next.kind === "live" ? "On now" : "Next up"}>
      <div className={styles.nextTop}>
        <span>{next.kind === "live" ? "On now" : "Next up"}</span>
        <span>{next.kind === "live" ? `Till ${next.until}` : next.time}</span>
      </div>
      <b className={styles.nextTitle}>{next.title}</b>
      <div className={styles.nextFoot}>
        {next.kind === "live" && (
          <>
            Happening <strong data-size="word">now</strong>
          </>
        )}
        {(next.kind === "later" || next.kind === "opening") && (
          <>
            {next.kind === "opening" ? "Opens in" : "Starts in"}{" "}
            <strong>{countdownLabel(next.inMinutes)}</strong>
          </>
        )}
        {next.kind === "upcoming" && <strong data-size="word">{next.day}</strong>}
      </div>
    </aside>
  );
}
