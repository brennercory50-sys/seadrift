# Operation SeaDrift: build checklist

The working checklist for merging the old `sea-drift` site into this one and
building the owner dashboard. Ticked items are built and tested on the
`claude/loving-davinci-6hy7hz` branch. Nothing here is live until that branch
is merged into `main`.

## Ground rules

- Keep this site's design, pages, menu, cart, merch and SEO.
- Next.js on Railway, as now. No new paid services without the owner's OK.
- SpotOn stays the bar's POS. Nothing here replaces or talks to it.
- Advertising work is on hold.
- Never invent business facts. Anything unconfirmed is marked **confirm** in
  `docs/sea-drift-archive.md` and stays off the site until the owner confirms
  it.

## 1. Audit

- [x] Inventory both repos (`docs/sea-drift-archive.md`)
- [x] List what `sea-drift` had that this site lacks: owner dashboard,
      Tonight board, editable menu, events, gallery, party and contact forms,
      inbox, site settings

## 2. Foundation

- [x] Content store: JSON files in `DATA_DIR`, safe writes, no new database
- [x] Defaults taken from the current site, so an empty store changes nothing
- [x] Owner login: hashed passwords, signed session cookie, rate-limited
- [x] Roles: owner (everything) and staff (day-to-day content only)
- [x] `/admin` protected in `proxy.ts` and again in every action
- [x] Every save refreshes the public pages straight away

## 3. Dashboard

- [x] Overview: what's on today, new messages, storage health
- [x] Tonight at Seadrift (clears itself at 5 AM)
- [x] Weekly schedule: all-day specials, night entertainment, times
- [x] Dated specials and events (disappear after their date)
- [x] Happy hour and business hours, holiday closures
- [x] Food menu: prices, descriptions, sold out, hide, add, popular
- [x] Drinks menu: same
- [x] Bartenders: profiles and private schedule (public schedule off by
      default, as the owner asked)
- [x] Sports: leagues shown, watch parties and fight nights
- [x] Photos: upload, caption, gallery, page backgrounds
- [x] Messages: contact and party inquiries, read / archive
- [x] Settings: contact details, social links, online ordering link,
      announcement bar
- [x] Users (owner only) and change password

## 4. Public site

- [x] Pages read the store: menu, drinks, schedule, hours, staff, footer,
      Google data
- [x] Contact page with contact and party inquiry forms (spam-protected)
- [x] Gallery page (shows once photos are uploaded)
- [x] Announcement bar
- [x] Dated events in Google's event data

## 5. Quality

- [x] Unit tests for the login and schedule automation (`npm test`)
- [x] End-to-end test: log in, change things, see them on the site
- [x] Type check, lint, build
- [x] Desktop and phone screenshots of the dashboard
- [x] Owner guide (`docs/owner-guide.md`) and Railway setup notes

## Found and fixed while testing

- Two sections on the homepage shared the id `tonight`; the new board is now
  `tonight-board`.
- The owner login couldn't be recreated if the login file was lost while the
  site was running.
- The contact form's anti-spam timestamp used a pattern React warns about.

## Not done, on purpose

- No SpotOn connection (it stays the POS; prices are edited here).
- No online payments; the Order button can link to DoorDash or SpotOn.
- Advertising work is on hold.
- Facts marked **confirm** in `docs/sea-drift-archive.md` stay off the site.

## Needs the owner's approval

- [ ] Attach a Railway volume for `DATA_DIR` (small monthly storage charge).
      Without it, dashboard changes are lost on every deploy.
- [ ] Set `ADMIN_EMAIL`, `ADMIN_PASSWORD` and `SESSION_SECRET` on Railway
- [ ] Optional: email alerts for new messages (`RESEND_API_KEY`, free tier)
- [ ] Merge to `main` (goes live)
