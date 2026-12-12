/* Reading and checking dashboard form fields. Shared by the actions. */

import { isDate, isTime } from "@/lib/content/time";
import type { Weekday } from "@/lib/content/types";

export type ActionState = { ok: boolean; message: string; at?: number } | null;

export const done = (message = "Saved. The website is updated."): ActionState => ({ ok: true, message, at: Date.now() });
export const fail = (message: string): ActionState => ({ ok: false, message, at: Date.now() });

/** Thrown by the readers below; actions turn it into a friendly message. */
export class FieldError extends Error {}

export function text(form: FormData, name: string, { max = 200, required = false, label = name } = {}): string {
  const value = String(form.get(name) ?? "").trim().replace(/\r\n/g, "\n");
  if (required && !value) throw new FieldError(`${label} is required.`);
  if (value.length > max) throw new FieldError(`${label} is too long (${max} characters at most).`);
  return value;
}

export function optional(form: FormData, name: string, opts: { max?: number; label?: string } = {}): string | undefined {
  return text(form, name, opts) || undefined;
}

export function flag(form: FormData, name: string): boolean {
  const value = form.get(name);
  return value === "on" || value === "true" || value === "1";
}

export function time(form: FormData, name: string, { required = false, label = name } = {}): string | undefined {
  const value = text(form, name, { max: 5, label });
  if (!value) {
    if (required) throw new FieldError(`${label} is required.`);
    return undefined;
  }
  if (!isTime(value)) throw new FieldError(`${label} must be a time like 9:00 PM.`);
  return value.padStart(5, "0");
}

export function date(form: FormData, name: string, { required = false, label = name } = {}): string | undefined {
  const value = text(form, name, { max: 10, label });
  if (!value) {
    if (required) throw new FieldError(`${label} is required.`);
    return undefined;
  }
  if (!isDate(value)) throw new FieldError(`${label} must be a date.`);
  return value;
}

/** "$12.95", "12.95" or "12" to cents. */
export function priceCents(form: FormData, name: string, { label = "Price", required = true } = {}): number | undefined {
  const raw = text(form, name, { max: 12, label }).replace(/[$,\s]/g, "");
  if (!raw) {
    if (required) throw new FieldError(`${label} is required.`);
    return undefined;
  }
  if (!/^\d{1,4}(\.\d{1,2})?$/.test(raw)) throw new FieldError(`${label} must be a price like 12.95.`);
  return Math.round(Number(raw) * 100);
}

export function url(form: FormData, name: string, { label = name } = {}): string {
  const value = text(form, name, { max: 500, label });
  if (!value) return "";
  if (value.startsWith("/")) return value;
  try {
    const parsed = new URL(value);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") throw new Error();
    return parsed.toString();
  } catch {
    throw new FieldError(`${label} must be a web address starting with https://`);
  }
}

export function email(form: FormData, name: string, { required = false, label = "Email" } = {}): string {
  const value = text(form, name, { max: 200, label, required });
  if (value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) throw new FieldError(`${label} doesn't look like an email address.`);
  return value;
}

export function weekdays(form: FormData, name: string): Weekday[] {
  return form
    .getAll(name)
    .map(Number)
    .filter((n): n is Weekday => Number.isInteger(n) && n >= 0 && n <= 6);
}

export function centsToInput(cents?: number): string {
  return cents === undefined ? "" : (cents / 100).toFixed(2);
}
