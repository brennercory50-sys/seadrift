import type { MetadataRoute } from "next";

// A public demo is not an indexable website.
export default function sitemap(): MetadataRoute.Sitemap { return []; }
