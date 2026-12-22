import type { Metadata } from "next";
import { getLocaleDefinition, languageAlternates, localePath, locales, type Locale } from "@/config/i18n";
import { siteConfig } from "@/config/site";
import { i18nFor } from "@/lib/i18n/dictionaries";
import type { ImageAsset } from "@/types/catalog";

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
