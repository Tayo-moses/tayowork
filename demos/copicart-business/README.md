# Copicart Business demo

A static, clickable copy of Copicart Business (the vendor portal where shops manage orders, products and payouts), served from `/copicart/business/` and embedded on the case-study page.

**Last build:** `0f1bd2c` (vendor-delivery-sync), 2026-12-01

Source: the vendor portal at `/Users/mac/Documents/copicart/.worktrees/vendor` (branch `vendor-delivery-sync`, PR #11).

## Rebuild

```sh
demos/copicart-business/build.sh            # the source checkout as it is
demos/copicart-business/build.sh 0f1bd2c    # a specific commit, from a temporary worktree
```

It empties `public/copicart/business/`, builds with the portal's own Vite and plugins, checks the output and updates the "Last build" line above. Nothing in the source repo is changed.

## What the build changes (at bundle time only)

- **Sample data only.** The live API module is replaced by the sample store, `NO_API` is forced on and the portal can't switch to live mode. No env files are read (`env/` is empty) and no `VITE_` variables are passed. Nothing a visitor does reaches a backend.
- **Memory, not localStorage.** Each load starts with a fresh sample store; a reload starts over.
- **Lives under `/copicart/business/`.** Vite `base`, the router basename and absolute public paths like `/favicon.svg`.
- **Starts signed in.** `boot.ts` opens the demo store before the app mounts (except on the sign-in, apply and password pages), so any deep link works, e.g. `/copicart/business/orders`. Each load starts with two new orders waiting and a third arriving about 25 seconds later. Visitors can still sign out and try sign-in ("Explore the demo store") and the apply flow.
- **Links stay inside the demo.** Other sites open in a new tab. Phone numbers and WhatsApp links (sample Pilots, Copicart support) show a short "switched off in this demo" note instead.

Every change checks that the code it expects is still there, so if the portal changes the build stops instead of shipping a demo that might talk to a real backend. After building, `build.sh` fails on source maps, key-like strings and any host that isn't a public CDN.

Files: `build.sh`, `vite.config.mjs` (the overlay plugin), `boot.ts`, `memory-storage.ts`, `env/` (kept empty).
