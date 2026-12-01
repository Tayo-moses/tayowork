# Rivy mobile app demo

A clickable, phone-only front end of the Rivy app for the case-study page, published at `/rivy/app/` from
`public/rivy/app/` and shown in the phone frame on `/rivy`. It covers login and the asset financing loan
application. There is no product codebase behind it: it was built from the exported Figma frames in
`demos/rivy/figma/app/` (PNG for the look, JSON node trees for sizes, colours, spacing and copy).

## Rebuild

```sh
demos/rivy-app/build.sh
```

It installs `app/node_modules` if missing, type-checks, empties `public/rivy/app/` and builds there with
`base: '/rivy/app/'` and no source maps. Then it fails if any `.map` file exists and warns about any URL that isn't
a known library string. To preview the build the way Netlify serves it, run `node demos/serve.mjs 5195` and open
http://localhost:5195/rivy/app/. For local work, `cd demos/rivy-app/app && npx vite` serves
http://localhost:5213/rivy/app/ (a small dev middleware serves `/fonts/` from the portfolio's `public/fonts`).

## Routes (relative to `/rivy/app/`)

| Screen | Route |
| --- | --- |
| Splash (1.4 s, tap to skip) | `` |
| Overview carousel | `overview` |
| Welcome | `welcome` |
| Login, fingerprint | `login` |
| Login, phone number | `login/phone` |
| Home | `home` |
| Step 1 of 4: quote | `loan/quote` |
| Step 2 of 4: repayment plan | `loan/plan` |
| Step 3 of 4: bank statement (connect or upload) | `loan/bank-statement` |
| Step 3 of 4: upload a PDF | `loan/bank-statement/upload` |
| Step 4 of 4: confirm addresses | `loan/address` |
| Review ("Check and submit") | `loan/review` |
| Application submitted | `loan/submitted` |
| Application progress (submitted + bottom sheet) | `loan/progress` |

Every route deep-links. If a later step is opened directly, the missing earlier answers are filled with sample
values (₦1,200,000 cost, a sample quote and, from review on, a Mono-linked statement), so the case page can link
straight to any screen. The location sheet on Home only appears right after a login, not on a deep link.

## What's interactive

- **Onboarding:** splash, a swipeable three-slide carousel (drag, dots, arrow keys, Next, Skip), Welcome.
- **Login:** tapping the fingerprint plays a short scan and goes to Home. "Use Phone Number Instead" opens the phone
  login. Any input works there; the number lives only in that screen's state and is never stored or sent.
  "Send me verification code" signs straight in, with a toast saying no code is sent.
- **Home:** the "Use your location" sheet shows once after login. Allow, Don't allow and × all just close it; nothing
  calls `navigator.geolocation`. "Apply for a solar loan" and "Get Loans" open the loan flow. The eye icon hides and
  shows the balance. Everything else (messages, history, profile, Buy Solar, calculator, transactions, the Loans,
  Storefront and More tabs) shows a quiet "… isn't in this demo" toast.
- **Quote:** the naira amount is formatted as you type. "Tap to upload" runs a simulated upload of a sample file name
  (no file picker, nothing read), which can be cancelled, then removed. "Don't have a quote yet?" opens the "Buy from
  Rivy instead?" sheet; its Continue shows the toast (the storefront isn't in the demo), "I have a quote" closes it.
  The requirements list collapses. Continue needs a cost and a quote.
- **Repayment plan:** a slider and a stepper each for upfront (30–80 % in steps of 5) and months (3–12). The estimate
  updates live and collapses.
