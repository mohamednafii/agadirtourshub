import type { MetadataRoute } from "next";
import { languageAlternates, localePath, locales } from "@/config/i18n";
import { siteConfig } from "@/config/site";
import { getCatalog } from "@/lib/catalog/server";
import { sitemapRoutes } from "@/lib/routes";

/** Every page in every language, with its translations, its photos and the day it last changed. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  return sitemapRoutes(await getCatalog("en")).flatMap((r) =>
    locales.map((l) => ({
      url: siteConfig.url + localePath(l.code, r.path),
      lastModified: r.lastModified,
      changeFrequency: r.changeFrequency,
      priority: r.priority,
      images: r.images.map((src) => new URL(src, siteConfig.url).href),
      alternates: { languages: languageAlternates(r.path, siteConfig.url) },
    })),
  );
}
