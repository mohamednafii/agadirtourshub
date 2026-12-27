# Launch checklist

The homepage is built so that nothing unverified is presented as fact. Items
below are either **hidden until configured** or **shown with neutral wording
and flagged in the data**. Confirm each with the business before going live.

## 1. Contact & profiles (hidden until set)

Set in `.env.local` (see `.env.example`). When empty, the related UI is not rendered.

- [ ] WhatsApp number — `NEXT_PUBLIC_WHATSAPP_NUMBER` (enables WhatsApp links in the header, search dialog, mobile search bar, booking form and contact page)
- [ ] Phone — `NEXT_PUBLIC_CONTACT_PHONE`
- [ ] Email — `NEXT_PUBLIC_CONTACT_EMAIL`
- [ ] Instagram / Facebook / YouTube / TikTok URLs — `NEXT_PUBLIC_SOCIAL_*`
- [ ] Google Search Console and Bing: follow [REFERENCEMENT.md](REFERENCEMENT.md)
- [ ] Google Business profile — `NEXT_PUBLIC_GOOGLE_BUSINESS_URL`
- [ ] Street address (optional) — `config/site.ts` → `contact.streetAddress` (also feeds JSON-LD)
- [ ] Support hours — `config/site.ts` → `contact.supportHours` (currently **"24/7"**; no longer shown on the site)

## 2. Prices & product facts

All prices are demo data with `confirmed: false`. While unconfirmed, the UI
shows "From" and hides the per-person basis.

- [ ] Transfers (`data/transfers.ts`): Airport→City 250, Airport→Taghazout 300, Agadir→Essaouira 600, Agadir→Marrakech 900 MAD — per vehicle? which vehicle class?
- [ ] Excursions (`data/experiences.ts`), 15 since 27 December 2026. Prices taken from the notes: Paradise Valley 1000 MAD per vehicle, Essaouira 750 per person, city tour 1200 per vehicle, Timlaline at sunset 800 per person (confirmed). Prices set from what other companies in Agadir ask, **to confirm**: dunes & canyons 330, dinner in the dunes 600, goats 220, cable car 330, Taghazout & Aghroud 220, balloon 2720 (per person); Marrakech 2720, Taroudant 1300, Souss-Massa 1300 (per vehicle)
- [ ] Price to give: Crocoparc + cable car + goats, and Dolphin World (both show "Price on request")
- [ ] Excursions: every time of the day is a guide. Check them, and what is included: are the Crocoparc, cable car and Dolphin World tickets in the price?
- [ ] Activities: Quad 400, Camel 200, Horse 300, Surf 200, Sandboarding 300 MAD
- [ ] Durations, distances and pickup areas for each product
- [ ] **Activity plans** (`data/activity-pages.ts`): the steps, "included" lists and advice for the 5 activities are drafts, not supplied by the business. Confirm them, or write the real ones in the admin
- [ ] Set `confirmed: true` and the correct `basis` once verified
- [ ] Exchange rates in `config/currency.ts` (indicative only; replace with a live rate source when the booking API exists)

## 3. Fleet (`data/vehicles.ts`)

The fleet is the company's two vehicles: a black Ford Tourneo Custom and a black
Peugeot Traveller. No equipment or specifications are shown until confirmed.

- [ ] Passenger seats per vehicle (`passengers: null` hides the badge and the "up to N" on transfer cards)
- [ ] Luggage allowance (`luggage: null` hides it)
- [ ] Largest group the search accepts: `PARTY_LIMITS` in `lib/booking/form-state.ts` is still 16 — set it to what the two vans can actually carry
- [ ] Replace the vehicle photos with the company's own vans (see §7)

## 4. Trust claims

The trust bar and "Why book with us" sections were removed in the redesign.
What still makes a promise is the FAQ answers (§5).

## 5. FAQ policies (`data/faq.ts`)

Answers marked `confirmed: false` use cautious wording. Confirm and rewrite:

- [ ] Flight delays
- [x] Payment: nothing online, paid on the day at pickup (asked for on 27 December 2026)
- [x] Cancellation: free up to 24 hours before pickup, on `/cancellation-policy` and on every trip page (asked for on 27 December 2026). To confirm: what happens after that delay
- [ ] Luggage
- [ ] Child seats

## 6. Reviews

- [ ] Reviews section is hidden (`features.reviews: false`, `data/reviews.ts` empty). Enable only with genuine reviews imported from a verifiable source (e.g. Google), with real names/dates as permitted.
- [ ] Card ratings stay hidden while `rating: null`.

## 7. Photography

The site uses real, licensed photos (CC0 / CC BY / CC BY-SA) listed with their
authors in `data/photos.ts`. They are placeholders for the business's own
pictures: any trip photo uploaded in the admin replaces them automatically. Keep
the `/credits` page online while CC BY and CC BY-SA photos are in use.

- [ ] **Vans:** the photos show the same models in black, not the company's own vehicles. Replace with photos of the real vans, at least 2400 px wide: the most urgent one
- [ ] Photos not taken at the place sold: every photo of a trip is from Morocco, but the dune, sandboarding and tea photos are from the Sahara, the balloons from Marrakech, and the surf lesson from Essaouira. No free photo exists of Dolphin World, the cable car, the Timlaline canyons, Aghroud and the Taghazout skatepark: those steps have no photo, or a view of Agadir. **Send your own**
- [ ] The quad photos and the video (`assets-src/sunshine`) are the business's own: get the riders' written consent, and ask for the original files (these are 928 px and 464 px wide)
- [ ] The five evening films of the Timlaline page (three of them also on the camel ride page, two on the horse riding page) (`public/videos/sunset-*.mp4`) show the beach, with camels and horses, not the dunes. They came through WhatsApp (832 px at most): ask the business for the original files and its written OK to use them
- [ ] Ideally one half-day shoot with real guests (with their written consent) for every product

## 8. Legal & compliance

- [ ] Privacy policy, terms, cookie policy pages (footer links render as plain text until the routes are published in `lib/routes.ts`)
- [ ] Cookie consent before loading GA4 / Google Ads (GDPR — many visitors are from the EU/UK)
- [ ] Company / licence details if required for Moroccan tourism operators

## 9. Technical

- [ ] `NEXT_PUBLIC_SITE_URL` set to the production domain
- [ ] Open Graph image (`app/opengraph-image.jpg`) reviewed
- [ ] Translations (`i18n/`, `data/translations.ts`) reread by native speakers, Arabic first; run `npm run check-translations` after any change of text in the admin
- [ ] Turn on `features.onlineBooking` / `features.myBookings` in `config/site.ts` when those flows exist
- [ ] Run Lighthouse on the production URL (mobile + desktop)
