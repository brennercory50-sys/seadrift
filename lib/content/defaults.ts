/* ---------------------------------------------------------------
   What the site shows before the owner changes anything: the
   content that was already on the site, in the dashboard's format.
   An empty content store therefore changes nothing on the site.
---------------------------------------------------------------- */

import {
  ADDRESS,
  EMAIL,
  FACEBOOK_URL,
  INSTAGRAM_URL,
  PHONE,
} from "@/lib/business";
import { DRINKS } from "@/lib/drinks";
import { MENU } from "@/lib/menu";
import { BARTENDERS } from "@/lib/staff";
import type {
  DayPlan,
  Hours,
  MenuSectionDoc,
  Settings,
  SportsSettings,
  StaffMember,
} from "./types";

export const DEFAULT_SETTINGS: Settings = {
  phone: PHONE,
  email: EMAIL,
  street: ADDRESS.street,
  city: ADDRESS.city,
  region: ADDRESS.region,
  postalCode: ADDRESS.postalCode,
  facebookUrl: FACEBOOK_URL,
  instagramUrl: INSTAGRAM_URL,
  orderOnlineUrl: "",
  announcement: null,
  showBartendersTonight: false,
  backdrops: {},
};

export const DEFAULT_HOURS: Hours = {
  opens: "11:00",
  closes: "02:00",
  kitchenCloses: "01:00",
  happyHour: {
    ends: "19:00",
    allDaySunday: true,
    deal: "$5 drafts",
    draftPrice: "$5",
    draftRegular: "$7",
  },
  closures: [],
};

/** The weekly schedule as it was on the site. */
export const DEFAULT_WEEK: DayPlan[] = [
  {
    day: 1,
    allDay: { title: "Free pool", detail: "All day long", lane: "none" },
    freePool: true,
    headline: "Free pool all day",
    subline: "Kitchen till 1AM",
  },
  {
    day: 2,
    allDay: { title: "Taco Tuesday", detail: "Tacos all day", lane: "kitchen" },
    subline: "Tacos all day",
  },
  { day: 3 },
  {
    day: 4,
    allDay: { title: "Free pool", detail: "All day long", lane: "none" },
    night: { title: "Karaoke", start: "21:00", end: "01:00" },
    freePool: true,
    subline: "Free pool all day",
  },
  {
    day: 5,
    allDay: { title: "Fish Friday", detail: "Ask the bar about this week’s special", lane: "kitchen" },
    night: { title: "Live entertainment", detail: "Dance floor", timesTba: true },
  },
  {
    day: 6,
    night: { title: "Live entertainment", detail: "Light-up dance floor", timesTba: true },
  },
  {
    day: 0,
    allDay: { title: "NFL & college football", detail: "Happy hour all day", lane: "allday" },
    night: { title: "Karaoke", start: "21:00", end: "01:00" },
    subline: "Every NFL & college game",
  },
];

export const DEFAULT_MENU: MenuSectionDoc[] = MENU.map((section) => ({
  ...section,
  items: section.items.map((item) => ({ ...item })),
}));

export const DEFAULT_DRINKS: MenuSectionDoc[] = DRINKS.map((section) => ({
  ...section,
  items: section.items.map((item) => ({ ...item })),
}));

export const DEFAULT_STAFF: StaffMember[] = BARTENDERS.map((b) => ({
  id: b.id,
  name: b.name,
  role: b.role,
  days: [],
  active: true,
}));

export const DEFAULT_SPORTS: SportsSettings = {
  leagues: ["nfl", "ncaaf", "nba", "ncaab", "nhl", "mlb", "wnba"],
};
