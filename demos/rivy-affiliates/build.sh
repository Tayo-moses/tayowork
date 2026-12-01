#!/usr/bin/env bash
# Rebuilds the Rivy affiliates page demo into public/rivy/affiliates/ from demos/rivy-affiliates/app/.
# The app is a small Vite + React front end built from the Figma design; it has no backend.
set -euo pipefail

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
APP="$HERE/app"
PORTFOLIO="$(cd "$HERE/../.." && pwd)"
OUT="$PORTFOLIO/public/rivy/affiliates"

cd "$APP"
[ -d node_modules ] || npm ci --no-audit --no-fund
./node_modules/.bin/tsc --noEmit
# vite empties $OUT first (emptyOutDir), builds with base /rivy/affiliates/ and no source maps
./node_modules/.bin/vite build --logLevel warn

if find "$OUT" -name '*.map' | grep -q .; then echo "Source maps found in the build." >&2; rm -rf "$OUT"; exit 1; fi
# Nothing may point at a real backend: the only hosts allowed are the font CDNs (in index.html)
ALLOWED="www\.w3\.org|react\.dev|fonts\.(googleapis|gstatic)\.com|^http://localhost$"
if grep -rEIoh "https?://[a-zA-Z0-9.-]+" "$OUT" | grep -vE "$ALLOWED" | grep -q .; then
  echo "Unexpected URLs in the build:" >&2
  grep -rEIoh "https?://[a-zA-Z0-9.-]+" "$OUT" | grep -vE "$ALLOWED" | sort | uniq -c >&2
fi
echo "Done: $OUT ($(du -sh "$OUT" | cut -f1))"
