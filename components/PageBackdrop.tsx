"use client";

import { usePathname } from "next/navigation";

/*
 * The photo behind each page. It stays still while the page scrolls
 * (a fixed element, which works on iPhones, unlike a fixed
 * background), darkened so the cards and text on top stay readable.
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
  "/order": { src: "/photos/tacos.jpg", position: "center 45%" },
};

const FALLBACK = { src: "/photos/beach.jpg", position: "center 60%" };

export function PageBackdrop() {
  const pathname = usePathname();
  const photo = PHOTOS[pathname] ?? FALLBACK;
  return (
    <div
      className="backdrop"
      aria-hidden="true"
      style={{
        backgroundImage: `linear-gradient(rgba(7, 8, 8, 0.62), rgba(7, 8, 8, 0.86)), url("${photo.src}")`,
        backgroundPosition: `center, ${photo.position ?? "center"}`,
      }}
    />
  );
}
