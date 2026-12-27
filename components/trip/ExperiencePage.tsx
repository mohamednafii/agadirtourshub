import Link from "next/link";
import { InlinePrice } from "@/components/ui/Price";
import { TripStage } from "@/components/cards/TripStage";
import { photos } from "@/data/photos";
import { experienceHref } from "@/lib/catalog";
import { getI18n } from "@/lib/i18n/server";
import { translate } from "@/lib/i18n/translate";
import { experienceStructuredData, jsonLd } from "@/lib/seo/structured-data";
import type { DetailedExperience, Experience, ImageAsset, ItineraryStop } from "@/types/catalog";
import { TripBar } from "./TripBar";
import { TripFilms } from "./TripFilms";
import { TripFacts, TripFrame, TripLead, TripPhotos, TripSteps } from "./TripParts";
import { TripRequest } from "./TripRequest";
import type { TripSubject } from "./subject";

/**
 * Page of an excursion or an activity (/excursions/[slug], /activities/[slug]):
 * what the search leads to. Price for the chosen date and group, the plan
 * step by step, photos, and the booking request. Content comes from `details`.
 */
export async function ExperiencePage({ experience: e, others }: { experience: DetailedExperience; others: Experience[] }) {
  const i18n = await getI18n();
  const { t, duration, href } = i18n;
  const d = e.details;
  const excursion = e.type === "excursion";
  const subject: TripSubject = { kind: e.type, id: e.id, title: e.title, pricing: e.pricing };
  const gallery = d.gallery.map((s) => s.image).filter((i): i is ImageAsset => i !== null);

  // Without a written plan, the highlights stand in for it.
  const stops: ItineraryStop[] = d.itinerary.length ? d.itinerary : d.highlights.map((title) => ({ title }));
  const van: ImageAsset = { ...photos.ford, alt: translate(i18n.locale, photos.ford.alt) };
  const steps = withPickup();
  function withPickup(): ItineraryStop[] {
    if (!excursion || !e.pickup || !stops.length) return stops;
    const day = stops.map((s) => (s.kind === "pickup" ? { ...s, image: van } : s));
    if (!day.some((s) => s.kind === "pickup")) day.unshift({ title: t.trip.pickup, description: e.pickup, image: van, kind: "pickup" });
    if (!day.some((s) => s.kind === "dropoff")) day.push({ title: t.trip.back, kind: "dropoff" });
    return day;
  }
  const more = excursion ? t.trip.moreExcursions : t.trip.moreActivities;

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(experienceStructuredData(i18n, e, experienceHref(e))) }} />
      <TripFrame
        image={e.image}
        sides={d.heroSides}
        title={e.title}
        subject={subject}
        facts={
          <>
            {duration(e.duration)}
            {excursion && e.pickup && ` · ${t.trip.pickupIncluded}`}
            <span className="block">{e.location}</span>
            <InlinePrice pricing={e.pricing} className="block" />
          </>
        }
      >
        <TripLead paragraphs={d.overview.length ? d.overview : [e.summary]} />
        <TripSteps title={excursion ? t.trip.theDay : t.trip.howItGoes} note={d.schedule} steps={steps} />
        <TripFacts
          lists={[
            { title: t.trip.included, items: d.included },
            { title: t.trip.notIncluded, items: d.notIncluded },
            { title: t.trip.beforeYouGo, items: d.goodToKnow },
          ]}
        />
      </TripFrame>

      {d.films && <TripFilms {...d.films} />}
      <TripPhotos photos={gallery} />
      <TripRequest subject={subject} />

      {others.length > 0 && (
        <section aria-labelledby="more-title">
          <h2 id="more-title" className="type-title gutter mb-8 md:mb-12">
            <Link href={href(excursion ? "/excursions" : "/activities")}>{more}</Link>
          </h2>
          <TripStage trips={others.slice(0, 4)} listName={excursion ? "More day trips" : "More activities"} />
        </section>
      )}
      <TripBar subject={subject} />
    </>
  );
}
