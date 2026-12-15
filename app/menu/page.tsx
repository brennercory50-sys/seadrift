import Image from "next/image";
import Link from "next/link";
import styles from "./page.module.css";
import { MenuExplorer } from "./MenuExplorer";
import { fontVariables } from "@/components/broadcast/fonts";
import type { MenuSectionDoc, SpecialLine } from "@/lib/content/types";
import { getBarConfig, getMenu, publicSections, today, tonightOn, specialsOn } from "@/lib/server/content";
import { closureFor } from "@/lib/schedule";
import { weekdayOf } from "@/lib/content/time";
import { facts } from "@/lib/server/facts";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  path: "/menu",
  title: "Menu: Wings, Burgers & Bar Food in Ormond Beach | Seadrift",
  description:
    "The full Seadrift menu: wings, burgers, handhelds, pizza, starters, salads and dessert, served 11AM till 1AM every day in Ormond Beach. Call ahead for pickup.",
  shareTitle: "The Seadrift menu: wings, burgers and bar food till 1AM",
});

function jsonLd(MENU: MenuSectionDoc[]) {
  return {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Menu",
      "@id": "https://www.seadriftobs.com/menu#menu",
      name: "Seadrift Sports Bar & Grill Menu",
      url: "https://www.seadriftobs.com/menu",
      inLanguage: "en-US",
      hasMenuSection: MENU.map((section) => ({
        "@type": "MenuSection",
        name: section.title,
        hasMenuItem: section.items.map((item) => ({
          "@type": "MenuItem",
          name: item.name,
          ...(item.desc ? { description: item.desc } : {}),
          offers: {
            "@type": "Offer",
            price: (item.priceCents / 100).toFixed(2),
            priceCurrency: "USD",
          },
        })),
      })),
    },
    {
      "@type": ["BarOrPub", "Restaurant"],
      "@id": "https://www.seadriftobs.com/#bar",
      name: "Seadrift Sports Bar & Grill",
      hasMenu: { "@id": "https://www.seadriftobs.com/menu#menu" },
      telephone: "+1-386-333-9786",
      address: {
        "@type": "PostalAddress",
        streetAddress: "1368 Ocean Shore Blvd",
        addressLocality: "Ormond Beach",
        addressRegion: "FL",
        postalCode: "32176",
        addressCountry: "US",
      },
    },
  ],
  };
}

export default function MenuPage() {
  const MENU = publicSections(getMenu());
  const { PHONE, TEL, HOURS } = facts();
  const cfg = getBarConfig();
  const day = today();
  const closure = closureFor(day, cfg);
  const weekly = cfg.week.find((entry) => entry.day === weekdayOf(day));
  const foodSpecials: SpecialLine[] = [
    ...(tonightOn(day)?.foodSpecials ?? []),
    ...specialsOn(day).filter((special) => special.kind === "food").map((special) => ({ name: special.title, detail: special.detail, price: special.price })),
  ];
  if (weekly?.allDay && weekly.special && weekly.special.to === cfg.kitchenCloses) {
    foodSpecials.push({ name: weekly.allDay.title, detail: weekly.allDay.detail });
  }
  const showSpecials = !closure?.closed && foodSpecials.length > 0;
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd(MENU)).replace(/</g, "\\u003c"),
        }}
      />

      <main id="main" className={`${styles.menuPage} ${fontVariables}`}>
        <section className={styles.phead} aria-labelledby="menu-title">
          <div className={styles.heroPhoto} aria-hidden="true">
            <Image src="/photos/tacos.jpg" alt="" fill preload quality={90} sizes="(max-width: 760px) 100vw, 65vw" />
          </div>
          <div className={`wrap ${styles.heroCopy}`}>
            <p className={styles.eyebrow}>Straight from the kitchen</p>
            <h1 id="menu-title">Food <em>menu.</em></h1>
            <p>Bar favorites · Game-day eats · Late-night bites</p>
            <div className={styles.heroActions}>
              <a href="#full-menu" className="btn btn-brand">Explore the menu</a>
              {showSpecials && <a href="#menu-specials" className="btn btn-ghost">Today&apos;s specials</a>}
            </div>
          </div>
        </section>

        <div className={styles.servedbar}>
          <div className="wrap"><span><b>Full menu</b> {HOURS.kitchen}</span><span><b>Fried food only</b> {HOURS.lateKitchen}</span></div>
        </div>
        {closure && <div className={`wrap ${styles.closure}`} role="status">{closure.label}{closure.closed ? " · Closed today" : closure.note ? ` · ${closure.note}` : ""}</div>}

        {showSpecials && (
          <section className={styles.specials} id="menu-specials" aria-labelledby="specials-title">
            <div className="wrap">
              <p className={styles.eyebrow}>What&apos;s cooking today</p>
              <h2 id="specials-title">SeaDrift <em>specials.</em></h2>
              <div className={styles.specialGrid}>
                {foodSpecials.map((special, index) => (
                  <article key={`${special.name}-${index}`}><h3>{special.name}</h3>{special.detail && <p>{special.detail}</p>}{special.price && <b>{special.price}</b>}</article>
                ))}
              </div>
            </div>
          </section>
        )}

        <MenuExplorer sections={MENU} />

        <section className={styles.cta}>
          <div className="wrap">
            <p className={styles.eyebrow}>See you at SeaDrift</p>
            <h2>Good food. <em>Great nights.</em></h2>
            <p>Full menu {HOURS.kitchen} · Fried food only {HOURS.lateKitchen}.</p>
            <div className={styles.acts}>
              <a className="btn btn-brand" href={TEL}>Call {PHONE}</a>
              <Link className="btn btn-ghost" href="/events">See what&apos;s on</Link>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
