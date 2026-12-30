/* ---------------------------------------------------------------
   Password hashing and session tokens. Only node:crypto, so the
   unit tests and proxy.ts can both load it.
---------------------------------------------------------------- */

import { createHmac, randomBytes, scrypt as scryptCb, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const scrypt = promisify(scryptCb) as (
  password: string,
  salt: Buffer,
  keylen: number,
  options: { N: number; r: number; p: number; maxmem: number },
) => Promise<Buffer>;

const N = 16384;
const R = 8;
const P = 1;
const KEYLEN = 64;

/** "scrypt$N$r$p$salt$hash", all base64url. */
export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const hash = await scrypt(password, salt, KEYLEN, { N, r: R, p: P, maxmem: 64 * 1024 * 1024 });
  return ["scrypt", N, R, P, salt.toString("base64url"), hash.toString("base64url")].join("$");
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const parts = stored.split("$");
  const [scheme, n, r, p, salt, hash] = parts;
  if (parts.length !== 6 || scheme !== "scrypt" || n !== String(N) || r !== String(R) || p !== String(P)) return false;
  if (!salt || !hash || !/^[A-Za-z0-9_-]{22}$/.test(salt) || !/^[A-Za-z0-9_-]{86}$/.test(hash)) return false;
  const saltBytes = Buffer.from(salt, "base64url");
  const expected = Buffer.from(hash, "base64url");
  if (saltBytes.length !== 16 || expected.length !== KEYLEN || saltBytes.toString("base64url") !== salt || expected.toString("base64url") !== hash) return false;
  const actual = await scrypt(password, saltBytes, KEYLEN, {
    N,
    r: R,
    p: P,
    maxmem: 64 * 1024 * 1024,
  });
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

export type SessionClaims = {
  /** User id. */
  u: string;
  /** User's session version when signed in. */
  v: number;
  /** Expiry, seconds since epoch. */
  e: number;
};

function sign(body: string, secret: string): string {
  return createHmac("sha256", secret).update(body).digest("base64url");
}

export function createToken(claims: SessionClaims, secret: string): string {
  const body = Buffer.from(JSON.stringify(claims)).toString("base64url");
  return `${body}.${sign(body, secret)}`;
}

/** The claims if the token is genuine and unexpired, otherwise null. */
export function readToken(token: string | undefined, secret: string, now = Date.now()): SessionClaims | null {
  if (!token) return null;
  const parts = token.split(".");
  const [body, signature] = parts;
  if (parts.length !== 2 || !body || !signature) return null;
  const expected = Buffer.from(sign(body, secret));
  const actual = Buffer.from(signature);
  if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) return null;
  try {
    const claims = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as SessionClaims;
    if (typeof claims.u !== "string" || !claims.u || !Number.isSafeInteger(claims.v) || claims.v < 1 || !Number.isSafeInteger(claims.e)) return null;
    return claims.e * 1000 > now ? claims : null;
  } catch {
    return null;
  }
}

/**
 * Counts failed attempts per key (an IP or an email) and locks the key
 * out after `limit` failures inside `windowMs`.
 */
export class Throttle {
  private hits = new Map<string, number[]>();
  private limit: number;
  private windowMs: number;

  constructor(limit: number, windowMs: number) {
    this.limit = limit;
    this.windowMs = windowMs;
  }

  private recent(key: string, now: number): number[] {
    const fresh = (this.hits.get(key) ?? []).filter((at) => now - at < this.windowMs);
    if (fresh.length) this.hits.set(key, fresh);
    else this.hits.delete(key);
    return fresh;
  }

  blocked(key: string, now = Date.now()): boolean {
    return this.recent(key, now).length >= this.limit;
  }

  hit(key: string, now = Date.now()): void {
    this.hits.set(key, [...this.recent(key, now), now]);
  }

  clear(key: string): void {
    this.hits.delete(key);
  }
}
