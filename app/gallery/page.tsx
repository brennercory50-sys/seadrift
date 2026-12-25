import { JsonLd } from "@/components/JsonLd";
import styles from "@/components/broadcast/broadcast.module.css";
import { GalleryViewer } from "./GalleryViewer";
import type { Photo } from "@/lib/content/types";
import { PageHero } from "@/components/broadcast/PageHero";
import { fontVariables } from "@/components/broadcast/fonts";
import { SITE_URL } from "@/lib/business";
import { getPhotos } from "@/lib/server/content";
import { facts } from "@/lib/server/facts";
import {
  breadcrumbNode,
  businessNode,
  graph,
  pageMetadata,
  webPageNode,
  websiteNode,
  type Crumb,
} from "@/lib/seo";
import mainRoom from "@/public/photos/main-room.jpg";
import bar from "@/public/photos/bar.jpg";
import pool from "@/public/photos/pool.jpg";
import tacos from "@/public/photos/tacos.jpg";
import exterior from "@/public/seadrift-exterior.jpg";

// The same existing venue images used throughout the public website.
// Owner-uploaded photos still require the inGallery selection.
const VENUE_PHOTOS: Photo[] = [
  ["main-room","/photos/main-room.jpg",mainRoom,"Main room and TV screens"],
  ["bar","/photos/bar.jpg",bar,"Inside the bar"],
  ["pool","/photos/pool.jpg",pool,"Pool tables"],
  ["tacos","/photos/tacos.jpg",tacos,"SeaDrift tacos"],
  ["exterior","/seadrift-exterior.jpg",exterior,"SeaDrift exterior"],
].map(entry => {
  const [id,url,image,alt] = entry as [string,string,typeof mainRoom,string];
  return {id:"venue-"+id,url,alt,caption:alt,width:image.width,height:image.height,inGallery:true,createdAt:""};
});

const PATH = "/gallery";
const TITLE = "Photos | Seadrift Sports Bar & Grill, Ormond Beach";
const DESCRIPTION =
  "Photos from Seadrift Sports Bar & Grill in Ormond Beach: the bar, the food, game days and nights out on A1A.";

export const metadata = pageMetadata({ path: PATH, title: TITLE, description: DESCRIPTION, shareTitle: "Photos from Seadrift" });

const CRUMBS: Crumb[] = [
  { name: "Home", path: "/" },
  { name: "Photos", path: PATH },
];

export default function GalleryPage() {
  const photos = [...VENUE_PHOTOS, ...getPhotos().filter((photo) => photo.inGallery)];
  const { PHONE, TEL } = facts();

  const jsonLd = graph([
    businessNode(),
    websiteNode,
    webPageNode({ path: PATH, name: TITLE, description: DESCRIPTION, type: "CollectionPage" }),
    breadcrumbNode(PATH, CRUMBS),
    ...photos.slice(0, 30).map((photo) => ({
      "@type": "ImageObject",
      contentUrl: `${SITE_URL}${photo.url}`,
      description: photo.alt,
      ...(photo.caption ? { caption: photo.caption } : {}),
      width: photo.width,
      height: photo.height,
    })),
  ]);

  return (
    <>
      <JsonLd data={jsonLd} />
      <main id="main" className={`${styles.home} ${fontVariables}`}>
        <PageHero
          crumbs={CRUMBS}
          eyebrow="Photos · Seadrift Sports Bar & Grill"
          title="Inside"
          accent="Seadrift."
          intro={<>Explore existing venue photographs and photos selected for the gallery by management.</>}
          ctas={
            <a className={`${styles.btn} ${styles.btnTeal}`} href={TEL}>
              Call {PHONE}
            </a>
          }
          photo={mainRoom}
          stats={[{ label: "Photos", value: String(photos.length) }]}
        />
        <section className={styles.section} aria-label="Photos">
          <div className="wrap">
            <GalleryViewer photos={photos} />
          </div>
        </section>
      </main>
    </>
  );
}
