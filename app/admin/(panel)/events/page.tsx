import styles from "@/components/admin/admin.module.css";
import { ActionForm, QuickAction } from "@/components/admin/ui";
import { shortDateLabel, timeLabel } from "@/lib/content/time";
import type { BarEvent } from "@/lib/content/types";
import { requireUser } from "@/lib/server/auth";
import { getEvents, getPhotos, today } from "@/lib/server/content";
import { addEvent, deleteEvent, updateEvent } from "../../actions";

const CATEGORY = { music: "Live music", sports: "Sports / watch party", party: "Party", other: "Other" };

function Fields({ event, photos }: { event?: BarEvent; photos: { url: string; alt: string }[] }) {
  return (
    <>
      <div className={styles.grid2}>
        <label className={styles.field}>
          <span>Event name</span>
          <input name="title" defaultValue={event?.title ?? ""} required maxLength={90} placeholder="e.g. UFC 320 watch party" />
        </label>
        <label className={styles.field}>
          <span>Type</span>
          <select name="category" defaultValue={event?.category ?? "music"}>
            {Object.entries(CATEGORY).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className={styles.grid3}>
        <label className={styles.field}>
          <span>Date</span>
          <input type="date" name="date" defaultValue={event?.date ?? today()} required />
        </label>
        <label className={styles.field}>
          <span>Starts</span>
          <input type="time" name="start" defaultValue={event?.start ?? "21:00"} required />
        </label>
        <label className={styles.field}>
          <span>Ends (optional)</span>
          <input type="time" name="end" defaultValue={event?.end ?? ""} />
        </label>
      </div>
      <label className={styles.field}>
        <span>Description (optional)</span>
        <textarea name="description" defaultValue={event?.description ?? ""} maxLength={600} placeholder="e.g. Classic rock covers on the light-up dance floor. No cover." />
      </label>
      <div className={styles.grid2}>
        <label className={styles.field}>
          <span>Channel or card (sports, optional)</span>
          <input name="channel" defaultValue={event?.channel ?? ""} maxLength={80} placeholder="e.g. ESPN+ PPV" />
        </label>
        <label className={styles.field}>
          <span>Photo (optional)</span>
          <select name="photo" defaultValue={event?.photo ?? ""}>
            <option value="">No photo</option>
            {photos.map((photo) => (
              <option key={photo.url} value={photo.url}>
                {photo.alt}
              </option>
            ))}
          </select>
          <small>Upload photos on the Photos page first.</small>
        </label>
      </div>
    </>
  );
}

export default async function EventsPage() {
  await requireUser();
  const day = today();
  const all = getEvents();
  const upcoming = all.filter((e) => e.date >= day);
  const photos = getPhotos().map((p) => ({ url: p.url, alt: p.caption || p.alt }));

  return (
    <>
      <div className={styles.pageHead}>
        <div>
          <h1>Events</h1>
          <p className={styles.lede}>
            One-off nights: bands, watch parties, fight nights, holiday parties. They show on the Events page, on the
            homepage on the day, and in Google&apos;s event listings, then drop off by themselves the next morning.
          </p>
        </div>
      </div>

      <section className={styles.card}>
        <h2>Add an event</h2>
        <ActionForm action={addEvent} submit="Add event" resetOnSuccess>
          <Fields photos={photos} />
        </ActionForm>
      </section>

      <section className={styles.card}>
        <h2>Coming up</h2>
        {upcoming.length === 0 ? (
          <p className={styles.empty}>No events on the calendar.</p>
        ) : (
          <ul className={styles.list}>
            {upcoming.map((event) => (
              <li key={event.id}>
                <details className={styles.item}>
                  <summary>
                    <span className={styles.itemTitle}>
                      <b>{event.title}</b>
                      <small>
                        {shortDateLabel(event.date)} · {timeLabel(event.start)} · {CATEGORY[event.category]}
                      </small>
                    </span>
                    {event.date === day && <span className={styles.tag}>Tonight</span>}
                  </summary>
                  <div className={styles.itemBody}>
                    <ActionForm action={updateEvent}>
                      <input type="hidden" name="id" value={event.id} />
                      <Fields event={event} photos={photos} />
                    </ActionForm>
                    <div style={{ marginTop: 12 }}>
                      <QuickAction action={deleteEvent} fields={{ id: event.id }} label="Remove event" tone="danger" confirm={`Remove ${event.title}?`} />
                    </div>
                  </div>
                </details>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
