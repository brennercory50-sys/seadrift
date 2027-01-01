import type { Metadata, Viewport } from "next";
import { Barlow, Oswald, Permanent_Marker } from "next/font/google";
import "./globals.css";
import { PageBackdrop } from "@/components/PageBackdrop";
import { PoolTableIntro } from "@/components/PoolTableIntro";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { MobileDock } from "@/components/MobileDock";
import { CartProvider } from "@/components/CartProvider";
import { CartDrawer } from "@/components/CartDrawer";
import { AnnouncementBar } from "@/components/AnnouncementBar";
import { PublicOnly } from "@/components/PublicOnly";
import { SiteDataProvider, type SiteData } from "@/components/SiteData";
import type { FoodCatalog } from "@/lib/catalog";
import {
  activeAnnouncement,
  getBarConfig,
  getMenu,
  getSettings,
  getStaff,
  publicSections,
  tonightOn,
} from "@/lib/server/content";
import { facts } from "@/lib/server/facts";

/*
 * Every page reads the owner's content, and the content can change at
 * any time from the dashboard. Pages are rebuilt within a minute, or
 * straight away when the owner saves (see refreshSite).
 */
export const revalidate = 60;

function siteData(): SiteData {
  const settings = getSettings();
  const f = facts();
  const food: FoodCatalog = {};
  for (const section of publicSections(getMenu())) {
    for (const item of section.items) {
      if (item.soldOut) continue;
      food[item.id] = { name: item.name, priceCents: item.priceCents, variablePrice: item.variablePrice };
    }
  }
  return {
    previewOnly: process.env.SEADRIFT_PREVIEW_ONLY === "1",
    config: getBarConfig(),
    settings: {
      phone: f.PHONE,
      tel: f.TEL,
      street: f.ADDRESS.street,
      cityLine: `${f.ADDRESS.city}, ${f.ADDRESS.region} ${f.ADDRESS.postalCode}`,
      directionsUrl: f.DIRECTIONS_URL,
      facebookUrl: f.FACEBOOK_URL,
      instagramUrl: f.INSTAGRAM_URL,
      orderOnlineUrl: process.env.SEADRIFT_PREVIEW_ONLY === "1" ? "" : settings.orderOnlineUrl,
      showBartendersTonight: process.env.SEADRIFT_STAFF_PUBLIC === "1" && process.env.SEADRIFT_PREVIEW_ONLY === "0" && settings.showBartendersTonight,
      backdrops: settings.backdrops,
    },
    announcement: activeAnnouncement(settings),
    tonight: (() => { const entry = tonightOn(); return entry && !(process.env.SEADRIFT_STAFF_PUBLIC === "1" && process.env.SEADRIFT_PREVIEW_ONLY === "0") ? { ...entry, bartenders: [] } : entry; })(),
    staffNames: process.env.SEADRIFT_STAFF_PUBLIC === "1" && process.env.SEADRIFT_PREVIEW_ONLY === "0" ? Object.fromEntries(getStaff().map((member) => [member.id, member.name])) : {},
    food,
  };
}

const barlow = Barlow({
  variable: "--font-barlow",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const oswald = Oswald({
  variable: "--font-oswald",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const permanentMarker = Permanent_Marker({
  variable: "--font-marker",
  subsets: ["latin"],
  weight: "400",
});

export const metadata: Metadata = {
  ...(process.env.SEADRIFT_PREVIEW_ONLY !== "0" ? { robots: { index: false, follow: false } } : {}),
  metadataBase: new URL("https://www.seadriftobs.com"),
  title: {
    template: "%s | Seadrift Sports Bar & Grill",
    default: "Seadrift Sports Bar & Grill | Ormond Beach, FL",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0D0D0D",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${barlow.variable} ${oswald.variable} ${permanentMarker.variable}`}
    >
      <body>
        <SiteDataProvider value={siteData()}>
          <CartProvider>
            <PoolTableIntro />
            <a className="skip" href="#main">
              Skip to main content
            </a>
            <PublicOnly>
              {process.env.SEADRIFT_PREVIEW_ONLY !== "0" && <div role="note" style={{padding:"8px 12px",background:"#05343c",color:"#fff",textAlign:"center",fontSize:"13px",fontWeight:600}}>Website preview · Not the official SeaDrift website · Business details pending owner confirmation · No online orders or inquiries</div>}
              <PageBackdrop />
              <AnnouncementBar />
              <SiteHeader />
            </PublicOnly>
            {children}
            <PublicOnly>
              <SiteFooter />
              <MobileDock />
              {process.env.SEADRIFT_PREVIEW_ONLY !== "1" && <CartDrawer />}
            </PublicOnly>
          </CartProvider>
        </SiteDataProvider>
      </body>
    </html>
  );
}
