# What we kept from the old `sea-drift` site

`sea-drift` was an earlier version of this website, built on Emergent with a
React frontend, a Python (FastAPI) backend and a MongoDB database. We're keeping
this repo (`seadrift`) and retiring that one. This file records everything in
`sea-drift` that this site doesn't already have, so nothing is lost when that
repo goes away.

None of this is live on the site yet. Facts marked **confirm** came from
`sea-drift`'s seed data and need checking with the owner before they go on a
page.

---

## 1. Brand files (copied into this repo)

| File | What it is |
| --- | --- |
| `public/brand/seadrift-logo.png` | Full colour logo: palm tree, "SeaDrift", "SPORTS BAR & GRILL". 923 × 462, transparent background. |
| `public/brand/favicon-256.png` | Square app icon (palm tree "S" on dark navy), 256 × 256. |
| `public/brand/favicon-32.png` | Same icon at 32 × 32. |

Notes:
- This site currently uses a drawn wave mark and text for its logo, and the
  stock Next.js `app/favicon.ico`. These files are the bar's real logo and can
  replace both.
- `sea-drift` also referenced a **white logo** and a **hero video** stored in
  Emergent's file storage (`seadrift/brand/…`). Those files were never in the
  repo, so they aren't saved here. Get them from Emergent before closing that
  account if they're wanted.

## 2. Facts this site doesn't have yet (confirm)

**Happy hour** (nothing about happy hour is on this site)
- Every day, 11:00 AM – 7:00 PM, across the full bar
- Sundays: happy hour pricing all day
- Draft beers drop from $7 to $5 during happy hour

**Game room** (this site mentions pool, darts and skee-ball, without counts)
- 3 pool tables
- 2 electronic dartboards + 2 steel-tip dartboards
- Arcade: pinball, 2 skee-ball machines, air hockey, and a punching/kicking game

**Sports**
- "Official home of the Ormond Beach Browns Backers", with Browns game days at 1:00 PM

**Hours**
- Last takeout order by 1:30 AM

**Live music**
- Friday and Saturday live music is **no cover**

**Smoking**
- Smoking is allowed on the outdoor deck only. This site already says "plenty
  of outdoor seating to accommodate smoking guests", which may be enough.

**Location wording**
- "Ormond by the Sea • Oceanfront"
- "Oceanfront on scenic A1A, steps from the beach"

**Parties and private events**, the perks list from `sea-drift`'s Events page:
- Reserve screens for your game
- Custom food and drink packages
- Live music, DJ or karaoke add-ons
- Indoor (smoke-free) and outdoor patio options

## 3. Conflicts to settle with the owner

| Topic | `sea-drift` says | This site says |
| --- | --- | --- |
| Karaoke | Sundays, 8:00 PM | Sundays **and** Thursdays, 9:00 PM – 1:00 AM |
| Bartenders | Trenty, Amber, Lexi, **OG Lexi** | Amber, Lexi, Trenti (`lib/staff.ts`) |
| Spelling | "Trenty" | "Trenti" |
| Wing flavours | 9 flavours, "including our signature **Peruvian Firecracker**" | 9 flavours: mild, medium, hot, suicide, lemon pepper, cajun, teriyaki, BBQ, garlic parm. No Peruvian Firecracker. |
| Crabby Cakes | $12 | $12.95 |
| Harbor Chef Salad | $14 | $14.95 |
| Classic burger | $14 | $13.95 |
| Reuben | $12 | $12.95 |

This site's menu is far more complete (about 70 priced items against 21, most
of them unpriced), so treat its prices as correct unless the owner says
otherwise.

## 4. Menu items only in `sea-drift` (confirm they're still served)

- **Steamed Shrimp**: Old Bay steamed shrimp by the basket.
- **Marinated Mahi-Mahi**: fresh mahi, citrus-marinated and grilled.
- **Brisket Grilled Cheese**: slow-smoked brisket melted between grilled cheese.
- **Fish & Chips** as a regular menu item ("beer-battered fish with surfside
  fries"). This site has it only as the Friday special at $12.95.

## 5. Owner dashboard: the feature worth rebuilding

`sea-drift`'s best feature was a password-protected `/admin` area where the
owner could update the site without a developer. Its pages were:

- **Tonight**: the "what's on tonight" board shown on the public Tonight page
- **Menu**: add, edit, reorder and hide items and categories
- **Events**: upcoming events with date, time, image and category
- **Gallery**: photos with a title and tag
- **Inquiries**: party and contact form submissions
- **Settings**: name, address, phone, hours, about text, social links

The Tonight board had these fields, which are a good starting point for
building it here:

```ts
type Tonight = {
  dateLabel: string;            // "Friday, December 11"
  headline: string;             // "Live music tonight on the light-up dance floor!"
  bartenders: { name: string; photo?: string }[];
  foodSpecials: { name: string; description: string; price?: string }[];
  drinkSpecials: { name: string; description: string; price?: string }[];
  entertainment: { type: string; name: string; time: string; description: string };
  karaoke: { active: boolean; time: string; note: string };
  games: { matchup: string; time: string; channel: string }[];
};
```

## 6. Forms

`sea-drift` had two forms that actually sent. This site has neither.

- **Party / private event inquiry**: name, email, phone, event date, number of
  guests, event type, message.
- **Contact**: name, email, phone, message.

## 7. Left behind on purpose

- **Stock photos.** Every food, event and gallery image was an Unsplash stock
  photo, not the bar.
- **Made-up contact details.** `info@seadriftsportsbar.com` and placeholder
  links to the Facebook and Instagram home pages. This site already has the
  real email and the real Facebook and Instagram pages.
- **The design.** A generic dark-blue UI kit look. This site's red sports-bar
  design replaces it.
- **Emergent-only code.** Image uploads went through Emergent's storage service
  and needed an Emergent key, and the page loaded Emergent's own analytics
  script with session recording on.

## 8. Security note

`sea-drift`'s README published its admin login (`owner@seadrift.com` and its
password). If that site is still running anywhere, such as an Emergent preview,
change that password or take the site down.
