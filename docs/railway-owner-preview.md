# Railway is the selected host
SeaDrift stays on its existing Railway project (59171fcf-472d-45eb-8b5f-ee962f94cbd9). Production stays on main until separately authorized. Preserve Node.js, the JSON content store, photos, sports feed and admin routes. No Cloudflare migration; its exploratory verification is manual only. No new hosting purchases.

## Before deployment
- Railway previously rejected deployment because the trial expired. Check current entitlement before creating resources; do not purchase without explicit approval.
- Existing service has no persistent volume. Confirm whether owner records exist, arrange a verified backup/export before any production replacement, and approve storage cost separately. Mount persistent storage and set DATA_DIR only after an agreed plan to preserve existing records.
- Run the standard branch CI and review actual desktop/mobile screenshots. On a separately authorized staging service, use SEADRIFT_PREVIEW_ONLY=1 at build and runtime, no real credentials or notifications, and an isolated data directory. The local launcher uses this same safety mode.
- Verify deployed commit, public routes, health, preview restrictions, and rollback. No live inquiries, orders, or hiring during demo. No owner agreement yet.
