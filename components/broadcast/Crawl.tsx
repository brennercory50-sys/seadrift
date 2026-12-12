"use client";

import { useState } from "react";
import { DAY_SHORT, type BarConfig } from "@/lib/schedule";
import { useBarConfig } from "@/components/SiteData";
import styles from "./broadcast.module.css";

function itemsFor(cfg: BarConfig) {
  const deal = cfg.happyHourDeal ? ` · ${cfg.happyHourDeal}` : "";
  return [
    { tag: "DAILY", text: `Happy hour ${cfg.labels.happyHour}${deal}` },
    ...cfg.week.flatMap((entry) =>
      entry.ticker ? [{ tag: DAY_SHORT[entry.day], text: entry.ticker }] : [],
    ),
  ];
}

function Items({ hidden }: { hidden?: boolean }) {
  const ITEMS = itemsFor(useBarConfig());
  return (
    <ul className={styles.crawlList} aria-hidden={hidden || undefined}>
      {/* Twice per list, so one list is always wider than the screen. */}
      {[0, 1].flatMap((pass) =>
        ITEMS.map((item) => (
          <li key={`${item.tag}-${pass}`} aria-hidden={pass > 0 || undefined}>
            <b>{item.tag}</b>
            {item.text}
          </li>
        )),
      )}
    </ul>
  );
}

/** The "This week" ticker along the bottom of the hero. */
export function Crawl() {
  const [paused, setPaused] = useState(false);

  return (
    <div className={styles.crawl} role="region" aria-label="This week">
      <span className={styles.crawlLabel} aria-hidden="true">
        This week
      </span>
      <div className={styles.crawlViewport}>
        <div className={styles.crawlRail} data-paused={paused || undefined}>
          <Items />
          <Items hidden />
        </div>
      </div>
      <button
        type="button"
        className={styles.crawlToggle}
        onClick={() => setPaused((value) => !value)}
        aria-pressed={paused}
        aria-label={paused ? "Resume this week's ticker" : "Pause this week's ticker"}
      >
        {paused ? (
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M8 5v14l11-7z" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M6 5h4v14H6zm8 0h4v14h-4z" />
          </svg>
        )}
      </button>
    </div>
  );
}
