"use client";

import { countdownLabel, nextUp } from "@/lib/schedule";
import { useBarMoment } from "@/lib/useBarMoment";
import styles from "./broadcast.module.css";

/**
 * The corner "Next up" box. Before hydration it shows the weekly karaoke
 * nights, which are true at any hour; once the visitor's clock is known
 * it counts down to the next thing happening.
 */
export function NextUp() {
  const now = useBarMoment();
  const next = now ? nextUp(now) : null;

  if (!next) {
    return (
      <aside className={styles.next} aria-label="Karaoke nights">
        <div className={styles.nextTop}>
          <span>Every week</span>
          <span>9PM – 1AM</span>
        </div>
        <b className={styles.nextTitle}>Karaoke</b>
        <div className={styles.nextFoot}>
          <strong data-size="word">Thu &amp; Sun</strong>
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
