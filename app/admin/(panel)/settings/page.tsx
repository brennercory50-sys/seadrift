import styles from "@/components/admin/admin.module.css";
import { ActionForm } from "@/components/admin/ui";
import { requireUser } from "@/lib/server/auth";
import { getPhotos, getSettings } from "@/lib/server/content";
import { saveSettings } from "../../actions";

const PAGES = [
  ["/", "Home"],
  ["/menu", "Menu"],
  ["/drinks", "Drinks"],
  ["/happy-hour", "Happy hour"],
  ["/game-day", "Game day"],
  ["/events", "Events"],
  ["/about", "About"],
  ["/contact", "Contact"],
  ["/gallery", "Photos"],
  ["/shop", "Merch"],
] as const;

export default async function SettingsPage() {
  await requireUser("owner");
  const s = getSettings();
  const photos = getPhotos();
  return (
    <>
      <div className={styles.pageHead}>
        <div>
          <h1>Website settings</h1>
          <p className={styles.lede}>Contact details, links and site-wide extras. Everything here updates every page.</p>
        </div>
      </div>

      <ActionForm action={saveSettings} submit="Save settings">
        <section className={styles.card}>
          <h2>Announcement bar</h2>
          <p className={styles.hint}>A strip across the top of every page. Leave empty for none.</p>
          <label className={styles.field}>
            <span>Message</span>
            <input name="announcement" defaultValue={s.announcement?.text ?? ""} maxLength={140} placeholder="e.g. Closed Christmas Day. Merry Christmas!" />
          </label>
          <div className={styles.grid2}>
            <label className={styles.field}>
              <span>Link (optional)</span>
              <input name="announcementLink" defaultValue={s.announcement?.link ?? ""} placeholder="/events" />
            </label>
            <label className={styles.field}>
              <span>Show until (optional)</span>
              <input type="date" name="announcementUntil" defaultValue={s.announcement?.until ?? ""} />
              <small>It hides itself after this day.</small>
            </label>
          </div>
        </section>

        <section className={styles.card}>
          <h2>Contact details</h2>
          <div className={styles.grid2}>
            <label className={styles.field}>
              <span>Phone</span>
              <input name="phone" defaultValue={s.phone} required maxLength={30} />
            </label>
            <label className={styles.field}>
              <span>Email</span>
              <input name="email" type="email" defaultValue={s.email} required />
            </label>
          </div>
          <label className={styles.field}>
            <span>Street</span>
            <input name="street" defaultValue={s.street} required maxLength={80} />
          </label>
          <div className={styles.grid3}>
            <label className={styles.field}>
              <span>City</span>
              <input name="city" defaultValue={s.city} required maxLength={40} />
            </label>
            <label className={styles.field}>
              <span>State</span>
              <input name="region" defaultValue={s.region} required maxLength={20} />
            </label>
            <label className={styles.field}>
              <span>ZIP</span>
              <input name="postalCode" defaultValue={s.postalCode} required maxLength={10} />
            </label>
          </div>
        </section>

        <section className={styles.card}>
          <h2>Links</h2>
          <div className={styles.grid2}>
            <label className={styles.field}>
              <span>Facebook</span>
              <input name="facebookUrl" defaultValue={s.facebookUrl} />
            </label>
            <label className={styles.field}>
              <span>Instagram</span>
              <input name="instagramUrl" defaultValue={s.instagramUrl} />
            </label>
          </div>
          <label className={styles.field}>
            <span>Online ordering link (optional)</span>
            <input name="orderOnlineUrl" defaultValue={s.orderOnlineUrl} placeholder="https://" />
            <small>
              Your SpotOn or DoorDash ordering page. When set, every &quot;Order online&quot; button goes there and
              orders reach the kitchen the way they do now. Leave empty to send people to the menu and phone.
            </small>
          </label>
        </section>

        <section className={styles.card}>
          <h2>Bartenders on the Tonight board</h2>
          <label className={styles.check}>
            <input type="checkbox" name="showBartendersTonight" defaultChecked={s.showBartendersTonight} />
            Show who&apos;s bartending tonight on the website
          </label>
          <p className={styles.hint} style={{ marginTop: 6 }}>
            Off by default, so the website never says who works which night.
          </p>
        </section>

        <section className={styles.card}>
          <h2>Page backgrounds</h2>
          <p className={styles.hint}>
            Each page has a photo behind it. Pick one of your uploaded photos to replace it.
            {photos.length === 0 && " Upload photos on the Photos page first."}
          </p>
          <div className={styles.grid2}>
            {PAGES.map(([path, label]) => (
              <label className={styles.field} key={path}>
                <span>{label}</span>
                <select name={`backdrop:${path}`} defaultValue={s.backdrops[path] ?? ""}>
                  <option value="">Built-in photo</option>
                  {photos.map((photo) => (
                    <option key={photo.id} value={photo.url}>
                      {photo.caption || photo.alt}
                    </option>
                  ))}
                </select>
              </label>
            ))}
          </div>
        </section>
      </ActionForm>
    </>
  );
}
