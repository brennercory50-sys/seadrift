"use client";

import { closureFor, featuredDate, featuredDay, featuredWord, programFor, weeklyShow } from "@/lib/schedule";
import { useBarMoment } from "@/lib/useBarMoment";
import { useSiteData } from "@/components/SiteData";
import styles from "./broadcast.module.css";

/**
 * The "Tonight at Seadrift" caption bar over the hero video. It shows,
 * in order of priority: a holiday closure, the owner's Tonight post,
 * then the day's regular program from the weekly schedule.
 */
export function LowerThird() {
  const now = useBarMoment();
  const { config: cfg, tonight } = useSiteData();
  const kitchen = `Kitchen till ${cfg.labels.kitchenCloses} · fried food till ${cfg.labels.closes}`;

  if (!now) {
    const show = weeklyShow(cfg);
    const poolDays = cfg.week.filter((entry) => entry.freePool).map((entry) => DAY3[entry.day]);
    return (
      <div className={styles.l3}>
        <span className={styles.l3Tag}>This week at Seadrift</span>
        <div className={styles.l3Main}>
          <b>{show ? `${show.title} ${show.days}` : `Open ${cfg.labels.hours}`}</b>
          {poolDays.length > 0 && <span>Free pool {poolDays.join(" & ")}</span>}
        </div>
        <span className={styles.l3Sub}>{kitchen}</span>
      </div>
    );
  }

  const day = featuredDay(now, cfg);
  const date = featuredDate(now, cfg);
  const closure = closureFor(date, cfg);
  const post = tonight && tonight.date === date ? tonight : null;
  const { banner } = programFor(day, cfg);

  let main = banner.main;
  let side = banner.side;
  if (closure) {
    main = closure.label;
    side = closure.closed ? "Closed today" : closure.note || banner.side;
  } else if (post) {
    main = post.headline || banner.main;
    side =
      post.entertainment?.title ??
      post.foodSpecials[0]?.name ??
      post.drinkSpecials[0]?.name ??
      banner.side;
  }

  return (
    <div className={styles.l3}>
      <span className={styles.l3Tag}>{featuredWord(now, cfg)} at Seadrift</span>
      <div className={styles.l3Main}>
        <b>{main}</b>
        {side && <span>{side}</span>}
      </div>
      <span className={styles.l3Sub}>{closure?.closed ? "See you tomorrow" : kitchen}</span>
    </div>
  );
}

const DAY3 = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
