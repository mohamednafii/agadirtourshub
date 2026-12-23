import { locales } from "@/config/i18n";
import { siteConfig } from "@/config/site";
import { faqItems } from "@/data/faq";
import type { TransferRoute } from "@/lib/booking/transfer-route";
import { experienceHref, type Catalog } from "@/lib/catalog";
import type { HubId, Question } from "@/lib/hubs";
import type { ServerI18n } from "@/lib/i18n/dictionaries";
import { translate } from "@/lib/i18n/translate";
import type { Experience, Location, Pricing } from "@/types/catalog";

const { url, name } = siteConfig;

/** The company, described in full on the homepage and only named elsewhere. */
const PROVIDER = { "@type": "TravelAgency", "@id": `${url}/#organization`, name, url };

/** Home > Day trips > Paradise Valley: the path shown above the title in the search results. */
function breadcrumb({ t, href }: ServerI18n, trail: { name: string; path: string }[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: [{ name: t.server.meta.home, path: "/" }, ...trail].map((x, i) => ({ "@type": "ListItem", position: i + 1, name: x.name, item: url + href(x.path) })),
  };
}

const faqPage = (page: string, locale: string, items: Question[]) => ({
  "@type": "FAQPage",
  "@id": `${page}#faq`,
  inLanguage: locale,
  mainEntity: items.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })),
});

/** Only once the business has confirmed the price. */
const offer = (pricing: Pricing | null | undefined, pageUrl: string) =>
  pricing?.confirmed ? { offers: { "@type": "Offer", price: pricing.amount, priceCurrency: pricing.currency, url: pageUrl } } : {};

/**
 * Schema.org JSON-LD for the homepage. Only facts we actually know are
 * included: no ratings, prices or contact details until they are confirmed.
 */
export function homeStructuredData({ locale, t, href }: ServerI18n, locations: Location[]) {
  const { contact, social } = siteConfig;
  const sameAs = Object.values(social).filter(Boolean);
  const page = `${url}${href("/")}`;

  const organization: Record<string, unknown> = {
    "@type": "TravelAgency",
    "@id": `${url}/#organization`,
    name,
    slogan: t.server.meta.tagline,
    description: t.server.meta.description,
    url,
    logo: `${url}/images/brand/logo.png`,
    image: `${url}/opengraph-image.jpg`,
    address: {
      "@type": "PostalAddress",
      addressLocality: contact.city,
      addressCountry: contact.countryCode,
      ...(contact.streetAddress ? { streetAddress: contact.streetAddress } : {}),
    },
    areaServed: locations.filter((l) => l.kind !== "airport").map((l) => ({ "@type": "Place", name: l.shortName ?? l.name })),
    knowsLanguage: locales.map((l) => l.hrefLang),
    ...(contact.phone ? { telephone: contact.phone } : {}),
    ...(contact.email ? { email: contact.email } : {}),
    ...(sameAs.length ? { sameAs } : {}),
  };

  return {
    "@context": "https://schema.org",
    "@graph": [
      organization,
      {
        "@type": "WebSite",
        "@id": `${page}#website`,
        url: page,
        name,
        inLanguage: locale,
        publisher: { "@id": `${url}/#organization` },
      },
      faqPage(page, locale, faqItems.map((f) => ({ id: f.id, question: translate(locale, f.question), answer: translate(locale, f.answer) }))),
    ],
  };
}

/**
 * Schema.org JSON-LD for an excursion or activity page: the trip, its itinerary and the
 * breadcrumb. The offer is only included once its price is confirmed.
 */
export function experienceStructuredData(i18n: ServerI18n, e: Experience, path: string) {
  const { t, href } = i18n;
  const pageUrl = `${url}${href(path)}`;
  const stops = e.details?.itinerary ?? [];
  const section = e.type === "excursion" ? "excursions" : "activities";

  const trip: Record<string, unknown> = {
    "@type": "TouristTrip",
    "@id": `${pageUrl}#trip`,
    name: e.title,
    description: e.summary,
    url: pageUrl,
    ...(e.image ? { image: new URL(e.image.src, url).href } : {}),
    provider: PROVIDER,
    ...(stops.length
      ? {
          itinerary: {
            "@type": "ItemList",
            itemListElement: stops.map((s, i) => ({
              "@type": "ListItem",
              position: i + 1,
              item: { "@type": "TouristAttraction", name: s.title, ...(s.description ? { description: s.description } : {}) },
            })),
          },
        }
      : {}),
    ...offer(e.pricing, pageUrl),
  };

  return {
    "@context": "https://schema.org",
    "@graph": [trip, breadcrumb(i18n, [{ name: t.nav[section], path: `/${section}` }, { name: e.title, path }])],
  };
}

/** Schema.org JSON-LD for a transfer page: the service and the breadcrumb. */
export function transferStructuredData(i18n: ServerI18n, r: TransferRoute, title: string, path: string) {
  const { t, href } = i18n;
  const pageUrl = url + href(path);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        "@id": `${pageUrl}#service`,
        name: title,
        serviceType: t.transfer.kind,
        description: t.transfer.lead,
        url: pageUrl,
        provider: PROVIDER,
        areaServed: [r.from, r.to].map((l) => ({ "@type": l.kind === "airport" ? "Airport" : "Place", name: l.name, ...(l.iata ? { iataCode: l.iata } : {}) })),
        ...offer(r.listed?.pricing, pageUrl),
      },
      breadcrumb(i18n, [{ name: t.nav.transfers, path: "/transfers" }, { name: title, path }]),
    ],
  };
}

/** Schema.org JSON-LD for a listing page: what it lists, its questions and the breadcrumb. */
export function hubStructuredData(i18n: ServerI18n, hub: HubId, catalog: Catalog, questions: Question[]) {
  const { t, href, fill, locale } = i18n;
  const page = url + href(`/${hub}`);
  const items =
    hub === "transfers"
      ? catalog.transfers.map((r) => ({ name: fill(t.transfer.title, { from: r.fromLabel, to: r.toLabel }), path: `/transfers/${r.slug}` }))
      : catalog[hub].map((e) => ({ name: e.title, path: experienceHref(e) }));
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": page,
        url: page,
        name: t.server.hubs[hub].heading,
        description: t.server.hubs[hub].description,
        inLanguage: locale,
        publisher: PROVIDER,
        mainEntity: { "@type": "ItemList", itemListElement: items.map((x, i) => ({ "@type": "ListItem", position: i + 1, name: x.name, url: url + href(x.path) })) },
      },
      ...(questions.length ? [faqPage(page, locale, questions)] : []),
      breadcrumb(i18n, [{ name: t.nav[hub], path: `/${hub}` }]),
    ],
  };
}

/** Safe serialisation for an inline <script type="application/ld+json">. */
export function jsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
