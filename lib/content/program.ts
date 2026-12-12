/* ---------------------------------------------------------------
   Turns the owner's hours and weekly plan into the program the
   homepage draws: banners, the TV-guide rows, the ticker and the
   "run of show" timeline. Pure functions, no I/O.
---------------------------------------------------------------- */

import { rangeLabel, timeLabel, toBarMinutes } from "./time.ts";
import type { Closure, DayPlan, Hours, Weekday } from "./types";

export type Slot = { title: string; detail: string };

/** A block on the "run of show" timeline, in bar minutes. */
export type Block = {
  label: string;
  from: number;
  to: number;
  /** The night is on but the set times aren't, so it's drawn as an outline. */
  approximate?: boolean;
};

export type DayProgram = {
  day: Weekday;
  banner: { main: string; side: string };
  allDay?: Slot;
  night?: Slot;
  freePool?: boolean;
  special?: Block;
  stage?: Block;
  ticker?: string;
};

/** Everything the clock-driven parts of the site need. Plain data, safe to send to the browser. */
export type BarConfig = {
  opens: number;
  closes: number;
  kitchenCloses: number;
  happyHourEnds: number;
  happyHourAllDaySunday: boolean;
  happyHourDeal: string;
  labels: {
    opens: string;
    closes: string;
    kitchenCloses: string;
    hours: string; // "11AM – 2AM"
    kitchen: string; // "11AM – 1AM"
    lateKitchen: string; // "1AM – 2AM"
    happyHour: string; // "11AM – 7PM"
  };
  week: DayProgram[];
  closures: Closure[];
};

export type DayLane = "kitchen" | "allday" | "none";

function laneFor(plan: DayPlan): DayLane {
  return plan.allDay?.lane ?? "none";
}

function nightBlock(plan: DayPlan): Block | undefined {
  const night = plan.night;
  if (!night?.title) return undefined;
  if (night.timesTba || !night.start) {
    return { label: `${night.title} tonight`, from: 600, to: 840, approximate: true };
  }
  const from = toBarMinutes(night.start);
  const to = night.end ? toBarMinutes(night.end) : from + 120;
  return { label: `${night.title} ${rangeLabel(night.start, night.end)}`, from, to: Math.max(to, from + 30) };
}

function nightDetail(plan: DayPlan): string {
  const night = plan.night;
  if (!night) return "";
  if (night.detail) return night.detail;
  return night.timesTba || !night.start ? "Tonight" : rangeLabel(night.start, night.end);
}

export function buildProgram(plan: DayPlan, hours: Hours): DayProgram {
  const opens = toBarMinutes(hours.opens);
  const closes = toBarMinutes(hours.closes);
  const kitchenCloses = toBarMinutes(hours.kitchenCloses);
  const stage = nightBlock(plan);
  const allDay = plan.allDay?.title
    ? { title: plan.allDay.title, detail: plan.allDay.detail ?? "" }
    : undefined;
  const night = plan.night?.title ? { title: plan.night.title, detail: nightDetail(plan) } : undefined;

  const lane = laneFor(plan);
  const special: Block | undefined =
    allDay && lane !== "none"
      ? {
          label: allDay.detail ? `${allDay.title} · ${allDay.detail}` : allDay.title,
          from: opens,
          to: lane === "kitchen" ? kitchenCloses : closes,
        }
      : undefined;

  const autoMain = stage
    ? stage.approximate
      ? plan.night!.title
      : stage.label
    : allDay?.title ?? (plan.freePool ? "Free pool all day" : `Open ${timeLabel(hours.opens)} – ${timeLabel(hours.closes)}`);
  const autoSide = stage
    ? allDay?.title ?? (plan.freePool ? "Free pool all day" : night?.detail ?? "")
    : allDay?.detail || `Kitchen till ${timeLabel(hours.kitchenCloses)}`;

  const tickerParts = [allDay?.title, plan.freePool && !allDay ? "Free pool all day" : undefined, night?.title];
  const ticker = tickerParts.filter(Boolean).join(" · ");

  return {
    day: plan.day,
    banner: { main: plan.headline || autoMain, side: plan.subline || autoSide },
    allDay,
    night,
    freePool: plan.freePool,
    special,
    stage,
    ticker: ticker || undefined,
  };
}

/** Monday first, the way the week is printed. */
const ORDER: Weekday[] = [1, 2, 3, 4, 5, 6, 0];

export function buildConfig(hours: Hours, plans: DayPlan[], today?: string): BarConfig {
  const byDay = new Map(plans.map((plan) => [plan.day, plan]));
  const week = ORDER.map((day) => buildProgram(byDay.get(day) ?? { day }, hours));
  const hh = hours.happyHour;
  return {
    opens: toBarMinutes(hours.opens),
    closes: toBarMinutes(hours.closes),
    kitchenCloses: toBarMinutes(hours.kitchenCloses),
    happyHourEnds: toBarMinutes(hh.ends),
    happyHourAllDaySunday: hh.allDaySunday,
    happyHourDeal: hh.deal,
    labels: {
      opens: timeLabel(hours.opens),
      closes: timeLabel(hours.closes),
      kitchenCloses: timeLabel(hours.kitchenCloses),
      hours: rangeLabel(hours.opens, hours.closes),
      kitchen: rangeLabel(hours.opens, hours.kitchenCloses),
      lateKitchen: rangeLabel(hours.kitchenCloses, hours.closes),
      happyHour: rangeLabel(hours.opens, hh.ends),
    },
    week,
    // Past closures are dropped so they never reach a page.
    closures: today ? hours.closures.filter((c) => c.date >= today) : hours.closures,
  };
}
