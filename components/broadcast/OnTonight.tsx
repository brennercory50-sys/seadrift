"use client";

import { featuredDay, featuredWord, type Weekday } from "@/lib/schedule";
import { useBarMoment } from "@/lib/useBarMoment";
import styles from "./broadcast.module.css";

/** "On tonight" badge for a bartender card, shown once the visitor's day is known. */
export function OnTonight({ days }: { days: readonly Weekday[] }) {
  const now = useBarMoment();
  if (!now || !days.includes(featuredDay(now))) return null;
  return <span className={styles.onBadge}>On {featuredWord(now).toLowerCase()}</span>;
}
