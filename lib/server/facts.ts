import "server-only";

import { DARTBOARDS, NAME, POOL_TABLES, SCREENS, SITE_URL } from "@/lib/business";
import { rangeLabel } from "@/lib/content/time";
import { getHours, getSettings } from "./content";

/*
 * The business facts pages print, built from the owner's settings and
 * hours. Same names as lib/business.ts, so a page swaps the static
 * import for `const { PHONE, ... } = facts()` inside its render.
 */

function digits(phone: string): string {
  return phone.replace(/\D/g, "").replace(/^1(?=\d{10}$)/, "");
}

export function facts() {
  const s = getSettings();
  const h = getHours();
  const address = { street: s.street, city: s.city, region: s.region, postalCode: s.postalCode };
  const query = encodeURIComponent(`${s.street}, ${s.city}, ${s.region} ${s.postalCode}`);
  const d = digits(s.phone);
  return {
    NAME,
    SITE_URL,
    PHONE: s.phone,
    TEL: `tel:+1${d}`,
    /** "+1-386-333-9786", the form Google's data asks for. */
    PHONE_INTL: d.length === 10 ? `+1-${d.slice(0, 3)}-${d.slice(3, 6)}-${d.slice(6)}` : s.phone,
    EMAIL: s.email,
    ADDRESS: address,
    DIRECTIONS_URL: `https://www.google.com/maps/dir/?api=1&destination=${query}`,
    MAP_URL: `https://www.google.com/maps?q=${query}`,
    MAP_EMBED_URL: `https://www.google.com/maps?q=${query}&output=embed`,
    FACEBOOK_URL: s.facebookUrl,
    INSTAGRAM_URL: s.instagramUrl,
    HOURS: {
      open: rangeLabel(h.opens, h.closes),
      kitchen: rangeLabel(h.opens, h.kitchenCloses),
      lateKitchen: rangeLabel(h.kitchenCloses, h.closes),
      opens: h.opens,
      closes: h.closes,
    },
    HAPPY_HOUR: {
      daily: rangeLabel(h.opens, h.happyHour.ends),
      sunday: h.happyHour.allDaySunday ? "All day" : rangeLabel(h.opens, h.happyHour.ends),
      draft: h.happyHour.draftPrice,
      draftRegular: h.happyHour.draftRegular,
      deal: h.happyHour.deal,
    },
    CLOSURES: h.closures,
    SCREENS,
    POOL_TABLES,
    DARTBOARDS,
  };
}

export type Facts = ReturnType<typeof facts>;
