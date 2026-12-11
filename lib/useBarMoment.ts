import { useMemo, useSyncExternalStore } from "react";
import { barMoment, type BarMoment } from "./schedule";

/*
 * One shared ticker for every live element on the page. The snapshot is
 * the current minute as a number, so React only re-renders when the
 * minute actually changes, however often the ticker fires.
 *
 * The server snapshot is null: the homepage is prerendered, so the
 * server can't know what time a visitor arrives. Components render a
 * time-free version first and fill in the live details after hydration.
 */

const listeners = new Set<() => void>();
let timer: ReturnType<typeof setInterval> | undefined;

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  if (timer === undefined) {
    timer = setInterval(() => listeners.forEach((listener) => listener()), 5_000);
  }
  return () => {
    listeners.delete(onChange);
    if (listeners.size === 0 && timer !== undefined) {
      clearInterval(timer);
      timer = undefined;
    }
  };
}

function getSnapshot(): number {
  return Math.floor(Date.now() / 60_000);
}

function getServerSnapshot(): null {
  return null;
}

export function useBarMoment(): BarMoment | null {
  const minute = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  return useMemo(() => (minute === null ? null : barMoment(new Date(minute * 60_000))), [minute]);
}
