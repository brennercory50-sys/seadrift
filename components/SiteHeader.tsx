"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CartButton } from "./CartButton";
import { useSiteData } from "./SiteData";
import logo from "@/public/brand/seadrift-logo-on-dark.png";

/* Six primary destinations match the reference; all existing routes remain in the drawer. */
const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/menu", label: "Menu" },
  { href: "/drinks", label: "Drinks" },
  { href: "/happy-hour", label: "Happy Hour" },
  { href: "/game-day", label: "Sports" },
  { href: "/specials", label: "Specials" },
  { href: "/events", label: "Entertainment" },
  { href: "/shop", label: "Merch" },
  { href: "/about", label: "About" },
  { href: "/gallery", label: "Photos" },
  { href: "/contact", label: "Contact" },
];

const PRIMARY_LINKS = NAV_LINKS.filter(link => ["/", "/menu", "/game-day", "/specials", "/events", "/contact"].includes(link.href));

export function SiteHeader() {
  const pathname = usePathname();
  const { settings, previewOnly } = useSiteData();
  const isHome = pathname === "/";
  const [menuOpen, setMenuOpen] = useState(false);
  const [stuck, setStuck] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if(event.key === "Escape"){setMenuOpen(false);toggleRef.current?.focus();}
    };
    const onPointer = (event: PointerEvent) => {
      const target=event.target;
      if(target instanceof Node && !drawerRef.current?.contains(target) && !toggleRef.current?.contains(target)) setMenuOpen(false);
    };
    window.addEventListener("keydown",onKey);
    document.addEventListener("pointerdown",onPointer);
    return ()=>{window.removeEventListener("keydown",onKey);document.removeEventListener("pointerdown",onPointer);};
  },[menuOpen]);

  useEffect(() => {
    if (!isHome) return;
    function onScroll() {
      setStuck(window.scrollY > 120);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [isHome]);

  return (
    <>
      <div className="util" role="region" aria-label="Venue address and phone">
        <div className="wrap">
          <span className="pin">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 2C8.1 2 5 5.1 5 9c0 5.3 7 13 7 13s7-7.7 7-13c0-3.9-3.1-7-7-7zm0 9.5A2.5 2.5 0 1 1 12 6a2.5 2.5 0 0 1 0 5.5z" />
            </svg>
            <span>
              {settings.street}
              <span className="pin-city">, {settings.cityLine}</span>
            </span>
          </span>
          <a className="tel" href={settings.tel}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.2.4 2.4.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1-9.4 0-17-7.6-17-17 0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.4 0 .8-.2 1l-2.3 2.2z" />
            </svg>
            {settings.phone}
          </a>
          <span className="r">
            <a
              className="soc"
              href={settings.facebookUrl}
              aria-label="Facebook"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M13.5 21v-8h2.7l.4-3.1h-3.1V7.9c0-.9.25-1.5 1.55-1.5h1.65V3.6c-.29-.04-1.27-.12-2.41-.12-2.39 0-4.02 1.46-4.02 4.13V9.9H7.5V13h2.77v8h3.23z" />
              </svg>
            </a>
            <a
              className="soc"
              href={settings.instagramUrl}
              aria-label="Instagram"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 2.2c3.2 0 3.6 0 4.9.07 1.17.05 1.8.25 2.23.41.56.22.96.48 1.38.9.42.42.68.82.9 1.38.16.42.36 1.06.41 2.23.06 1.27.07 1.65.07 4.86s0 3.6-.07 4.86c-.05 1.17-.25 1.8-.41 2.23-.22.56-.48.96-.9 1.38-.42.42-.82.68-1.38.9-.42.16-1.06.36-2.23.41-1.27.06-1.65.07-4.9.07s-3.6 0-4.86-.07c-1.17-.05-1.8-.25-2.23-.41-.56-.22-.96-.48-1.38-.9-.42-.42-.68-.82-.9-1.38-.16-.42-.36-1.06-.41-2.23C2.2 15.6 2.2 15.2 2.2 12s0-3.6.07-4.86c.05-1.17.25-1.8.41-2.23.22-.56.48-.96.9-1.38.42-.42.82-.68 1.38-.9.42-.16 1.06-.36 2.23-.41C8.4 2.2 8.8 2.2 12 2.2zm0 4.86a4.94 4.94 0 1 1 0 9.88 4.94 4.94 0 0 1 0-9.88zm0 8.15a3.21 3.21 0 1 0 0-6.42 3.21 3.21 0 0 0 0 6.42zm6.29-8.35a1.15 1.15 0 1 1-2.3 0 1.15 1.15 0 0 1 2.3 0z" />
              </svg>
            </a>
          </span>
        </div>
      </div>

      <header
        className={`site-header${isHome ? " is-transparent" : ""}${stuck ? " is-stuck" : ""}`}
      >
        <div className="wrap">
          <Link
            className="logo"
            href="/"
            aria-label="Seadrift Sports Bar and Grill, home"
          >
            <Image
              src={logo}
              alt=""
              className="logo-img"
              sizes="(max-width: 560px) 170px, (max-width: 1080px) 200px, 310px"
              loading="eager"
            />
          </Link>
          <nav className="main" aria-label="Main">
            {PRIMARY_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={pathname === link.href ? "page" : undefined}
              >
                {link.label}
              </Link>
            ))}
          </nav>
          {settings.orderOnlineUrl ? (
            <a className="btn btn-brand btn-sm" href={settings.orderOnlineUrl} rel="noopener">
              Order Online
            </a>
          ) : (
            <Link className="btn btn-brand btn-sm" href="/menu">
              View menu
            </Link>
          )}
          {!previewOnly && <CartButton />}
          <button
            type="button"
            ref={toggleRef}
            className="burger"
            aria-expanded={menuOpen}
            aria-controls="mnav"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            onClick={() => setMenuOpen((open) => !open)}
          >
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d={menuOpen ? "M5 5l14 14M19 5 5 19" : "M3 5h18M3 12h18M3 19h18"} /></svg>
          </button>
        </div>
        <div id="mnav" ref={drawerRef} hidden={!menuOpen} className={menuOpen ? "open" : undefined}>
          <div className="wrap">
            <div className="drawer-quick"><Link href="/menu" onClick={()=>setMenuOpen(false)}>View menu</Link><Link href="/game-day" onClick={()=>setMenuOpen(false)}>Live sports</Link><a href={settings.directionsUrl}>Directions</a></div>
            <nav aria-label="All pages" className="drawer-links">
            {NAV_LINKS.filter(link => !previewOnly || link.href !== "/shop").map((link) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={pathname === link.href ? "page" : undefined}
                onClick={() => setMenuOpen(false)}
              >
                {link.label}
              </Link>
            ))}
            </nav>
          </div>
        </div>
      </header>
    </>
  );
}
