/**
 * Seadrift's clock maths. The hours and weekly program come from the
 * owner's dashboard as a BarConfig (lib/content/program.ts); every
 * function here takes one, so a change in the dashboard reaches the
 * homepage's banners, timeline and countdown without a code change.
 *
 * Times are "bar minutes": minutes after 11:00 AM on a bar day. A bar
 * day runs from 5:00 AM to 4:59 AM the next morning, so 12–2 AM counts
 * as part of the night before, the way staff and regulars think of it.
 */

import { BAR_DAY_START, TIME_ZONE, addDays } from "./content/time";
import type { BarConfig, Block, DayProgram } from "./content/program";
import type { Closure, Weekday } from "./content/types";

export { TIME_ZONE };
export type { BarConfig, Block, DayProgram, Weekday };
export type { Slot } from "./content/program";

export const DAY_NAMES = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
] as const;

export const DAY_SHORT = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"] as const;

/** Happy hour on a given day, as a timeline block. */
export function happyHourFor(day: Weekday, cfg: BarConfig): Block {
  const deal = cfg.happyHourDeal ? ` · ${cfg.happyHourDeal}` : "";
  return day === 0 && cfg.happyHourAllDaySunday
    ? { label: `Happy hour all day${deal}`, from: cfg.opens, to: cfg.closes }
    : { label: `Happy hour till ${cfg.labels.happyHour.split(" – ")[1] ?? ""}${deal}`, from: cfg.opens, to: cfg.happyHourEnds };
}

export function programFor(day: Weekday, cfg: BarConfig): DayProgram {
  return cfg.week.find((entry) => entry.day === day) ?? { day, banner: { main: "", side: "" } };
}

/** A closure or special-hours note for a bar date, if the owner set one. */
export function closureFor(date: string, cfg: BarConfig): Closure | undefined {
  return cfg.closures.find((closure) => closure.date === date);
}

/** Where the bar's clock is right now. */
export type BarMoment = {
  /** The bar day this moment belongs to (1:30 AM Friday is Thursday night). */
  day: Weekday;
  /** Bar minutes: minutes after 11:00 AM on that bar day. */
  minute: number;
  /** Local wall clock, e.g. "Thu 7:14 PM". */
  clock: string;
  /** The bar day as "YYYY-MM-DD". */
  date: string;
};

const SHORT_TO_INDEX: Record<string, Weekday> = {
  Sun: 0,
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
};

const partsFormat = new Intl.DateTimeFormat("en-US", {
  timeZone: TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  weekday: "short",
  hour: "numeric",
  minute: "2-digit",
  hourCycle: "h23",
});

export function barMoment(at: Date): BarMoment {
  const parts = Object.fromEntries(
    partsFormat.formatToParts(at).map((part) => [part.type, part.value]),
  );
  const calendarDay = SHORT_TO_INDEX[parts.weekday] ?? 0;
  const hour = Number(parts.hour) % 24;
  const minuteOfHour = Number(parts.minute);

  let minute = hour * 60 + minuteOfHour - 11 * 60;
  let day = calendarDay;
  let date = `${parts.year}-${parts.month}-${parts.day}`;
  if (minute < BAR_DAY_START) {
    minute += 24 * 60;
    day = ((calendarDay + 6) % 7) as Weekday;
    date = addDays(date, -1);
  }

  const hour12 = hour % 12 === 0 ? 12 : hour % 12;
  const clock = `${parts.weekday} ${hour12}:${String(minuteOfHour).padStart(2, "0")} ${
    hour < 12 ? "AM" : "PM"
  }`;

  return { day, minute, clock, date };
}

/**
 * The bar day the page should talk about: today's, or once the bar has
 * closed for the night, the one that opens next.
 */
export function featuredDay({ day, minute }: BarMoment, cfg: BarConfig): Weekday {
  return minute >= cfg.closes ? (((day + 1) % 7) as Weekday) : day;
}

/** The bar date the page should talk about, matching featuredDay. */
export function featuredDate({ date, minute }: BarMoment, cfg: BarConfig): string {
  return minute >= cfg.closes ? addDays(date, 1) : date;
}

