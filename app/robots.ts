import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/business";

/*
 * Everything may be crawled. /order (the cart) is kept out of search by
 * its own noindex tag instead of a Disallow line: a blocked page can't
 * be crawled, so search engines would never see that tag.
 *
 * /api/ only serves data for the page's live elements (today's games),
 * so crawlers have no reason to fetch it. /admin is the owner's
 * dashboard: it needs a login and is noindex as well.
 */
export default function robots(): MetadataRoute.Robots {
  if (process.env.SEADRIFT_PREVIEW_ONLY !== "0") return { rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/admin"] } };
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/admin"] },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