- **Bank statement:** "Connect with Mono" is preselected (the success path): it "connects" for 1.5 s and opens the
  "Bank connected" sheet. "Upload a PDF" goes to the upload screen, where a simulated upload shows the "Checking" card
  and, four seconds later, "Verified"; "See how to upload bank statement" expands. The error states are behind a
  dashed link under the options, "Demo: see what happens if Mono can't connect": the first attempt fails ("We couldn't
  get your statement"), Try Again fails again ("Still can't connect"), and "Try Mono again" then succeeds. "Upload a
  PDF (instead)" and "Skip for now" work from both error sheets.
- **Addresses:** Yes (same as home, with a flat map placeholder and Edit) or No (street, state and LGA pickers in a
  bottom sheet, landmark). Edit opens the same form prefilled with the profile address. When No is chosen, the home
  address stays editable below the form.
- **Review:** every Edit link goes back to its step, and that step's CTA and back arrow return to review. Submit
  waits for the consent box.
- **Submitted / progress:** "See all" and "See Application" open the progress sheet (`loan/progress`); "Got It" and ×
  close it; "Back to Home" returns home. Applying again from Home after a submission starts a fresh application.
- The help banner on the quote step scrolls like the frame's ticker; its phone number is display-only, as is the
  WhatsApp number on Welcome and phone login.

## How it works

- Vite 7, React 19, TypeScript, Tailwind 4 and react-router-dom 7, pinned to the same versions as
  `demos/energystack`. `BrowserRouter` with `basename="/rivy/app"`; Netlify and `demos/serve.mjs` send deep links to
  `index.html`.
- `app/src/state.tsx` holds the money maths and the application, in memory only (a reload starts fresh). No network
  calls apart from the fonts, no analytics, no storage.
- `app/src/ui.tsx`: screen scaffolding, buttons, step header, bottom sheet, toast and the line icons.
  `app/src/pages/Auth.tsx`, `Home.tsx`, `Loan.tsx`: the screens.
- Layout is for a 390 px wide viewport, 794 px tall (the host draws its own 50 px status bar above the iframe), so the
  frames' iOS status bar, Dynamic Island and home indicator are not drawn. Frame y-positions map to the screen at
  y − 60. Each screen is a fixed-height column with its own scrolling body, so bottom CTAs and sheets always sit inside
  the 794 px viewport, and sheets are portalled into the phone column. Every screen's top edge is a solid colour
  (the host samples pixel 195, 2), and screen transitions are transform-only so that pixel never fades.
- Fonts: Degular Display from the portfolio's own `/fonts/degular/*.otf` (absolute URLs in `@font-face`, so the build
  doesn't copy them; Vite warns that they "didn't resolve at build time", which is expected). The frames use Degular
  for all app text; SF Pro only appears in the status bar, so the body stack is just the
  `-apple-system, "SF Pro Text", Inter, system-ui` fallback.
- Assets: the exported Figma SVGs that were complete (logo, fingerprint, tiles, nav icons, statement and calculator
  illustrations, avatar) are in `app/src/assets`. The onboarding and Welcome illustrations were only exported as
  fragments, so `app/public/img/*.png` are crops of the 1x frame PNGs (a 2x export of those four nodes would sharpen
  them). Icons that weren't exported (Mono mark, PDF, trash, clock, warning, map, shield, pin, eye, receipt) are drawn
  inline in the same style.

## Money

The frames' figures are placeholders and don't add up, so one formula is used everywhere, labelled as an estimate
("Not an offer"):

```
upfront   = cost × upfront %
financed  = cost − upfront                        ("We'd finance")
interest  = financed × 3 % × months               ("Total Interest", flat)
total     = financed + interest                   ("Total Repayment", excludes the upfront payment)
monthly   = total ÷ months                        ("Monthly repayment")
```

The 3 % per month flat rate is a **sample for this demo only**, set once in `SAMPLE_FLAT_RATE_PER_MONTH`
(`app/src/state.tsx`). It is not Rivy's rate, and the estimate card says so ("Demo only: interest uses a sample flat
rate, not Rivy's"). Example: ₦1,500,000 at 45 % over 7 months → upfront ₦675,000, financed ₦825,000, interest
₦173,250, total ₦998,250, monthly ₦142,607.14.

## Assumptions and changes from the frames

- Copy is the design's. Obvious typos fixed: "Don't an account?" → "Don't have an account?"; "Buy Solar product at
  Best Prices" → "Buy solar products at best prices"; "Upload or connect for to get statement" → "Upload or connect to
  get your statement"; "STEP 3 of4" → "STEP 3 of 4"; "Receieved by 09:02. We will check it with 2 hours" → "Received
  at {time}. We'll check it within 2 hours."; "Tap Tap to upload…" → "Tap "Tap to upload"…"; "e.g 14 Adeyemi Stree"
  → "e.g. 14 Adeyemi Street"; "[Min] 30%" / "[Max] 80%" → "Min 30%" / "Max 80%"; "N25,000.00" → "₦25,000.00";
  "Whatsapp" → "WhatsApp"; sample file "Solar Vendor_ Quote.pdf" → "Solar Vendor Quote.pdf". Kept as designed but
  unclear: the landmark placeholder "e.g. beside gateway statement".
- Home is Home 03 (the same layout sits under the location sheet in Home 01). The fixed date shows today's date.
- Added where the frames had no control: a back arrow on phone login; a Continue on the upload screen once a file is
  in (with "Connect with Mono instead" as a text link under it); a selected state (green outline and check) for the
  statement options; a thumb on the sliders; the home address row when installing elsewhere.
- The submitted card says "Step 1 of 4 · Checking Details" (it matches the four "What happens next" steps) while the
  progress sheet has five stages with Checking Details second. Both kept as designed.
- Light Green is the frames' `#15dda9` (the brand sheet says `#13D9A9`).
- Not built: the Face ID login variant, Home variants 02 and 04, sign up, Mono's own widget, the storefront.
