# AgadirToursHub

Website of AgadirToursHub: airport transfers, excursions and activities in Agadir
and southern Morocco. One Next.js application holds the public site, the admin
dashboard (`/admin`) and the API (`/api/...`), connected to a MySQL database.

Deployment on Hostinger: [docs/DEPLOIEMENT-HOSTINGER.md](docs/DEPLOIEMENT-HOSTINGER.md).

**Stack:** Next.js 16 (App Router, Turbopack, Cache Components) · React 19 · TypeScript ·
Tailwind CSS v4 · lucide-react · `next/image` · `next/font` (Plus Jakarta Sans + Inter).

## Getting started

```bash
npm install
cp .env.example .env.local   # all values optional
npm run dev                  # http://localhost:3000
```

| Script | Purpose |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build / serve |
| `npm run lint` | ESLint |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run create-admin -- you@example.com [--sql]` | Create the admin account or reset its password |
| `npm run images` | Rebuild logo lockups, icons, OG image and optimised photos from `assets-src/` |

Before going live, work through [docs/LAUNCH-CHECKLIST.md](docs/LAUNCH-CHECKLIST.md).
It lists every business fact that must be confirmed: contacts, prices, policies,
trust claims and photography.

## Where things live

```
app/                 layout (metadata, fonts), page, sitemap, robots, icons, OG image
components/
  home/              one component per homepage section
  booking/           universal search: tabs, forms, fields (combobox, calendar, passengers), result dialog
  cards/             Transfer / Experience / Destination / Vehicle / Review cards
  layout/            Header, desktop + mobile nav, menus, Footer, Analytics
  ui/                Price, Carousel, SectionHeader, FavoriteButton, Rating, social icons
config/              site.ts (contacts, social, feature flags, analytics), i18n.ts, currency.ts
data/                demo catalogue: locations, transfers, experiences, destinations, vehicles, FAQ, reviews, navigation
types/               catalog.ts (Transfer, Experience, Destination, Vehicle, Pricing…), booking.ts (search requests/results)
lib/server/          database, admin login, bookings, photos, emails (server only)
app/api/             API routes (thin: they call lib/server/)
lib/booking/         form state, validation, request builders, search client
lib/                 formatting, dates, analytics, WhatsApp link builder, routes, structured data
hooks/               currency/favourites stores, dismiss, scroll lock, today
scripts/             process-images.mjs
assets-src/          original artwork (logo, asset pack). Edit these, never the files in public/
```

## Key behaviours

- **Search → API.** Each tab builds a typed request (`TransferSearchRequest`,
  `ExcursionSearchRequest`, `ActivitySearchRequest`), validates it, tracks it,
  and calls `submitSearch()` in `lib/booking/search-client.ts`. With
  `NEXT_PUBLIC_BOOKING_API_URL` set, it posts to `/search/{transfers|excursions|activities}`
  and expects a `BookingSearchResult`. Without it, the result dialog summarises
  the trip and says honestly that online booking is launching soon. Nothing on
  the page claims availability or confirms a booking.
- **Cards pre-fill the search.** "View options" / "Check availability" buttons,
  header menus and footer links fill the matching search tab and scroll to it.
  This means no links point to pages that do not exist yet. Future routes live in
  `lib/routes.ts` with `published: false`.
- **Nothing is invented.** Contacts, socials, WhatsApp, reviews and ratings are
  hidden until real values are provided. Unconfirmed prices carry `confirmed: false`.
- **Currency.** Prices are stored in MAD; EUR/GBP/USD are shown as indicative
  "≈" conversions, and the visitor's choice is remembered in localStorage.
- **Client JavaScript is limited to interactive islands:** search, menus,
  carousel, price/currency and favourites. Everything else is a Server Component,
  and the page is statically prerendered.
- **Accessibility:** WAI-ARIA combobox, date grid and tabs patterns with full
  keyboard support, a skip link, native `<dialog>`/`<details>`, reduced-motion
  support, and contrast-checked colours (the orange CTA uses navy text).
- **SEO:** a single H1, metadata and Open Graph, JSON-LD (TravelAgency, WebSite,
  FAQPage), and a sitemap/robots generated from published routes.

## Notes

- `AGENTS.md` is maintained by `next dev`. This Next.js version differs from older
  docs, so read `node_modules/next/dist/docs/` before changing framework-level code.
- Framer Motion is deliberately not used: the few transitions are CSS-only, to keep
  the client bundle small.
