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
      <TripStage trips={excursions} listName="Day trips" />
    </section>
  );
}
