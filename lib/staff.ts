/* ---------------------------------------------------------------
   The crew shown in the homepage's "Starting lineup".
   Add the rest of the bartenders here as they're confirmed — Friday
   and Sunday nights aren't covered below yet.

   `days` drives the "On tonight" badge: 0 = Sunday … 6 = Saturday,
   counting a night by the day it starts (1 AM Friday is Thursday).
   Keep it in step with `nights`, which is the text people read.
---------------------------------------------------------------- */

import type { Weekday } from "./schedule";

export type Bartender = {
  id: string;
  name: string;
  /** Nights they're usually behind the bar, as shown on the site. */
  nights?: string;
  /** The same nights as day numbers, for the "On tonight" badge. */
  days?: readonly Weekday[];
  /** Optional title, shown instead of nights when present. */
  role?: string;
};

export const BARTENDERS: Bartender[] = [
  { id: "amber", name: "Amber", nights: "Nights · Mon–Thu & Sat", days: [1, 2, 3, 4, 6] },
  // Nights not confirmed yet — add `nights:` and `days:` once we know
  // who covers Friday and who covers Sunday.
  { id: "lexi", name: "Lexi" },
  { id: "trenti", name: "Trenti" },
];

export function bartenderSubtitle(person: Bartender): string {
  return person.role ?? person.nights ?? "";
}

export function bartendersOn(day: Weekday): Bartender[] {
  return BARTENDERS.filter((person) => person.days?.includes(day));
}
