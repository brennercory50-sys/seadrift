"use server";

import { headers } from "next/headers";
import { after } from "next/server";
import { type ActionState, FieldError, date, email, fail, optional, text } from "@/lib/admin/form";
import type { Message } from "@/lib/content/types";
import { change } from "@/lib/server/content";
import { Throttle } from "@/lib/server/crypto";
import { notifyNewMessage } from "@/lib/server/notify";
import { inquiriesEnabled } from "@/lib/server/inquiry-ready";
import { newId } from "@/lib/server/store";

/* The public Contact page's two forms. Messages land in the dashboard. */

const perIp = new Throttle(5, 60 * 60_000);

async function ip(): Promise<string> {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "local";
}

/** Bots fill the hidden field or submit instantly; people don't. */
function looksLikeBot(form: FormData): boolean {
  if (String(form.get("company") ?? "")) return true;
  const started = Number(form.get("started"));
  return !Number.isFinite(started) || Date.now() - started < 2500;
}

async function receive(form: FormData, kind: Message["kind"]): Promise<ActionState> {
  if (!inquiriesEnabled()) {
    return fail("Online inquiries are unavailable. Please call 386-333-9786.");
  }
  const sender = await ip();
  if (looksLikeBot(form)) {
    // Pretend it worked so bots don't learn anything.
    return { ok: true, message: "Thanks! We got it.", at: Date.now() };
  }
  if (perIp.blocked(sender)) return fail("You've sent a few already. Please call us instead.");

  try {
    const message: Message = {
      id: newId(),
      kind,
      name: text(form, "name", { required: true, max: 80, label: "Your name" }),
      email: email(form, "email", { required: true }),
      phone: optional(form, "phone", { max: 30 }),
      message: text(form, "message", { required: kind === "contact", max: 2000, label: "Message" }),
      eventDate: kind === "party" ? date(form, "eventDate", { label: "Date" }) : undefined,
      guests: kind === "party" ? optional(form, "guests", { max: 20 }) : undefined,
      eventType: kind === "party" ? optional(form, "eventType", { max: 60 }) : undefined,
      createdAt: new Date().toISOString(),
      status: "new",
    };
    perIp.hit(sender);
    await change<Message[]>("messages", [], "Website visitor", kind === "party" ? "Party inquiry received" : "Message received", (list) =>
      [message, ...list],
    );
    after(() => notifyNewMessage(message));
    return {
      ok: true,
      message:
        kind === "party"
          ? "Thanks! We'll get back to you about your party soon."
          : "Thanks! We'll get back to you soon.",
      at: Date.now(),
    };
  } catch (error) {
    if (error instanceof FieldError) return fail(error.message);
    console.error("[contact] could not save", error);
    return fail("Sorry, that didn't send. Please call us instead.");
  }
}

export async function sendMessage(_state: ActionState, form: FormData): Promise<ActionState> {
  return receive(form, "contact");
}

export async function sendPartyInquiry(_state: ActionState, form: FormData): Promise<ActionState> {
  return receive(form, "party");
}
