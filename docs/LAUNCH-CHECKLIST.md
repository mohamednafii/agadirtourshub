# Launch checklist

The homepage is built so that nothing unverified is presented as fact. Items
below are either **hidden until configured** or **shown with neutral wording
and flagged in the data**. Confirm each with the business before going live.

## 1. Contact & profiles (hidden until set)

Set in `.env.local` (see `.env.example`). When empty, the related UI is not rendered.

- [ ] WhatsApp number — `NEXT_PUBLIC_WHATSAPP_NUMBER` (enables WhatsApp links in the Help menu, FAQ support card, search dialog, mobile search bar and footer)
- [ ] Phone — `NEXT_PUBLIC_CONTACT_PHONE`
- [ ] Email — `NEXT_PUBLIC_CONTACT_EMAIL`
- [ ] Instagram / Facebook / YouTube / TikTok URLs — `NEXT_PUBLIC_SOCIAL_*`
- [ ] Google Business profile — `NEXT_PUBLIC_GOOGLE_BUSINESS_URL`
- [ ] Street address (optional) — `config/site.ts` → `contact.streetAddress` (also feeds JSON-LD)
- [ ] Support hours — `config/site.ts` → `contact.supportHours` (currently **"24/7"**, shown in the trust bar and "Why book with us")

## 2. Prices & product facts

All prices are demo data with `confirmed: false`. While unconfirmed, the UI
shows "From" and hides the per-person basis.

- [ ] Transfers (`data/transfers.ts`): Airport→City 250, Airport→Taghazout 300, Agadir→Essaouira 600, Agadir→Marrakech 900 MAD — per vehicle? which vehicle class?
- [ ] Excursions (`data/experiences.ts`): Paradise Valley 350, Essaouira 750, Marrakech *on request*, Private driver day 1200 MAD — per person or per group?
- [ ] Activities: Quad 400, Camel 200, Horse 300, Surf 200, Sandboarding 300 MAD
- [ ] Durations, distances and pickup areas for each product
- [ ] Set `confirmed: true` and the correct `basis` once verified
- [ ] Exchange rates in `config/currency.ts` (indicative only; replace with a live rate source when the booking API exists)

## 3. Fleet (`data/vehicles.ts`)

The fleet is the company's two vehicles: a black Ford Tourneo Custom and a black
Peugeot Traveller. No equipment or specifications are shown until confirmed.

- [ ] Passenger seats per vehicle (`passengers: null` hides the badge and the "up to N" on transfer cards)
- [ ] Luggage allowance (`luggage: null` hides it)
- [ ] Largest group the search accepts: `PARTY_LIMITS` in `lib/booking/form-state.ts` is still 16 — set it to what the two vans can actually carry
- [ ] Confirm the vehicle photos depict (or faithfully represent) the actual vehicles; replace with real photos of the company's vans if they are renders

## 4. Trust claims

Shown in `components/home/TrustBar.tsx` and `components/home/WhyBook.tsx`. Remove any that are not operationally true:

- [ ] Transparent per-vehicle pricing, shown before booking
- [ ] Flight tracking for airport pickups
- [ ] Drivers and guides based in Agadir
- [ ] Support before, during and after the trip, at the stated hours

## 5. FAQ policies (`data/faq.ts`)

Answers marked `confirmed: false` use cautious wording. Confirm and rewrite:

- [ ] Flight delays
- [ ] Payment timing and methods
- [ ] Cancellation and changes
- [ ] Luggage
- [ ] Child seats

## 6. Reviews

- [ ] Reviews section is hidden (`features.reviews: false`, `data/reviews.ts` empty). Enable only with genuine reviews imported from a verifiable source (e.g. Google), with real names/dates as permitted.
- [ ] Card ratings stay hidden while `rating: null`.

## 7. Photography

Photos are exported at native resolution and never upscaled (`npm run images`;
originals in `assets-src/<section>/`, replaced ones in `assets-src/_retired/`).

**Done — supplied high-resolution set (1150–1855 px wide):** hero (Agadir
promenade and kasbah at sunset), final CTA (Agadir bay at sunset), Agadir, Taghazout and Paradise
Valley destinations, Paradise Valley and private-driver excursion cards, the
service category cards, and both fleet vehicles.

**Still needed — these sections show interim low-resolution crops (134–162 px
tall) from the original asset sheet and look visibly soft next to the new set:**

- [ ] Activities ×5 (used in the activity carousel): quad biking, camel ride, horse riding, surf lesson, sandboarding — real people, natural light, landscape ≥ 1600 px wide
- [ ] Essaouira (destination tile + excursion card) — ramparts / port / medina, ≥ 1600 px
- [ ] Marrakech (destination tile + excursion card) — Koutoubia / medina / Jemaa el-Fnaa, ≥ 1600 px
- [ ] Agadir Al Massira Airport and Atlas mountain villages — requested as destinations but no photos supplied, so not yet on the page

Also:

- [ ] Hero source is 1672 px wide; a ≥ 2400 px version of the same shot would stay crisp on large and retina desktops
- [ ] Confirm usage rights for every image (several look AI-generated — check the licence and that none implies a real person or a fleet the company doesn't operate)

## 8. Legal & compliance

- [ ] Privacy policy, terms, cookie policy pages (footer links render as plain text until the routes are published in `lib/routes.ts`)
- [ ] Cookie consent before loading GA4 / Google Ads (GDPR — many visitors are from the EU/UK)
- [ ] Company / licence details if required for Moroccan tourism operators

## 9. Technical

- [ ] `NEXT_PUBLIC_SITE_URL` set to the production domain
- [ ] Open Graph image (`app/opengraph-image.jpg`) reviewed
- [ ] French / Arabic: `config/i18n.ts` locales are unpublished; hreflang and the language menu only list published locales
- [ ] Booking API: implement the endpoints described in `lib/booking/search-client.ts`, then set `NEXT_PUBLIC_BOOKING_API_URL`. Prices returned by the API are authoritative; frontend prices are display-only.
- [ ] Turn on `features.onlineBooking` / `features.myBookings` in `config/site.ts` when those flows exist
- [ ] Run Lighthouse on the production URL (mobile + desktop)
