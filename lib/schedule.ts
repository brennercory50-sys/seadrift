/**
 * Seadrift's hours and weekly program, and the clock maths the homepage
 * runs on. Everything time-based on the homepage reads from here, so a
 * change to the week only has to be made once.
 *
 * Times are "bar minutes": minutes after 11:00 AM on a bar day. A bar
 * day runs from 5:00 AM to 4:59 AM the next morning, so 12–2 AM counts
 * as part of the night before, the way staff and regulars think of it.
 */

export const TIME_ZONE = "America/New_York";

export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6; // 0 = Sunday

/** 11:00 AM. */
export const OPENS = 0;
/** 1:00 AM: full menu ends, fried food only until close. */
export const KITCHEN_CLOSES = 840;
/** 2:00 AM. */
export const CLOSES = 900;
/** 7:00 PM: happy hour ends, except on Sunday, when it runs all day. */
export const HAPPY_HOUR_ENDS = 480;
/** 5:00 AM: where one bar day hands over to the next. */
const BAR_DAY_START = -360;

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

export type Slot = { title: string; detail: string };

/** A block on the "run of show" timeline, in bar minutes. */
export type Block = {
  label: string;
  from: number;
  to: number;
  /**
   * The night is known but not the exact set times, so the block is
   * drawn as an outline and labelled without times.
   */
  approximate?: boolean;
};

export type DayProgram = {
  day: Weekday;
  /** The hero's "Tonight at Seadrift" banner: the headline and a second line. */
  banner: { main: string; side: string };
  allDay?: Slot;
  night?: Slot;
  freePool?: boolean;
  special?: Block;
  stage?: Block;
  /** Short line for the scrolling "This week" ticker. */
  ticker?: string;
};

const KARAOKE: Block = { label: "Karaoke 9PM – 1AM", from: 600, to: 840 };
const LIVE_ENTERTAINMENT: Block = {
  label: "Live entertainment tonight",
  from: 600,
  to: 840,
  approximate: true,
};

/** Monday first, the way the week is printed on the schedule. */
export const WEEK: DayProgram[] = [
  {
    day: 1,
    banner: { main: "Free pool all day", side: "Kitchen till 1AM" },
    allDay: { title: "Free pool", detail: "All day long" },
    freePool: true,
    ticker: "Free pool all day",
  },
  {
    day: 2,
    banner: { main: "Taco Tuesday", side: "Tacos all day" },
    allDay: { title: "Taco Tuesday", detail: "Tacos all day" },
    special: { label: "Taco Tuesday · tacos all day", from: OPENS, to: KITCHEN_CLOSES },
    ticker: "Taco Tuesday",
  },
  { day: 3, banner: { main: "Open 11AM – 2AM", side: "Kitchen till 1AM" } },
  {
    day: 4,
    banner: { main: "Karaoke 9PM – 1AM", side: "Free pool all day" },
    allDay: { title: "Free pool", detail: "All day long" },
    night: { title: "Karaoke", detail: "9PM – 1AM" },
    freePool: true,
    stage: KARAOKE,
    ticker: "Karaoke + free pool",
  },
  {
    day: 5,
    banner: { main: "Live entertainment", side: "Fish Friday $13.95" },
    allDay: { title: "Fish Friday $13.95", detail: "Fried, grilled or blackened" },
    night: { title: "Live entertainment", detail: "Dance floor" },
    special: { label: "Fish Friday · fish & chips $13.95", from: OPENS, to: KITCHEN_CLOSES },
    stage: LIVE_ENTERTAINMENT,
    ticker: "Fish Friday $13.95 · live entertainment",
  },
  {
    day: 6,
    banner: { main: "Live entertainment", side: "Light-up dance floor" },
    night: { title: "Live entertainment", detail: "Light-up dance floor" },
    stage: LIVE_ENTERTAINMENT,
    ticker: "Live entertainment · light-up dance floor",
  },
  {
    day: 0,
    banner: { main: "Karaoke 9PM – 1AM", side: "Every NFL & college game" },
    allDay: { title: "NFL & college football", detail: "Happy hour all day" },
    night: { title: "Karaoke", detail: "9PM – 1AM" },
    special: { label: "Every NFL & college game", from: OPENS, to: CLOSES },
    stage: KARAOKE,
    ticker: "Football · happy hour all day · karaoke",
  },
];

/** Happy hour: 11AM – 7PM every day, all day on Sunday. $5 drafts. */
export function happyHourFor(day: Weekday): Block {
  return day === 0
    ? { label: "Happy hour all day · $5 drafts", from: OPENS, to: CLOSES }
    : { label: "Happy hour till 7PM · $5 drafts", from: OPENS, to: HAPPY_HOUR_ENDS };
}

export function programFor(day: Weekday): DayProgram {
  const program = WEEK.find((entry) => entry.day === day);
  if (!program) throw new Error(`No program for day ${day}`);
  return program;
}

/** Where the bar's clock is right now. */
export type BarMoment = {
  /** The bar day this moment belongs to (1:30 AM Friday is Thursday night). */
  day: Weekday;
  /** Bar minutes: minutes after 11:00 AM on that bar day. */
  minute: number;
  /** Local wall clock, e.g. "Thu 7:14 PM". */
  clock: string;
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
  weekday: "short",
  hour: "numeric",
  minute: "2-digit",
  hourCycle: "h23",
});

export function barMoment(date: Date): BarMoment {
  const parts = Object.fromEntries(
    partsFormat.formatToParts(date).map((part) => [part.type, part.value]),
  );
  const calendarDay = SHORT_TO_INDEX[parts.weekday] ?? 0;
  const hour = Number(parts.hour) % 24;
  const minuteOfHour = Number(parts.minute);

  let minute = hour * 60 + minuteOfHour - 11 * 60;
  let day = calendarDay;
  if (minute < BAR_DAY_START) {
    minute += 24 * 60;
    day = ((calendarDay + 6) % 7) as Weekday;
  }

  const hour12 = hour % 12 === 0 ? 12 : hour % 12;
  const clock = `${parts.weekday} ${hour12}:${String(minuteOfHour).padStart(2, "0")} ${
    hour < 12 ? "AM" : "PM"
  }`;

  return { day, minute, clock };
}

/**
 * The bar day the page should talk about: today's, or once the bar has
 * closed for the night, the one that opens next.
 */
export function featuredDay({ day, minute }: BarMoment): Weekday {
  return minute >= CLOSES ? (((day + 1) % 7) as Weekday) : day;
}

/** "Tonight" once the evening is close; "Today" in the morning and after close. */
export function featuredWord({ minute }: BarMoment): "Today" | "Tonight" {
  return minute >= 360 && minute < CLOSES ? "Tonight" : "Today";
}

export function isOpen(minute: number): boolean {
  return minute >= OPENS && minute < CLOSES;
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

function timedShow(day: Weekday): Block | undefined {
  const stage = programFor(day).stage;
  return stage && !stage.approximate ? stage : undefined;
}

function showTitle(block: Block): string {
  return block.label.replace(/\s*\d.*$/, "");
}

/** The next thing worth counting down to: doors, or the next timed show. */
export function nextUp({ day, minute }: BarMoment): NextUp | null {
  if (minute < OPENS) {
    return { kind: "opening", title: "Doors open", time: "11AM", inMinutes: OPENS - minute };
  }
  if (minute >= CLOSES) {
    return {
      kind: "opening",
      title: "Doors open",
      time: "11AM",
      inMinutes: 24 * 60 + OPENS - minute,
    };
  }

  const today = timedShow(day);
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
    const show = timedShow(nextDay);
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
