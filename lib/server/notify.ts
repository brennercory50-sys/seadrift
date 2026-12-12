import "server-only";

import type { Message } from "@/lib/content/types";

/*
 * Optional email alert when someone sends a message or party inquiry.
 * Off unless RESEND_API_KEY and NOTIFY_EMAIL are set on Railway
 * (Resend's free plan covers a bar's volume). The message is always
 * saved to the dashboard first, so a failed email loses nothing.
 */
export async function notifyNewMessage(message: Message): Promise<void> {
  const key = process.env.RESEND_API_KEY;
  const to = process.env.NOTIFY_EMAIL;
  if (!key || !to) return;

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

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.NOTIFY_FROM || "Seadrift website <onboarding@resend.dev>",
        to: to.split(",").map((address) => address.trim()),
        reply_to: message.email,
        subject: `${kind}: ${message.name}`,
        text: lines.join("\n"),
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) console.error("[notify] email failed", response.status, await response.text());
  } catch (error) {
    console.error("[notify] email failed", error);
  }
}
