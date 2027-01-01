/* ---------------------------------------------------------------
   "Who's playing": today's games from a public sports scoreboard
   feed, cleaned up into one list the site can show.

   Server-only: the homepage, the Game Day page and /api/games call
   getGamesBoard(). Client components import the types only.

   Each league's scoreboard is cached for 60 seconds, so however many
   people load the site, the feed is asked at most once a minute per
   league. If a league doesn't answer, the rest still show.
   --------------------------------------------------------------- */

export type LeagueKey = "nfl" | "ncaaf" | "nba" | "ncaab" | "nhl" | "mlb" | "wnba";

type League = { key: LeagueKey; label: string; path: string };

/** In display order: football first, it's what the bar is known for. */
export const LEAGUES: readonly League[] = [
  { key: "nfl", label: "NFL", path: "football/nfl" },
  { key: "ncaaf", label: "College football", path: "football/college-football" },
  { key: "nba", label: "NBA", path: "basketball/nba" },
  { key: "ncaab", label: "College hoops", path: "basketball/mens-college-basketball" },
  { key: "nhl", label: "NHL", path: "hockey/nhl" },
  { key: "mlb", label: "MLB", path: "baseball/mlb" },
  { key: "wnba", label: "WNBA", path: "basketball/wnba" },
];

export type GameState = "pre" | "live" | "final";

export type GameTeam = {
  abbr: string;
  /** Short name as fans say it: "Browns", "Celtics", "Army". */
  name: string;
  fullName: string;
  /** "#rrggbb", or null when the feed has none. */
  color: string | null;
  /** Null before the game starts. */
  score: string | null;
  winner: boolean;
  /** College poll rank 1–25, null when unranked. */
  rank: number | null;
};

export type Game = {
  id: string;
  league: LeagueKey;
  leagueLabel: string;
  /** ISO start time. */
  start: string;
  /** False when the start time hasn't been set yet. */
  timeSet: boolean;
  state: GameState;
  /** Live clock ("5:21 - 3rd", "Halftime") or result ("Final/OT", "Postponed"). */
  detail: string;
  away: GameTeam;
  home: GameTeam;
  neutral: boolean;
  /** Channels to find it on, national first. */
  tv: string[];
  /** Game title when there is one: "NBA Cup Championship", a bowl name. */
  note: string | null;
  /** A Browns game: Seadrift is home of the Ormond Beach Browns Backers. */
  browns: boolean;
};

export type GamesBoard = {
  /** The bar day these games belong to, "YYYY-MM-DD" in Eastern time. */
  day: string;
  updatedAt: string;
  games: Game[];
  /** Leagues whose feed didn't answer this time. */
  failed: LeagueKey[];
};

/**
 * Feed addresses, tried in order. SCOREBOARD_FEED_URL (one address, or
 * several separated by commas) points this at a test feed; leave it unset in
 * production. ESPN serves the same scoreboard from
 * two hosts, and one can refuse a server that the other still answers.
 */
const FEEDS: readonly string[] = process.env.SCOREBOARD_FEED_URL
  ? process.env.SCOREBOARD_FEED_URL.split(",").map((url) => url.trim())
  : [
      "https://site.api.espn.com/apis/site/v2/sports",
      "https://site.web.api.espn.com/apis/site/v2/sports",
    ];
/** No custom User-Agent: ESPN refuses ones that look like a bot or carry a web address. */
const HEADERS = { Accept: "application/json" };
/** The feed that answered last time goes first next time. */
let preferred = 0;
const ZONE = "America/New_York";
/** Before 5AM it's still last night at the bar (open till 2AM). */
const DAY_ROLLOVER_HOUR = 5;
const TIMEOUT_MS = 5_000;

/**
 * Teams whose regional channel is the local broadcast in Ormond Beach,
 * so their games show a channel even without a national broadcast.
 */
const FLORIDA: Partial<Record<LeagueKey, ReadonlySet<string>>> = {
  nfl: new Set(["JAX", "MIA", "TB"]),
  nba: new Set(["ORL", "MIA"]),
  nhl: new Set(["TB", "FLA"]),
  mlb: new Set(["TB", "MIA"]),
  ncaaf: new Set(["FLA", "FSU", "MIA", "UCF", "USF", "FAU", "FIU", "BCU"]),
  ncaab: new Set(["FLA", "FSU", "MIA", "UCF", "USF", "FAU", "FIU", "BCU", "STET", "JAX", "UNF"]),
};

