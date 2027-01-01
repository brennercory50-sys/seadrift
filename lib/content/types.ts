/* ---------------------------------------------------------------
   Everything the owner can change from the dashboard. Each type is
   one document in the content store (see lib/server/store.ts).

   Times are "HH:MM" on a 24-hour clock in the bar's time zone
   (America/New_York). Dates are "YYYY-MM-DD" bar days: a bar day
   runs 5:00 AM to 4:59 AM, so 1 AM Saturday belongs to Friday.
---------------------------------------------------------------- */

export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6; // 0 = Sunday

/** Contact details, links and site-wide extras. */
export type Settings = {
  phone: string;
  email: string;
  street: string;
  city: string;
  region: string;
  postalCode: string;
  facebookUrl: string;
  instagramUrl: string;
  /**
   * Where "Order online" goes, e.g. the bar's SpotOn or DoorDash
   * ordering page. Empty: customers are asked to call.
   */
  orderOnlineUrl: string;
  /** A strip across the top of every page, e.g. "Closed Christmas Day". */
  announcement: Announcement | null;
  /** Show who's bartending on the Tonight board. Off unless the owner turns it on. */
  showBartendersTonight: boolean;
  /** Page path to photo URL, overriding the built-in background photo. */
  backdrops: Record<string, string>;
};

export type Announcement = {
  text: string;
  link?: string;
  /** Last bar day to show it. Empty: until removed. */
  until?: string;
};

/** Opening hours, happy hour and one-off closures. */
export type Hours = {
  opens: string; // "11:00"
  closes: string; // "02:00"
  kitchenCloses: string; // "01:00": full menu ends, fried food only after
  happyHour: {
    ends: string; // "19:00"
    allDaySunday: boolean;
    /** Short deal line, e.g. "$5 drafts". */
    deal: string;
    draftPrice: string;
    draftRegular: string;
  };
  /** Holidays and special hours. Each one drops off after its date. */
  closures: Closure[];
};

export type Closure = {
  id: string;
  date: string;
  /** "Christmas Day", "Private event" */
  label: string;
  /** Closed all day. False: open with the note below. */
  closed: boolean;
  note?: string;
};

/** One day of the recurring weekly schedule. */
export type DayPlan = {
  day: Weekday;
  /** All-day special or theme, e.g. "Taco Tuesday". */
  allDay?: {
    title: string;
    detail?: string;
    /**
     * Where it sits on the homepage timeline: kitchen hours (a food
     * special), open to close, or not at all (e.g. free pool, which
     * has its own lane).
     */
    lane?: "kitchen" | "allday" | "none";
  };
  /** Night entertainment, e.g. karaoke. */
  night?: {
    title: string;
    detail?: string;
    start?: string; // "21:00"
    end?: string; // "01:00"
    /** The night is on but the set times aren't fixed. */
    timesTba?: boolean;
  };
  freePool?: boolean;
  /** Optional hand-written hero banner; built from the above when empty. */
  headline?: string;
  subline?: string;
};

/** The owner's post for one night. Clears itself after that bar day. */
export type Tonight = {
  date: string;
  headline: string;
  note?: string;
  foodSpecials: SpecialLine[];
  drinkSpecials: SpecialLine[];
  entertainment?: { title: string; time?: string; detail?: string };
  /** Bartender ids working tonight. Shown only if the owner allows it. */
  bartenders: string[];
};

export type SpecialLine = { name: string; detail?: string; price?: string };

/** A special that runs on given dates, e.g. a holiday menu. */
export type DatedSpecial = {
  id: string;
  title: string;
  detail?: string;
  price?: string;
  kind: "food" | "drink";
  startDate: string;
  endDate: string;
};

export type EventCategory = "music" | "sports" | "party" | "other";

/** A one-off event. Drops off the site after it ends. */
export type BarEvent = {
  id: string;
  title: string;
  date: string;
  start: string; // "20:00"
  end?: string;
  category: EventCategory;
  description?: string;
  photo?: string;
  /** For sports: channel or fight card, e.g. "UFC 320 · PPV". */
  channel?: string;
};

export type MenuItemDoc = {
  id: string;
  name: string;
  desc?: string;
  priceCents: number;
  /** Shown as "Popular". */
  hot?: boolean;
  /** Listed but marked sold out. */
  soldOut?: boolean;
  /** Not shown on the site at all. */
  hidden?: boolean;
  addLabel?: string;
  addPriceCents?: number;
  variablePrice?: boolean;
};

export type MenuSectionDoc = {
  id: string;
  title: string;
  blurb?: string;
  hidden?: boolean;
  items: MenuItemDoc[];
};

export type StaffMember = {
  id: string;
  name: string;
  role?: string;
  bio?: string;
  photo?: string;
  /** Usual nights, for the owner's reference. Never shown publicly. */
  days: Weekday[];
  active: boolean;
};

export type LeagueKey = "nfl" | "ncaaf" | "nba" | "ncaab" | "nhl" | "mlb" | "wnba";

export type SportsSettings = {
  /** Leagues on the "Who's playing" board. */
  leagues: LeagueKey[];
  /** Optional line under the board, e.g. "Ask us to put your game on". */
  note?: string;
};

export type Photo = {
  id: string;
  url: string;
  width: number;
  height: number;
  alt: string;
  caption?: string;
  inGallery: boolean;
  createdAt: string;
};

export type MessageKind = "contact" | "party";

export type Message = {
  id: string;
  kind: MessageKind;
  name: string;
  email: string;
  phone?: string;
  message: string;
  eventDate?: string;
  guests?: string;
  eventType?: string;
  createdAt: string;
  status: "new" | "read" | "archived";
  notification?: { status: "pending" | "accepted" | "failed"; attempts: number; updatedAt: string };
};

export type Role = "owner" | "staff";

export type User = {
  id: string;
  email: string;
  name: string;
  role: Role;
  passwordHash: string;
  /** Bumped to sign every session out, e.g. after a password change. */
  sessionVersion: number;
  createdAt: string;
};

export type AuditEntry = { at: string; who: string; what: string };
