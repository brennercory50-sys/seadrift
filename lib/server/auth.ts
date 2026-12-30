import "server-only";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import type { Role, User } from "@/lib/content/types";
import { Throttle, createToken, hashPassword, readToken, verifyPassword } from "./crypto";
import { sessionSecret } from "./secret";
import { newId, readDoc, updateDoc, writeDoc } from "./store";

export const SESSION_COOKIE = "sd_admin";
const SESSION_DAYS = 7;

/** A signed-in user, without the password hash. */
export type SessionUser = Omit<User, "passwordHash">;

const byIp = new Throttle(10, 15 * 60_000);
const byEmail = new Throttle(5, 15 * 60_000);

function users(): User[] {
  return readDoc<User[]>("users") ?? [];
}

function strip(user: User): SessionUser {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { passwordHash, ...rest } = user;
  return rest;
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

let bootstrapped = false;

/**
 * Creates the owner login from ADMIN_EMAIL and ADMIN_PASSWORD the first
 * time, when no users exist. With ADMIN_RESET=1 it also resets that
 * owner's password to ADMIN_PASSWORD (the way back in if it's lost).
 */
export async function ensureOwner(): Promise<boolean> {
  if (process.env.SEADRIFT_PREVIEW_ONLY === "1") return false;
  const email = process.env.ADMIN_EMAIL ? normalizeEmail(process.env.ADMIN_EMAIL) : "";
  const password = process.env.ADMIN_PASSWORD ?? "";
  const existing = users();
  if (!email || password.length < 10) return existing.length > 0;
  // Once per process (so ADMIN_RESET only resets once), unless the logins are gone.
  if (bootstrapped && existing.length > 0) return true;

  const reset = process.env.ADMIN_RESET === "1";
  if (existing.length === 0 || reset) {
    const passwordHash = await hashPassword(password);
    await updateDoc<User[]>("users", [], (list) => {
      const found = list.find((u) => u.email === email);
      if (found) {
        found.passwordHash = passwordHash;
        found.role = "owner";
        found.sessionVersion += 1;
        return list;
      }
      return [
        ...list,
        {
          id: newId(),
          email,
          name: "Owner",
          role: "owner",
          passwordHash,
          sessionVersion: 1,
          createdAt: new Date().toISOString(),
        },
      ];
    });
  }
  bootstrapped = true;
  return true;
}

async function clientIp(): Promise<string> {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "local";
}

export type LoginResult = { ok: true } | { ok: false; error: string };

export async function login(emailInput: string, password: string): Promise<LoginResult> {
  if (process.env.SEADRIFT_PREVIEW_ONLY === "1") return { ok: false, error: "Owner administration is disabled in the public demonstration." };
  await ensureOwner();
  const email = normalizeEmail(emailInput);
  const ip = await clientIp();
  if (byIp.blocked(ip) || byEmail.blocked(email)) {
    return { ok: false, error: "Too many attempts. Wait 15 minutes and try again." };
  }

  const user = users().find((u) => u.email === email);
  // Hash even when the email is unknown, so timing doesn't reveal it.
  const good = user
    ? await verifyPassword(password, user.passwordHash)
    : (await hashPassword(password), false);
  if (!user || !good) {
    byIp.hit(ip);
    byEmail.hit(email);
    return { ok: false, error: "That email and password don't match." };
  }

  byEmail.clear(email);
  const expires = Math.floor(Date.now() / 1000) + SESSION_DAYS * 86400;
  const token = createToken({ u: user.id, v: user.sessionVersion, e: expires }, sessionSecret());
  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_DAYS * 86400,
  });
  return { ok: true };
}

export async function logout(): Promise<void> {
  const jar = await cookies();
  jar.delete(SESSION_COOKIE);
}

/** The signed-in user, or null. Checks the token and that the user still exists. */
export async function currentUser(): Promise<SessionUser | null> {
  if (process.env.SEADRIFT_PREVIEW_ONLY === "1") return null;
  const jar = await cookies();
  const claims = readToken(jar.get(SESSION_COOKIE)?.value, sessionSecret());
  if (!claims) return null;
  const user = users().find((u) => u.id === claims.u);
  if (!user || user.sessionVersion !== claims.v) return null;
  return strip(user);
}

/**
 * Every dashboard page and action calls this first. Sends visitors to
 * the login page; sends staff away from owner-only areas.
 */
export async function requireUser(role: Role = "staff"): Promise<SessionUser> {
  const user = await currentUser();
  if (!user) redirect("/admin/login");
  if (role === "owner" && user.role !== "owner") redirect("/admin?denied=1");
  return user;
}

export function listUsers(): SessionUser[] {
  return users().map(strip);
}

export async function createUser(input: {
  email: string;
  name: string;
  role: Role;
  password: string;
}): Promise<string | null> {
  const email = normalizeEmail(input.email);
  if (users().some((u) => u.email === email)) return "Someone already uses that email.";
  const passwordHash = await hashPassword(input.password);
  await updateDoc<User[]>("users", [], (list) => [
    ...list,
    {
      id: newId(),
      email,
      name: input.name.trim() || email,
      role: input.role,
      passwordHash,
      sessionVersion: 1,
      createdAt: new Date().toISOString(),
    },
  ]);
  return null;
}

export async function removeUser(id: string, by: SessionUser): Promise<string | null> {
  if (id === by.id) return "You can't remove yourself.";
  const list = users();
  const target = list.find((u) => u.id === id);
  if (!target) return null;
  if (target.role === "owner" && list.filter((u) => u.role === "owner").length === 1) {
    return "There has to be at least one owner.";
  }
  await writeDoc(
    "users",
    list.filter((u) => u.id !== id),
  );
  return null;
}

/** Changes a password and signs that user out everywhere else. */
export async function changePassword(
  userId: string,
  current: string,
  next: string,
): Promise<string | null> {
  const user = users().find((u) => u.id === userId);
  if (!user) return "Your account wasn't found.";
  if (!(await verifyPassword(current, user.passwordHash))) return "Your current password isn't right.";
  const passwordHash = await hashPassword(next);
  let version = user.sessionVersion;
  await updateDoc<User[]>("users", [], (list) =>
    list.map((u) => {
      if (u.id !== userId) return u;
      version = u.sessionVersion + 1;
      return { ...u, passwordHash, sessionVersion: version };
    }),
  );
  // Keep this browser signed in with the new version.
  const expires = Math.floor(Date.now() / 1000) + SESSION_DAYS * 86400;
  const jar = await cookies();
  jar.set(SESSION_COOKIE, createToken({ u: userId, v: version, e: expires }, sessionSecret()), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_DAYS * 86400,
  });
  return null;
}

/** At least 10 characters, with a letter and a number. */
export function passwordProblem(password: string): string | null {
  if (password.length < 10) return "Use at least 10 characters.";
  if (!/[a-zA-Z]/.test(password) || !/\d/.test(password)) return "Use at least one letter and one number.";
  return null;
}