/* ---------- the bar day ---------- */

function easternParts(at: Date) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    hourCycle: "h23",
  }).formatToParts(at);
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((part) => part.type === type)?.value);
  return { year: get("year"), month: get("month"), day: get("day"), hour: get("hour") };
}

/** "YYYY-MM-DD" of the bar day in progress at `at`. */
export function barDay(at: Date): string {
  const { year, month, day, hour } = easternParts(at);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (hour < DAY_ROLLOVER_HOUR) date.setUTCDate(date.getUTCDate() - 1);
  return date.toISOString().slice(0, 10);
}

/* ---------- reading the feed safely ---------- */

type Json = Record<string, unknown>;

const asObj = (value: unknown): Json | undefined =>
  typeof value === "object" && value !== null && !Array.isArray(value) ? (value as Json) : undefined;
const asArr = (value: unknown): unknown[] => (Array.isArray(value) ? value : []);
const asStr = (value: unknown): string | undefined =>
  typeof value === "string" && value.trim() !== "" ? value.trim() : undefined;

const HEX = /^[0-9a-f]{6}$/i;

/** Relative luminance of a "rrggbb" color, 0 (black) to 1 (white). */
function luminance(hex: string): number {
  const [r, g, b] = [0, 2, 4].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/**
 * The team's stripe color. Very dark primaries (black, deep navy) vanish
 * on the dark board, so those teams get their second color instead.
 */
function teamColor(primary: string | undefined, alternate: string | undefined): string | null {
  const main = primary && HEX.test(primary) ? primary : undefined;
  const alt = alternate && HEX.test(alternate) ? alternate : undefined;
  const pick = main && luminance(main) < 0.03 && alt && luminance(alt) > luminance(main) ? alt : main;
  return pick ? `#${pick.toLowerCase()}` : null;
}

function readTeam(raw: unknown): { side: string; team: GameTeam } | undefined {
  const competitor = asObj(raw);
  const team = asObj(competitor?.team);
  if (!competitor || !team) return undefined;

  const abbr = asStr(team.abbreviation) ?? "";
  const name = asStr(team.shortDisplayName) ?? asStr(team.name) ?? abbr;
  if (!name) return undefined;

  const rank = Number(asObj(competitor.curatedRank)?.current);

  return {
    side: asStr(competitor.homeAway) ?? "",
    team: {
      abbr,
      name,
      fullName: asStr(team.displayName) ?? name,
      color: teamColor(asStr(team.color), asStr(team.alternateColor)),
      score: asStr(competitor.score) ?? null,
      winner: competitor.winner === true,
      rank: Number.isInteger(rank) && rank >= 1 && rank <= 25 ? rank : null,
    },
  };
}

function readTv(competition: Json, league: LeagueKey, away: GameTeam, home: GameTeam): string[] {
  const byMarket = new Map<string, string[]>();
  for (const raw of asArr(competition.broadcasts)) {
    const broadcast = asObj(raw);
    const market = asStr(broadcast?.market) ?? "";
    const names = asArr(broadcast?.names).map(asStr).filter((name): name is string => !!name);
    byMarket.set(market, [...(byMarket.get(market) ?? []), ...names]);
  }

  const local = FLORIDA[league];
  const channels = [
    ...(byMarket.get("national") ?? []),
    ...(local?.has(home.abbr) ? (byMarket.get("home") ?? []) : []),
    ...(local?.has(away.abbr) ? (byMarket.get("away") ?? []) : []),
  ];
  return [...new Set(channels)].slice(0, 3);
}

function readGame(raw: unknown, league: League): Game | undefined {
  const event = asObj(raw);
  const competition = asObj(asArr(event?.competitions)[0]);
  const id = asStr(event?.id);
  const start = asStr(competition?.date) ?? asStr(event?.date);
  if (!event || !competition || !id || !start || Number.isNaN(Date.parse(start))) return undefined;

  const sides = asArr(competition.competitors).map(readTeam);
  const home = sides.find((entry) => entry?.side === "home")?.team;
  const away = sides.find((entry) => entry?.side === "away")?.team;
  if (!home || !away) return undefined;

  const statusType = asObj(asObj(competition.status ?? event.status)?.type);
  const feedState = asStr(statusType?.state);
  const state: GameState = feedState === "in" ? "live" : feedState === "post" ? "final" : "pre";
  const detail = asStr(statusType?.shortDetail) ?? asStr(statusType?.description) ?? "";

  const note = asStr(asObj(asArr(competition.notes)[0])?.headline) ?? null;
  if (state === "pre") {
    home.score = null;
    away.score = null;
  }

  return {
    id: `${league.key}-${id}`,
    league: league.key,
    leagueLabel: league.label,
    start: new Date(start).toISOString(),
    timeSet: competition.timeValid !== false,
    state,
    detail,
    away,
    home,
    neutral: competition.neutralSite === true,
    tv: readTv(competition, league.key, away, home),
    note,
    browns: league.key === "nfl" && (home.abbr === "CLE" || away.abbr === "CLE"),
  };
}

async function fetchLeagueUncached(league: League, day: string): Promise<Game[]> {
  const problems: string[] = [];
  // Read once: other leagues update `preferred` while this one is still trying.
  const first = preferred;
  for (let step = 0; step < FEEDS.length; step++) {
    const index = (first + step) % FEEDS.length;
    const base = FEEDS[index];
    try {
      const response = await fetch(`${base}/${league.path}/scoreboard?dates=${day.replaceAll("-", "")}`, {
        headers: HEADERS,
        cache: "no-store",
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      if (!response.ok) throw new Error(`answered ${response.status}`);
      const body = asObj(await response.json());
      preferred = index;
      return asArr(body?.events)
        .map((event) => readGame(event, league))
        .filter((game): game is Game => game !== undefined && barDay(new Date(game.start)) === day);
    } catch (error) {
      const host = base.replace(/^https?:\/\//, "").split("/")[0];
      problems.push(`${host} ${error instanceof Error ? error.message : "failed"}`);
    }
  }
  throw new Error(problems.join("; "));
}

// Short process cache, shared by requests. Never serve stale scores after expiry or failure.
const leagueCache = new Map<string, { expires: number; promise: Promise<Game[]> }>();
function fetchLeague(league: League, day: string): Promise<Game[]> {
  const now = Date.now();
  for (const [key, entry] of leagueCache) if (entry.expires <= now) leagueCache.delete(key);
  const key = `${league.key}:${day}`;
  const cached = leagueCache.get(key);
  if (cached) return cached.promise;
  const promise = fetchLeagueUncached(league, day).catch(error => { leagueCache.delete(key); throw error; });
  leagueCache.set(key, { expires: now + 60_000, promise });
  return promise;
}

/** True when nothing came back and at least one league failed, so there is nothing honest to show. */
export function feedIsDown(board: GamesBoard): boolean {
  return board.games.length === 0 && board.failed.length > 0;
}

/* ---------- order ---------- */

const STATE_ORDER: Record<GameState, number> = { live: 0, pre: 1, final: 2 };
const LEAGUE_ORDER = new Map(LEAGUES.map((league, index) => [league.key, index]));

/** Live games first, then what's coming up, then finals; a Browns game leads its group. */
function compareGames(a: Game, b: Game): number {
  return (
    STATE_ORDER[a.state] - STATE_ORDER[b.state] ||
    Number(b.browns) - Number(a.browns) ||
    a.start.localeCompare(b.start) ||
    (LEAGUE_ORDER.get(a.league) ?? 0) - (LEAGUE_ORDER.get(b.league) ?? 0) ||
    a.id.localeCompare(b.id)
  );
}

/* ---------- the board ---------- */

/** Today's games. `only` limits the leagues (the owner's choice on the dashboard). */
export async function getGamesBoard(now: Date = new Date(), only?: readonly LeagueKey[]): Promise<GamesBoard> {
  const day = barDay(now);
  const leagues = only ? LEAGUES.filter((league) => only.includes(league.key)) : LEAGUES;
  const results = await Promise.allSettled(leagues.map((league) => fetchLeague(league, day)));

  const games: Game[] = [];
  const failed: LeagueKey[] = [];
  let why = "";
  results.forEach((result, index) => {
    if (result.status === "fulfilled") games.push(...result.value);
    else {
      failed.push(leagues[index].key);
      why ||= result.reason instanceof Error ? result.reason.message : String(result.reason);
    }
  });
  // One line per refresh, not one per league.
  if (failed.length > 0) console.error(`[games] no answer for ${failed.join(", ")}: ${why}`);

  return { day, updatedAt: now.toISOString(), games: games.sort(compareGames), failed };
}
