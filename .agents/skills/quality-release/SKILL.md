---
name: quality-release
description: Quality & Release for SeaDrift × NXT Level Builds.
---
# Quality & Release

## Activation
Audit, testing, release, regression. Earliest implementation gate: G0. Research or proposal at G0 only where gated later.

## Procedure
Read AGENTS.md and REGISTRY.json. Apply the project boundaries; no skill grants authority. Verify exact commit and build evidence; test lint/unit/build, Chromium/WebKit, mobile and desktop, accessibility, cart, security boundaries, performance and fallback; distinguish lab LCP from field metrics; target LCP <=2.5s, CLS <=0.1; check actual Railway state, public HTTP and physical device separately; no unapproved production changes.

## Acceptance
Pass/fail/blocked matrix with evidence and exact SHA, rollback, unresolved defects; never equate CI with live. Distinguish proposed, built, tested and live; disclose missing evidence and cost.
