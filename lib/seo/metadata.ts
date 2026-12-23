import type { Metadata } from "next";
import { getLocaleDefinition, languageAlternates, localePath, locales, type Locale } from "@/config/i18n";
import { siteConfig } from "@/config/site";
import { i18nFor } from "@/lib/i18n/dictionaries";
import { translate } from "@/lib/i18n/translate";
import { TRIP_SEO } from "@/data/seo";
import type { HubId } from "@/lib/hubs";
import type { Experience, ImageAsset } from "@/types/catalog";

/** Shown when a link to the website is shared (app/opengraph-image.jpg). */
const SHARE_IMAGE = { url: "/opengraph-image.jpg", width: 1200, height: 630, alt: "AgadirToursHub" };

const openGraphLocale = (locale: Locale) => ({
  locale: getLocaleDefinition(locale).og,
  alternateLocale: locales.filter((l) => l.code !== locale).map((l) => l.og),
});

/** Defaults of the website in one language; each page completes them with pageMetadata. */
export function siteMetadata(locale: Locale): Metadata {
  const { title, description, keywords } = i18nFor(locale).t.server.meta;
  const url = localePath(locale, "/");
  const { google, bing } = siteConfig.verification;
  return {
    metadataBase: new URL(siteConfig.url),
    title: { default: title, template: "%s | AgadirToursHub" },
    description,
    applicationName: siteConfig.name,
    keywords,
    alternates: { canonical: url, languages: languageAlternates("/", siteConfig.url) },
    openGraph: { type: "website", url, siteName: siteConfig.name, title, description, images: [SHARE_IMAGE], ...openGraphLocale(locale) },
    twitter: { card: "summary_large_image", title, description, images: [SHARE_IMAGE] },
    robots: { index: true, follow: true },
    formatDetection: { telephone: false },
    verification: {
      ...(google ? { google } : {}),
      ...(bing ? { other: { "msvalidate.01": bing } } : {}),
    },
  };
}

interface PageMetadata {
  /** Address without the language prefix. */
  path: string;
  title: string;
  description: string;
  image?: ImageAsset | null;
  /** false for pages that search engines should not list. */
  index?: boolean;
}

export function pageMetadata(locale: Locale, { path, title, description, image, index = true }: PageMetadata): Metadata {
  const url = localePath(locale, path);
  const images = [image ? { url: image.src, width: image.width, height: image.height, alt: image.alt } : SHARE_IMAGE];
  return {
    title,
    description,
    alternates: { canonical: url, languages: languageAlternates(path, siteConfig.url) },
    ...(index ? {} : { robots: { index: false, follow: true } }),
    openGraph: {
      type: "website",
      url,
      siteName: siteConfig.name,
      title,
      description,
      ...openGraphLocale(locale),
      images,
    },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

/** The listing pages: /excursions, /activities and /transfers. */
export function hubMetadata(locale: Locale, hub: HubId): Metadata {
  const { title, description } = i18nFor(locale).t.server.hubs[hub];
  return pageMetadata(locale, { path: `/${hub}`, title, description });
}

/**
 * An excursion or an activity: the title and description written for search
 * (data/seo.ts), or its own title and summary when it was added in the admin.
 */
export function experienceMetadata(locale: Locale, e: Experience, path: string): Metadata {
  const { t, fill, priceText } = i18nFor(locale);
  const { meta } = t.server;
  const seo = TRIP_SEO[e.id]?.[locale];
  const place = translate(locale, e.destinationId === "taghazout" ? "Taghazout" : "Agadir");
  const plain = e.type === "activity" ? fill(meta.activity, { title: e.title, place }) : e.destinationId === "agadir" ? e.title : fill(meta.excursion, { title: e.title });
  const [title, description] = seo ?? [plain, e.summary];
  return pageMetadata(locale, { path, title, description: e.pricing ? `${description} ${priceText(e.pricing)}.` : description, image: e.image });
}
