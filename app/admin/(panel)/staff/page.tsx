import styles from "@/components/admin/admin.module.css";
import { ActionForm, QuickAction } from "@/components/admin/ui";
import type { StaffMember } from "@/lib/content/types";
import { requireUser } from "@/lib/server/auth";
import { getPhotos, getStaff } from "@/lib/server/content";
import { addStaff, deleteStaff, saveStaff } from "../../actions";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function Fields({ member, photos }: { member?: StaffMember; photos: { url: string; label: string }[] }) {
  return (
    <>
      <div className={styles.grid2}>
        <label className={styles.field}>
          <span>Name</span>
          <input name="name" defaultValue={member?.name ?? ""} required maxLength={40} />
        </label>
        <label className={styles.field}>
          <span>Title (optional)</span>
          <input name="role" defaultValue={member?.role ?? ""} maxLength={40} placeholder="Bartender" />
        </label>
      </div>
      <label className={styles.field}>
        <span>Short bio (optional)</span>
        <input name="bio" defaultValue={member?.bio ?? ""} maxLength={240} placeholder="e.g. Makes the best Bloody Mary on A1A" />
      </label>
      <label className={styles.field}>
        <span>Photo (optional)</span>
        <select name="photo" defaultValue={member?.photo ?? ""}>
          <option value="">No photo (shows their initial)</option>
          {photos.map((photo) => (
            <option key={photo.url} value={photo.url}>
              {photo.label}
            </option>
          ))}
        </select>
        <small>Upload it on the Photos page first. Ask before you put someone&apos;s photo online.</small>
      </label>
      <fieldset className={styles.field} style={{ border: 0, padding: 0, margin: 0 }}>
        <legend className={styles.legend}>Usual nights (private)</legend>
        <div className={styles.days}>
          {DAYS.map((label, day) => (
            <label key={label}>
              <input type="checkbox" name="days" value={day} defaultChecked={member?.days.includes(day as never)} />
              {label}
            </label>
          ))}
        </div>
        <small>For your reference and the Tonight page. Never shown on the website.</small>
      </fieldset>
      <label className={styles.check}>
        <input type="checkbox" name="active" defaultChecked={member ? member.active : true} />
        Show on the website
      </label>
    </>
  );
}

export default async function StaffPage() {
  await requireUser("owner");
  const staff = getStaff();
  const photos = getPhotos().map((p) => ({ url: p.url, label: p.caption || p.alt }));
  return (
    <>
      <div className={styles.pageHead}>
        <div>
          <h1>Bartenders</h1>
          <p className={styles.lede}>
            The &quot;Starting lineup&quot; cards on the homepage and About page. The website shows names, titles,
            bios and photos, never who works which nights.
          </p>
        </div>
      </div>
      <ul className={styles.list}>
        {staff.map((member) => (
          <li key={member.id}>
            <details className={styles.item}>
              <summary>
                <span className={styles.itemTitle}>
                  <b>{member.name}</b>
                  <small>
                    {member.role || "Bartender"}
                    {member.days.length > 0 && ` · usually ${member.days.map((d) => DAYS[d]).join(", ")}`}
                  </small>
                </span>
                {!member.active && (
                  <span className={styles.tag} data-tone="off">
                    Hidden
                  </span>
                )}
              </summary>
              <div className={styles.itemBody}>
                <ActionForm action={saveStaff}>
                  <input type="hidden" name="id" value={member.id} />
                  <Fields member={member} photos={photos} />
                </ActionForm>
                <div style={{ marginTop: 12 }}>
                  <QuickAction action={deleteStaff} fields={{ id: member.id }} label="Remove" tone="danger" confirm={`Remove ${member.name}?`} />
                </div>
              </div>
            </details>
          </li>
        ))}
      </ul>
      <section className={styles.card} style={{ marginTop: 18 }}>
        <h2>Add a bartender</h2>
        <ActionForm action={addStaff} submit="Add" resetOnSuccess>
          <Fields photos={photos} />
        </ActionForm>
      </section>
    </>
  );
}
