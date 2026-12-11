"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { DIRECTIONS_URL } from "@/lib/business";

export function MobileDock() {
  const pathname = usePathname();
  const isMenu = pathname === "/menu";

  return (
    <div className="dock">
      {isMenu ? (
        <>
          <a className="btn btn-brand btn-sm" href="tel:+13863339786">
            Call To Order
          </a>
          <a className="btn btn-ghost btn-sm" href={DIRECTIONS_URL}>
            Directions
          </a>
        </>
      ) : (
        <>
          <Link className="btn btn-brand btn-sm" href="/menu">
            View Menu
          </Link>
          <a className="btn btn-ghost btn-sm" href="tel:+13863339786">
            Call
          </a>
        </>
      )}
    </div>
  );
}
