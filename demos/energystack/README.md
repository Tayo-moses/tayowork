# Energystack storefront demo

A clickable front end of Energystack (Rivy's solar storefront) for the case-study page, published at
`/energystack/app/` from `public/energystack/app/`. There is no product codebase behind it: it was built from the
Figma file (`xcKt1L3xRK6HmPgUo2NNe9`, section "Energystack Web Experience"), frame by frame.

## Rebuild

```sh
demos/energystack/build.sh
```

It installs `app/node_modules` if missing, type-checks, empties `public/energystack/app/` and builds there with
`base: '/energystack/app/'` and no source maps, then fails on source maps and warns about any URL other than the font
CDNs. For local work: `cd demos/energystack/app && npx vite` (http://localhost:5212/energystack/app/).

## What is in it

Only three features, as asked:

| Feature | Routes (relative to `/energystack/app/`) |
| --- | --- |
| Browsing | `` (home), `solar-bundles`, `categories`, search overlay (header search icon), desktop nav menus, phone menu |
| Pay monthly | `product/4kva-hybrid-solar-bundle` (monthly payment panel, pay in full, phone bottom bar + payment options sheet) |
| Financing application | `apply/delivery` → `apply/plan` → `apply/verification` → `apply/review` → `apply/submitted` |

Everything else (cart, wishlist, sign in, callbacks, expert help, support pages, other categories, electric vehicles,
the other bundles' pages) shows a quiet "… isn't in this demo" toast.

## How it works

- `app/src/data.ts`: products, bundles, categories, banks and states, taken from the frames. `app/src/state.tsx`:
  the plan maths and the application, kept in memory (a reload starts fresh, nothing is sent anywhere).
- Money: upfront = % of the bundle price (10–80%, steps of 5), months 3–18, monthly = (price − upfront) / months,
  shown as an estimate before interest. The order summary adds delivery (₦7,000) and installation (₦45,000).
- Verification is simulated. The BVN field is a read-only sample, Mono "connects" after a short wait, the PDF upload
  attaches a sample file name without reading any file, and Express statement uses sample ticket/password values.
- Images were exported from Figma and converted to WebP (`app/public/img`); icons are the Figma SVGs
  (`app/src/assets/icons`).
- Fonts: Inter (Google Fonts; "Inter Display" is Inter at optical size 32). Degular Display is commercial, so
  Satoshi (Fontshare, free licence) stands in for it, with weights stepped up and tracking tightened. Both load from
  their CDNs; no font files are in the repo. The family is the `--font-display` token in `app/src/index.css`.
