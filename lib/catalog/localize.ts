import { defaultLocale, type Locale } from "@/config/i18n";
import { translate } from "@/lib/i18n/translate";
import type { Experience, ImageAsset, ItineraryStop, Location, Transfer } from "@/types/catalog";
import type { Catalog } from "./index";

/**
 * The catalogue in another language. Runs last, once the pages and the photos
 * are in place: photos are matched to the steps of the day by their English title.
 */
export function localizeCatalog(catalog: Catalog, locale: Locale): Catalog {
  if (locale === defaultLocale) return catalog;
  const tr = (text: string) => translate(locale, text);
  const maybe = (text: string | undefined) => text && tr(text);
  const list = (texts: string[] | undefined) => texts?.map(tr) ?? [];
  const photo = <T extends ImageAsset | null | undefined>(image: T): T => image && { ...image, alt: tr(image.alt) };

  const stop = (s: ItineraryStop): ItineraryStop => ({ ...s, title: tr(s.title), description: maybe(s.description), time: maybe(s.time), image: photo(s.image) });

  const experience = (e: Experience): Experience => ({
    ...e,
    title: tr(e.title),
    location: tr(e.location),
    summary: tr(e.summary),
    pickup: maybe(e.pickup),
    highlight: maybe(e.highlight),
    image: photo(e.image),
    details: e.details && {
      ...e.details,
      overview: list(e.details.overview),
      highlights: list(e.details.highlights),
      itinerary: e.details.itinerary.map(stop),
      included: list(e.details.included),
      notIncluded: list(e.details.notIncluded),
      goodToKnow: list(e.details.goodToKnow),
      schedule: maybe(e.details.schedule),
      gallery: e.details.gallery.map((g) => ({ ...g, image: photo(g.image) })),
      heroSides: e.details.heroSides?.map(photo),
      films: e.details.films && { title: tr(e.details.films.title), films: e.details.films.films.map(photo) },
    },
  });

  const transfer = (t: Transfer): Transfer => ({ ...t, fromLabel: tr(t.fromLabel), toLabel: tr(t.toLabel) });
  const location = (l: Location): Location => ({ ...l, name: tr(l.name), shortName: maybe(l.shortName), detail: maybe(l.detail) });

  return {
    excursions: catalog.excursions.map(experience),
    activities: catalog.activities.map(experience),
    transfers: catalog.transfers.map(transfer),
    regions: catalog.regions.map((r) => ({ ...r, name: tr(r.name) })),
    locations: catalog.locations.map(location),
  };
}
