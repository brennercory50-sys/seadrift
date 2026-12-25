# Cloudflare owner-preview deployment (not production)
Cloudflare is the requested host. Use a new **Workers Free** project named `seadrift-owner-preview`, not the owner's domain or an existing Worker. Existing Railway/main and owner data are not changed.

## Connect the repository
In https://dash.cloudflare.com/ select Workers & Pages → Create application → Import a repository. Authorize GitHub if required. Select `brennercory50-sys/seadrift`, branch `redesign/pixel-perfect`. Select Workers, not a static Next.js Pages export. Set build command to `bash scripts/cloudflare-preview-build.sh` and deploy command to `npx --no-install wrangler deploy`. Set Node version 22 for the build, root directory repository root, and check the plan is Free before deploying. Do not attach a custom domain, paid R2, D1 or image service.

## Validation
The branch's Cloudflare verification workflow builds with OpenNext, attempts a Wrangler dry-run and starts a local Workers preview. Wait for success before attempting the actual deployment. The regular Node application remains supported independently. A successful dry-run does not establish real Free-tier deployability. Next.js 16 proxy support is experimental in this adapter; SSR, live feed, routes, assets and preview guard must be tested.
The deploy must have preview mode enabled both at build and runtime. Do not add live admin credentials, notification settings or order URLs. The contact actions reject submissions; admin routes are blocked; checkout remains disabled. The original filesystem JSON store is not durable in Workers; this is an isolated demo using checked-in defaults. A future production migration requires separately approved durable storage, owner data recovery, backups, security checks and deployment consent.

The hosted URL can be confirmed only after Cloudflare reports a successful deployment. If free limits or compatibility fail, do not upgrade automatically. Keep the verified Node build as the fallback.
