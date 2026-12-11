import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/business";

/*
 * Everything may be crawled. /order (the cart) is kept out of search by
 * its own noindex tag instead of a Disallow line: a blocked page can't
 * be crawled, so search engines would never see that tag.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
