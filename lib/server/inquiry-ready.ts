import "server-only";
import { storageStatus } from "./store";
export function inquiriesEnabled(): boolean {
  if (process.env.SEADRIFT_PREVIEW_ONLY !== "0" || process.env.SEADRIFT_INQUIRIES_ENABLED !== "1" || !process.env.RESEND_API_KEY || !process.env.NOTIFY_EMAIL || !process.env.NOTIFY_FROM) return false;
  const storage = storageStatus();
  return storage.persistent && storage.writable;
}
