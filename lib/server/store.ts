import "server-only";

import { randomBytes } from "node:crypto";
import { promises as fs, mkdirSync, readFileSync, statSync, accessSync, constants, realpathSync } from "node:fs";
import path from "node:path";
import { insideVolume } from "../content/storage-policy";

/* ---------------------------------------------------------------
   The content store: one JSON file per document in DATA_DIR.

   A bar's website changes a few times a day, so files are plenty and
   cost nothing. On Railway, DATA_DIR must be on a volume; without one
   the files live in the container and are lost on the next deploy.
   Railway sets RAILWAY_VOLUME_MOUNT_PATH when a volume is attached.

   Writes go through one queue, land in a temp file and are renamed
   into place, so a crash never leaves a half-written file. The
   previous version is kept as <name>.bak.json.
---------------------------------------------------------------- */

const DATA_DIR = process.env.DATA_DIR || process.env.RAILWAY_VOLUME_MOUNT_PATH || path.join(process.cwd(), ".data");

export const UPLOADS_DIR = path.join(DATA_DIR, "uploads");

export type DocName =
  | "settings"
  | "hours"
  | "week"
  | "tonight"
  | "specials"
  | "events"
  | "menu"
  | "drinks"
  | "staff"
  | "sports"
  | "photos"
  | "messages"
  | "users"
  | "audit";

const cache = new Map<DocName, { mtimeMs: number; value: unknown }>();

function fileFor(name: DocName): string {
  return path.join(DATA_DIR, `${name}.json`);
}

/** Read a document, or undefined if it has never been saved. */
export function readDoc<T>(name: DocName): T | undefined {
  const file = fileFor(name);
  let mtimeMs: number;
  try {
    mtimeMs = statSync(file).mtimeMs;
  } catch {
    return undefined;
  }
  const hit = cache.get(name);
  if (hit && hit.mtimeMs === mtimeMs) return structuredClone(hit.value) as T;
  try {
    const value = JSON.parse(readFileSync(file, "utf8")) as T;
    cache.set(name, { mtimeMs, value });
    return structuredClone(value);
  } catch (error) {
    // A damaged file must not take the site down: fall back to the
    // last good copy, then to the defaults.
    if (name === "messages" || name === "users") console.error(`[store] could not read ${name}`);
    else console.error(`[store] could not read ${name}:`, error);
    try {
      return JSON.parse(readFileSync(path.join(DATA_DIR, `${name}.bak.json`), "utf8")) as T;
    } catch {
      return undefined;
    }
  }
}

let queue: Promise<unknown> = Promise.resolve();

/** Run one change at a time, so two saves can't overwrite each other. */
function serial<T>(task: () => Promise<T>): Promise<T> {
  const run = queue.then(task, task);
  queue = run.catch(() => undefined);
  return run;
}

async function writeNow(name: DocName, value: unknown): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const file = fileFor(name);
  const temp = `${file}.${randomBytes(4).toString("hex")}.tmp`;
  await fs.writeFile(temp, JSON.stringify(value, null, 2), "utf8");
  try {
    await fs.copyFile(file, path.join(DATA_DIR, `${name}.bak.json`));
  } catch {
    // First save: nothing to back up.
  }
  await fs.rename(temp, file);
  cache.delete(name);
}

export function writeDoc(name: DocName, value: unknown): Promise<void> {
  return serial(() => writeNow(name, value));
}

/**
 * Read, change and save a document as one step, so concurrent
 * changes (two messages arriving at once) can't lose each other.
 */
export function updateDoc<T>(name: DocName, fallback: T, change: (current: T) => T): Promise<T> {
  return serial(async () => {
    // Never replace a damaged or unexpectedly missing inquiry ledger with defaults.
    // The dashboard may show the backup for recovery, but writes require the primary.
    let current: T;
    if (name === "messages") {
      try {
        const raw: unknown = JSON.parse(await fs.readFile(fileFor(name), "utf8"));
        if (!Array.isArray(raw)) throw new Error("Invalid message ledger");
        current = raw as T;
      } catch (error) {
        if (!(error && typeof error === "object" && "code" in error && error.code === "ENOENT")) throw error;
        try {
          await fs.access(path.join(DATA_DIR, "messages.bak.json"));
          throw new Error("Message ledger missing; restore backup before accepting inquiries");
        } catch (backupError) {
          if (!(backupError && typeof backupError === "object" && "code" in backupError && backupError.code === "ENOENT")) throw backupError;
        }
        current = structuredClone(fallback);
      }
    } else {
      current = readDoc<T>(name) ?? structuredClone(fallback);
    }
    const next = change(current);
    await writeNow(name, next);
    return next;
  });
}

export function newId(): string {
  return randomBytes(6).toString("base64url");
}

export type StorageStatus = {
  dir: string;
  /** Railway storage is persistent only if its actual data path is within the configured volume mount. Outside Railway this is a configured path, not a durability guarantee. */
  persistent: boolean;
  writable: boolean;
};

export function storageStatus(): StorageStatus {
  const mount = process.env.RAILWAY_VOLUME_MOUNT_PATH;
  const railway = Boolean(process.env.RAILWAY_PROJECT_ID || process.env.RAILWAY_ENVIRONMENT_ID || process.env.RAILWAY_SERVICE_ID || mount);
  let persistent = !railway && Boolean(process.env.DATA_DIR);
  let writable = true;
  try {
    mkdirSync(DATA_DIR, { recursive: true });
    accessSync(DATA_DIR, constants.R_OK | constants.W_OK);
    if (railway && mount) persistent = insideVolume(realpathSync(DATA_DIR), realpathSync(mount));
  } catch {
    writable = false;
    persistent = false;
  }
  return { dir: DATA_DIR, persistent, writable };
}
