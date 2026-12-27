import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ExperiencePage } from "@/components/trip/ExperiencePage";
import { experienceHref, getExperiencePage } from "@/lib/catalog";
import { getCatalog } from "@/lib/catalog/server";
import { getI18n, getLocale } from "@/lib/i18n/server";
import { experienceMetadata } from "@/lib/seo/metadata";

/**
 * One page per excursion, prerendered at build time. Excursions added later in the admin render on first visit.
 */
export async function generateStaticParams() {
  const { excursions } = await getCatalog("en");
  const slugs = excursions.map((e) => ({ slug: e.slug }));
  // Cache Components needs at least one param; an unknown slug renders the 404 page.
  return slugs.length ? slugs : [{ slug: "paradise-valley-day-trip" }];
}

// The whole page depends on the slug (every excursion is prerendered from
// generateStaticParams), so there is no shared shell to prefetch across links.
export const instant = false;

export async function generateMetadata({ params }: PageProps<"/excursions/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const { t, locale } = await getI18n();
  const e = getExperiencePage(await getCatalog(locale), "excursion", slug);
  return e ? experienceMetadata(locale, e, experienceHref(e)) : { title: t.server.meta.notFound };
}

export default async function Page({ params }: PageProps<"/excursions/[slug]">) {
  const { slug } = await params;
  const catalog = await getCatalog(await getLocale());
  const e = getExperiencePage(catalog, "excursion", slug);
  if (!e) notFound();
  // The trips that come after this one in the list, then back to the first.
  const at = catalog.excursions.findIndex((x) => x.id === e.id);
  return <ExperiencePage experience={e} others={[...catalog.excursions.slice(at + 1), ...catalog.excursions.slice(0, at)]} />;
}
