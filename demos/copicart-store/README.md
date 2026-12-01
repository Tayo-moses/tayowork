# Copicart storefront demo

A clickable copy of the Copicart storefront (the customer-facing shop) for the case study, built as static
files into `public/copicart/store/` and served at `/copicart/store/`. It runs entirely in the browser:

- **Catalogue:** a snapshot of the real live catalogue (products, product pages, related items, categories,
  banners, settings, brands, tags) in `snapshot/`. Product photos stay on Cloudinary.
- **API:** `overlay/mock-api.js` is an axios adapter installed before the storefront creates its API clients,
  so every request is answered in the page. Nothing reaches a real backend.
- **Writes stay local:** sign-in and sign-up accept any details; checkout creates an order in memory and goes
  straight to the shop's own order confirmation (the Paystack step is answered with a link back into the
  demo, so no payment page ever opens). Order tracking reads those local orders. Product requests get a
  local reference. The assistant (`overlay/assistant.js`) suggests snapshot products that match words in the
  message; no model is called.
- **Memory only:** localStorage and sessionStorage are replaced with in-memory versions, so a reload starts
  fresh and nothing touches the portfolio's storage.
- **Inside a frame:** the router runs under `/copicart/store`, public images are rewritten to that base,
  links to other sites open in a new tab, and WhatsApp and email links show a short note instead of
  opening a chat with the Copicart team.

## Source

Built from the copicart repo (`/Users/mac/Documents/copicart`), commit
`23ffde61274366ea5c2c301c760f897043dc6705` on `storefront-join-pages` (PR #10, the storefront redesign,
30 Nov 2026). The build exports that commit with `git archive` into a temp folder, so the checkout is only
read: no branch switch, no files written, and its `.env` files are never seen. Dependencies come from the
checkout's `node_modules`.

## Rebuild

```sh
demos/copicart-store/build.sh
```

It empties `public/copicart/store/`, builds with `vite.config.mjs` (which wraps the storefront's own
`vite.config.ts`), then runs `postbuild.mjs`: drops public files the shop never uses, and fails the build if
anything key-like or the real API host shows up in the output. The only VITE_ variable passed in is a
placeholder API address on `.invalid`, which can never resolve.

To build a different commit: `COPICART_REF=<commit> demos/copicart-store/build.sh`.

## Refresh the snapshot

```sh
node demos/copicart-store/fetch-snapshot.mjs && demos/copicart-store/build.sh
```

The script reads the API address from the live copicart.com bundle (or `COPICART_API`), sends GET requests
only, and rewrites `snapshot/`. Listings with no price or no photo are left out (listed in
`snapshot/meta.json`); set `KEEP_INCOMPLETE=1` to keep them. Banner view counts and visitor IPs are
stripped. The API address is never written into the snapshot.

## Files

| File | What it does |
| --- | --- |
| `build.sh` | One-command rebuild |
| `vite.config.mjs` | Base path, empty `env/`, router and API overlay, build-time patches |
| `postbuild.mjs` | Prunes unused public files, leak check, size |
| `fetch-snapshot.mjs` | Refreshes `snapshot/` from the live catalogue |
| `overlay/boot.js` | Runs first: memory storage, mock API, in-frame link handling |
| `overlay/mock-api.js` | The storefront API, answered in the browser |
| `overlay/assistant.js` | Simple local shopping assistant replies |
| `overlay/router.js` | react-router-dom with the `/copicart/store` basename |
| `overlay/memory-storage.js` | In-memory localStorage and sessionStorage |
