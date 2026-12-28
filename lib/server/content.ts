import "server-only";

import { revalidatePath } from "next/cache";
import {
  DEFAULT_DRINKS,
  DEFAULT_HOURS,
  DEFAULT_MENU,
  DEFAULT_SETTINGS,
  DEFAULT_SPORTS,
  DEFAULT_STAFF,
  DEFAULT_WEEK,
} from "@/lib/content/defaults";
import { collectDailyOffers } from "@/lib/content/offers";
import { buildConfig, type BarConfig } from "@/lib/content/program";
import { barDate, inRange } from "@/lib/content/time";
import type {
  AuditEntry,
  BarEvent,
  DatedSpecial,
  DayPlan,
  Hours,
  MenuSectionDoc,
  Message,
  Photo,
  Settings,
  SportsSettings,
  StaffMember,
  Tonight,
} from "@/lib/content/types";
import type { DocName } from "./store";
import { readDoc, updateDoc, writeDoc } from "./store";

/* ---------------------------------------------------------------
   The one place pages and the dashboard read and save content.
   Reads fall back to the defaults (the content the site had before
   the dashboard), so a fresh install looks exactly like the old site.
---------------------------------------------------------------- */

export function today(): string {
  return barDate(new Date());
}

export function getSettings(): Settings {
  const saved = readDoc<Partial<Settings>>("settings") ?? {};
  return { ...DEFAULT_SETTINGS, ...saved, backdrops: { ...DEFAULT_SETTINGS.backdrops, ...saved.backdrops } };
}

export function getHours(): Hours {
  const saved = readDoc<Partial<Hours>>("hours") ?? {};
  return {
    ...DEFAULT_HOURS,
    ...saved,
    happyHour: { ...DEFAULT_HOURS.happyHour, ...saved.happyHour },
    closures: saved.closures ?? [],
  };
}

export function getWeek(): DayPlan[] {
  return readDoc<DayPlan[]>("week") ?? structuredClone(DEFAULT_WEEK);
}

export function getBarConfig(): BarConfig {
  return buildConfig(getHours(), getWeek(), today());
}

export function getMenu(): MenuSectionDoc[] {
  return readDoc<MenuSectionDoc[]>("menu") ?? structuredClone(DEFAULT_MENU);
}

export function getDrinks(): MenuSectionDoc[] {
  const saved = readDoc<MenuSectionDoc[]>("drinks");
  if (saved) return saved;
  // Never present invented default alcohol prices in the public owner demo.
  const defaults = process.env.SEADRIFT_PREVIEW_ONLY === "1" ? DEFAULT_DRINKS.filter(s => s.id === "nonalcoholic") : DEFAULT_DRINKS;
  return structuredClone(defaults);
}

/** The menu as the public sees it: hidden sections and items removed. */
export function publicSections(sections: MenuSectionDoc[]): MenuSectionDoc[] {
  return sections
    .filter((section) => !section.hidden)
    .map((section) => ({ ...section, items: section.items.filter((item) => !item.hidden) }))
    .filter((section) => section.items.length > 0);
}

export function getStaff(): StaffMember[] {
  return readDoc<StaffMember[]>("staff") ?? structuredClone(DEFAULT_STAFF);
}

export function getSports(): SportsSettings {
  return { ...DEFAULT_SPORTS, ...readDoc<Partial<SportsSettings>>("sports") };
}

export function getPhotos(): Photo[] {
  return readDoc<Photo[]>("photos") ?? [];
}

export function getEvents(): BarEvent[] {
  return (readDoc<BarEvent[]>("events") ?? []).sort((a, b) =>
    `${a.date} ${a.start}`.localeCompare(`${b.date} ${b.start}`),
  );
}

/** Events from today on, soonest first. Past ones drop off by themselves. */
export function upcomingEvents(on = today()): BarEvent[] {
  return getEvents().filter((event) => event.date >= on);
}

export function getSpecials(): DatedSpecial[] {
  return (readDoc<DatedSpecial[]>("specials") ?? []).sort((a, b) => a.startDate.localeCompare(b.startDate));
}

/** Dated specials running on a bar day. */
export function specialsOn(day = today()): DatedSpecial[] {
  return getSpecials().filter((special) => inRange(day, special.startDate, special.endDate));
}

export function getTonight(): Tonight | null {
  return readDoc<Tonight | null>("tonight") ?? null;
}

/** The owner's Tonight post, only on the night it was written for. */
export function tonightOn(day = today()): Tonight | null {
  const post = getTonight();
  return post && post.date === day ? post : null;
}

/** The same daily offers on every public page and the owner overview. */
export function dailyOffers(day = today()) {
  return collectDailyOffers(day, getHours(), getWeek(), getSpecials(), getTonight());
}

export function getMessages(): Message[] {
  return (readDoc<Message[]>("messages") ?? []).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function getAudit(): AuditEntry[] {
  return readDoc<AuditEntry[]>("audit") ?? [];
}

/** The announcement bar, unless it has expired. */
export function activeAnnouncement(settings = getSettings(), on = today()) {
  const a = settings.announcement;
  if (!a?.text) return null;
  if (a.until && a.until < on) return null;
  return a;
}

/** Every public page reads content, so one save refreshes them all. */
export function refreshSite(): void {
  revalidatePath("/", "layout");
}

async function audit(who: string, what: string): Promise<void> {
  const entry: AuditEntry = { at: new Date().toISOString(), who, what };
  await updateDoc<AuditEntry[]>("audit", [], (list) => [entry, ...list].slice(0, 300));
}

/** Save a whole document, note who changed what, and refresh the site. */
export async function save(name: DocName, value: unknown, who: string, what: string): Promise<void> {
  await writeDoc(name, value);
  await audit(who, what);
  refreshSite();
}

/** Change part of a document in one step (no lost updates), then note and refresh. */
export async function change<T>(
  name: DocName,
  fallback: T,
  who: string,
  what: string,
  edit: (current: T) => T,
): Promise<T> {
  const next = await updateDoc<T>(name, fallback, edit);
  await audit(who, what);
  refreshSite();
  return next;
}

/** Menu items by id for a page's featured row, skipping hidden and sold-out ones. */
export function featuredItems(ids: string[]) {
  const items = new Map(
    publicSections(getMenu()).flatMap((section) => section.items.map((item) => [item.id, item] as const)),
  );
  return ids.flatMap((id) => {
    const item = items.get(id);
    return item && !item.soldOut ? [item] : [];
  });
}
