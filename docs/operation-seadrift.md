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

- [ ] Content store: JSON files in `DATA_DIR`, safe writes, no new database
- [ ] Defaults taken from the current site, so an empty store changes nothing
- [ ] Owner login: hashed passwords, signed session cookie, rate-limited
- [ ] Roles: owner (everything) and staff (day-to-day content only)
- [ ] `/admin` protected in `proxy.ts` and again in every action
- [ ] Every save refreshes the public pages straight away

## 3. Dashboard

- [ ] Overview: what's on today, new messages, storage health
- [ ] Tonight at Seadrift (clears itself at 5 AM)
- [ ] Weekly schedule: all-day specials, night entertainment, times
- [ ] Dated specials and events (disappear after their date)
- [ ] Happy hour and business hours, holiday closures
- [ ] Food menu: prices, descriptions, sold out, hide, add, popular
- [ ] Drinks menu: same
- [ ] Bartenders: profiles and private schedule (public schedule off by
      default, as the owner asked)
- [ ] Sports: leagues shown, watch parties and fight nights
- [ ] Photos: upload, caption, gallery, page backgrounds
- [ ] Messages: contact and party inquiries, read / archive
- [ ] Settings: contact details, social links, online ordering link,
      announcement bar
- [ ] Users (owner only) and change password

## 4. Public site

- [ ] Pages read the store: menu, drinks, schedule, hours, staff, footer,
      Google data
- [ ] Contact page with contact and party inquiry forms (spam-protected)
- [ ] Gallery page (shows once photos are uploaded)
- [ ] Announcement bar
- [ ] Dated events in Google's event data

## 5. Quality

- [ ] Unit tests for the store, login and schedule automation
- [ ] End-to-end test: log in, change things, see them on the site
- [ ] Type check, lint, build
- [ ] Desktop and phone screenshots of the dashboard
- [ ] Owner guide (`docs/owner-guide.md`) and Railway setup notes

## Needs the owner's approval

- [ ] Attach a Railway volume for `DATA_DIR` (small monthly storage charge).
      Without it, dashboard changes are lost on every deploy.
- [ ] Set `ADMIN_EMAIL`, `ADMIN_PASSWORD` and `SESSION_SECRET` on Railway
- [ ] Optional: email alerts for new messages (`RESEND_API_KEY`, free tier)
- [ ] Merge to `main` (goes live)
