import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import styles from "@/components/broadcast/broadcast.module.css";
import pages from "@/components/broadcast/pages.module.css";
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
  const photos = getPhotos().filter((photo) => photo.inGallery);
  // No page until the owner uploads photos for it (dashboard → Photos).
  if (photos.length === 0) notFound();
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
          intro={<>Game days, food, the crew and nights out on Ocean Shore Blvd.</>}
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
            <ul className={pages.gallery}>
              {photos.map((photo) => (
                <li key={photo.id}>
                  <figure>
                    {/* eslint-disable-next-line @next/next/no-img-element -- owner upload, already resized */}
                    <img src={photo.url} alt={photo.alt} width={photo.width} height={photo.height} loading="lazy" />
                    {photo.caption && <figcaption>{photo.caption}</figcaption>}
                  </figure>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>
    </>
  );
}
