import Link from "next/link";
import { InlinePrice } from "@/components/ui/Price";
import { photos, transferPhoto } from "@/data/photos";
import type { TransferRoute } from "@/lib/booking/transfer-route";
import { getI18n } from "@/lib/i18n/server";
import { translate } from "@/lib/i18n/translate";
import { jsonLd, transferStructuredData } from "@/lib/seo/structured-data";
import type { ImageAsset, ItineraryStop, Transfer } from "@/types/catalog";
import { TripBar } from "./TripBar";
import { TripFacts, TripFrame, TripLead, TripSteps } from "./TripParts";
import { TripRequest } from "./TripRequest";
import type { TripSubject } from "./subject";

/** Page of a transfer (/transfers/[route]): price, what happens, and the request form. */
export async function TransferPage({ route: r, slug, others }: { route: TransferRoute; slug: string; others: Transfer[] }) {
  const i18n = await getI18n();
  const { t, locale, fill, minutes, href } = i18n;
  const copy = t.transfer;
  const photo = (image: ImageAsset): ImageAsset => ({ ...image, alt: translate(locale, image.alt) });
  const listed = r.listed;
  // A route saved without a price reaches the site as 0.
  const pricing = listed && listed.pricing.amount > 0 ? listed.pricing : null;
  const time = listed?.duration.minMinutes ? minutes(listed.duration.minMinutes) : null;
  const subject: TripSubject = {
    kind: "transfer",
    id: slug,
    title: fill(copy.title, { from: r.fromLabel, to: r.toLabel }),
    pricing,
    route: { fromId: r.from.id, toId: r.to.id },
  };
  const fromAirport = r.from.kind === "airport";
  const toAirport = r.to.kind === "airport";

  const steps: ItineraryStop[] = [
    {
      title: copy.driver,
      description: fromAirport ? copy.driverAirport : fill(copy.driverHotel, { place: r.fromLabel }),
      image: photo(photos.ford),
      kind: "pickup",
    },
    {
      title: time ? fill(copy.roadTime, { time }) : copy.road,
      description: `${listed?.distanceKm ? `${fill(copy.distance, { n: listed.distanceKm })} ` : ""}${copy.justYou}`,
      image: photo(photos.peugeot),
    },
    { title: r.toLabel, description: toAirport ? copy.terminal : copy.door, image: photo(photos.peugeotRear), ...(toAirport ? {} : { kind: "dropoff" as const }) },
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(transferStructuredData(i18n, r, subject.title, `/transfers/${slug}`)) }} />
      <TripFrame
        image={photo(transferPhoto(r.to.id))}
        subject={subject}
        title={
          <>
            {r.fromLabel} <span aria-hidden>{t.arrow}</span>
            <span className="sr-only">{copy.to}</span> {r.toLabel}
          </>
        }
        facts={
          <>
            {copy.kind}
            {time && ` · ${time}`}
            <InlinePrice pricing={pricing} className="block" />
          </>
        }
      >
        <TripLead paragraphs={[copy.lead]} />
        <TripSteps title={t.trip.howItGoes} steps={steps} />
        <TripFacts
          lists={[
            { title: t.trip.included, items: copy.included },
            { title: t.trip.beforeYouGo, items: copy.beforeYouGo },
          ]}
        />
      </TripFrame>

      <TripRequest subject={subject} />

      {others.length > 0 && (
        <section aria-labelledby="more-title" className="gutter pb-20 md:pb-32">
          <h2 id="more-title" className="type-title mb-8 md:mb-12">
            <Link href={href("/transfers")}>{t.trip.otherRoutes}</Link>
          </h2>
          <ul className="border-t border-line">
            {others.map((o) => (
              <li key={o.id} className="border-b border-line">
                <Link href={href(`/transfers/${o.slug}`)} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-6 transition-colors hover:text-ink-muted">
                  <span className="text-[1.375rem] leading-tight tracking-[-0.015em] md:text-[1.75rem]">
                    {o.fromLabel} <span aria-hidden>{t.arrow}</span>
                    <span className="sr-only">{copy.to}</span> {o.toLabel}
                  </span>
                  <InlinePrice pricing={o.pricing.amount > 0 ? o.pricing : null} className="text-[15px] text-ink-muted" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      <TripBar subject={subject} />
    </>
  );
}
