import { locales } from "@/config/i18n";
import { siteConfig } from "@/config/site";
import { faqItems } from "@/data/faq";
import type { ServerI18n } from "@/lib/i18n/dictionaries";
import { translate } from "@/lib/i18n/translate";
import type { Experience, Location } from "@/types/catalog";

/**
 * Schema.org JSON-LD for the homepage. Only facts we actually know are
 * included: no ratings, prices or contact details until they are confirmed.
 */
export function homeStructuredData({ locale, t, href }: ServerI18n, locations: Location[]) {
  const { url, name, contact, social } = siteConfig;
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
      {
        "@type": "FAQPage",
        "@id": `${page}#faq`,
        inLanguage: locale,
        mainEntity: faqItems.map((f) => ({
          "@type": "Question",
          name: translate(locale, f.question),
          acceptedAnswer: { "@type": "Answer", text: translate(locale, f.answer) },
        })),
      },
    ],
  };
}

/**
 * Schema.org JSON-LD for an excursion or activity page: the trip, its itinerary and the
 * breadcrumb. The offer is only included once its price is confirmed.
 */
export function experienceStructuredData({ t, href }: ServerI18n, e: Experience, path: string) {
  const { url, name } = siteConfig;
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
    provider: { "@type": "TravelAgency", name, url },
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
    ...(e.pricing?.confirmed
      ? { offers: { "@type": "Offer", price: e.pricing.amount, priceCurrency: e.pricing.currency, url: pageUrl } }
      : {}),
  };

  return {
    "@context": "https://schema.org",
    "@graph": [
      trip,
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: t.server.meta.home, item: `${url}${href("/")}` },
          { "@type": "ListItem", position: 2, name: t.nav[section], item: `${url}${href(`/#${section}`)}` },
          { "@type": "ListItem", position: 3, name: e.title, item: pageUrl },
        ],
      },
    ],
  };
}

/** Safe serialisation for an inline <script type="application/ld+json">. */
export function jsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
