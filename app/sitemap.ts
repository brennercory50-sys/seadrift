import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/business";
import { getPhotos } from "@/lib/server/content";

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
];

export const revalidate = 3600;

export default function sitemap(): MetadataRoute.Sitemap {
  // The gallery only exists once the owner has uploaded photos for it.
  const paths = getPhotos().some((photo) => photo.inGallery) ? [...PATHS, "/gallery"] : PATHS;
  return paths.map((path) => ({
    url: path === "/" ? `${SITE_URL}/` : `${SITE_URL}${path}`,
  }));
}
