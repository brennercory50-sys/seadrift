import { inRange, weekdayOf } from "./time.ts";
import type { DatedSpecial, DayPlan, Hours, SpecialLine, Tonight } from "./types";

export type DailyOffer = SpecialLine & { kind: "food" | "drink" | "venue"; source: "tonight" | "dated" | "weekly" };

/** One shared, testable view of the owner's offers. Never fabricate prices. */
export function collectDailyOffers(day: string, hours: Hours, week: DayPlan[], specials: DatedSpecial[], tonight: Tonight | null): DailyOffer[] {
  if (hours.closures.some(c => c.date === day && c.closed)) return [];
  const current = tonight?.date === day ? tonight : null;
  const weekly = week.find(entry => entry.day === weekdayOf(day))?.allDay;
  const offers: DailyOffer[] = [
    ...(current?.foodSpecials ?? []).map(s => ({...s, kind: "food" as const, source: "tonight" as const})),
    ...(current?.drinkSpecials ?? []).map(s => ({...s, kind: "drink" as const, source: "tonight" as const})),
    ...specials.filter(s => inRange(day, s.startDate, s.endDate)).map(s => ({name:s.title, detail:s.detail, price:s.price, kind:s.kind, source:"dated" as const})),
    ...(weekly?.title ? [{name:weekly.title,detail:weekly.detail,kind:weekly.lane === "kitchen" ? "food" as const : "venue" as const,source:"weekly" as const}] : []),
  ];
  const key = (s: DailyOffer) => [s.kind,s.name,s.detail ?? "",s.price ?? ""].map(value => value.trim().toLowerCase().replace(/\s+/g," ")).join("\u001f");
  const seen = new Set<string>();
  return offers.filter(s => {
    if (!s.name.trim() || seen.has(key(s))) return false;
    seen.add(key(s));
    return true;
  });
}
