# Operation SeaDrift V2 — frontend audit and implementation contract

Date: 2026-12-12. Status: partial Phase 1 (static source audit); not a completed redesign.
Approved visual inputs: two user-supplied mockups (full homepage with exterior hero, and a six-page coastal/nightlife design board). The existing brand assets and owner content take precedence over mockup-generated logos, photos, prices and unverified claims.

## Repository and runtime
- Default branch: main. Full recursive tree retrieved without truncation; the audit inspected the root instructions, layout, public route sources, core shared components and content/data interfaces. Not every source file was individually reviewed.
- Next.js 16.2.12, React 19.2.4, Tailwind CSS 4, TypeScript, Node 22.x. No added dependencies planned.
- AGENTS.md requires reading the relevant installed Next.js documentation in node_modules/next/dist/docs before writing code. This is a hard gate.
- Railway has one production environment and one seadrift service; no environment fork was found. Do not create a billable staging environment, attach a volume or change production settings without approval.
- This environment cannot resolve github.com for a local clone and has no installed Next.js documentation; a local runtime baseline cannot be captured here. Do not treat static inspection as a passing test.

## Public route inventory and design mapping
| Route | Existing implementation / preserve | Visual redesign |
|---|---|---|
| / | HeroVideo, LiveBug, NextUp, LowerThird, Crawl, TonightBoard, GamesBoard, WeekGuide, favorites, aerial image, PartyBand, JSON-LD | Exterior-first cinematic hero with actual existing video optionally used as a motion variant; stats strip, happy hour, photo-led experiences, party band, weekly cards, tonight/live scores, food favorites, visit |
| /menu | publicSections(getMenu()), AddToCart, price formatting, kitchen config | Food hero, sticky search/category navigation, sold-out states, editorial category photos |
| /drinks | publicSections(getDrinks()), formatDrinkPrice, weeklyShow, bar config | Drinks hero, existing categories and happy hour |
| /game-day | getGamesBoard, getSports, GamesBoard, metadata, FAQs | Sports hero and compact accessible league/status/game cards |
| /events | upcomingEvents, WeekGuide, event metadata, FAQ | Nightlife hero, seven-day cards, dated calendar and events |
| /happy-hour | facts(), featuredItems(), existing specials content | Warm amber promotional treatments inside teal system |
| /gallery | getPhotos().filter(inGallery), conditional notFound, ImageObject JSON-LD | Photo-led grid/lightbox; preserve owner-controlled visibility and only show categories with verified metadata |
| /about | facts(), Lineup, venue photos, JSON-LD | Editorial venue story and visit details |
| /contact | ContactForm, PartyForm, server actions, facts() | Contact and party inquiry, map/directions |
| /shop | MERCH, MERCH_SECTIONS, ShopGrid | Branded merchandise cards and existing ordering |
| /order | OrderClient and cart | Branded ordering flow without payment changes |
| /sports-bar-ormond-beach | facts(), location guide, FAQ and SEO | Consistent local search landing page, preserve canonical URL |

Private parties: there is no standalone route in the current tree; existing entry point is /contact#party. A dedicated /parties route can be added as a presentation page reusing the existing PartyForm and verified copy, without changing the contact pipeline; preserve the existing deep link and update sitemap as appropriate.

## Protected contracts
- Root layout: SiteDataProvider, CartProvider, PublicOnly, CartDrawer, MobileDock, SiteHeader, SiteFooter, PageBackdrop, AnnouncementBar, skip link and 60-second revalidation.
- Owner routes: /admin/login and panel overview, account, drinks, events, hours, menu, messages, photos, schedule, settings, specials, sports, staff, tonight and users.
- Keep lib/server/auth.ts, crypto.ts, secret.ts, store.ts, content.ts, photos.ts, notify.ts, app/admin/actions.ts and proxy.ts intact unless a separate audited necessity is identified.
- lib/server/content.ts: getSettings/getHours/getWeek/getBarConfig/getMenu/getDrinks/publicSections/getStaff/getSports/getPhotos/upcomingEvents/specialsOn/tonightOn/featuredItems; existing writes trigger revalidatePath('/', 'layout'). Do not import server-only modules into client components.
- facts() provides address, phone, verified social URLs, operating hours, happy-hour fields, closures and venue counts. Use these instead of copied reference-image text. Closure handling remains tied to bar-day rules (5 AM cutoff).
- lib/games.ts and app/api/games/route.ts supply sports data. Keep league filtering and live-refresh behavior; never synthesize results. Retain loading, errors and empty-state semantics.
- Contact and party forms reuse app/contact/actions.ts (throttling, honeypot, input validation, message store, notification). Test against isolated storage only; never send test messages to real staff.
- Preserve cart, order links and merchandise; SpotOn remains external. Advertising remains on hold.
- Keep all metadata, JSON-LD, robots, sitemap, existing links and route paths.
- Production storage is not verified; README describes local .data and Railway volume. Never point staging at production DATA_DIR.

