"use client";

import { barDate } from "@/lib/content/time";
import { useSiteData } from "@/components/SiteData";

/**
 * The owner's site-wide notice, e.g. "Closed Christmas Day". It hides
 * itself after its last day even if the page was built earlier.
 */
export function AnnouncementBar() {
  const { announcement } = useSiteData();
  if (!announcement?.text) return null;
  if (announcement.until && announcement.until < barDate(new Date())) return null;

  const text = <span>{announcement.text}</span>;
  return (
    <div className="announce" role="status">
      <div className="wrap">
        {announcement.link ? <a href={announcement.link}>{text}</a> : text}
      </div>
    </div>
  );
}
