# Selected quality gates — Dec 25, 2026

Baseline e79ef37 / CI 51838986370: 10 tests, 32 Chromium captures, two isolated admin checks. Original six mockups re-inspected; maintain authentic existing logo and photos, do not copy sample prices, invented events or a fictional venue. Refine headline proportions, chrome script and drinks hero. Full fidelity score unassigned. The approved reference logo is different from the actual repository logo; changing it requires owner consent. Need authorized food/event photography to match image density.

Mobile: add WebKit portrait/landscape emulation to existing Chromium checks. Physical iPhone and Android verification is separate.
Performance: record three cold local samples for homepage/menu/sports under specified synthetic profile. Reduced-motion prevents video loading; external browser requests blocked. Not field LCP/INP/CLS or a before/after speed claim. 
SEO/accessibility: owner-driven restaurant facts for menu schema, exact stock status, no misleading fixed prices for variable-priced dishes, event anchors, preview indexing protection and basic semantic report; review keyboard/contrast and missing names manually. No public Search Console submission.

Railway: project 59171fcf-472d-45eb-8b5f-ee962f94cbd9, production still on main. Latest billing read reports Hobby (supersedes previous trial finding). Existing service has no attached volume. Do NOT redeploy before backup and owner approval; no new charges authorized. Storage status now checks path against mount instead of accepting arbitrary DATA_DIR in Railway. Snapshot utility verified only against fixtures by CI, never copied real owner data.

## Safe storage migration sequence
1. Confirm owner approval, plan/storage cost, authorized maintenance window and current data location from the running service, without exposing record contents or credentials. Check actual document/photo counts, whether writes exist, and stop writes for a consistent snapshot.
2. Export the existing active data directory to a protected offline location using approved access. Run scripts/backup-owner-data.mjs with the offline source and a new private destination, verify manifest and JSON validity. Snapshot may contain password hashes/messages; never attach it to GitHub, public assets or chat. Incomplete backup has no manifest. No live export or restore attempted.
3. Obtain approval for volume provisioning; attach only after export. Use a mount (e.g. /data) and a DATA_DIR under it, copy verified records into the new location before serving them. Verify hashes/counts against the export. Do not overwrite existing records or reset owner login. Test a private staging instance, with separate demo data and no real customer traffic.
4. After explicit release authorization, verify volume, single replica, persistence after controlled restart, rollback and private backup schedule. Mounting storage can restart the existing service; coordinate downtime and do not treat a successful build as approval to deploy.

No paid purchase, deployment, owner commitment or live data mutation in this pass. Original project registry unavailable in earlier searches; applied existing repository 3D quality guidance. Installed Next docs unavailable via connector; no framework migration.
