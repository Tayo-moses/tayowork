#!/usr/bin/env bash
# Rebuilds the Leafmover merchant dashboard demo into public/leafmover/app/ from the CELM repo.
# Builds from a temporary detached git worktree (the CELM checkout and its branch are left alone), then removes it.
#
#   demos/leafmover/build.sh                 # the pinned commit below
#   CELM_REF=origin/main demos/leafmover/build.sh
#   CELM_REPO=/elsewhere/CELM demos/leafmover/build.sh
set -euo pipefail

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PORTFOLIO="$(cd "$HERE/../.." && pwd)"
CELM_REPO="${CELM_REPO:-$HOME/Documents/CELM}"
CELM_REF="${CELM_REF:-fdbbb2dfa14cd4b21f996b9d2546edf89f17f92a}" # origin/main: design-system redesign + team access
OUT="$PORTFOLIO/public/leafmover/app"

[ -d "$CELM_REPO/node_modules" ] || { echo "No node_modules in $CELM_REPO (run npm install there first)." >&2; exit 1; }
COMMIT="$(git -C "$CELM_REPO" rev-parse --verify "$CELM_REF^{commit}")"

TMP="$(mktemp -d "${TMPDIR:-/tmp}/leafmover-demo.XXXXXX")"
WT="$TMP/celm"
cleanup() {
  git -C "$CELM_REPO" worktree remove --force "$WT" >/dev/null 2>&1 || true
  rm -rf "$TMP"
  git -C "$CELM_REPO" worktree prune
}
trap cleanup EXIT

echo "Building the Leafmover demo from CELM ${COMMIT:0:7}"
git -C "$CELM_REPO" worktree add --detach --quiet "$WT" "$COMMIT"
ln -s "$CELM_REPO/node_modules" "$WT/node_modules"
# The app's .env files are git-ignored so a fresh worktree has none, and envDir points at an empty folder anyway.
rm -f "$WT"/.env "$WT"/.env.*

rm -rf "$OUT"
mkdir -p "$OUT"
(cd "$WT" && DEMO_SRC="$WT" ./node_modules/.bin/vite build --configLoader native --config "$HERE/vite.config.mjs" --logLevel warn)

# Nothing key-like or pointing at a real backend may ship: the portfolio repo is public.
PATTERN='FLWPUBK|FLWSECK|pk_live|sk_live|pk_test|sk_test|AIza[0-9A-Za-z_-]{20,}|OPENAI|sk-[A-Za-z0-9_-]{20,}|sk-proj|re_[A-Za-z0-9]{20,}|Bearer [A-Za-z0-9._-]{20,}|-----BEGIN|leafmover-backend|vercel\.app|onrender\.com|herokuapp\.com|railway\.app|api\.leafmover\.com|localhost:400[0-9]|MJ_APIKEY|mailjet\.com|api\.resend\.com'
if grep -rEIl "$PATTERN" "$OUT" >/dev/null; then
  echo "Possible secret or real backend in the build:" >&2
  grep -rEIo "$PATTERN" "$OUT" | sort | uniq -c >&2
  rm -rf "$OUT"
  exit 1
fi
if find "$OUT" -name '*.map' | grep -q .; then echo "Source maps found in the build." >&2; rm -rf "$OUT"; exit 1; fi

echo "Done: $OUT ($(du -sh "$OUT" | cut -f1)), built from ${COMMIT:0:7}"
