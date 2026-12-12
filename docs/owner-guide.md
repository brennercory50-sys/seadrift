# Seadrift owner dashboard: how to use it

The dashboard lives at **/admin** on the website (for example
`https://seadriftobs.com/admin`). It works on a phone. Everything you save
shows on the website within a few seconds. Nobody needs to redeploy anything.

## Signing in

Use the email and password set up for you. After 5 wrong tries for one email,
or 10 from one connection, sign-in pauses for 15 minutes. You stay signed in
for 7 days on that device. **Sign out** is at the bottom of the menu.

Forgot the password? Ask whoever manages the website to set `ADMIN_RESET=1`
on Railway with a new `ADMIN_PASSWORD`, restart once, then remove
`ADMIN_RESET`.

## Every day

| Page | What it's for |
|---|---|
| **Overview** | What customers see today, new messages, anything marked sold out, recent changes. |
| **Tonight at Seadrift** | Today's food and drink specials, the band, a headline. Shows on the homepage and **clears itself at 5 AM**. |
| **Messages** | Contact and party inquiries from the website. Mark read, archive. |

## What's on

| Page | What it's for |
|---|---|
| **Specials** | A special with start and end dates (e.g. a weekend lobster roll). It appears on those days only, then disappears. |
| **Events** | One-off events and watch parties. Shown on the Events page and sent to Google; removed after the date. |
| **Weekly schedule** | The regular week: Taco Tuesday, Fish Friday, karaoke, live music, free pool, with times. |
| **Sports board** | Which leagues the live "Who's playing" board shows, plus a note (e.g. "Ask us to put your game on"). |

## Menus

**Food menu** and **Drinks menu**: change names, prices and descriptions,
mark an item **Sold out** with one tap (tap **Back on** later), hide items,
add items and sections, and reorder them. Sold-out items show greyed out with
a "Sold out" tag and can't be added to the cart.

The drinks list still has placeholder prices from the first version of the
site. Please check them before relying on that page.

## The bar (owner only)

| Page | What it's for |
|---|---|
| **Hours & happy hour** | Opening hours, kitchen hours, happy hour, and **holiday closures or special hours**. Closures show on the homepage and in Google, then drop off after the day. |
| **Bartenders** | Names, titles, photos and short bios for the "Starting lineup". Their working days are kept **private**; the website never shows them unless you switch that on in Website settings. |
| **Photos** | Upload photos (JPG, PNG or WebP, up to 15 MB; they're resized automatically). Tick "Show in gallery" and a **Photos** page appears on the site. Photos can also be used on events and bartender cards. |
| **Website settings** | Phone, email, address, Facebook and Instagram links, an online ordering link for the Order button, the announcement bar across the top of the site (with an end date), page background photos. |
| **Logins** | Add a staff login (staff can do the daily pages and menus, not hours, settings or logins) or remove one. |

## Things the website doesn't do

- It doesn't connect to **SpotOn**. Menu prices on the website are changed
  here, separately from the register.
- Online card payments aren't turned on. The Order button can point at your
  DoorDash or SpotOn ordering page from **Website settings**.
- Some sentences on the pages (for example the intro on the Happy Hour page)
  are written into the site. If the hours change, ask your web developer to
  update those sentences too.

---

## For the developer: Railway setup

Set these variables on the Railway service, then redeploy once.

| Variable | Needed | What it does |
|---|---|---|
| `ADMIN_EMAIL` | Yes | The owner's sign-in email. The owner login is created on first visit to `/admin`. |
| `ADMIN_PASSWORD` | Yes | At least 10 characters with a letter and a number. Only used to create the login (or reset it). |
| `SESSION_SECRET` | Recommended | Long random string that signs sign-in cookies. If missing, one is generated and kept in the data folder. |
| `ADMIN_RESET` | Only to reset | Set to `1` to reset the owner's password to `ADMIN_PASSWORD`; remove after one restart. |
| `RESEND_API_KEY`, `NOTIFY_EMAIL`, `NOTIFY_FROM` | Optional | Email alerts for new messages through Resend (free tier is enough). |

**Storage.** Content is saved as JSON files plus uploaded photos. On Railway,
**attach a volume** to the service (mount path such as `/data`). The site
finds it through `RAILWAY_VOLUME_MOUNT_PATH`; `DATA_DIR` overrides it. Without
a volume, every deploy wipes dashboard changes; the Overview page shows a
warning when that's the case. Each file keeps a `.bak.json` copy of its
previous version.

**Checks.** `npm test` (schedule, login and token rules), `npm run lint`,
`npm run build`.
