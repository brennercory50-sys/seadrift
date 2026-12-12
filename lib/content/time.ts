/* ---------------------------------------------------------------
   Clock and calendar helpers for the bar's time zone. No imports
   beyond types, so the unit tests can load this file directly.

   "Bar minutes" count from 11:00 AM, the reference point the
   homepage's timeline uses. A bar day runs 5:00 AM to 4:59 AM.
---------------------------------------------------------------- */

import type { Weekday } from "./types";

export const TIME_ZONE = "America/New_York";

/** Bar minutes for 5:00 AM, where one bar day hands over to the next. */
export const BAR_DAY_START = -360;

const HHMM = /^([01]?\d|2[0-3]):([0-5]\d)$/;

export function isTime(value: string): boolean {
  return HHMM.test(value);
}

export function isDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T12:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

/**
 * "HH:MM" to bar minutes. Times before 5:00 AM belong to the night
 * before, so "02:00" is 900 (15 hours after 11 AM), not -540.
 */
export function toBarMinutes(time: string): number {
  const match = HHMM.exec(time);
  if (!match) throw new Error(`Not a time: ${time}`);
  const minutes = Number(match[1]) * 60 + Number(match[2]) - 11 * 60;
  return minutes < BAR_DAY_START ? minutes + 1440 : minutes;
}

/** "21:00" to "9PM", "23:30" to "11:30PM". */
export function timeLabel(time: string): string {
  const match = HHMM.exec(time);
  if (!match) return time;
  const hour = Number(match[1]);
  const mins = Number(match[2]);
  const hour12 = hour % 12 === 0 ? 12 : hour % 12;
  const suffix = hour < 12 ? "AM" : "PM";
  return mins === 0 ? `${hour12}${suffix}` : `${hour12}:${String(mins).padStart(2, "0")}${suffix}`;
}

/** "9PM – 1AM", or just "9PM" without an end. */
export function rangeLabel(start?: string, end?: string): string {
  if (!start) return "";
  return end ? `${timeLabel(start)} – ${timeLabel(end)}` : timeLabel(start);
}

const partsFormat = new Intl.DateTimeFormat("en-US", {
  timeZone: TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

/** The bar day a moment belongs to, as "YYYY-MM-DD". */
export function barDate(at: Date): string {
  const parts = Object.fromEntries(partsFormat.formatToParts(at).map((p) => [p.type, p.value]));
  const calendar = `${parts.year}-${parts.month}-${parts.day}`;
  return Number(parts.hour) < 5 ? addDays(calendar, -1) : calendar;
}

export function addDays(date: string, days: number): string {
  const d = new Date(`${date}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function weekdayOf(date: string): Weekday {
  return new Date(`${date}T12:00:00Z`).getUTCDay() as Weekday;
}

const longDate = new Intl.DateTimeFormat("en-US", {
  timeZone: "UTC",
  weekday: "long",
  month: "long",
  day: "numeric",
});

const shortDate = new Intl.DateTimeFormat("en-US", {
  timeZone: "UTC",
  weekday: "short",
  month: "short",
  day: "numeric",
});

/** "Friday, December 11" */
export function dateLabel(date: string): string {
  return longDate.format(new Date(`${date}T12:00:00Z`));
}

/** "Fri, Dec 11" */
export function shortDateLabel(date: string): string {
  return shortDate.format(new Date(`${date}T12:00:00Z`));
}

const offsetFormat = new Intl.DateTimeFormat("en-US", {
  timeZone: TIME_ZONE,
  timeZoneName: "longOffset",
});

/** True while `today` falls inside [start, end] (inclusive, bar days). */
export function inRange(today: string, start: string, end?: string): boolean {
  return today >= start && today <= (end || start);
}

/**
 * The UTC instant for a bar date and wall time, for Google's event
 * data. Times before 5 AM are on the next calendar day.
 */
export function wallTimeIso(date: string, time: string): string {
  const [h, m] = time.split(":").map(Number);
  const calendar = h < 5 ? addDays(date, 1) : date;
  // The zone's offset that day, e.g. "GMT-05:00" in winter.
  const name = offsetFormat
    .formatToParts(new Date(`${calendar}T12:00:00Z`))
    .find((part) => part.type === "timeZoneName")?.value;
  const offset = name && name !== "GMT" ? name.replace("GMT", "") : "+00:00";
  return `${calendar}T${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:00${offset}`;
}
