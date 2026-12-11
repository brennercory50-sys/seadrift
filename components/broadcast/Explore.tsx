import Link from "next/link";
import pages from "./pages.module.css";

const LINKS = [
  {
    href: "/happy-hour",
    kick: "Happy hour",
    title: "$5 drafts, 11 to 7",
    text: "Happy hour every day, all day on Sunday, and food till 1AM.",
  },
  {
    href: "/game-day",
    kick: "Game day",
    title: "Every game on",
    text: "Every NFL and college football game on 42 screens.",
  },
  {
    href: "/events",
    kick: "This week",
    title: "Karaoke & live music",
    text: "Karaoke, live entertainment, free pool and the week's specials.",
  },
  {
    href: "/menu",
    kick: "Kitchen",
    title: "The menu",
    text: "Wings, burgers, handhelds, pizza and starters, served till 1AM.",
  },
  {
    href: "/sports-bar-ormond-beach",
    kick: "Ormond Beach",
    title: "The bar on A1A",
    text: "Everything at Seadrift, the sports bar on Ocean Shore Blvd.",
  },
  {
    href: "/about",
    kick: "About",
    title: "Who we are",
    text: "Good times, cold drinks, great people. Meet Seadrift.",
  },
];

/** Links to four other pages: keeps visitors, and search engines, moving through the site. */
export function Explore({ current }: { current: string }) {
  const links = LINKS.filter((link) => link.href !== current).slice(0, 4);
  return (
    <ul className={pages.explore}>
      {links.map((link) => (
        <li key={link.href}>
          <Link className={pages.exploreLink} href={link.href}>
            <span className={pages.exploreKick}>{link.kick}</span>
            <b>{link.title}</b>
            <span className={pages.exploreText}>{link.text}</span>
            <span className={pages.exploreGo} aria-hidden="true">
              Go
              <svg viewBox="0 0 24 24">
                <path d="M5 12h12m-5-6 6 6-6 6" />
              </svg>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