/** "Tonight" once the evening is close; "Today" in the morning and after close. */
export function featuredWord({ minute }: BarMoment, cfg: BarConfig): "Today" | "Tonight" {
  return minute >= 360 && minute < cfg.closes ? "Tonight" : "Today";
}

/** Open right now, allowing for a holiday closure the owner has set. */
export function isOpen(moment: Pick<BarMoment, "minute" | "date">, cfg: BarConfig): boolean {
  if (closureFor(moment.date, cfg)?.closed) return false;
  return moment.minute >= cfg.opens && moment.minute < cfg.closes;
}

/** "9PM", "1AM", "11:30PM": the wall-clock label for a bar minute. */
export function barTimeLabel(minute: number): string {
  const total = (((11 * 60 + minute) % 1440) + 1440) % 1440;
  const hour = Math.floor(total / 60);
  const mins = total % 60;
  const hour12 = hour % 12 === 0 ? 12 : hour % 12;
  const suffix = hour < 12 ? "AM" : "PM";
  return mins === 0 ? `${hour12}${suffix}` : `${hour12}:${String(mins).padStart(2, "0")}${suffix}`;
}

/** A gap in minutes as "1:46". */
export function countdownLabel(minutes: number): string {
  const safe = Math.max(0, minutes);
  return `${Math.floor(safe / 60)}:${String(safe % 60).padStart(2, "0")}`;
}

export type NextUp =
  | { kind: "opening"; title: string; time: string; inMinutes: number }
  | { kind: "live"; title: string; until: string }
  | { kind: "later"; title: string; time: string; inMinutes: number }
  | { kind: "upcoming"; title: string; day: string; time: string };

function timedShow(day: Weekday, cfg: BarConfig): Block | undefined {
  const stage = programFor(day, cfg).stage;
  return stage && !stage.approximate ? stage : undefined;
}

function showTitle(block: Block): string {
  return block.label.replace(/\s*\d.*$/, "");
}

/** The next thing worth counting down to: doors, or the next timed show. */
export function nextUp({ day, minute, date }: BarMoment, cfg: BarConfig): NextUp | null {
  const doors = cfg.labels.opens;
  if (minute < cfg.opens && !closureFor(date, cfg)?.closed) {
    return { kind: "opening", title: "Doors open", time: doors, inMinutes: cfg.opens - minute };
  }
  if (minute >= cfg.closes && !closureFor(addDays(date, 1), cfg)?.closed) {
    return {
      kind: "opening",
      title: "Doors open",
      time: doors,
      inMinutes: 24 * 60 + cfg.opens - minute,
    };
  }

  const today = closureFor(date, cfg)?.closed ? undefined : timedShow(day, cfg);
  if (today && minute >= today.from && minute < today.to) {
    return { kind: "live", title: showTitle(today), until: barTimeLabel(today.to) };
  }
  if (today && minute < today.from) {
    return {
      kind: "later",
      title: showTitle(today),
      time: barTimeLabel(today.from),
      inMinutes: today.from - minute,
    };
  }

  for (let ahead = 1; ahead <= 7; ahead += 1) {
    const nextDay = ((day + ahead) % 7) as Weekday;
    if (closureFor(addDays(date, ahead), cfg)?.closed) continue;
    const show = timedShow(nextDay, cfg);
    if (show) {
      return {
        kind: "upcoming",
        title: showTitle(show),
        day: ahead === 1 ? "Tomorrow" : DAY_NAMES[nextDay],
        time: barTimeLabel(show.from),
      };
    }
  }
  return null;
}

/**
 * The recurring timed show for the "Next up" box before the visitor's
 * clock is known, e.g. karaoke on Thursday and Sunday, 9PM – 1AM.
 */
export function weeklyShow(cfg: BarConfig): { title: string; days: string; time: string } | null {
  const shows = cfg.week.filter((entry) => entry.stage && !entry.stage.approximate && entry.night);
  const first = shows[0];
  if (!first?.night || !first.stage) return null;
  const same = shows.filter((entry) => entry.night?.title === first.night?.title);
  const days = same.map((entry) => DAY_NAMES[entry.day].slice(0, 3)).join(" & ");
  return {
    title: first.night.title,
    days,
    time: `${barTimeLabel(first.stage.from)} – ${barTimeLabel(first.stage.to)}`,
  };
}
