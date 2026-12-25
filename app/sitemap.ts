import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/business";

/** Every page search engines should index. /order (the cart) is left out on purpose. */
const PATHS = [
  "/",
  "/menu",
  "/happy-hour",
  "/game-day",
  "/specials",
  "/events",
  "/drinks",
  "/sports-bar-ormond-beach",
  "/about",
  "/shop",
  "/contact",
  "/gallery",
];

export const revalidate = 3600;

export default function sitemap(): MetadataRoute.Sitemap {
  if (process.env.SEADRIFT_PREVIEW_ONLY === "1") return [];
  const paths = PATHS;
  return paths.map((path) => ({
    url: path === "/" ? `${SITE_URL}/` : `${SITE_URL}${path}`,
  }));
}
