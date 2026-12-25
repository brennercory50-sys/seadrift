#!/usr/bin/env bash
# Install the adapter in this disposable build checkout only. Preserve the app lockfile.
set -euo pipefail
export SEADRIFT_PREVIEW_ONLY=1
export SEADRIFT_CLOUDFLARE_PREVIEW=1
export NEXT_TELEMETRY_DISABLED=1
export DATA_DIR="$(mktemp -d)"
trap 'rm -rf "$DATA_DIR"' EXIT
npm ci --include=dev
npm install --no-save --package-lock=false --include=dev @opennextjs/cloudflare@1.21.2 wrangler@4.177.0
cat > open-next.config.ts <<'EOF'
import { defineCloudflareConfig } from "@opennextjs/cloudflare";
export default defineCloudflareConfig();
EOF
npx --no-install opennextjs-cloudflare build
