# Physical-device and Railway release acceptance

Use an isolated, authorized Railway preview (SEADRIFT_PREVIEW_ONLY=1 at build and runtime; no live messages, orders, credentials or real owner records). Record exact commit, URL, date, hardware, OS, browser, connection, screenshots and result. No device-lab result is implied by WebKit/Chromium emulation.

## On an actual iPhone in Safari and Android in Chrome
- Open home; confirm logo, readable headline, background poster, menu/directions CTA, no sideways page scrolling.
- Rotate to landscape and back. Verify menu drawer, close button, scroll, safe-area dock, tapping each navigation link.
- Food and drink search, category filters, stock filter, clear/reset and full menu; all visible items and prices remain correct.
- Sports search, status filter, game channels, swipe rail; no stale feed presented as confirmed live.
- Specials and entertainment dates, share and copy links; confirm correct route. Gallery open/next/close and orientation.
- Contact: call/directions links point to confirmed bar details; do not send real inquiries on demo. Reduced motion setting and video opt-in.
- Compare six approved references at equivalent widths; record deviations. Real logo and actual existing photographs are intentionally different from the fictional mockup assets. Owner must approve any new logo/food/event imagery. No sample prices or events copied.
- Verify no broken images, clipping, unreadable text, inaccessible controls or unapproved order action. Record failure evidence and repeat after corrections.

## Storage before any production change
Read-only Railway inventory checked: Hobby plan, one running main service, no variables or volumes. This does not establish absence of ephemeral data.
Follow docs/selected-quality-gates.md. Obtain authorized access to export current data and an explicit cost/maintenance approval. Do not create a volume or trigger a restart until the real export is verified.
Offline rehearsal: run backup-owner-data.mjs against the exported copy, then restore-owner-snapshot.mjs against that snapshot into a NEW private directory. Both verify hashes; neither accepts overwrite. Keep data out of chat, GitHub and public assets. Validate the restored copy with approved isolated access, compare document and upload counts, then follow the controlled mount and migration procedure. Verify persistence after restart and backup schedule before production launch.
