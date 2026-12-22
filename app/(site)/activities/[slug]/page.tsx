import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ExperiencePage } from "@/components/trip/ExperiencePage";
import { getExperiencePage } from "@/lib/catalog";
import { getCatalog } from "@/lib/catalog/server";
import { getI18n, getLocale } from "@/lib/i18n/server";
import { translate } from "@/lib/i18n/translate";
import { pageMetadata } from "@/lib/seo/metadata";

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
  const { t, fill, locale } = await getI18n();
  const catalog = await getCatalog(locale);
  const e = getExperiencePage(catalog, "activity", slug);
  if (!e) return { title: t.server.meta.notFound };
  const place = translate(locale, e.destinationId === "taghazout" ? "Taghazout" : "Agadir");
  const title = fill(t.server.meta.activity, { title: e.title, place });
  return pageMetadata(locale, { path: `/activities/${e.slug}`, title, description: e.summary, image: e.image });
}

export default async function Page({ params }: PageProps<"/activities/[slug]">) {
  const { slug } = await params;
  const catalog = await getCatalog(await getLocale());
  const e = getExperiencePage(catalog, "activity", slug);
  if (!e) notFound();
  return <ExperiencePage experience={e} others={catalog.activities.filter((x) => x.id !== e.id)} />;
}
