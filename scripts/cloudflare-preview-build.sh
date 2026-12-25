#!/usr/bin/env bash
# Install the adapter in this disposable build checkout only. Preserve the app lockfile.
set -euo pipefail
export SEADRIFT_PREVIEW_ONLY=1
export SEADRIFT_CLOUDFLARE_PREVIEW=1
export NEXT_TELEMETRY_DISABLED=1
export DATA_DIR="$(mktemp -d)"
trap 'rm -rf "$DATA_DIR"' EXIT
# The current adapter requires Next >=16.5.2 (December security release).
# Update the disposable Cloudflare checkout; do not force peer dependencies or
# mutate the committed Node application and its lockfile.
npm pkg set 'dependencies.next=16.5.2' 'dependencies.react=19.3.1' 'dependencies.react-dom=19.3.1' 'devDependencies.eslint-config-next=16.5.2' 'devDependencies.@opennextjs/cloudflare=1.21.2' 'devDependencies.wrangler=4.177.0'
npm install --package-lock-only --include=dev
npm ci --include=dev
npm ls next react react-dom @opennextjs/cloudflare wrangler --depth=0
npm test
npm run lint
# A public demonstration has no writable admin or uploads. Native sharp
# cannot run in Workers. Only this disposable checkout gets the disabled
# processor; the existing Node server retains its original implementation.
cat > lib/server/photos.ts <<'PREVIEW'
import "server-only";
export class PhotoError extends Error {}
export async function storePhoto(file: File): Promise<{ id: string; url: string; width: number; height: number }> {
  void file;
  throw new PhotoError("Photo uploads are disabled in the owner demonstration.");
}
export async function deletePhotoFile(url: string): Promise<void> {
  void url;
  throw new PhotoError("Photo deletion is disabled in the owner demonstration.");
}
PREVIEW
cat > open-next.config.ts <<'EOF'
import { defineCloudflareConfig } from "@opennextjs/cloudflare";
export default defineCloudflareConfig();
EOF
npx --no-install opennextjs-cloudflare build
