#!/usr/bin/env bash
# Rebuilds the Copicart storefront demo into public/copicart/store/ from the copicart source.
#
#   demos/copicart-store/build.sh
#
# COPICART_REPO  the copicart git checkout (default /Users/mac/Documents/copicart); only read, never changed
# COPICART_REF   the commit to build (default: the storefront redesign, PR #10)
#
# The commit is exported with `git archive` into a temp folder, so the checkout, its branch and its
# untracked files (.env files included) are never touched or read by the build.
set -euo pipefail

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SOURCE_REPO="${COPICART_REPO:-/Users/mac/Documents/copicart}"
REF="${COPICART_REF:-23ffde61274366ea5c2c301c760f897043dc6705}"
OUT="$HERE/../../public/copicart/store"

COMMIT="$(git -C "$SOURCE_REPO" rev-parse --verify "$REF^{commit}")"
WORK="$(mktemp -d "${TMPDIR:-/tmp}/copicart-store-demo.XXXXXX")"
trap 'rm -rf "$WORK"' EXIT

echo "Exporting copicart ${COMMIT:0:7} …"
git -C "$SOURCE_REPO" archive --format=tar "$COMMIT" | tar -x -C "$WORK"
find "$WORK" -name '.env*' -not -path '*/node_modules/*' -exec rm -f {} +
# Dependencies come from the checkout (read only)
ln -s "$SOURCE_REPO/node_modules" "$WORK/node_modules"

mkdir -p "$HERE/env" "$OUT"
find "$OUT" -mindepth 1 -delete

# A clean environment: the only VITE_ variable the build sees is the placeholder API address below.
# It never resolves (.invalid), and the in-browser mock answers every request before it could be sent.
cd "$WORK"
env -i PATH="$PATH" HOME="$HOME" TMPDIR="${TMPDIR:-/tmp}" NODE_ENV=production \
  COPICART_SRC="$WORK" \
  VITE_API_URL="https://copicart-demo.invalid/api/v1/storefront" \
  node "$SOURCE_REPO/node_modules/vite/bin/vite.js" build --config "$HERE/vite.config.mjs" --configLoader native

node "$HERE/postbuild.mjs" "$COMMIT"
