"use server";

import { headers } from "next/headers";
import { after } from "next/server";
import { type ActionState, FieldError, date, email, fail, optional, text } from "@/lib/admin/form";
import type { Message } from "@/lib/content/types";
import { Throttle } from "@/lib/server/crypto";
import { notifyNewMessage } from "@/lib/server/notify";
import { inquiriesEnabled } from "@/lib/server/inquiry-ready";
import { updateDoc } from "@/lib/server/store";
import { inquiryId, insertInquiry } from "@/lib/content/inquiry-delivery";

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
    return fail("Please check your details and try again, or call the bar directly.");
  }
  if (perIp.blocked(sender)) return fail("You've sent a few already. Please call us instead.");

  try {
    let id: string;
    try { id = inquiryId(kind, String(form.get("requestId") ?? "")); }
    catch { return fail("Please refresh the form and try again, or call the bar."); }
    const message: Message = {
      id,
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
      notification: { status: "pending", attempts: 0, updatedAt: new Date().toISOString() },
    };
    let inserted = false;
    await updateDoc<Message[]>("messages", [], list => {
      const next = insertInquiry(list, message);
      inserted = next !== list;
      return next;
    });
    if (inserted) {
      perIp.hit(sender);
      after(async () => {
        const notification = await notifyNewMessage(message);
        await updateDoc<Message[]>("messages", [], list => list.map(item => item.id === message.id ? { ...item, notification } : item));
      });
    }
    return {
      ok: true,
      message:
        kind === "party"
          ? "Your party inquiry has been saved. For urgent plans, please call the bar."
          : "Your message has been saved. For urgent questions, please call the bar.",
      at: Date.now(),
    };
  } catch (error) {
    if (error instanceof FieldError) return fail(error.message);
    console.error("[contact] could not save inquiry");
    return fail("Sorry, that didn't send. Please call us instead.");
  }
}

export async function sendMessage(_state: ActionState, form: FormData): Promise<ActionState> {
  return receive(form, "contact");
}

export async function sendPartyInquiry(_state: ActionState, form: FormData): Promise<ActionState> {
  return receive(form, "party");
}
