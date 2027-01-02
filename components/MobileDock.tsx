"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCart } from "./CartProvider";
import { formatPrice } from "@/lib/menu";
import { useSiteData } from "./SiteData";

/* Phone bottom bar: the three things people reach for most. "Order Food"
   follows the owner's order link when one is set in the dashboard, the
   same as the header's Order Online button; otherwise it opens the menu. */
export function MobileDock() {
  const { settings, previewOnly } = useSiteData();
  const pathname = usePathname();
  const { count, subtotalCents, openDrawer } = useCart();

  if (!previewOnly && pathname === "/menu" && count > 0) {
    return (
      <div role="navigation" aria-label="Quick actions" className="dock" style={{ paddingBottom: "max(.65rem, env(safe-area-inset-bottom))" }}>
        <button type="button" className="btn btn-brand" onClick={openDrawer} aria-label={`View order, ${count} items, subtotal ${formatPrice(subtotalCents)}`} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: ".5rem", minHeight: 48 }}>
          <span>View order ({count})</span><span>{formatPrice(subtotalCents)} ›</span>
        </button>
      </div>
    );
  }

  return (
    <nav className="dock" aria-label="Quick actions">
      {settings.orderOnlineUrl ? (
        <a className="btn btn-brand btn-sm" href={settings.orderOnlineUrl} rel="noopener">
          Order Food
        </a>
      ) : (
        <Link className="btn btn-brand btn-sm" href="/menu">
          View Menu
        </Link>
      )}
      <Link className="btn btn-ghost btn-sm" href="/game-day">
        Today&apos;s Games
      </Link>
      <a className="btn btn-ghost btn-sm" href={settings.directionsUrl}>
        Directions
      </a>
    </nav>
  );
}
