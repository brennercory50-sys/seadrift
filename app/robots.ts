import type { MetadataRoute } from "next";

// Permit crawlers to see the noindex response header on public preview pages.
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/admin"] } };
}
