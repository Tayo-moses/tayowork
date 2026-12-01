#!/usr/bin/env bash
# Rebuilds the Copicart Business demo into public/copicart/business/ from the vendor portal's source.
#
#   demos/copicart-business/build.sh            build the source checkout as it is (must have no uncommitted changes)
#   demos/copicart-business/build.sh <commit>   build that commit from a temporary worktree, removed afterwards
#
# SRC overrides where the vendor portal lives. Nothing in the source checkout is changed.
set -euo pipefail

DEMO="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PORTFOLIO="$(cd "$DEMO/../.." && pwd)"
OUT="$PORTFOLIO/public/copicart/business"
SRC="${SRC:-/Users/mac/Documents/copicart/.worktrees/vendor}"
COMMIT="${1:-}"

fail() { echo "build.sh: $*" >&2; exit 1; }

[ -f "$SRC/package.json" ] || fail "no vendor portal at $SRC (set SRC=...)"
[ -d "$SRC/node_modules" ] || fail "$SRC has no node_modules; run 'npm ci' there first"

WORK="$SRC"
TMP=""
cleanup() {
  if [ -n "$TMP" ]; then
    rm -f "$TMP/src/node_modules"   # the symlink only, never what it points to
    git -C "$SRC" worktree remove --force "$TMP/src" 2>/dev/null || true
    rm -rf "$TMP"
  fi
}
trap cleanup EXIT

if [ -n "$COMMIT" ]; then
  TMP="$(mktemp -d "${TMPDIR:-/tmp}/copicart-business-demo.XXXXXX")"
  git -C "$SRC" worktree add --quiet --detach "$TMP/src" "$COMMIT"
  ln -s "$SRC/node_modules" "$TMP/src/node_modules"
  WORK="$TMP/src"
  BRANCH="(detached)"
elif [ -n "$(git -C "$SRC" status --porcelain --untracked-files=no)" ] && [ "${ALLOW_DIRTY:-}" != 1 ]; then
  fail "$SRC has uncommitted changes; commit them, pass a commit to build, or set ALLOW_DIRTY=1"
else
  BRANCH="$(git -C "$SRC" rev-parse --abbrev-ref HEAD)"
fi

SHA="$(git -C "$WORK" rev-parse --short HEAD)"
echo "Building Copicart Business demo from $BRANCH @ $SHA"

# Empty the output folder first
case "$OUT" in */public/copicart/business) ;; *) fail "unexpected output folder $OUT" ;; esac
rm -rf "${OUT:?}"
mkdir -p "$OUT"

# envDir is this empty folder; make sure nobody dropped an env file into it
mkdir -p "$DEMO/env"
if find "$DEMO/env" -type f ! -name .gitkeep | grep -q .; then fail "$DEMO/env must stay empty"; fi

# A clean environment: no VITE_ variables from the shell reach the build (the demo needs none)
(cd "$WORK" && env -i PATH="$PATH" HOME="$HOME" NODE_ENV=production \
  COPICART_VENDOR_SRC="$WORK" DEMO_OUT_DIR="$OUT" \
  "$WORK/node_modules/.bin/vite" build --config "$DEMO/vite.config.mjs" --configLoader native)

# ---- Checks: nothing secret, no source maps, no hosts beyond public CDNs ----
if find "$OUT" -name '*.map' | grep -q .; then fail "source maps in the output"; fi

SECRETS='pk_live|sk_live|pk_test|sk_test|rk_live|whsec_|AIza[0-9A-Za-z_-]{10,}|Bearer|xox[abprs]-|ghp_[A-Za-z0-9]{10,}|github_pat_|-----BEGIN|eyJhbGciOi|VITE_API_URL|localhost:[0-9]|127\.0\.0\.1|/api/v1'
if grep -rEIoh ".{0,40}($SECRETS).{0,40}" "$OUT"; then fail "key-like or backend strings in the output (above)"; fi

ALLOWED_HOSTS='^https?://(localhost|res\.cloudinary\.com|fonts\.googleapis\.com|fonts\.gstatic\.com|wa\.me|react\.dev|reactrouter\.com|www\.w3\.org|lucide\.dev|tailwindcss\.com|github\.com)$'
UNEXPECTED="$(grep -rhoEI 'https?://[A-Za-z0-9.-]+' "$OUT" | sort -u | grep -Ev "$ALLOWED_HOSTS" || true)"
[ -z "$UNEXPECTED" ] || fail "unexpected hosts in the output: $UNEXPECTED"

# Record what this build came from in the README
SHA="$SHA" BRANCH="$BRANCH" DAY="$(date +%Y-%m-%d)" \
  perl -pi -e 's/^\*\*Last build:\*\*.*$/**Last build:** `$ENV{SHA}` ($ENV{BRANCH}), $ENV{DAY}/' "$DEMO/README.md"

echo "Done: $OUT ($(du -sh "$OUT" | cut -f1)), built from $SHA"
