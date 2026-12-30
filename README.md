# AgadirToursHub

Website for AgadirToursHub: airport transfers, excursions and activities in Agadir
and southern Morocco, in English, French, Spanish and Arabic. One Next.js app holds the public site, the booking requests,
the contact form and a single-admin dashboard at `/admin`. Data lives in MySQL
(Hostinger). There is no online payment: the admin confirms each request.

**Stack:** Next.js 16 (App Router, Cache Components; built with Webpack, Hostinger cannot load Turbopack) · React 19 · TypeScript ·
Tailwind CSS v4 · MySQL (`mysql2`) · `zod` · `sharp` · `nodemailer` · lucide-react.

**Deploying:** see [docs/DEPLOIEMENT-HOSTINGER.md](docs/DEPLOIEMENT-HOSTINGER.md)
(Hostinger Business/Cloud Node.js app, French).

## Getting started

```bash
npm install
cp .env.example .env.local   # fill the database part for the admin
npm run dev                  # http://localhost:3000
```

| Script | Purpose |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build / serve |
| `npm run lint` | ESLint |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run check-translations [-- http://localhost:3000]` | List the catalogue texts without a translation; with an address, also checks what is in the database |
| `npm run index-now [-- --dry-run]` | After a deployment: tell Bing and the other IndexNow engines which pages changed (Google: see docs/REFERENCEMENT.md) |
| `npm run create-admin -- you@example.com [--sql]` | Create the admin account (or reset its password) |
| `npm run images` | Rebuild logo files, icons, OG image and optimised photos from `assets-src/` |

Before going live, work through [docs/LAUNCH-CHECKLIST.md](docs/LAUNCH-CHECKLIST.md).
It lists every business fact that must be confirmed: contacts, prices, policies,
trust claims and photography.

## Where things live

```
app/                 (site) public pages in English · [lang]/ the same pages in fr, es, ar · admin/ dashboard · api/ JSON API · uploads/ photo files
database/            MySQL schema, seed and migrations (import in phpMyAdmin, in order)
lib/server/          server-only: env, MySQL pool, auth, validation, photos, emails; content-updates.ts adds new excursions to a database already in use
instrumentation.ts   runs those updates once, when the server starts
components/
  home/              one component per homepage section
  hub/               the listing pages: day trips, activities, transfers
  booking/           hero search: tabs, forms, fields (combobox, calendar, passengers), request form
  trip/              the page of an excursion, activity or transfer: price panel, plan, photos, request
  cards/             trip and experience cards
  layout/            Header, desktop + mobile nav, menus, Footer, Analytics
  ui/                Price, Carousel, SectionHeader, FavoriteButton, Rating, social icons
config/              site.ts (contacts, social, feature flags, analytics), i18n.ts (languages), currency.ts
i18n/                texts of the interface, one file per language (types.ts keeps them complete)
data/                demo catalogue: locations, transfers, experiences, destinations, vehicles, FAQ, reviews, navigation; translations.ts
types/               catalog.ts (Transfer, Experience, Destination, Vehicle, Pricing…), booking.ts (search requests/results)
lib/booking/         form state, validation, page addresses, price totals
lib/                 formatting, dates, analytics, WhatsApp link builder, routes, structured data
hooks/               currency/favourites stores, dismiss, scroll lock, today
scripts/             process-images.mjs
assets-src/          original artwork (logo, asset pack). Edit these, never the files in public/
```

## Languages

English has no prefix (`/contact`); the others do (`/fr/contact`, `/es/contact`,
`/ar/contact`). Arabic reads from right to left: use the logical classes (`ms-`,
`pe-`, `start-`, `text-start`), never `ml-` or `left-`. The admin is in
French and English, with its own texts in `i18n/admin/*.ts`.

- **Interface texts:** `i18n/en.ts` and its three translations. A missing text is a
  TypeScript error. Read them with `getI18n()` on the server, `useI18n()` in the browser.
- **Trips, places, FAQ:** `data/translations.ts`, by English text. A text written or
  changed in the admin is shown as written, in every language, until its
  translation is added there; `npm run check-translations` lists what is missing.
- **Emails:** the message sent when a request arrives is in the visitor's language.
  The confirmed, rejected and cancelled messages are in English: the language is
  not stored with the booking.
- **A new language:** `config/i18n.ts`, a file in `i18n/`, `lib/i18n/dictionaries.ts`,
  a column in `data/translations.ts`, and the size of the title in `components/home/Hero.tsx`.

## Key behaviours

- **Opening of the homepage.** The sun of the logo rises on black and opens onto the
  photo: `components/site/Opening.tsx`, times and movements in `app/globals.css`.
  Once per visit; a click, a key or a scroll ends it. To see it again, open a new tab.
- **Search → the trip's own page.** The hero search checks the form, then opens
  `/excursions/…`, `/activities/…` or `/transfers/<from>-to-<to>` with the plan in
  the address (`?date=2026-12-30&adults=2`, see `lib/booking/trip-url.ts`). The page
  shows the price for that group, the photos, the plan of the day and the request
  form. Changing the date or group there updates the address, so it can be shared.
- **A request is not a booking.** The form posts to `/api/public/bookings`; the
  business confirms by hand. Totals (`lib/booking/quote.ts`) read "Estimate" until
  the price is confirmed in the admin. Routes without a listed price show
  "Price on request" and are kept out of search engines.
- **Every trip has a page.** Until the business writes an activity's plan in the
  admin, the draft in `data/activity-pages.ts` is used.
- **Nothing is invented.** Contacts, socials, WhatsApp, reviews and ratings are
  hidden until real values are provided. Unconfirmed prices carry `confirmed: false`.
- **Currency.** Prices are stored in MAD; EUR/GBP/USD are shown as indicative
  "≈" conversions, and the visitor's choice is remembered in localStorage.
- **Client JavaScript is limited to interactive islands:** search, menus,
  carousel, price/currency and favourites. Everything else is a Server Component,
  and the page is statically prerendered.
- **Accessibility:** WAI-ARIA combobox, date grid and tabs patterns with full
  keyboard support, a skip link, native `<dialog>`/`<details>`, reduced-motion
  support, and contrast-checked colours (main buttons: white on black `--color-brand`, 19:1).
- **SEO:** three listing pages (`/excursions`, `/activities`, `/transfers`) carry the broad
  searches ("things to do in Agadir"), each trip and route its own. Texts: `server.hubs` in
  `i18n/*.ts` and `data/seo.ts`; prices and distances in them come from the catalogue
  (`lib/hubs.ts`). One H1 per page, JSON-LD (`lib/seo/structured-data.ts`), a sitemap with
  languages, photos and dates (`lib/routes.ts`). Change `contentUpdated` in
  `config/site.ts` when the texts of the pages change. Google and Bing: [docs/REFERENCEMENT.md](docs/REFERENCEMENT.md).

## Notes

- `AGENTS.md` is maintained by `next dev`. This Next.js version differs from older
  docs, so read `node_modules/next/dist/docs/` before changing framework-level code.
- Framer Motion is deliberately not used: the few transitions are CSS-only, to keep
  the client bundle small.
