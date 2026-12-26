/**
 * Structured data (schema.org JSON-LD) for search engines. Every page
 * describes the same business with the same @id, so Google joins what
 * each page says into one picture of Seadrift.
 */
import type { Metadata } from "next";
import { NAME, SITE_URL } from "./business";
import { facts } from "./server/facts";
import { getWeek, upcomingEvents } from "./server/content";
import { wallTimeIso } from "./content/time";

type Node = Record<string, unknown>;

export type Faq = { q: string; a: string };
export type Crumb = { name: string; path: string };

export const BUSINESS_ID = `${SITE_URL}/#bar`;
const WEBSITE_ID = `${SITE_URL}/#website`;

export function pageUrl(path: string): string {
  return path === "/" ? `${SITE_URL}/` : `${SITE_URL}${path}`;
}

function feature(name: string, value: boolean | number = true): Node {
  return { "@type": "LocationFeatureSpecification", name, value };
}

const EVERY_DAY = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/** The business, from the owner's current settings and hours. */
export function businessNode(): Node {
  const f = facts();
  return {
    "@type": ["BarOrPub", "Restaurant"],
    "@id": BUSINESS_ID,
    name: NAME,
    alternateName: ["SeaDrift Sports Bar & Grill", "Sea Drift Sports Bar & Grill"],
    description: `Smoke-free sports bar and grill on Ocean Shore Blvd (A1A) in Ormond Beach, Florida, with ${f.SCREENS} TVs showing every NFL and college football game, happy hour ${f.HAPPY_HOUR.daily} daily, karaoke, live music, pool, darts and a kitchen open till ${f.HOURS.kitchen.split(" – ")[1] ?? ""}.`,
    url: `${SITE_URL}/`,
    logo: `${SITE_URL}/brand/seadrift-logo.png`,
    image: [`${SITE_URL}/seadrift-exterior.jpg`, `${SITE_URL}/brand/seadrift-logo.png`],
    telephone: f.PHONE_INTL,
    email: f.EMAIL,
    servesCuisine: ["American", "Bar Food", "Seafood"],
    hasMenu: `${SITE_URL}/menu`,
    priceRange: "$",
    smokingAllowed: false,
    address: {
      "@type": "PostalAddress",
      streetAddress: f.ADDRESS.street,
      addressLocality: f.ADDRESS.city,
      addressRegion: f.ADDRESS.region,
      postalCode: f.ADDRESS.postalCode,
      addressCountry: "US",
    },
    hasMap: f.MAP_URL,
    areaServed: ["Ormond Beach", "Ormond-by-the-Sea", "Holly Hill", "Daytona Beach"].map(
      (name) => ({ "@type": "City", name }),
    ),
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: EVERY_DAY,
        opens: f.HOURS.opens,
        closes: f.HOURS.closes,
      },
    ],
    // Holidays and special hours the owner has set, so Google shows them.
    ...(f.CLOSURES.length
      ? {
          specialOpeningHoursSpecification: f.CLOSURES.map((closure) => ({
            "@type": "OpeningHoursSpecification",
            validFrom: closure.date,
            validThrough: closure.date,
            opens: closure.closed ? "00:00" : f.HOURS.opens,
            closes: closure.closed ? "00:00" : f.HOURS.closes,
          })),
        }
      : {}),
    amenityFeature: [
      feature("TVs", f.SCREENS),
      feature("Pool tables", f.POOL_TABLES),
      feature("Dartboards", f.DARTBOARDS),
      feature("Pinball"),
      feature("Air hockey"),
      feature("Arcade games"),
      feature("Karaoke"),
      feature("Live music"),
      feature("Light-up dance floor"),
      feature("Happy hour"),
      feature("Late-night food"),
      feature("Smoke-free indoors"),
      feature("Outdoor seating"),
    ],
    sameAs: [f.FACEBOOK_URL, f.INSTAGRAM_URL].filter(Boolean),
  };
}

export const websiteNode: Node = {
  "@type": "WebSite",
  "@id": WEBSITE_ID,
  url: `${SITE_URL}/`,
  name: NAME,
  publisher: { "@id": BUSINESS_ID },
  inLanguage: "en-US",
};

