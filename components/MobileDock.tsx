"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSiteData } from "./SiteData";

export function MobileDock() {
  const pathname = usePathname();
  const isMenu = pathname === "/menu";
  const { settings } = useSiteData();

  return (
    <div className="dock">
      {isMenu ? (
        <>
          <a className="btn btn-brand btn-sm" href={settings.tel}>
            Call To Order
          </a>
          <Link className="btn btn-ghost btn-sm" href="/#games">
            Games
          </Link>
          <a className="btn btn-ghost btn-sm" href={settings.directionsUrl}>
            Directions
          </a>
        </>
      ) : (
        <>
          <Link className="btn btn-brand btn-sm" href="/menu">
            Menu
          </Link>
          <Link className="btn btn-ghost btn-sm" href="/#games">
            Games
          </Link>
          <a className="btn btn-ghost btn-sm" href={settings.tel}>
            Call
          </a>
        </>
      )}
    </div>
  );
}
