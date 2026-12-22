import Image from "next/image";
import { SearchTrigger } from "@/components/booking/SearchTrigger";
import { photos } from "@/data/photos";
import { getI18n } from "@/lib/i18n/server";
import { translate } from "@/lib/i18n/translate";

/** Closing shot: Agadir bay at sunset, edge to edge. */
export async function FinalCTA() {
  const { t, locale } = await getI18n();
  return (
    <section aria-labelledby="cta-title" className="relative isolate flex h-[92svh] max-h-[1000px] min-h-[560px] flex-col justify-end overflow-hidden bg-ink">
      <Image
        src={photos.baySunset.src}
        alt={translate(locale, photos.baySunset.alt)}
        fill
        sizes="(min-width: 1024px) 115vw, 240vw"
        className="photo-drift -z-10 object-cover object-[30%_45%]"
      />
      <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-3/5 bg-gradient-to-t from-black/70 to-transparent" />
      <div className="gutter flex flex-col gap-8 pb-10 md:flex-row md:items-end md:justify-between md:pb-14">
        <h2 id="cta-title" className="type-poster text-[clamp(3.75rem,11vw,11rem)] text-white">
          {t.home.ctaTitle}
        </h2>
        <SearchTrigger
          prefill={{ tab: "excursions" }}
          className="inline-flex h-16 shrink-0 items-center justify-center bg-white px-10 text-[17px] font-semibold text-ink transition-colors hover:bg-white/85"
        >
          {t.home.ctaButton}
        </SearchTrigger>
      </div>
    </section>
  );
}
