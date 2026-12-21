import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ExcursionView } from "@/components/excursion/ExcursionView";
import { languageAlternates } from "@/config/i18n";
import { siteConfig } from "@/config/site";
import { getExcursionPage } from "@/lib/catalog";
import { getCatalog } from "@/lib/catalog/server";

/**
 * One page per excursion that has page content (`details`), prerendered at
 * build time. Excursions added later in the admin render on first visit.
 */
export async function generateStaticParams() {
  const { excursions } = await getCatalog();
  const slugs = excursions.filter((e) => e.details).map((e) => ({ slug: e.slug }));
  // Cache Components needs at least one param; an unknown slug renders the 404 page.
  return slugs.length ? slugs : [{ slug: "paradise-valley-day-trip" }];
}

async function findExcursion(slug: string) {
  return getExcursionPage(await getCatalog(), slug);
}

// The whole page depends on the slug (every excursion is prerendered from
// generateStaticParams), so there is no shared shell to prefetch across links.
export const instant = false;

export async function generateMetadata({ params }: PageProps<"/excursions/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const e = await findExcursion(slug);
  if (!e) return {};

  const path = `/excursions/${e.slug}`;
  const title = e.destinationId === "agadir" ? e.title : `${e.title} from Agadir`;

  return {
    title,
    description: e.summary,
    alternates: { canonical: path, languages: languageAlternates(path, siteConfig.url) },
    openGraph: {
      type: "website",
      url: path,
      siteName: siteConfig.name,
      title,
      description: e.summary,
      locale: "en_GB",
      ...(e.image ? { images: [{ url: e.image.src, width: e.image.width, height: e.image.height, alt: e.image.alt }] } : {}),
    },
  };
}

export default async function ExcursionPage({ params }: PageProps<"/excursions/[slug]">) {
  const { slug } = await params;
  const catalog = await getCatalog();
  const e = getExcursionPage(catalog, slug);
  if (!e) notFound();
  return <ExcursionView excursion={e} others={catalog.excursions.filter((x) => x.id !== e.id)} />;
}
