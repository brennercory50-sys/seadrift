import "server-only";

import type { Message } from "@/lib/content/types";
import { deliverAlert, type AlertOutcome } from "@/lib/content/inquiry-delivery";

/*
 * Optional email alert when someone sends a message or party inquiry.
 * Off unless RESEND_API_KEY and NOTIFY_EMAIL are set on Railway
 * (Resend's free plan covers a bar's volume). The message is always
 * saved to the dashboard first, so a failed email loses nothing.
 */
export async function notifyNewMessage(message: Message): Promise<AlertOutcome> {
  const key = process.env.RESEND_API_KEY;
  const to = process.env.NOTIFY_EMAIL;
  if (!key || !to || !process.env.NOTIFY_FROM) return { status: "failed", attempts: 0, updatedAt: new Date().toISOString() };

  const kind = message.kind === "party" ? "Party inquiry" : "Website message";
  const lines = [
    `${kind} from ${message.name}`,
    "",
    `Email: ${message.email}`,
    message.phone ? `Phone: ${message.phone}` : "",
    message.eventDate ? `Date: ${message.eventDate}` : "",
    message.guests ? `Guests: ${message.guests}` : "",
    message.eventType ? `Occasion: ${message.eventType}` : "",
    "",
    message.message,
    "",
    "Reply to this email to answer them, or see it in the dashboard: /admin/messages",
  ].filter((line, i, all) => line !== "" || all[i - 1] !== "");

  let endpoint = "https://api.resend.com/emails";
  const fixture = process.env.SEADRIFT_TEST_MAIL_URL;
  if (fixture) {
    // A mock endpoint is allowed only in the isolated CI fixture, never on Railway.
    if (process.env.CI !== "true" || process.env.RAILWAY_PROJECT_ID || process.env.RAILWAY_ENVIRONMENT_ID ||
        fixture !== "http://127.0.0.1:3002/emails" || key !== "fixture-not-real" ||
        to !== "owner-demo@example.invalid") return { status: "failed", attempts: 0, updatedAt: new Date().toISOString() };
    endpoint = fixture;
  }
  if (key === "fixture-not-real" && !fixture) return { status: "failed", attempts: 0, updatedAt: new Date().toISOString() };
  return deliverAlert(() => fetch(endpoint, {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json", "Idempotency-Key": `seadrift-inquiry/${message.id}` },
      body: JSON.stringify({
        from: process.env.NOTIFY_FROM,
        to: to.split(",").map((address) => address.trim()),
        reply_to: message.email,
        subject: `${kind}: ${message.name}`,
        text: lines.join("\n"),
      }),
      signal: AbortSignal.timeout(8000),
    }));
}
