import type { Message } from "./types.ts";

export type AlertOutcome = NonNullable<Message["notification"]>;

export function inquiryId(kind: Message["kind"], token: string): string {
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(token)) throw new Error("Invalid inquiry request");
  return kind + "-" + token.toLowerCase();
}

/** Never replace an existing customer record with a retry. */
export function insertInquiry(list: Message[], message: Message): Message[] {
  const prior = list.find(item => item.id === message.id);
  if (!prior) return [message, ...list];
  const fields = ["kind","name","email","phone","message","eventDate","guests","eventType"] as const;
  if (fields.some(field => prior[field] !== message[field])) throw new Error("Inquiry request already used for other details");
  return list;
}

/** Retry only temporary failures; every attempt uses the same provider idempotency key. */
export async function deliverAlert(send: () => Promise<{ ok: boolean; status: number }>, pause: () => Promise<void> = () => new Promise(resolve => setTimeout(resolve, 400))): Promise<AlertOutcome> {
  let attempts = 0;
  let status: AlertOutcome["status"] = "failed";
  for (let index = 0; index < 2; index++) {
    attempts++;
    try {
      const response = await send();
      if (response.ok) { status = "accepted"; break; }
      if (response.status !== 429 && response.status < 500) break;
    } catch {
      // Network errors and timeouts may be transient.
    }
    if (index === 0) await pause();
  }
  return { status, attempts, updatedAt: new Date().toISOString() };
}
