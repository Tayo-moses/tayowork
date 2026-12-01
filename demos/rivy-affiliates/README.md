# Rivy affiliates page demo

A responsive front end of the Rivy website's affiliates page ("Earn by connecting people to clean energy?") for the
`/rivy` case study, published at `/rivy/affiliates/` from `public/rivy/affiliates/`. There is no product codebase
behind it: it was built from the exported Figma frames in `demos/rivy/figma/website/` (desktop 1512px, phone 440px).

## Rebuild

```sh
demos/rivy-affiliates/build.sh
```

It installs `app/node_modules` if missing, type-checks, empties `public/rivy/affiliates/` and builds there with
`base: '/rivy/affiliates/'` and no source maps, then fails on source maps and warns about any URL other than the
Google Fonts hosts. For local work: `cd demos/rivy-affiliates/app && npx vite` (http://localhost:5214/rivy/affiliates/),
or build and run `node demos/serve.mjs 5195` to serve `public/` the way Netlify does.

## Sections and links

One page, in the design's order. These ids work as `?section=<id>` on load and on `popstate` (the case page does
`history.pushState` and then fires `popstate`); without a section, `popstate` goes back to the top.

| id | Section |
| --- | --- |
| `how-it-works` | Mission line, "Start earning today", the three steps |
| `earning` | Everything you need to start earning (earnings chart, resources, payouts) |
| `ecosystem` | Rivy's entire ecosystem (Solar Finance, EV Finance, Energystack) |
| `reach` | Rivy's reach gives you confidence to sell (stepped stat cards) |
| `join` | Join Rivy's growing network (photo stack, Join the network card) |
| `questions` | Questions people ask before joining (FAQ) |

`team` (Join our team) and `contact` (address and support card) exist too but aren't part of the case page's list.
The phone layout puts the FAQ before Join the network, as the phone frames do.

## What's interactive

- Header: Products opens Solar Finance / EV Finance / Energystack, which scroll to the ecosystem cards. Company
  opens About us, Careers, Testimonials, Blog (each shows a quiet "… isn't in this demo" toast) and FAQ (scrolls to
  the questions). Contact us scrolls to the footer's address card. Login and Open an account show the toast. On the
  phone, the menu button opens the same items as an overlay.
- "Become a Rivy affiliate" (hero and How it works) scrolls to the Join the network card, focuses the slider and
  nudges its knob. It doesn't sign anyone up.
- "Swipe to join" is a real slider: drag the knob with a mouse, pen or finger (the page still scrolls vertically
  around it), or focus it and use the arrow keys, Home, End or Enter. Reaching the end shows "Demo only" and a toast
  ("Sign-up isn't part of this demo, so nothing was sent"), then it slides back.
- The FAQ is an accordion (one open at a time).
- Footer links, store buttons, social buttons, Join our team and the policy links show the toast.

## Motion

Light, and all of it off under `prefers-reduced-motion`: the motion guide's "Glint" (a soft sweep of light) on photo
hover, the earnings line drawing in when the chart comes into view, the stat numbers counting up once, the folder
sheets lifting on hover. No scroll-jacking.

## FAQ answers

The design shows the questions only, and they read like customer questions. Rivy's live site (rivy.co, its `/faq/`
page, the Solar Finance product page, `/affiliates`, and energystack.rivy.co) doesn't answer these five, so nothing
about Rivy's terms is invented: each question opens to a short line saying the answer isn't in this demo.

## Notes on the build

- `app/src/paths.ts` is generated from the Figma SVGs (logo, social icons, people icon, folder) so the paths stay as
  drawn. The ecosystem EV and wind-turbine art, the stat-card art and the faint How it works pattern are the exported
  SVGs (`app/src/assets`). The Solar Finance conveyor wasn't in the export, so `Conveyor` in `app/src/art.tsx` redraws
  it from the 1x frame. The earnings line is drawn from points read off the frames.
- Photos were exported at 2x and converted to WebP (`app/public/img`).
- Fonts: Degular Display comes from the portfolio's own `public/fonts/degular/`, referenced by absolute URL from
  `app/public/fonts.css` so the build never copies it (the dev server serves it from there too). Inter, with "Inter
  Display" as Inter at optical size 32, loads from Google Fonts. No other network calls, no forms, no analytics.
- Sizing: below 1024px the page follows the 440px phone frames. From 1024px it follows the 1512px frames, with the
  1272px content column scaled to fit (`--u` in `app/src/index.css` is one design pixel), so the 1200px case-study
  frame shows the same layout at 1104/1272. Small text has a floor so it stays readable.

## Copy fixes against the design

- "N35B" → "₦35B"; "Co2 Emission Saved" → "CO₂ emissions saved" (the figure, 2,900+, is kept as written).
- "Terms of Policy" → "Terms of Use"; "Clear Energy Appliances" → "Clean Energy Appliances"; "Blogs" → "Blog".
- "Chioma — Solar Finance , Asaba" → "Chioma — Solar Finance, Asaba"; "Rivy's" with a curly apostrophe throughout.
- The phone FAQ repeats "Do I own the system, or is this a lease?" and drops "Is there any cost beyond the monthly
  installment?"; both layouts use the desktop's five questions.
