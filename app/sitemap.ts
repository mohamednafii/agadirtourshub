import type { MetadataRoute } from "next";
import { languageAlternates } from "@/config/i18n";
import { siteConfig } from "@/config/site";
import { getCatalog } from "@/lib/catalog/server";
import { sitemapRoutes } from "@/lib/routes";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  return sitemapRoutes(await getCatalog()).map((r) => ({
    url: `${siteConfig.url}${r.path === "/" ? "" : r.path}`,
    changeFrequency: r.changeFrequency,
    priority: r.priority,
    alternates: { languages: languageAlternates(r.path, siteConfig.url) },
  }));
}
