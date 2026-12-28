---
name: seadrift-3d-quality
description: Validate mobile 3D performance, accessibility, fallback, and regression safety for SeaDrift.
---
# SeaDrift 3D performance and quality
Activate before accepting a 3D design or implementation; use with quality-release when available.
## Procedure
1. Compare baseline and candidate on equivalent throttled mobile and desktop conditions; record device/browser/network, run counts, asset transfer and trace. Targets (not measured results): LCP <=2.5s, INP <=200ms, CLS <=0.1 at field p75 where available; lab measurements are not field INP. Aim for <=500 KB initial incremental 3D transfer, defer heavier optional assets; sustained >=30 fps during interaction on representative midrange phone. Treat targets as proposed budgets, adapt only with recorded rationale.
2. Test iPhone Safari, Android Chrome, desktop Chrome/Safari, portrait/landscape, touch scroll and keyboard; do not claim physical device tests from emulation. Check reduced-motion, unsupported WebGL, failed asset, context loss, slow network and hidden-tab/unmount cleanup.
3. Keep menu, events, sports, specials, directions and primary CTA usable before scene load and without 3D. Verify contrast, focus, semantic HTML and no layout shifts. Confirm no admin or data changes; run existing tests, lint and production build.
4. Log pass/fail/blocked per check, screenshots/traces where available, asset sizes, actual measured results and regression comparison. If failures, reduce quality or disable feature by default. Document rollback and isolate branch.
## Acceptance
No production deployment or merge; no paid tooling. Owner-demo readiness requires working fallback, no known core-feature regressions, recorded build and mobile QA evidence. Any absent evidence stays unverified.
## Reference
- https://developers.google.com/search/docs/appearance/core-web-vitals
