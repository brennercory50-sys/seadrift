# Railway public owner demonstration release gate

Owner partnership remains proposed. The user authorized publishing the website, not new hosting charges, irreversible loss of existing records, customer intake, or an official launch on the owner's domain.

Use a separate isolated Railway preview, with SEADRIFT_PREVIEW_ONLY=1 set at both build and runtime, empty temporary data, no administrator credentials, no notification secrets and no production volume attached. Keep main and its existing service untouched until actual records can be backed up and owner approval obtained. No public merchant order, reservation, hiring or payment capabilities are enabled. Direct paths /shop, /order, /careers-demo.html and /admin are blocked; contact forms hidden and server-side write action remains guarded. Search indexing disabled. Footer identifies the demonstration, not a signed advertising placement.

Verify CI including the separate read-only demo test, then confirm the published preview URL and exact commit. Obtain explicit approval for any additional metered Railway resources before creating them. No production source-branch switch, volume attachment, restart or redeploy before verifying an actual backup. See docs/selected-quality-gates.md and docs/physical-device-release-check.md.
