import Link from "next/link";
import { TripStage } from "@/components/cards/TripStage";
import { getCatalog } from "@/lib/catalog/server";
import { getI18n } from "@/lib/i18n/server";

export async function DayTrips() {
  const { t, locale, href } = await getI18n();
  const { excursions } = await getCatalog(locale);
  if (!excursions.length) return null;
  return (
    <section id="excursions" aria-labelledby="excursions-title" className="scroll-mt-16 pt-20 md:scroll-mt-20 md:pt-28">
      <h2 id="excursions-title" className="type-title gutter mb-8 md:mb-12">
        <Link href={href("/excursions")}>{t.home.excursionsTitle}</Link>
      </h2>
      {/* The first five: they fill the width of a screen. The page lists them all. */}
      <TripStage trips={excursions.slice(0, 5)} listName="Day trips" />
      {excursions.length > 5 && (
        <p className="gutter mt-7">
          <Link href={href("/excursions")} className="inline-flex min-h-11 items-center text-[17px] font-medium underline decoration-1 underline-offset-[6px] hover:decoration-2">
            {t.nav.allExcursions}
          </Link>
        </p>
      )}
    </section>
  );
}
