import type { MetadataRoute } from "next";
import { languageAlternates, localePath, locales } from "@/config/i18n";
import { siteConfig } from "@/config/site";
import { getCatalog } from "@/lib/catalog/server";
import { sitemapRoutes } from "@/lib/routes";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  return sitemapRoutes(await getCatalog("en")).flatMap((r) =>
    locales.map((l) => ({
      url: siteConfig.url + localePath(l.code, r.path),
      changeFrequency: r.changeFrequency,
      priority: r.priority,
      alternates: { languages: languageAlternates(r.path, siteConfig.url) },
    })),
  );
}
