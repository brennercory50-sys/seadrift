"use client";

import Link from "next/link";
import { useSiteData } from "./SiteData";

/* Phone bottom bar: the three things people reach for most. "Order Food"
   follows the owner's order link when one is set in the dashboard, the
   same as the header's Order Online button; otherwise it opens the menu. */
export function MobileDock() {
  const { settings } = useSiteData();

  return (
    <div className="dock">
      {settings.orderOnlineUrl ? (
        <a className="btn btn-brand btn-sm" href={settings.orderOnlineUrl} rel="noopener">
          Order Food
        </a>
      ) : (
        <Link className="btn btn-brand btn-sm" href="/menu">
          Order Food
        </Link>
      )}
      <Link className="btn btn-ghost btn-sm" href="/#games">
        Today&apos;s Games
      </Link>
      <a className="btn btn-ghost btn-sm" href={settings.directionsUrl}>
        Directions
      </a>
    </div>
  );
}
