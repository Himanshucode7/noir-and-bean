# NOIR & BEAN — coffee house website

A complete, deployable website for a fictional luxury coffee house in Gurugram, built as a showcase for independent cafés and as a template that can be rebranded for a real one.

NOIR & BEAN is not a real business. The site says so in the footer and beside the menu and booking form, keeps itself out of search engines, and sends nothing anywhere. Its menu, prices, hours and practical details are illustrative.

## What is in it

**Two pages**, prerendered to static HTML and then brought to life in the browser:

- **`/`** — the café: cover, introduction, eight signature coffees, the six-step craft (a pinned scroll sequence on desktop), the kitchen, the menu, the story, the space, experiences, and a visit section with live opening status and a table request form.
- **`/menu`** — the full menu on one fast page for table QR codes. It loads no animation code, prints cleanly, and keeps its search and filters in the address, so a link such as `/menu?c=desserts&veg=1` opens exactly that view.

**Working features**

- **Menu.** 11 categories with prices, word-start search (accent- and case-insensitive, with other names such as "kaapi"), vegetarian, vegan and signature filters, Indian veg and non-veg marks, allergens, an empty state and a printable layout.
- **Opening hours.** Calculated in India Standard Time whatever the visitor's clock says: "Open today until 10 pm", "Opens tomorrow at 8 am".
- **Table requests.** Only real slots are offered: past times, closed hours and anything less than 45 minutes away are excluded. The form is validated, shows a clear confirmation, and links such as "Plan a birthday" fill in the occasion. It runs in one of three modes; see [Reservations](#reservations).
- **Photographs.** A lightbox with keyboard, swipe and focus handling. Every photograph slot shows a designed placeholder until its image exists.
- **Phones.** A contents dialog, and a shortcut bar (Menu, Visit, Reserve) that steps aside at the booking slip, in the footer and while typing.
- **Accessibility.** Keyboard and screen-reader support throughout, and full reduced-motion support: nothing moves or hides, and smooth scrolling is off.
- **No outside requests.** Fonts are self-hosted, and there is no map embed, analytics or cookies, so no consent banner is needed.

## Requirements

- Node.js 22.12 or newer (npm 10)
- Google Chrome, for the browser tests (they use the installed Chrome; no Playwright browser download is needed)

## Getting started

```powershell
npm install
npm run dev
```

Open <http://localhost:5173>. Add `?proof` to the address to label every empty photograph slot with the file it is waiting for.

| Command | What it does |
|---|---|
| `npm run dev` | Prepares images, then starts the development server on port 5173 |
| `npm run assets` | Turns master photographs into responsive AVIF and WebP files and reports empty slots (`-- --force` re-encodes everything) |
| `npm run brand` | Re-derives the logo, emblem, favicons and social card from the original logo and hero. Only needed if those originals change |
| `npm run build` | Images, type check, production build, server render and prerender into `dist/` |
| `npm run preview` | Serves `dist/` on <http://localhost:4173> |
| `npm run lint` | ESLint, including accessibility rules |
| `npm run typecheck` | TypeScript only |
| `npm test` | Unit tests and browser tests against the production build. Run `npm run build` first |
| `npm run check` | Lint, build and test in one go |

## Making it a real café's website

Everything that changes from one café to the next is in `src/content/`. Components never contain a café's name, hours or copy.

| File | Holds |
|---|---|
| `site.config.ts` | Name and wordmark, tagline, hours, time zone, address, contact, social links, delivery partners, reservation mode, practical details, SEO |
| `sections.ts` | Every section's copy: headlines, introductions, navigation labels, services, story, form wording and occasions |
| `menu.ts` | Categories and dishes: prices, diet, allergens, signature and seasonal flags, footnotes |
| `images.ts` | Photograph slots: file name, shape, alt text, focal point, optional or not |
| `theme.css` | Colour and font tokens |

For a real café, in `site.config.ts`:

1. **Remove the demonstration notice.** Set `demoNotice: null`.
2. **Add real details.**
   - `contact`: phone, WhatsApp and email.
   - `location`: `street`, `postalCode`, `mapsUrl` (the café's own Google Maps link) and `geo`.
   - `social`, and `delivery.partners`.
   - `facts`, with `lastVerified` set to the date they were checked with the café.

   Anything left `null` shows a short note instead of a link, so nothing points to an invented number.
3. **Set the address.** Set `seo.siteUrl` to the final address.
4. **Allow indexing.** Only when every detail is real, set `seo.indexable: true`. That removes `noindex` and adds `CafeOrCoffeeShop` structured data built from the config.
5. **Never add made-up reviews or ratings.** `social.reviews` is meant for a link to a real Google or Zomato profile.

Then replace the menu, copy and photographs, and run `npm run build`.

### Reservations

`reservation.mode` in `site.config.ts`:

| Mode | Behaviour |
|---|---|
| `demo` (default) | Validates and confirms on screen, and shows the message a guest would send. Nothing leaves the browser |
| `whatsapp` | The confirmation opens WhatsApp with the request written out. Needs `contact.whatsapp` |
| `external` | Sends guests to a booking service. Needs `reservation.externalUrl` |

Booking rules (largest table, days ahead, slot length, last seating, notice) are in the same block.

## Photographs

Photographs are named slots defined in `src/content/images.ts`.

1. Save a master at `assets-source/<folder>/<slot>.png` (JPG and WebP also work).
2. Run `npm run assets`. It writes resized AVIF and WebP files to `public/assets/<folder>/` and records them in `src/generated/asset-manifest.json`.

The photograph then replaces its placeholder, with no code changes. Each file name carries a hash of its master, so a replaced photograph always gets a fresh URL and can be cached forever.

[`ASSET_REQUIREMENTS.md`](ASSET_REQUIREMENTS.md) lists every slot with its shape, size and a ready-to-paste ChatGPT prompt, plus a shared house style that keeps the set consistent.

## Deploying

The build output in `dist/` is a plain static site. `dist/_headers` carries the security and cache headers, and `noindex` while the site is a demo. It is generated from the config, so the headers travel with the files to Netlify and Cloudflare Pages. Vercel ignores `_headers` and reads the same rules from [`vercel.json`](vercel.json).

### Netlify (recommended)

Netlify's free plan allows commercial sites, within its usage limits.

- **Drag and drop.**
  1. Run `npm run build`.
  2. Drag the `dist` folder onto <https://app.netlify.com/drop>.
  3. Rename the site under **Site configuration → Change site name** to `noir-and-bean-demo`, which gives `https://noir-and-bean-demo.netlify.app`.

  If that name is taken, set `seo.siteUrl` to the address you get and rebuild, because canonical and social-preview links use it.
- **From Git.** Import the repository in Netlify. Set the base directory to the folder holding this README (for example `noir-and-bean`). [`netlify.toml`](netlify.toml) supplies the build command (`npm run build`), the publish folder (`dist`), Node 22 and the `/menu` route.

### Cloudflare Pages

Cloudflare's free plan also allows commercial use.

- **Direct upload.** In Workers & Pages, create a Pages project, choose to upload assets, and upload `dist`.
- **From Git.** Use:
  - build command `npm run build`
  - build output directory `dist`
  - root directory: this folder
  - environment variable `NODE_VERSION=22`

Cloudflare serves `/menu` from `menu.html`, uses `404.html` for unknown addresses and honours `_headers`, so nothing else is needed.

### Vercel

- **From Git.** Import the repository. [`vercel.json`](vercel.json) supplies the framework (Vite), the build command, the output folder (`dist`), the `/menu` address and the headers. If the site sits in a subfolder of the repository, set **Root Directory** to that folder.
- Canonical and social-preview links use the project's production domain, which Vercel passes to the build, so `seo.siteUrl` needs no change there.
- `vercel.json` repeats the rules in `_headers`. If you change `seo.indexable` or add a photograph folder, update it too; `npm run test:unit` reports any mismatch.

GitHub Pages and Vercel's Hobby plan are best avoided for client work, because their terms restrict commercial use.

## Tests

`npm test` runs Playwright against the production build, using four projects:

- **unit** — opening hours and the India-time clock, booking slots, menu search, filters and shareable addresses, the booking rules, and the structured data.
- **desktop** (1440 × 900) and **mobile** (Pixel 7) — these cover:
  - the page loads with no console errors or failed requests, and the section headlines are present;
  - navigation, the contents dialog and the shortcut bar;
  - menu browsing, search, filters and the empty state;
  - `/menu` reading and writing its address;
  - the booking form's errors, confirmation and occasion links, and a check that nothing is sent;
  - no sideways overflow at 360, 390, 430, 768, 1024, 1440 and 1920 px;
  - an axe accessibility scan (WCAG 2.2 A and AA rules) of `/`, `/menu` and the 404 page.
- **reduced** — with reduced motion, everything is visible at once, without smooth scrolling or the pinned sequence.

The lightbox test skips itself until the interior photographs exist, because only real photographs open full screen.

## Project layout

```text
assets-source/      master photographs (not deployed); add new ones here
public/             favicons and the generated, optimised images in public/assets/
src/content/        everything café-specific (see above)
src/features/       one folder per section: cover, coffee, craft, kitchen, menu, story, space, …
src/components/     shared pieces: Plate (photograph or placeholder), Dialog, marks
src/motion/         GSAP and Lenis set-up; nothing runs under reduced motion
src/lib/            hours and time-zone maths, menu search, image lookup, structured data
src/app/            page entries, server render entry
build/site-head.ts  writes head tags and _headers from site.config.ts
scripts/            assets.mjs, derive-brand.mjs, prerender.mjs
tests/              unit/ and e2e/
```

## Notes

- **Motion.** GSAP (ScrollTrigger and SplitText) and Lenis load on the home page only. Smooth scrolling is used only with a mouse or trackpad.
- **Browsers.** Built for current Chrome, Edge, Safari and Firefox; the automated tests run in Chrome.
- **Photographs.** The photographs generated for the demo are illustrative. A real café's site should use the café's own photographs.
