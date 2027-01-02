# SeaDrift launch handoff (1 Jan 2027)

Branch `upgrade/all-seven-2027-01-01`. One place for what the owner must
confirm and what has to happen, in order, before the site goes live. The only
change made to the Railway demo service is the storage volume (step 2, done
1 Jan 2027); the domain is untouched.

## 1. Owner sign-off

Tick each line with the owner. Anything not confirmed stays off the site.

**Basics**
- [ ] Name, address (1368 Ocean Shore Blvd), phone (386-333-9786), email
- [ ] Bar and kitchen hours, holiday hours, last takeout order (1:30 AM?)
- [ ] Kitchen cutoff: full menu till 1 AM, fried only 1–2 AM
- [ ] Smoking: outdoor deck only

**Specials and events**
- [ ] Happy hour: daily 11 AM–7 PM, all day Sunday, drafts $7 → $5
- [ ] Weekly schedule: free pool days, Taco Tuesday, karaoke nights and
      times, Friday fish n chips price, live music Fri/Sat, no cover
- [ ] Browns Backers: "official home", 1 PM game days
- [ ] Game room counts: 3 pool tables, 2 electronic + 2 steel-tip
      dartboards, pinball, 2 skee-ball, air hockey
- [ ] Party capacity and how party inquiries should be handled

**Menu** (printed menu photos were blurred for these)
- [ ] Loaded nachos / fries / tater kegs: single, share and add-on prices
- [ ] Wings: full flavor list and upcharges
- [ ] Surfside Fries: base price and add-on price
- [ ] Sea Drift Sampler: which appetizers qualify
- [ ] Hot dog extra toppings, full veggie sandwich description
- [ ] Shrimp skewers: count per order
- [ ] Credit card fee, if any
- [ ] Still served? Steamed shrimp, marinated mahi-mahi, brisket grilled
      cheese, fish & chips as a regular item, mozzarella sticks, pickle
      chips, pretzel sticks
- [ ] Alcohol list and prices (the current drink list is a placeholder and
      is hidden in the demo)

**People, photos, privacy**
- [ ] Consent to show bartender names and photos (off by default)
- [ ] Rights to every photo on the site
- [ ] Privacy and data-retention wording for the contact forms
- [ ] Who receives inquiry emails, and who gets a dashboard login

**Ordering**
- [ ] Online ordering link (DoorDash or SpotOn), or keep "call to order"

**Go-live approvals**
- [ ] Approve the design
- [ ] Approve Railway storage cost
- [ ] Approve pointing seadriftobs.com at the new site

## 2. Go-live steps (in order, each needs a yes)

1. DONE. Branch pushed. No workflow triggers on this branch name, so the
   Pixel Perfect and nine-phase audit workflows were started by hand.
2. DONE. Railway volume `seadrift-data` (1 GB) mounted at `/data`. The app
   picks it up through `RAILWAY_VOLUME_MOUNT_PATH`, so `DATA_DIR` is not
   needed. The service redeployed the same commit (676901d) successfully.
3. Railway variables: `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `SESSION_SECRET`,
   `RESEND_API_KEY`, `NOTIFY_EMAIL`, `SEADRIFT_INQUIRIES_ENABLED=1`. Only
   `NEXT_TELEMETRY_DISABLED` and `SEADRIFT_PREVIEW_ONLY` are set now.
4. Point the Railway service at this branch (it deploys
   `design/pool-table-intro` today) and redeploy, still in preview mode.
5. Send a test inquiry; confirm the email arrives and the message shows in
   the dashboard. Take a backup and restore it once.
6. Walk `docs/physical-device-release-check.md` on a real iPhone and Android.
7. Launch switch: set `SEADRIFT_PREVIEW_ONLY=0` and change the build command
   in `railway.json`, which currently refuses to build unless preview is `1`.
   This turns on indexing, the sitemap, the dashboard and Google data.
8. Add `www.seadriftobs.com` as a custom domain in Railway, update DNS, and
   keep the old WordPress host until the new site answers on the domain.
9. After cutover: submit the sitemap in Search Console, update the Google
   Business Profile link, claim the Apple Maps listing, fix the karaoke days
   on Facebook.

## 3. What changed on this branch

- Merged `audit/omega-v20` and `audit/finish-seadrift` (11 conflicts).
- Dependencies: Next 16.5.3, Sharp 0.35.5, `npm audit` 0 vulnerabilities.
- Merged the opt-in 3D billiards scene (`SEADRIFT_IMMERSIVE_DEMO=1`).
- Fixed the homepage header overlapping the top bars.
- Tap targets enlarged; redirects for old WordPress addresses.
- One demo banner wording; the two branches' demo-mode tests reconciled.
- Owner dashboard fails closed: it opens only when
  `SEADRIFT_PREVIEW_ONLY=0`. Unset now means closed.

Checked here: 28/28 unit tests, lint, type check, production build, and all
11 public pages at 320, 390, 768 and 1440px (no sideways scroll, no console
errors, no failed requests, no axe WCAG A/AA violations). The build here used
font files from npm because this workspace cannot reach Google Fonts.

Not merged, on purpose: `fix/photo-clarity` and
`redesign/home-reference-match`. Both predate the pixel-perfect redesign and
conflict with it in the homepage and shared styles. `hotfix/preview-safety`
and `redesign/menu-ocean-mobile` are already covered.
