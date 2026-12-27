import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { TripStage } from "@/components/cards/TripStage";
import { PhotoStrips } from "@/components/ui/PhotoStrips";
import { getCatalog } from "@/lib/catalog/server";
import { fill } from "@/lib/i18n";
import { getI18n } from "@/lib/i18n/server";

/** Large photos in the row; the other trips follow as strips. */
const LARGE = 4;

export async function DayTrips() {
  const { t, locale, href } = await getI18n();
  const { excursions } = await getCatalog(locale);
  if (!excursions.length) return null;
  const others = excursions.slice(LARGE);
  return (
    <section id="excursions" aria-labelledby="excursions-title" className="scroll-mt-16 pt-20 md:scroll-mt-20 md:pt-28">
      <h2 id="excursions-title" className="type-title gutter mb-8 md:mb-12">
        <Link href={href("/excursions")}>{t.home.excursionsTitle}</Link>
      </h2>
      <TripStage trips={excursions.slice(0, LARGE)} listName="Day trips" />
      {/* All the other trips in one link: a strip of photo each. */}
      {others.length > 0 && (
        <Link href={href("/excursions")} className="group mt-1 grid lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
          <PhotoStrips images={others.flatMap((e) => e.image ?? [])} sizes="420px" className="h-36 gap-1 sm:h-48 lg:order-2 lg:h-[clamp(200px,30svh,300px)]" />
          <span className="gutter flex items-center justify-between gap-6 pt-6 lg:pe-10 lg:pt-0">
            <span className="min-w-0 text-[clamp(2.25rem,1.2rem+2.4vw,4rem)] font-medium leading-none tracking-[-0.035em] decoration-2 underline-offset-8 [font-stretch:82%] group-hover:underline">{fill(t.nav.allExcursions, { n: excursions.length })}</span>
            <ArrowRight aria-hidden strokeWidth={1.5} className="size-9 shrink-0 transition-transform duration-500 ease-out-soft group-hover:translate-x-2 lg:size-12 rtl:-scale-x-100 rtl:group-hover:-translate-x-2" />
          </span>
        </Link>
      )}
    </section>
  );
}