function slugify(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function list(days: string[]): string {
  return days.length < 2 ? days.join("") : `${days.slice(0, -1).join(", ")} and ${days.at(-1)}`;
}

function weeklyEvent(
  slug: string,
  name: string,
  description: string,
  days: string[],
  startTime?: string,
  endTime?: string,
): Node {
  return {
    "@type": "Event",
    "@id": `${SITE_URL}/events#${slug}`,
    name,
    description,
    url: `${SITE_URL}/events`,
    eventSchedule: {
      "@type": "Schedule",
      byDay: days.map((day) => `https://schema.org/${day}`),
      ...(startTime ? { startTime } : {}),
      ...(endTime ? { endTime } : {}),
      repeatFrequency: "P1W",
      scheduleTimezone: "America/New_York",
    },
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    eventStatus: "https://schema.org/EventScheduled",
    location: { "@id": BUSINESS_ID },
    organizer: { "@id": BUSINESS_ID },
    isAccessibleForFree: true,
  };
}

/**
 * The weekly nights from the owner's schedule, plus dated events
 * coming up. On /events and the homepage.
 */
export function eventNodes(): Node[] {
  const f = facts();
  const week = getWeek();
  const nodes: Node[] = [];

  const nights = new Map<string, { days: string[]; start?: string; end?: string; detail?: string }>();
  for (const plan of week) {
    const night = plan.night;
    if (!night?.title) continue;
    const entry = nights.get(night.title) ?? { days: [], start: night.timesTba ? undefined : night.start, end: night.timesTba ? undefined : night.end, detail: night.detail };
    entry.days.push(DAY_NAMES[plan.day]);
    nights.set(night.title, entry);
  }
  for (const [title, entry] of nights) {
    const when = entry.start ? ` from ${entry.start} to ${entry.end ?? "late"}`.replace(/(\d\d):(\d\d)/g, (_, h, m) => {
      const hour = Number(h);
      const h12 = hour % 12 === 0 ? 12 : hour % 12;
      return `${h12}${m === "00" ? "" : `:${m}`}${hour < 12 ? "AM" : "PM"}`;
    }) : " night";
    nodes.push(
      weeklyEvent(
        slugify(title),
        `${title} at Seadrift`,
        `${title} every ${list(entry.days)}${when} at Seadrift Sports Bar & Grill in Ormond Beach.`,
        entry.days,
        entry.start,
        entry.end,
      ),
    );
  }

  const poolDays = week.filter((plan) => plan.freePool).map((plan) => DAY_NAMES[plan.day]);
  if (poolDays.length) {
    nodes.push(
      weeklyEvent(
        "free-pool",
        "Free Pool at Seadrift",
        `Free pool all day every ${list(poolDays)} on Seadrift's ${f.POOL_TABLES} pool tables.`,
        poolDays,
        f.HOURS.opens,
        f.HOURS.closes,
      ),
    );
  }

  for (const event of upcomingEvents().slice(0, 20)) {
    const end = event.end ?? undefined;
    nodes.push({
      "@type": "Event",
      "@id": `${SITE_URL}/events#event-${encodeURIComponent(event.id)}`,
      name: event.title,
      description: event.description || `${event.title} at Seadrift Sports Bar & Grill in Ormond Beach.`,
      url: `${SITE_URL}/events#event-${encodeURIComponent(event.id)}`,
      startDate: wallTimeIso(event.date, event.start),
      // Times before 5 AM land on the next calendar day (see wallTimeIso).
      ...(end ? { endDate: wallTimeIso(event.date, end) } : {}),
      ...(event.photo ? { image: `${SITE_URL}${event.photo}` } : {}),
      eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
      eventStatus: "https://schema.org/EventScheduled",
      location: { "@id": BUSINESS_ID },
      organizer: { "@id": BUSINESS_ID },
    });
  }
  return nodes;
}

export function breadcrumbNode(path: string, crumbs: Crumb[]): Node {
  return {
    "@type": "BreadcrumbList",
    "@id": `${pageUrl(path)}#breadcrumb`,
    itemListElement: crumbs.map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.name,
      item: pageUrl(crumb.path),
    })),
  };
}

/**
 * The page itself. With questions, it's also an FAQPage, so the answers
 * shown on the page are the ones search engines read.
 */
export function webPageNode({
  path,
  name,
  description,
  type = "WebPage",
  faqs,
  image,
}: {
  path: string;
  name: string;
  description: string;
  type?: string;
  faqs?: Faq[];
  /** A file in /public, e.g. "/photos/bar.jpg". */
  image?: string;
}): Node {
  const url = pageUrl(path);
  const hasFaqs = faqs !== undefined && faqs.length > 0;
  return {
    "@type": hasFaqs ? [type, "FAQPage"] : type,
    "@id": `${url}#webpage`,
    url,
    name,
    description,
    isPartOf: { "@id": WEBSITE_ID },
    about: { "@id": BUSINESS_ID },
    ...(path !== "/" && { breadcrumb: { "@id": `${url}#breadcrumb` } }),
    inLanguage: "en-US",
    ...(image && { primaryImageOfPage: { "@type": "ImageObject", url: `${SITE_URL}${image}` } }),
    ...(hasFaqs && {
      mainEntity: faqs.map((faq) => ({
        "@type": "Question",
        name: faq.q,
        acceptedAnswer: { "@type": "Answer", text: faq.a },
      })),
    }),
  };
}

export function graph(nodes: Node[]): Node {
  return { "@context": "https://schema.org", "@graph": nodes };
}

const SHARE_ALT =
  "Seadrift Sports Bar & Grill in Ormond Beach, FL: open daily 11AM to 2AM, happy hour 11AM to 7PM, 42 screens";

/*
 * app/opengraph-image.jpg only reaches pages that don't set their own
 * openGraph, so pages that do name it here. (On the homepage the file
 * takes precedence and this is ignored.)
 */
const SHARE_IMAGE = { url: "/opengraph-image.jpg", width: 1200, height: 630, alt: SHARE_ALT };
const TWITTER_IMAGE = { url: "/twitter-image.jpg", width: 1200, height: 630, alt: SHARE_ALT };

/** Title, description, canonical URL and share cards for one page. */
export function pageMetadata({
  path,
  title,
  description,
  shareTitle = title,
}: {
  path: string;
  /** The full <title>: the site's "| Seadrift…" template is not added. */
  title: string;
  description: string;
  shareTitle?: string;
}): Metadata {
  return {
    title: { absolute: title },
    ...(process.env.SEADRIFT_PREVIEW_ONLY === "1" ? { robots: { index: false, follow: false } } : {}),
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: NAME,
      locale: "en_US",
      title: shareTitle,
      description,
      url: pageUrl(path),
      images: [SHARE_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title: shareTitle,
      description,
      images: [TWITTER_IMAGE],
    },
  };
}
