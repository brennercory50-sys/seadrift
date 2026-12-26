"use client";

import { usePathname } from "next/navigation";
import { useSiteData } from "./SiteData";

/*
 * The photo behind each page. It stays still while the page scrolls
 * (a fixed element, which works on iPhones, unlike a fixed
 * background), with a teal glow from the logo and just enough shade
 * that the cards and text on top stay readable.
 * Swap a page's photo here.
 */
const PHOTOS: Record<string, { src: string; position?: string }> = {
  "/": { src: "/photos/beach.jpg", position: "center 60%" },
  "/game-day": { src: "/photos/main-room.jpg" },
  "/happy-hour": { src: "/photos/bar.jpg" },
  "/events": { src: "/photos/aerial.jpg", position: "center 70%" },
  "/sports-bar-ormond-beach": { src: "/photos/main-room.jpg" },
  "/about": { src: "/seadrift-exterior.jpg" },
  "/menu": { src: "/photos/tacos.jpg", position: "center 45%" },
  "/drinks": { src: "/photos/bar.jpg" },
  "/shop": { src: "/seadrift-exterior.jpg" },
  "/contact": { src: "/photos/bar.jpg" },
  "/gallery": { src: "/photos/main-room.jpg" },
  "/order": { src: "/photos/tacos.jpg", position: "center 45%" },
};

const FALLBACK = { src: "/photos/beach.jpg", position: "center 60%" };

export function PageBackdrop() {
  const pathname = usePathname();
  const chosen = useSiteData().settings.backdrops[pathname];
  const photo = chosen ? { src: chosen, position: "center" } : PHOTOS[pathname] ?? FALLBACK;
  return (
    <div
      className="backdrop"
      data-built-in={chosen ? undefined : "true"}
      aria-hidden="true"
      style={{
        backgroundImage: `radial-gradient(ellipse at 15% 0%, rgba(0, 229, 223, 0.18), transparent 55%), linear-gradient(rgba(3, 11, 16, 0.45), rgba(6, 27, 36, 0.72)), url("${photo.src}")`,
        backgroundPosition: `center, center, ${photo.position ?? "center"}`,
      }}
    />
  );
}
