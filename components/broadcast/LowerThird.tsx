"use client";

import { featuredDay, featuredWord, programFor } from "@/lib/schedule";
import { useBarMoment } from "@/lib/useBarMoment";
import styles from "./broadcast.module.css";

/** The "Tonight at Seadrift" caption bar over the hero video. */
export function LowerThird() {
  const now = useBarMoment();

  if (!now) {
    return (
      <div className={styles.l3}>
        <span className={styles.l3Tag}>This week at Seadrift</span>
        <div className={styles.l3Main}>
          <b>Karaoke Thu &amp; Sun</b>
          <span>Free pool Mon &amp; Thu</span>
        </div>
        <span className={styles.l3Sub}>Kitchen till 1AM · fried food till 2AM</span>
      </div>
    );
  }

  const day = featuredDay(now);
  const { banner } = programFor(day);

  return (
    <div className={styles.l3}>
      <span className={styles.l3Tag}>{featuredWord(now)} at Seadrift</span>
      <div className={styles.l3Main}>
        <b>{banner.main}</b>
        <span>{banner.side}</span>
      </div>
      <span className={styles.l3Sub}>Kitchen till 1AM · fried food till 2AM</span>
    </div>
  );
}
