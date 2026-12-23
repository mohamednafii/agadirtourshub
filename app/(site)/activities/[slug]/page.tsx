import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ExperiencePage } from "@/components/trip/ExperiencePage";
import { experienceHref, getExperiencePage } from "@/lib/catalog";
import { getCatalog } from "@/lib/catalog/server";
import { getI18n, getLocale } from "@/lib/i18n/server";
import { experienceMetadata } from "@/lib/seo/metadata";

/**
 * One page per activity, prerendered at build time. Activities added later in the admin render on first visit.
 */
export async function generateStaticParams() {
  const { activities } = await getCatalog("en");
  const slugs = activities.map((e) => ({ slug: e.slug }));
  // Cache Components needs at least one param; an unknown slug renders the 404 page.
  return slugs.length ? slugs : [{ slug: "surf-lessons-taghazout" }];
}

// The whole page depends on the slug (every activity is prerendered from
// generateStaticParams), so there is no shared shell to prefetch across links.
export const instant = false;

export async function generateMetadata({ params }: PageProps<"/activities/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const { t, locale } = await getI18n();
  const e = getExperiencePage(await getCatalog(locale), "activity", slug);
  return e ? experienceMetadata(locale, e, experienceHref(e)) : { title: t.server.meta.notFound };
}

export default async function Page({ params }: PageProps<"/activities/[slug]">) {
  const { slug } = await params;
  const catalog = await getCatalog(await getLocale());
  const e = getExperiencePage(catalog, "activity", slug);
  if (!e) notFound();
  return <ExperiencePage experience={e} others={catalog.activities.filter((x) => x.id !== e.id)} />;
}
