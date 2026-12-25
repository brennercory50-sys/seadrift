"use client";

import type { CSSProperties } from "react";
import { useEffect, useMemo, useState } from "react";
import type { Game, GamesBoard as Board, GameTeam, LeagueKey } from "@/lib/games";
import styles from "./games.module.css";
import { barDate } from "@/lib/content/time";
import { useSiteData } from "@/components/SiteData";

const ZONE = "America/New_York";
/** Cards shown before "Show all": three rows on a desktop, fewer on a phone (CSS). */
const FIRST_LOOK = 9;
const LIVE_REFRESH_MS = 60_000;

/*
 * Times are built from parts rather than taken whole from Intl, because
 * Node and browsers disagree on the space before "PM" (some use a
 * narrow no-break space), which would make the server and browser
 * render different text.
 */
const timeParts = new Intl.DateTimeFormat("en-US", {
  timeZone: ZONE,
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
});

function clock(iso: string): string {
  const parts = timeParts.formatToParts(new Date(iso));
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? "";
  return `${get("hour")}:${get("minute")} ${get("dayPeriod").toUpperCase()}`;
}

const dayParts = new Intl.DateTimeFormat("en-US", {
  timeZone: "UTC",
  weekday: "long",
  month: "short",
  day: "numeric",
});

function dayLabel(day: string): string {
  const parts = dayParts.formatToParts(new Date(`${day}T12:00:00Z`));
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? "";
  return `${get("weekday")} ${get("month")} ${get("day")}`;
}

function statusText(game: Game): string {
  if (game.state === "pre") return game.timeSet ? `${clock(game.start)} ET` : "Time TBA";
  return game.detail.replace(" - ", " · ") || (game.state === "live" ? "Live" : "Final");
}

function useLiveBoard() {
  const [result, setResult] = useState<{ board: Board | null; unavailable: boolean }>({ board: null, unavailable: false });
  useEffect(() => {
    let cancelled = false;
    let controller: AbortController | undefined;
    const refresh = async () => {
      if (document.visibilityState !== "visible") return;
      controller?.abort();
      const request = new AbortController();
      controller = request;
      try {
        const response = await fetch("/api/games", { cache: "no-store", signal: request.signal });
        if (!response.ok) throw new Error("feed unavailable");
        const next = await response.json() as Board;
        const age = Math.abs(Date.now() - Date.parse(next.updatedAt));
        if (!Array.isArray(next.games) || !Array.isArray(next.failed) || next.day !== barDate(new Date()) || !Number.isFinite(age) || age > 120_000) throw new Error("stale feed");
        if (!cancelled && !request.signal.aborted) setResult({ board: next, unavailable: false });
      } catch {
        if (!cancelled && !request.signal.aborted) setResult({ board: null, unavailable: true });
      }
    };
    const onVisible = () => {
      if (document.visibilityState === "visible") {
        setResult({ board: null, unavailable: false });
        void refresh();
      }
    };
    void refresh();
    const timer = setInterval(() => { void refresh(); }, LIVE_REFRESH_MS);
    const expiry = setInterval(() => setResult(previous => previous.board && (previous.board.day !== barDate(new Date()) || Date.now() - Date.parse(previous.board.updatedAt) > 120_000) ? { board: null, unavailable: true } : previous), 1000);
    document.addEventListener("visibilitychange", onVisible);
    return () => { cancelled = true; controller?.abort(); clearInterval(timer); clearInterval(expiry); document.removeEventListener("visibilitychange", onVisible); };
  }, []);
  return result;
}

