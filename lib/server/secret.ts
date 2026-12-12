import { randomBytes } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

/*
 * The key that signs login cookies. SESSION_SECRET on Railway wins;
 * otherwise one is made once and kept in the data folder, so logins
 * survive restarts as long as that folder does.
 */

let cached: string | undefined;

export function sessionSecret(): string {
  if (cached) return cached;
  const fromEnv = process.env.SESSION_SECRET;
  if (fromEnv && fromEnv.length >= 32) return (cached = fromEnv);

  const dir = process.env.DATA_DIR || process.env.RAILWAY_VOLUME_MOUNT_PATH || path.join(process.cwd(), ".data");
  const file = path.join(dir, ".session-secret");
  try {
    const stored = readFileSync(file, "utf8").trim();
    if (stored.length >= 32) return (cached = stored);
  } catch {
    // Not made yet.
  }
  const made = randomBytes(32).toString("base64url");
  try {
    mkdirSync(dir, { recursive: true });
    // "wx": if another part of the app made one first, use theirs.
    writeFileSync(file, made, { mode: 0o600, flag: "wx" });
  } catch {
    try {
      const stored = readFileSync(file, "utf8").trim();
      if (stored.length >= 32) return (cached = stored);
    } catch (error) {
      console.error("[auth] could not save the session key; logins end on restart", error);
    }
  }
  return (cached = made);
}
