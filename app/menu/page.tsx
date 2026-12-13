import Image from "next/image";
import Link from "next/link";
import styles from "./page.module.css";
import { AddToCart } from "@/components/AddToCart";
import { formatItemPrice, formatPrice } from "@/lib/menu";
import type { MenuItemDoc, MenuSectionDoc } from "@/lib/content/types";
import { getBarConfig, getMenu, publicSections } from "@/lib/server/content";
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

const WING_FLAVORS = [
  "Mild",
  "Medium",
  "Hot",
  "Suicide",
  "Lemon Pepper",
  "Cajun",
  "Teriyaki",
  "BBQ",
  "Garlic Parm",
];

function MenuItemRow({ item }: { item: MenuItemDoc }) {
  return (
    <div
      className={`${styles.item}${item.hot && !item.soldOut ? ` ${styles.itemHot}` : ""}${item.soldOut ? ` ${styles.itemOut}` : ""}`}
    >
      <div className={styles.top}>
        <h3>{item.name}</h3>
        <span className={styles.dots} />
        <span className={styles.price}>{formatItemPrice(item)}</span>
      </div>
      {item.desc && <p>{item.desc}</p>}
      {item.addLabel && item.addPriceCents !== undefined && (
        <span className={styles.add}>
          {item.addLabel} <b>{formatPrice(item.addPriceCents)}</b>
        </span>
      )}
      <div>
        {item.soldOut ? (
          <span className={styles.outTag}>Sold out today</span>
        ) : (
          <AddToCart itemId={item.id} name={item.name} />
        )}
      </div>
    </div>
  );
}

const DAY_PLURAL = ["Sundays", "Mondays", "Tuesdays", "Wednesdays", "Thursdays", "Fridays", "Saturdays"];

export default function MenuPage() {
  const MENU = publicSections(getMenu());
  const { PHONE, TEL, HOURS } = facts();
  const cfg = getBarConfig();
  const foodDays = cfg.week.filter((entry) => entry.special && entry.allDay && cfg.kitchenCloses === entry.special.to);
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd(MENU)).replace(/</g, "\\u003c"),
        }}
      />

      <main id="main">
        <section className={styles.phead}>
          <div className={styles.pheadMedia} aria-hidden="true">
            <Image
              src="/photos/tacos.jpg"
              alt=""
              fill
              preload
              quality={90}
              sizes="100vw"
            />
          </div>
          <div className="wrap">
            <h1>
              The Menu
              <span className={styles.script}>Served Till 1AM.</span>
            </h1>
            <p>
              Wings, burgers, handhelds, starters, salads and dessert. Full
              menu every day from 11AM till 1AM — fried food only from 1AM to
              2AM. Add anything to your order and pick it up at the bar.
            </p>
          </div>
        </section>

        <div className={styles.servedbar}>
          <div className="wrap">
            <span>
              <b>Full Menu</b> {HOURS.kitchen} Daily
            </span>
            <span>
              <b>Fried Only</b> {HOURS.lateKitchen}
            </span>
            {foodDays.map((entry) => (
              <span key={entry.day}>
                <b>{DAY_PLURAL[entry.day]}</b> {entry.allDay?.title}
              </span>
            ))}
            <span>
              <b>Soup of the Day</b> $7.95 · add grilled cheese $2
            </span>
          </div>
        </div>

        <nav className={styles.jump} aria-label="Menu sections">
          <div className="wrap">
            {MENU.map((section) => (
              <a key={section.id} href={`#${section.id}`}>
                {section.title}
              </a>
            ))}
          </div>
        </nav>

        {MENU.map((section) => (
          <section className={styles.msec} id={section.id} key={section.id}>
            <div className="wrap">
              <div className={styles.msecHead}>
                <h2>{section.title}</h2>
                {section.blurb && <p>{section.blurb}</p>}
              </div>

              {section.id === "starters" && (
                <div className={styles.flavors}>
                  <h3>Touchdown Wing Flavors</h3>
                  <ul>
                    {WING_FLAVORS.map((flavor) => (
                      <li key={flavor}>{flavor}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className={styles.items}>
                {section.items.map((item) => (
                  <MenuItemRow item={item} key={item.id} />
                ))}
              </div>
            </div>
          </section>
        ))}

        <section className={styles.cta}>
          <div className="wrap">
            <h2>Kitchen&apos;s On Till 1AM</h2>
            <p>
              Call ahead for pickup, or just come sit down. Full menu till 1AM and
              fried food till 2AM. We&apos;re on A1A
              in Ormond by the Sea, open every day from 11AM to 2AM.
            </p>
            <div className={styles.acts}>
              <a className="btn btn-brand" href={TEL}>
                Call {PHONE}
              </a>
              <Link className={`btn btn-ghost ${styles.ctaGhost}`} href="/events">
                See What&apos;s On
              </Link>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
