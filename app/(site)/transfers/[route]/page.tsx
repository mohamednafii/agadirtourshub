import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TransferPage } from "@/components/trip/TransferPage";
import { transferPhoto } from "@/data/photos";
import { resolveTransfer } from "@/lib/booking/transfer-route";
import { getCatalog } from "@/lib/catalog/server";
import { getI18n, getLocale } from "@/lib/i18n/server";
import { translate } from "@/lib/i18n/translate";
import { pageMetadata } from "@/lib/seo/metadata";

/**
 * One page per listed route, prerendered. Any other pair of places we serve
 * ("/transfers/<from>-to-<to>") renders on first visit.
 */
export async function generateStaticParams() {
  const { transfers } = await getCatalog("en");
  const routes = transfers.map((t) => ({ route: t.slug }));
  // Cache Components needs at least one param; an unknown route renders the 404 page.
  return routes.length ? routes : [{ route: "agadir-airport-to-taghazout" }];
}

// The whole page depends on the route, so there is no shared shell to prefetch.
export const instant = false;

export async function generateMetadata({ params }: PageProps<"/transfers/[route]">): Promise<Metadata> {
  const { route } = await params;
  const { t, fill, locale, minutes, priceText } = await getI18n();
  const { meta } = t.server;
  const r = resolveTransfer(await getCatalog(locale), route);
  if (!r) return { title: meta.notFound };
  const { listed } = r;
  const ends = { from: r.fromLabel, to: r.toLabel };
  const detailed = r.canonical && listed && listed.distanceKm && listed.duration.minMinutes && listed.pricing.amount > 0 && listed.pricing.basis === "per_vehicle";
  return pageMetadata(locale, {
    path: `/transfers/${route}`,
    title: fill(r.canonical ? meta.listedTransfer : meta.transfer, ends),
    description: detailed
      ? fill(meta.listedTransferDescription, { ...ends, km: listed.distanceKm, time: minutes(listed.duration.minMinutes), price: priceText(listed.pricing) })
      : fill(meta.transferDescription, { from: r.from.name, to: r.to.name }),
    image: { ...transferPhoto(r.to.id), alt: translate(locale, transferPhoto(r.to.id).alt) },
    // Only the listed routes are landing pages; the other pairs are search results.
    index: r.canonical,
  });
}

export default async function Page({ params }: PageProps<"/transfers/[route]">) {
  const { route } = await params;
  const catalog = await getCatalog(await getLocale());
  const r = resolveTransfer(catalog, route);
  if (!r) notFound();
  return <TransferPage route={r} slug={route} others={catalog.transfers.filter((t) => t.slug !== route).slice(0, 4)} />;
}
