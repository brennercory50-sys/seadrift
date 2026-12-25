"use client";

import Link from "next/link";
import { useSiteData } from "./SiteData";

export function MobileDock() {
  const { settings } = useSiteData();
  return (
    <div className="dock">
      <Link className="btn btn-brand btn-sm" href="/menu">View Menu</Link>
      <a className="btn btn-ghost btn-sm" href={settings.tel}>Call to Order</a>
      <a className="btn btn-ghost btn-sm" href={settings.directionsUrl}>Directions</a>
    </div>
  );
}
