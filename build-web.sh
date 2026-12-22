#!/usr/bin/env bash
# Rebuilds the Flutter app and places it where the Node server serves it from.
set -euo pipefail
cd "$(dirname "$0")/app"
flutter build web --release --no-web-resources-cdn --no-wasm-dry-run
rm -rf ../server/public && cp -r build/web ../server/public
cd ../server/public
# renderers this build does not use, and debug symbols
rm -rf canvaskit/skwasm* canvaskit/wimp* canvaskit/webparagraph canvaskit/experimental_webparagraph .last_build_id
find . \( -name '*.symbols' -o -name '*.map' \) -delete
echo "Done: server/public"
