"use client";

import type { CSSProperties } from "react";
import {
  DAY_NAMES,
  barTimeLabel,
  closureFor,
  featuredDate,
  featuredDay,
  happyHourFor,
  isOpen,
  programFor,
  type BarConfig,
  type Block,
  type Weekday,
} from "@/lib/schedule";
import { useBarConfig } from "@/components/SiteData";
import { useBarMoment } from "@/lib/useBarMoment";
import styles from "./broadcast.module.css";

type Tone = "bar" | "happy" | "kitchen" | "late" | "special" | "pool" | "quiet" | "stage";
type Segment = Block & { tone: Tone };
type Lane = { name: string; segments: Segment[]; empty: string };

/** Hour marks every three hours from open, ending at close. */
function ticksFor(cfg: BarConfig): string[] {
  const ticks: string[] = [];
  for (let at = cfg.opens; at < cfg.closes; at += 180) ticks.push(barTimeLabel(at));
  ticks.push(barTimeLabel(cfg.closes));
  return ticks;
}

function lanesFor(day: Weekday, cfg: BarConfig): Lane[] {
  const { opens: OPENS, closes: CLOSES, kitchenCloses: KITCHEN_CLOSES, labels } = cfg;
  const program = programFor(day, cfg);
  return [
    {
      name: "Bar",
      segments: [{ label: `Open ${labels.hours}`, from: OPENS, to: CLOSES, tone: "bar" }],
      empty: "",
    },
    {
      name: "Happy hour",
      segments: [{ ...happyHourFor(day, cfg), tone: "happy" }],
      empty: "",
    },
    {
      name: "Kitchen",
      segments: [
        { label: `Full menu till ${labels.kitchenCloses}`, from: OPENS, to: KITCHEN_CLOSES, tone: "kitchen" },
        { label: "Fried only", from: KITCHEN_CLOSES, to: CLOSES, tone: "late" },
      ],
      empty: "",
    },
    {
      name: "Special",
      segments: program.special ? [{ ...program.special, tone: "special" }] : [],
      empty: "No special today",
    },
    {
      name: "Pool",
      segments: [
        program.freePool
          ? { label: "Free pool all day", from: OPENS, to: CLOSES, tone: "pool" }
          : { label: "Pool tables & darts", from: OPENS, to: CLOSES, tone: "quiet" },
      ],
      empty: "",
    },
    {
      name: "Stage",
      segments: program.stage ? [{ ...program.stage, tone: "stage" }] : [],
      empty: "Nothing on stage tonight",
    },
  ];
}

const LANE_NAMES = ["Bar", "Happy hour", "Kitchen", "Special", "Pool", "Stage"];

function place(from: number, to: number, cfg: BarConfig): CSSProperties {
  const span = cfg.closes - cfg.opens;
  const start = Math.max(from, cfg.opens);
  const end = Math.min(to, cfg.closes);
  return {
    left: `${((start - cfg.opens) / span) * 100}%`,
    width: `${(Math.max(0, end - start) / span) * 100}%`,
  };
}

/**
 * Today's timeline from open to close, with a "now" line. The lanes are
 * fixed, so the prerendered version (before the visitor's day is known)
 * keeps the same height and nothing jumps when the blocks fill in.
 */
export function RunOfShow() {
  const now = useBarMoment();
  const cfg = useBarConfig();
  const SPAN = cfg.closes - cfg.opens;
  const day = now ? featuredDay(now, cfg) : null;
  const closure = now ? closureFor(featuredDate(now, cfg), cfg) : undefined;
  const lanes = day === null || closure?.closed ? null : lanesFor(day, cfg);
  const live = now !== null && isOpen(now, cfg);
  const timeOnly = now?.clock.replace(/^\w+\s/, "");

  let right = "";
  if (closure?.closed) right = `Closed · ${closure.label}`;
  else if (now && live) right = `Live · ${timeOnly}`;
  else if (now) right = `Closed now · opens ${cfg.labels.opens}`;

  return (
    <div className={styles.tl}>
      <div className={styles.tlTop}>
        <span>
          <b>{day === null ? "Today" : DAY_NAMES[day]}</b> · {cfg.labels.hours}
        </span>
        <span>{right}</span>
      </div>

      <div
        className={styles.lanesWrap}
        style={live && now ? ({ "--at": (now.minute - cfg.opens) / SPAN } as CSSProperties) : undefined}
      >
      <dl className={styles.lanes}>
        {(lanes ?? LANE_NAMES.map((name) => ({ name, segments: [], empty: "" }))).map((lane) => (
          <div className={styles.lane} key={lane.name}>
            <dt>{lane.name}</dt>
            <dd className={styles.track}>
              {lane.segments.length === 0 && lane.empty && (
                <span className={styles.trackEmpty}>{lane.empty}</span>
              )}
              {lane.segments.map((segment, index) => (
                <span
                  key={segment.label}
                  className={styles.seg}
                  data-tone={segment.tone}
                  data-approx={segment.approximate || undefined}
                  data-late={(index === 0 && (segment.from - cfg.opens) / SPAN >= 0.4) || undefined}
                  style={place(segment.from, segment.to, cfg)}
                  title={segment.label}
                >
                  <span>{segment.label}</span>
                </span>
              ))}
            </dd>
          </div>
        ))}
      </dl>
        {live && (
          <div className={styles.now} aria-hidden="true">
            <span>Now {timeOnly}</span>
          </div>
        )}
      </div>

      <div className={styles.ticks} aria-hidden="true">
        <span />
        <div>
          {ticksFor(cfg).map((tick) => (
            <span key={tick}>{tick}</span>
          ))}
        </div>
      </div>
    </div>
  );
}
