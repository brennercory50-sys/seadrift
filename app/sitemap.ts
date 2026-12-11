import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/business";

/** Every page search engines should index. /order (the cart) is left out on purpose. */
const PATHS = [
  "/",
  "/menu",
  "/happy-hour",
  "/game-day",
  "/events",
  "/drinks",
  "/sports-bar-ormond-beach",
  "/about",
  "/shop",
];

export default function sitemap(): MetadataRoute.Sitemap {
  return PATHS.map((path) => ({
    url: path === "/" ? `${SITE_URL}/` : `${SITE_URL}${path}`,
  }));
}
