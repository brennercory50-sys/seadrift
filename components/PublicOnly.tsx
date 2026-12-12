"use client";

import { usePathname } from "next/navigation";

/** Hides the public header, footer and dock inside the owner's dashboard. */
export function PublicOnly({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  if (pathname === "/admin" || pathname.startsWith("/admin/")) return null;
  return <>{children}</>;
}
