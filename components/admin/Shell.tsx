"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import logo from "@/public/brand/seadrift-logo-on-dark.png";
import styles from "./admin.module.css";

type NavLink = { href: string; label: string; badge?: number; owner?: boolean };

const GROUPS: { title: string; links: NavLink[] }[] = [
  {
    title: "Every day",
    links: [
      { href: "/admin", label: "Overview" },
      { href: "/admin/tonight", label: "Tonight at Seadrift" },
      { href: "/admin/messages", label: "Messages" },
    ],
  },
  {
    title: "What's on",
    links: [
      { href: "/admin/specials", label: "Specials" },
      { href: "/admin/events", label: "Events" },
      { href: "/admin/schedule", label: "Weekly schedule", owner: true },
      { href: "/admin/sports", label: "Sports board" },
    ],
  },
  {
    title: "Menus",
    links: [
      { href: "/admin/menu", label: "Food menu" },
      { href: "/admin/drinks", label: "Drinks menu" },
    ],
  },
  {
    title: "The bar",
    links: [
      { href: "/admin/hours", label: "Hours & happy hour", owner: true },
      { href: "/admin/staff", label: "Bartenders", owner: true },
      { href: "/admin/photos", label: "Photos" },
      { href: "/admin/settings", label: "Website settings", owner: true },
      { href: "/admin/users", label: "Logins", owner: true },
    ],
  },
];

export function Shell({
  children,
  name,
  isOwner,
  unread,
  signOut,
}: {
  children: React.ReactNode;
  name: string;
  isOwner: boolean;
  unread: number;
  signOut: () => Promise<void>;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className={styles.app}>
      <header className={styles.topbar}>
        <Image src={logo} alt="Seadrift" sizes="110px" />
        <button
          type="button"
          className={styles.menuButton}
          aria-expanded={open}
          aria-controls="admin-nav"
          onClick={() => setOpen((value) => !value)}
        >
          {open ? "Close" : "Menu"}
          {!open && unread > 0 ? ` · ${unread}` : ""}
        </button>
      </header>

      <aside id="admin-nav" className={styles.side} data-open={open || undefined}>
        <Link className={styles.brand} href="/admin" onClick={() => setOpen(false)}>
          <Image src={logo} alt="Seadrift dashboard" sizes="132px" />
        </Link>
        <nav className={styles.nav} aria-label="Dashboard">
          {GROUPS.map((group) => {
            const links = group.links.filter((link) => isOwner || !link.owner);
            if (!links.length) return null;
            return (
              <div key={group.title} style={{ display: "contents" }}>
                <span className={styles.navGroup}>{group.title}</span>
                {links.map((link) => {
                  const current = link.href === "/admin" ? pathname === "/admin" : pathname.startsWith(link.href);
                  const badge = link.href === "/admin/messages" ? unread : 0;
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      aria-current={current ? "page" : undefined}
                      onClick={() => setOpen(false)}
                    >
                      {link.label}
                      {badge > 0 && (
                        <span className={styles.badge} aria-label={`${badge} new`}>
                          {badge}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
            );
          })}
        </nav>
        <div className={styles.sideFoot}>
          <span>Signed in as {name}</span>
          <Link href="/admin/account" onClick={() => setOpen(false)}>
            Change password
          </Link>
          <a href="/" target="_blank" rel="noopener">
            View the website ↗
          </a>
          <form action={signOut}>
            <button type="submit" className={styles.linkButton}>
              Sign out
            </button>
          </form>
        </div>
      </aside>

      <main id="main" className={styles.main}>
        <div className={styles.inner}>{children}</div>
      </main>
    </div>
  );
}