## Asset inventory (tracked files)
- public/brand/seadrift-logo.png and seadrift-logo-on-dark.png
- public/seadrift-exterior.jpg
- public/hero.mp4 and hero-poster.jpg
- public/photos/aerial.jpg, bar.jpg, beach.jpg, main-room.jpg, pool.jpg, tacos.jpg
- Existing app social share art and icons
- Owner-managed photo uploads are runtime data, not included in this tracked asset inventory. The actual image pixels, dimensions, licenses and runtime uploads have not been verified here.
- No tracked dedicated food images for wings, sampler, gator bites or Swiss burger, nor dedicated karaoke/arcade/beer/food photography per the file names. Use verified assets when available, otherwise neutral category treatments or text, not misleading stock images. No generated venue/logo substitution.
- Existing MenuItemDoc does not have an image or dietary field. Do not invent these values or silently alter the owner data model. Inspect Photo schema/admin editor before adding gallery categories.

## Design foundation contract (Phase 2, not yet implemented)
- Palette: deep black #030B10, midnight ocean #061B24, deep teal #073B45, electric turquoise #00E5DF, white #F8FAFC, muted ocean #507782, amber #F4B65D. Use dark ink on bright turquoise for contrast.
- Retain Barlow, Oswald and Permanent Marker (existing next/font configuration) initially. Display headings heavy and italic, script for accent only, accessible body text. Match reference scale and photographic density.
- Use actual beach imagery plus CSS gradients for atmospheric ocean transitions; prefer local low-cost assets and CSS masks or original decorative shapes. No full-page mockup screenshot as a background.
- Scoped public tokens and styles: app/globals.css plus broadcast.module.css, pages.module.css, games.module.css and route CSS modules. Audit admin CSS reliance on root variables before changing any root token; do not change admin appearance accidentally.
- Reuse PageHero, SectionHead, GamesBoard, WeekGuide, TonightBoard, PartyBand and existing forms; add narrowly scoped presentation components only where necessary.
- Keep owner-selected PageBackdrop override working; avoid opaque layers that defeat it.
- Motion: CSS opacity/transform transitions first, reduced-motion, no content hidden until JS, no new library unless measured need. Existing HeroVideo has explicit play/pause and reduced-motion handling; preserve those controls.
- Desktop compact full-width sections, aligned editorial grids. Mobile independently composed, not scaled desktop; preserve cart and dock, no inaccessible hover-only controls.

## Phase 3 homepage reference reconciliation
Use the first approved mockup as homepage composition authority (real exterior, utility bar, hero, stats, amber happy-hour band, four photo cards, party strip, weekly lineup, sports, fan favorites, location). Use the second as typography/texture and inner-page authority. Keep both visual styles coherent. Include dynamic TonightBoard near the promotions and GamesBoard within the sports section. The second mockup uses a bar-interior hero; use the verified exterior as poster/primary composition and existing video as an optional motion treatment after asset review. Do not substitute mockup-generated logo.
- Hero: EAT. DRINK. GAME ON.; menu and events/visit CTA, verified address/phone and navigation.
- Stats use facts().SCREENS / POOL_TABLES / DARTBOARDS and dynamic hours; karaoke/live entertainment from the weekly schedule.
- Happy-hour deal, daily range and Sunday treatment use facts().HAPPY_HOUR, check closure and schedule status.
- Experience links: /game-day, /events, /menu and /drinks; pool and darts links to existing relevant events section. Do not remove existing nav links.
- Weekly cards use existing bar config, show all seven days with honest empty states; preserve actual today highlight and distinct all-day/night information.
- Existing homepage hardcodes address and operating hours in location section and hero/SEO copy; replace owner-editable visible text with current facts and audit static metadata for divergence.
- Favorites use featuredItems and actual prices/availability. Never portray unrelated food photos as specific dishes.

## QA / mandatory release gate
1. Clone clean branch in a network-enabled coding environment. npm ci on Node 22; read installed Next documentation before code. Record exact base commit. Review remaining nested instructions/source.
2. Use isolated DATA_DIR, no real customer notification credentials; test representative seeded content and existing media.
3. Baseline screenshots and Lighthouse measurements on all routes; gallery both empty and populated. Implement in small reviewable commits, compare reference hierarchy, typography and photography.
4. npm test; npm run lint; npx tsc --noEmit; npm run build. No results recorded yet.
5. Browser checks at 320, 375, 390, 430, 768, 1024, 1440 and 1920 px. Test keyboard focus, reduced motion, video controls, mobile nav, cart, ordering links, categories, gallery, forms and directions.
6. Verify owner saves update public hours, closures, menu visibility, sold-out, prices, specials, events, staff opt-in, uploads and league settings; verify auth and role boundaries, sports feed errors and empty states. Use test-only data.
7. Collect actual before/after screenshots, measured scores, discrepancies, diff and draft PR. Staging only if an isolated nonbillable environment is available or explicit charge approval obtained. Do not merge or deploy to production without explicit approval.
