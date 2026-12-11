"use client";

import type { CSSProperties } from "react";
import {
  CLOSES,
  DAY_NAMES,
  KITCHEN_CLOSES,
  OPENS,
  featuredDay,
  happyHourFor,
  isOpen,
  programFor,
  type Block,
  type Weekday,
} from "@/lib/schedule";
import { useBarMoment } from "@/lib/useBarMoment";
import styles from "./broadcast.module.css";

type Tone = "bar" | "happy" | "kitchen" | "late" | "special" | "pool" | "quiet" | "stage";
type Segment = Block & { tone: Tone };
type Lane = { name: string; segments: Segment[]; empty: string };

const SPAN = CLOSES - OPENS;
const TICKS = ["11AM", "2PM", "5PM", "8PM", "11PM", "2AM"];

function lanesFor(day: Weekday): Lane[] {
  const program = programFor(day);
  return [
    {
      name: "Bar",
      segments: [{ label: "Open 11AM – 2AM", from: OPENS, to: CLOSES, tone: "bar" }],
      empty: "",
    },
    {
      name: "Happy hour",
      segments: [{ ...happyHourFor(day), tone: "happy" }],
      empty: "",
    },
    {
      name: "Kitchen",
      segments: [
        { label: "Full menu till 1AM", from: OPENS, to: KITCHEN_CLOSES, tone: "kitchen" },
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

function place(from: number, to: number): CSSProperties {
  return {
    left: `${((from - OPENS) / SPAN) * 100}%`,
    width: `${((to - from) / SPAN) * 100}%`,
  };
}

/**
 * Today's timeline from open to close, with a "now" line. The lanes are
 * fixed, so the prerendered version (before the visitor's day is known)
 * keeps the same height and nothing jumps when the blocks fill in.
 */
export function RunOfShow() {
  const now = useBarMoment();
  const day = now ? featuredDay(now) : null;
  const lanes = day === null ? null : lanesFor(day);
  const live = now !== null && isOpen(now.minute);
  const timeOnly = now?.clock.replace(/^\w+\s/, "");

  let right = "";
  if (now && live) right = `Live · ${timeOnly}`;
  else if (now) right = "Closed now · opens 11AM";

  return (
    <div className={styles.tl}>
      <div className={styles.tlTop}>
        <span>
          <b>{day === null ? "Today" : DAY_NAMES[day]}</b> · 11AM – 2AM
        </span>
        <span>{right}</span>
      </div>

      <div
        className={styles.lanesWrap}
        style={live && now ? ({ "--at": now.minute / SPAN } as CSSProperties) : undefined}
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
                  data-late={(index === 0 && (segment.from - OPENS) / SPAN >= 0.4) || undefined}
                  style={place(segment.from, segment.to)}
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
          {TICKS.map((tick) => (
            <span key={tick}>{tick}</span>
          ))}
        </div>
      </div>
    </div>
  );
}
