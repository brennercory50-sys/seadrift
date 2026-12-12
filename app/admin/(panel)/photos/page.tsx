import styles from "@/components/admin/admin.module.css";
import { ActionForm, QuickAction } from "@/components/admin/ui";
import { requireUser } from "@/lib/server/auth";
import { getPhotos } from "@/lib/server/content";
import { deletePhoto, updatePhoto, uploadPhoto } from "../../actions";

export default async function PhotosPage() {
  await requireUser();
  const photos = getPhotos();
  return (
    <>
      <div className={styles.pageHead}>
        <div>
          <h1>Photos</h1>
          <p className={styles.lede}>
            Upload photos straight from your phone. They&apos;re resized automatically. Photos marked &quot;In the
            gallery&quot; appear on the website&apos;s Photos page; any photo can also be used for an event, a
            bartender or a page background (Website settings).
          </p>
        </div>
      </div>

      <section className={styles.card}>
        <h2>Upload</h2>
        <ActionForm action={uploadPhoto} submit="Upload" resetOnSuccess>
          <label className={styles.field}>
            <span>Photos</span>
            <input type="file" name="photos" accept="image/jpeg,image/png,image/webp" multiple required />
            <small>Up to 10 at a time, 15 MB each.</small>
          </label>
          <div className={styles.grid2}>
            <label className={styles.field}>
              <span>Describe what&apos;s in it</span>
              <input name="alt" maxLength={140} placeholder="e.g. Fish tacos with fries on the patio" />
              <small>Read aloud to blind visitors and used by Google.</small>
            </label>
            <label className={styles.field}>
              <span>Caption (optional)</span>
              <input name="caption" maxLength={140} />
            </label>
          </div>
          <label className={styles.check}>
            <input type="checkbox" name="inGallery" defaultChecked /> Show in the website&apos;s photo gallery
          </label>
        </ActionForm>
      </section>

      {photos.length === 0 ? (
        <p className={styles.empty}>No photos yet. Real photos of the bar, the food and the crowd help most.</p>
      ) : (
        <div className={styles.photos}>
          {photos.map((photo) => (
            <figure className={styles.photo} key={photo.id} style={{ margin: 0 }}>
              {/* eslint-disable-next-line @next/next/no-img-element -- already resized on upload */}
              <img src={photo.url} alt={photo.alt} loading="lazy" />
              <div className={styles.photoBody}>
                <ActionForm action={updatePhoto} submit="Save">
                  <input type="hidden" name="id" value={photo.id} />
                  <label className={styles.field}>
                    <span>Description</span>
                    <input name="alt" defaultValue={photo.alt} maxLength={140} />
                  </label>
                  <label className={styles.field}>
                    <span>Caption</span>
                    <input name="caption" defaultValue={photo.caption ?? ""} maxLength={140} />
                  </label>
                  <label className={styles.check}>
                    <input type="checkbox" name="inGallery" defaultChecked={photo.inGallery} /> In the gallery
                  </label>
                </ActionForm>
                <QuickAction action={deletePhoto} fields={{ id: photo.id }} label="Delete photo" tone="danger" confirm="Delete this photo? It's removed everywhere it's used." />
              </div>
            </figure>
          ))}
        </div>
      )}
    </>
  );
}
