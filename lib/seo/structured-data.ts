import { siteConfig } from "@/config/site";
import { faqItems } from "@/data/faq";
import { locations } from "@/data/locations";
import type { Experience } from "@/types/catalog";

/**
 * Schema.org JSON-LD for the homepage. Only facts we actually know are
 * included: no ratings, prices or contact details until they are confirmed.
 */
export function homeStructuredData() {
  const { url, name, description, contact, social } = siteConfig;
  const sameAs = Object.values(social).filter(Boolean);

  const organization: Record<string, unknown> = {
    "@type": "TravelAgency",
    "@id": `${url}/#organization`,
    name,
    slogan: siteConfig.tagline,
    description,
    url,
    logo: `${url}/images/brand/logo.png`,
    image: `${url}/opengraph-image.jpg`,
    address: {
      "@type": "PostalAddress",
      addressLocality: contact.city,
      addressCountry: contact.countryCode,
      ...(contact.streetAddress ? { streetAddress: contact.streetAddress } : {}),
    },
    areaServed: [...new Set(locations.map((l) => l.name.replace(/ (city|hotels.*)$/i, "")))].map((n) => ({ "@type": "Place", name: n })),
    knowsLanguage: ["en"],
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
        "@id": `${url}/#website`,
        url,
        name,
        inLanguage: "en",
        publisher: { "@id": `${url}/#organization` },
      },
      {
        "@type": "FAQPage",
        "@id": `${url}/#faq`,
        mainEntity: faqItems.map((f) => ({
          "@type": "Question",
          name: f.question,
          acceptedAnswer: { "@type": "Answer", text: f.answer },
        })),
      },
    ],
  };
}

/**
 * Schema.org JSON-LD for an excursion page: the trip, its itinerary and the
 * breadcrumb. The offer is only included once its price is confirmed.
 */
export function excursionStructuredData(e: Experience, path: string) {
  const { url, name } = siteConfig;
  const pageUrl = `${url}${path}`;
  const stops = e.details?.itinerary ?? [];

  const trip: Record<string, unknown> = {
    "@type": "TouristTrip",
    "@id": `${pageUrl}#trip`,
    name: e.title,
    description: e.summary,
    url: pageUrl,
    ...(e.image ? { image: `${url}${e.image.src}` } : {}),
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
          { "@type": "ListItem", position: 1, name: "Home", item: url },
          { "@type": "ListItem", position: 2, name: "Excursions", item: `${url}/#excursions` },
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
