#!/usr/bin/env bash
# Use the same Flutter release for the local server and Vercel.
set -euo pipefail
cd "$(dirname "$0")/app"
flutter build web --release --no-web-resources-cdn --no-wasm-dry-run
node ../server/scripts/version-web.mjs build/web
for dest in ../server/public ../public; do
  mkdir -p "$dest"
  rsync -a --delete --delete-excluded --exclude='.last_build_id' --exclude='*.symbols' --exclude='*.map' \
    --exclude='/canvaskit/skwasm*' --exclude='/canvaskit/wimp*' \
    --exclude='/canvaskit/webparagraph' --exclude='/canvaskit/experimental_webparagraph' \
    build/web/ "$dest/"
done
echo "Done: server/public and public"
