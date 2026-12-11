/**
 * Structured data (schema.org JSON-LD) for search engines. Every page
 * describes the same business with the same @id, so Google joins what
 * each page says into one picture of Seadrift.
 */
import type { Metadata } from "next";
import {
  ADDRESS,
  DARTBOARDS,
  EMAIL,
  FACEBOOK_URL,
  INSTAGRAM_URL,
  MAP_URL,
  NAME,
  POOL_TABLES,
  SCREENS,
  SITE_URL,
} from "./business";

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

export const businessNode: Node = {
  "@type": ["BarOrPub", "Restaurant"],
  "@id": BUSINESS_ID,
  name: NAME,
  alternateName: ["SeaDrift Sports Bar & Grill", "Sea Drift Sports Bar & Grill"],
  description:
    "Smoke-free sports bar and grill on Ocean Shore Blvd (A1A) in Ormond Beach, Florida, with 42 TVs showing every NFL and college football game, happy hour 11AM to 7PM daily, karaoke, live music, pool, darts and a kitchen open till 1AM.",
  url: `${SITE_URL}/`,
  logo: `${SITE_URL}/brand/seadrift-logo.png`,
  image: [`${SITE_URL}/seadrift-exterior.jpg`, `${SITE_URL}/brand/seadrift-logo.png`],
  telephone: "+1-386-333-9786",
  email: EMAIL,
  servesCuisine: ["American", "Bar Food", "Seafood"],
  hasMenu: `${SITE_URL}/menu`,
  priceRange: "$",
  smokingAllowed: false,
  address: {
    "@type": "PostalAddress",
    streetAddress: ADDRESS.street,
    addressLocality: ADDRESS.city,
    addressRegion: ADDRESS.region,
    postalCode: ADDRESS.postalCode,
    addressCountry: "US",
  },
  hasMap: MAP_URL,
  areaServed: ["Ormond Beach", "Ormond-by-the-Sea", "Holly Hill", "Daytona Beach"].map(
    (name) => ({ "@type": "City", name }),
  ),
  openingHoursSpecification: [
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: [
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
        "Sunday",
      ],
      opens: "11:00",
      closes: "02:00",
    },
  ],
  amenityFeature: [
    feature("TVs", SCREENS),
    feature("Pool tables", POOL_TABLES),
    feature("Dartboards", DARTBOARDS),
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
  sameAs: [FACEBOOK_URL, INSTAGRAM_URL],
};

export const websiteNode: Node = {
  "@type": "WebSite",
  "@id": WEBSITE_ID,
  url: `${SITE_URL}/`,
  name: NAME,
  publisher: { "@id": BUSINESS_ID },
  inLanguage: "en-US",
};

function weeklyEvent(
  slug: string,
  name: string,
  description: string,
  days: string[],
  startTime: string,
  endTime: string,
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
      startTime,
      endTime,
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

/** The weekly events, on /events and the homepage. */
export const eventNodes: Node[] = [
  weeklyEvent(
    "karaoke",
    "Karaoke Night at Seadrift",
    "Karaoke every Thursday and Sunday from 9PM to 1AM at Seadrift Sports Bar & Grill in Ormond Beach.",
    ["Thursday", "Sunday"],
    "21:00",
    "01:00",
  ),
  weeklyEvent(
    "live-entertainment",
    "Live Entertainment at Seadrift",
    "Live entertainment Friday and Saturday nights on the light-up dance floor. No cover.",
    ["Friday", "Saturday"],
    "21:00",
    "01:00",
  ),
  weeklyEvent(
    "free-pool",
    "Free Pool at Seadrift",
    "Free pool all day every Monday and Thursday on Seadrift's three pool tables.",
    ["Monday", "Thursday"],
    "11:00",
    "02:00",
  ),
];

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
