# Leafmover merchant dashboard demo

A static, clickable build of the Leafmover merchant app (private repo `nathjoeetim/CELM`) for the case-study page,
published at `/leafmover/app/` from `public/leafmover/app/`.

**Built from CELM `fdbbb2dfa14cd4b21f996b9d2546edf89f17f92a`** (`origin/main`, Merge PR #26 team access, which includes the
design-system redesign).

## Rebuild

```sh
demos/leafmover/build.sh                      # the pinned commit above
CELM_REF=origin/main demos/leafmover/build.sh # another commit (fetch in ~/Documents/CELM first)
```

It needs a checkout at `~/Documents/CELM` (or `CELM_REPO=…`) with `node_modules` installed. The script builds from a
temporary detached git worktree, so the checkout and its branch stay as they are. It also empties
`public/leafmover/app/`, builds there with `base: '/leafmover/app/'` and no source maps, and fails if anything key-like
or a real backend hostname shows up in the output. The app's `.env` files are never read: `envDir` is the empty `env/`
folder here, and the only variables set are a fake API host (`https://api.leafmover-demo.invalid`) and a placeholder
Google client id.

## How it works

- `boot.js` runs before the app (the build adds an `import` of it at the top of `src/main.jsx`). It puts
  localStorage and sessionStorage in memory, installs the axios adapter and a fetch wrapper, and signs the visitor in
  as the Nigerian sample merchant (Ada's Studio). A reload starts the demo fresh. Two frames on one page don't share
  anything, and the portfolio's own storage is never touched.
- `mock/`: the sample backend running in the browser.
  - `mock-backend.js` is CELM's local `mock-server.js` with only four changes, listed at its top. The sample data is
    unchanged.
  - `shim.js` is a small Express look-alike its routes run on.
  - `index.js` is the axios adapter and fetch wrapper. No request reaches a network: anything for the API host or for
    `/api/…` is answered here, and any other axios call is refused.
  - `demo-routes.js` adds what the sample backend lacks:
    - sign-up and onboarding: the new name and shop are written into the sample shop for the country picked;
    - uploads, which show the visitor's own file through a `blob:` URL;
    - a member's product counts, which only cover the products they can open;
    - a canned assistant reply.
- `stubs/react-oauth-google.js`: "Sign in/up with Google" works with no Google script or popup.
- `vite.config.mjs` does the rest:
  - router `basename`;
  - `window.location = "/…"` stays under the base;
  - absolute public-file paths get the base, and only the fonts the CSS uses are copied;
  - a `noindex` tag is added;
  - the merchant assistant is hidden. Its floating button covers the access toggles at phone width. Set
    `HIDE_ASSISTANT = false` to show it with the canned reply.

## Links into the demo

- `/leafmover/app/`: the dashboard, signed in as the shop owner.
- `/leafmover/app/settings?tab=Team`: Settings → Team.
- `/leafmover/app/Template_Selection`: pick a website template. After you pick, the editor is at
  `/leafmover/app/webTemplate/TMP-Fr-1`. On phones the edit panel opens as a bottom sheet, at
  `/leafmover/app/webTemplate/TMP-Fr-1?edit=website`.
- Add `?as=<email>` to any link to start as someone else:
  - `?as=bisi@example.com` is a team member with 2 products and Customers, and no Finance (no money anywhere);
  - `?as=femi@example.com` is a member with Finance only;
  - `?as=uk@demo.com`, `us@…` and `de@…` open the UK, US or German sample shop.
- Inside the demo, any email and password sign in. An invited member's email signs in as that member, and any 6-digit
  code verifies a sign-up.

## Updating the sample backend

If CELM's `mock-server.js` changes, re-copy it and repeat the four edits listed at the top of `mock/mock-backend.js`.