function TeamRow({ team, game }: { team: GameTeam; game: Game }) {
  const decided = game.state === "final" && (game.away.winner || game.home.winner);
  return (
    <div
      className={styles.team}
      data-won={decided && team.winner ? "" : undefined}
      data-lost={decided && !team.winner ? "" : undefined}
    >
      <i className={styles.swatch} style={{ "--c": team.color ?? "#2c4a58" } as CSSProperties} aria-hidden="true" />
      <span className={styles.name} title={team.fullName}>
        {team.rank !== null && <small className={styles.rank}>#{team.rank}</small>}
        {team.name}
      </span>
      {team.score !== null && <b className={styles.score}>{team.score}</b>}
    </div>
  );
}

function GameCard({ game }: { game: Game }) {
  return (
    <li className={styles.card} data-state={game.state} data-browns={game.browns ? "" : undefined}>
      <div className={styles.cardTop}>
        <span>{game.leagueLabel}</span>
        <span className={styles.status}>
          {game.state === "live" && <i className={styles.dot} aria-hidden="true" />}
          {game.state === "live" && <span className={styles.sr}>Live: </span>}
          {statusText(game)}
        </span>
      </div>

      <TeamRow team={game.away} game={game} />
      <span className={styles.sr}>{game.neutral ? " versus " : " at "}</span>
      <TeamRow team={game.home} game={game} />

      {(game.tv.length > 0 || game.note || game.browns) && (
        <div className={styles.cardFoot}>
          {game.tv.length > 0 && (
            <span className={styles.tv}>
              <span className={styles.tvTag}>TV</span>
              {game.tv.join(" · ")}
            </span>
          )}
          {game.browns ? (
            <span className={styles.browns}>Browns Backers&apos; home bar</span>
          ) : (
            game.note && <span className={styles.note}>{game.note}</span>
          )}
        </div>
      )}
    </li>
  );
}

/** Today's games across the big leagues, with start times, channels and live scores. */
export function GamesBoard({ detailed = false, compact = false }: { detailed?: boolean; compact?: boolean }) {
  const { board, unavailable } = useLiveBoard();
  const { settings } = useSiteData();
  if (!board) return <p className={styles.empty} role="status">{unavailable ? "Live games are unavailable." : "Checking today’s games…"} <a href={settings.tel}>Call {settings.phone}</a> for listings.</p>;
  return <BoardView board={board} detailed={detailed} compact={compact} />;
}
function BoardView({ board, detailed, compact }: { board: Board; detailed: boolean; compact: boolean }) {
  const { settings } = useSiteData();
  const [league, setLeague] = useState<LeagueKey | "all">("all");
  const [showAll, setShowAll] = useState(false);
  const [query, setQuery] = useState("");
  const [stateFilter, setStateFilter] = useState<"all" | Game["state"]>("all");
  const search = query.trim().toLowerCase();

  const leagues = useMemo(() => {
    const counts = new Map<LeagueKey, { label: string; count: number }>();
    for (const game of board.games) {
      const entry = counts.get(game.league) ?? { label: game.leagueLabel, count: 0 };
      entry.count += 1;
      counts.set(game.league, entry);
    }
    return [...counts].map(([key, entry]) => ({ key, ...entry }));
  }, [board.games]);

  // A league picked earlier may have no games left after a refresh.
  const active = league !== "all" && leagues.some((entry) => entry.key === league) ? league : "all";
  // Live games first, then what's coming up, finals last.
  const ORDER = { live: 0, pre: 1, final: 2 } as Record<string, number>;
  const games = (active === "all" ? board.games : board.games.filter((game) => game.league === active))
    .filter(game => stateFilter === "all" || game.state === stateFilter)
    .filter(game => !search || [game.away.name, game.away.fullName, game.away.abbr, game.home.name, game.home.fullName, game.home.abbr, game.leagueLabel, game.note ?? "", ...game.tv].join(" ").toLowerCase().includes(search))
    .sort((a, b) => (ORDER[a.state] ?? 1) - (ORDER[b.state] ?? 1));
  // Every game is rendered; on desktop the extras stay hidden until "Show all".
  const visible = games;
  const liveGames = games.filter(game => game.state === "live");
  const otherGames = games.filter(game => game.state !== "live");
  const channels = [...new Set(games.flatMap(game => game.tv))].sort();
  const liveCount = board.games.filter((game) => game.state === "live").length;
  const feedDown = board.games.length === 0 && board.failed.length > 0;

  return (
    <div className={styles.board}>
      <div className={styles.bar}>
        <p className={styles.summary}>
          <b>{dayLabel(board.day)}</b>
          <span>
            {board.games.length} {board.games.length === 1 ? "game" : "games"}
            {liveCount > 0 && ` · ${liveCount} live now`}
          </span>
          <span>Feed checked {clock(board.updatedAt)} ET</span>
        </p>

        {leagues.length > 1 && (
          <div className={styles.chips} role="group" aria-label="Show games for">
            <button
              type="button"
              className={styles.chip}
              aria-pressed={active === "all"}
              onClick={() => { setLeague("all"); setShowAll(false); }}
            >
              All <span>{board.games.length}</span>
            </button>
            {leagues.map((entry) => (
              <button
                key={entry.key}
                type="button"
                className={styles.chip}
                aria-pressed={active === entry.key}
                onClick={() => { setLeague(entry.key); setShowAll(false); }}
              >
                {entry.label} <span>{entry.count}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {board.failed.length > 0 && <p className={styles.feedNotice} role="status">Some league feeds are unavailable. <a href={settings.tel}>Call {settings.phone}</a> for the latest listings.</p>}
      {detailed && board.games.length > 0 && (
        <div className={styles.tools}>
          <label>Find a game or TV channel
            <input type="search" value={query} placeholder="Team, league or channel" onChange={e => { setQuery(e.target.value); setShowAll(false); }} />
          </label>
          <label>Game status
            <select value={stateFilter} onChange={e => { setStateFilter(e.target.value as "all" | Game["state"]); setShowAll(false); }}>
              <option value="all">All games</option><option value="live">Live now</option><option value="pre">Upcoming</option><option value="final">Finished</option>
            </select>
          </label>
          <button type="button" className={styles.chip} onClick={() => { setLeague("all"); setQuery(""); setStateFilter("all"); setShowAll(false); }}>Reset filters</button>
          <span className={styles.resultCount} aria-live="polite">{games.length} matching {games.length === 1 ? "game" : "games"}</span>
        </div>
      )}
      {games.length === 0 ? (
        <p className={styles.empty}>
          {feedDown
            ? "The live scores feed isn't answering right now. Call the bar to ask what's on."
            : board.games.length > 0 ? "No games match these filters." : "No big games on the schedule today. The pool tables and dartboards are always on."}
        </p>
      ) : detailed ? (
        <>
          <div className={styles.detailHeading}><h3>Live now</h3><span>{liveGames.length} live</span></div>
          {liveGames.length ? <ul className={styles.grid}>{liveGames.map(game => <GameCard key={game.id} game={game} />)}</ul> : <p className={styles.empty}>No games currently live for this selection.</p>}
          <div className={styles.scheduleSplit}>
            <section className={styles.schedulePanel}>
              <h3>Today&apos;s games</h3>
              {otherGames.length ? <ul className={styles.scheduleRows}>{(showAll ? otherGames : otherGames.slice(0, FIRST_LOOK)).map(game => <li key={game.id}>
                <span>{statusText(game)}</span><div><b>{game.away.name} {game.neutral ? "vs" : "at"} {game.home.name}</b>{game.state === "final" && <small>{game.away.score ?? "–"} – {game.home.score ?? "–"}</small>}{game.tv.length > 0 && <small>{game.tv.join(" · ")}</small>}{game.note && <small>{game.note}</small>}</div><small>{game.leagueLabel}</small>
              </li>)}</ul> : <p>All scheduled games in this selection are live.</p>}
              {otherGames.length > FIRST_LOOK && <button type="button" className={styles.scheduleMore} onClick={() => setShowAll(open => !open)}>{showAll ? "Show fewer" : "Full schedule"}</button>}
            </section>
            <section className={styles.schedulePanel}>
              <h3>TV channels</h3>
              {channels.length ? <ul className={styles.channels}>{channels.map(channel => <li key={channel}>{channel}</li>)}</ul> : <p>Channel listings are unavailable for this selection.</p>}
              <p>Ask the bar to confirm screen availability.</p>
            </section>
          </div>
        </>
      ) : (
        <ul className={styles.grid} data-compact={compact || undefined} data-collapsed={showAll ? undefined : ""}>
          {visible.map((game) => (
            <GameCard key={game.id} game={game} />
          ))}
        </ul>
      )}

      {!detailed && games.length > 1 && <p className={styles.swipeHint}>Swipe for more games ›</p>}

      {!detailed && games.length > (compact ? 3 : FIRST_LOOK) && (
        <button
          type="button"
          className={styles.more}
          onClick={() => setShowAll((open) => !open)}
        >
          {showAll ? "Show fewer" : `Show all ${games.length} games`}
        </button>
      )}
    </div>
  );
}
