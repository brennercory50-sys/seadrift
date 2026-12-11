# What we kept from the old `sea-drift` site

`sea-drift` was an earlier version of this website, built on Emergent with a
React frontend, a Python (FastAPI) backend and a MongoDB database. We're keeping
this repo (`seadrift`) and retiring that one. This file records everything in
`sea-drift` that this site doesn't already have, so nothing is lost when that
repo goes away.

This covers every file in the repo and every past version of it (9 commits,
one branch). The repo had no issues, pull requests, releases or wiki. It does
**not** cover anything that only existed in a running copy of `sea-drift`:
Tonight boards, photos or form submissions entered through its dashboard are
in its database and Emergent's file storage, not on GitHub. Export them from
Emergent if there are any.

None of this is live on the site yet. Facts marked **confirm** came from
`sea-drift`'s seed data and need checking with the owner before they go on a
page.

---

## 1. Brand files (now used on the site)

| File | What it is |
| --- | --- |
| `public/brand/seadrift-logo.png` | The original full-colour logo: palm tree, "SeaDrift", "SPORTS BAR & GRILL". Transparent background, for light backgrounds. Trimmed to 873 × 287 and a stray 1px line along the bottom edge removed. |
| `public/brand/seadrift-logo-on-dark.png` | A light version made from the original for this site's dark background: the dark tagline, trunk and letter shadows are turned white. Used in the header and footer. |
| `app/icon.png`, `app/apple-icon.png`, `app/favicon.ico` | Browser tab and phone home-screen icons: the palm tree and "S" from the logo on the site's black. They replace the stock Next.js icon. |

Notes:
- `sea-drift` also had square icons (`favicon.png`, `favicon-32.png`). They
  cut the "S" off and are replaced by the icons above.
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

**Hours**: `sea-drift` contradicted itself. Its Location page said "Open
11 AM – 1 AM daily", but its settings said 11 AM – 2 AM, which matches this
site.

**Parties and private events.** `sea-drift`'s Events page said: "Birthdays,
game-day watch parties, corporate events or celebrations — we'll help you plan
the perfect night on the ocean." Its perks list:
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

`sea-drift`'s first version (August 2026) used a different menu, described in
its plan as "the exact provided menu". Most of it matches this site, including
the prices, but these items from it aren't here:

| Item | Description | Price |
| --- | --- | --- |
| Fried Mozzarella Sticks | Golden fried mozzarella served with marinara. | $10.95 |
| Deep Fried Pickle Chips | Crispy dill pickle chips with ranch. | $10.95 |
| Salty Pretzel Sticks | Warm soft pretzel sticks with beer cheese dip. | $6.75 |
| Mini Pretzlers | Bite-size pretzels with cheese sauce. | $7.75 |
| Shrimp Boat Sandwich | Fried shrimp, lettuce, tomato, remoulade. | $13.95 |
| Gator Shore Sandwich | Florida-style fried gator bites, slaw, spicy aioli. | $14.95 |
| Fisherman's Sandwich | Beer-battered fish, tartar, slaw. | $13.95 |
| Italian Stallion | Italian sausage, peppers, marinara, provolone. | $12.95 |
| BBQ Chicken Pizza | BBQ sauce, grilled chicken, red onion. | $15.95 |
| Lava Overload, **large** | This site lists one size at $7.95. | $11.95 (small $7.95) |
| Soft Drinks | Coke products, iced tea, lemonade. | $2.50 |
| Hot Drinks | Coffee, hot tea, hot cocoa. | $3.50 |

That version also priced the Classic American burger at $14.95. This site
says $13.95.

The descriptions above were written by Emergent's AI, not taken from a printed
menu, so check them against the real menu before using them.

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

Submissions were saved to the database and read in the dashboard's Inbox. No
email was sent to the bar, so build an email notification here.

## 7. Left behind on purpose

- **Stock photos.** Every food, event and gallery image was an Unsplash stock
  photo, not the bar.
- **Made-up contact details.** `info@seadriftsportsbar.com` and placeholder
  links to the Facebook and Instagram home pages. This site already has the
  real email and the real Facebook and Instagram pages.
- **Invented sample content** from the first version: bartenders "Jesse
  Marlowe" and "Mia Delgado", a band called "The Sandbar Kings", "DJ Riptide",
  half-price wings, $4 drafts, an "Ocean Blue Margarita", and sample games.
  Emergent made these up as placeholders.
- **The design.** A generic dark-blue UI kit look. This site's red sports-bar
  design replaces it.
- **Emergent-only code.** Image uploads went through Emergent's storage service
  and needed an Emergent key, and the page loaded Emergent's own analytics
  script with session recording on.

## 8. Security note

`sea-drift`'s README published its admin login (`owner@seadrift.com` and its
password). If that site is still running anywhere, such as an Emergent preview,
change that password or take the site down.
