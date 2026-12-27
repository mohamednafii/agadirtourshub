import { Check } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { Faq } from "@/components/ui/Faq";
import { Photo } from "@/components/ui/Photo";
import { getCatalog } from "@/lib/catalog/server";
import { HUBS, hubQuestions, type HubId } from "@/lib/hubs";
import { getI18n } from "@/lib/i18n/server";
import { translate } from "@/lib/i18n/translate";
import { hubStructuredData, jsonLd } from "@/lib/seo/structured-data";

/**
 * Listing page of the day trips, the activities or the transfers: a large
 * title, the photos (children), the questions people ask, and the way to the
 * two other listings.
 */
export async function HubPage({ hub, children }: { hub: HubId; children: ReactNode }) {
  const i18n = await getI18n();
  const { t, locale, href } = i18n;
  const catalog = await getCatalog(locale);
  const { heading, intro } = t.server.hubs[hub];
  const questions = hubQuestions(i18n, hub, catalog);
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(hubStructuredData(i18n, hub, catalog, questions)) }} />
      <header className="gutter pb-10 pt-10 md:pb-14 md:pt-12">
        <h1 className="type-poster text-[clamp(3.5rem,8.6vw,10rem)] max-md:max-w-[11ch]">{heading}</h1>
        <p className="mt-7 max-w-[62ch] text-xl leading-relaxed text-ink-muted md:mt-9">{intro}</p>
        <ul className="mt-6 flex flex-wrap gap-x-7 gap-y-2 text-[17px] font-medium">
          {[t.trip.payLater, t.trip.freeCancellation, ...(hub === "excursions" ? [t.trip.pickupIncluded] : [])].map((text) => (
            <li key={text} className="flex items-center gap-2">
              <Check className="size-[18px] shrink-0" strokeWidth={2} aria-hidden />
              {text}
            </li>
          ))}
        </ul>
      </header>

      {children}

      <Faq title={t.home.faqTitle} items={questions} />

      <ul className="grid md:grid-cols-2">
        {HUBS.filter((h) => h.id !== hub).map((h) => (
          <li key={h.id} className="group relative isolate aspect-[4/3] overflow-hidden bg-ink lg:aspect-[3/2]">
            <Photo
              image={{ ...h.photo, alt: translate(locale, h.photo.alt) }}
              sizes="(min-width: 768px) 60vw, 110vw"
              className="-z-10 transition-transform duration-[1200ms] ease-out-soft group-hover:scale-[1.03]"
            />
            <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-1/2 bg-gradient-to-t from-black/70 to-transparent" />
            <h2 className="type-title absolute inset-x-0 bottom-0 p-5 text-white md:p-8">
              <Link href={href(h.path)} className="outline-offset-8 after:absolute after:inset-0 after:content-['']">
                {t.server.hubs[h.id].heading}
              </Link>
            </h2>
          </li>
        ))}
      </ul>
    </>
  );
}
