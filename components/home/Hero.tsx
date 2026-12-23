import { getImageProps } from "next/image";
import { Fragment, type CSSProperties } from "react";
import { BookingSearch } from "@/components/booking/BookingSearch";
import type { Locale } from "@/config/i18n";
import { photos } from "@/data/photos";
import { getI18n } from "@/lib/i18n/server";
import { translate } from "@/lib/i18n/translate";

/**
 * Opening shot: camel riders crossing the dust. The title stands behind them:
 * the photo is drawn twice, and the second copy is only the riders, cut out
 * (scripts/process-images.mjs → buildHeroCutout). The sand fades into the
 * white page, so the hero has no visible edge.
 *
 * Both copies go through Shot so they always line up. Phones in portrait get a
 * narrow crop of the same frame, a third of the weight. The section is pulled up
 * under the sticky header (--header-h in HeaderShell).
 *
 * The first visit starts with the opening (components/site/Opening.tsx): the hero-* classes are
 * the parts it moves. On scroll the title sinks behind the riders.
 */
function Shot({ name, alt }: { name: string; alt: string }) {
  const src = `/images/editorial/${name}`;
  const { props: phone } = getImageProps({ src: `${src}-phone.webp`, alt, fill: true, sizes: "120vw" });
  const { props: full } = getImageProps({
    src: `${src}.webp`,
    alt,
    fill: true,
    sizes: "(min-width: 1024px) 100vw, 170vw",
    loading: "eager",
    fetchPriority: "high",
    className: "object-cover object-[64%_50%] lg:object-[50%_30%]",
  });
  return (
    <picture>
      <source media="(max-width: 640px) and (orientation: portrait)" srcSet={phone.srcSet} sizes={phone.sizes} />
      <img {...full} alt={alt} />
    </picture>
  );
}

/**
 * Each title fills the width of the screen: `size` is compared to the English
 * one. `shift` (in em) moves it down to stand behind the riders, or up when
 * they would hide the dots and tails of the Arabic letters.
 */
const TITLE: Record<Locale, { size: number; shift: number }> = {
  en: { size: 1, shift: 0 },
  fr: { size: 0.87, shift: 0.09 },
  es: { size: 0.81, shift: 0.14 },
  ar: { size: 0.83, shift: -0.2 },
};

export async function Hero() {
  const { t, locale } = await getI18n();
  return (
    <section id="hero" aria-labelledby="hero-title" className="relative z-20 -mt-16 md:-mt-20">
      <div className="relative h-[max(560px,82svh)] overflow-hidden lg:h-[max(640px,100svh)]">
        <div className="hero-settle absolute inset-0 rtl:-scale-x-100">
          <Shot name="camel-riders-dust" alt={translate(locale, photos.riders.alt)} />
          <div aria-hidden className="absolute inset-x-0 top-0 h-3/5 bg-gradient-to-b from-white/60 to-transparent" />
        </div>
        <div className="gutter absolute inset-x-0 top-[88px] text-ink md:top-[100px]">
          {/* Both lines are the title of the page: the first one says what we sell. */}
          <h1 id="hero-title">
            <span className="hero-kicker block text-[17px] font-medium leading-normal md:text-xl md:leading-normal">{t.home.kicker} </span>
            <span
              style={{ "--size": TITLE[locale].size, "--shift": `${TITLE[locale].shift}em` } as CSSProperties}
              className="hero-title type-poster mt-3 -ms-[0.035em] block whitespace-nowrap text-[calc(var(--size)*clamp(4.25rem,20.4vw,9rem))] lg:mt-[calc(1rem+var(--shift))] lg:text-[calc(var(--size)*min(20.6vw,37svh))]"
            >
              <span className="hero-sink block">
                {t.home.title.split(" ").map((word, i) => (
                  <Fragment key={i}>
                    {i > 0 && " "}
                    <span className="hero-word" style={{ "--i": i } as CSSProperties}>{word}</span>
                  </Fragment>
                ))}
              </span>
            </span>
          </h1>
        </div>
        <div aria-hidden className="hero-settle pointer-events-none absolute inset-0 rtl:-scale-x-100">
          <Shot name="camel-riders-cutout" alt="" />
        </div>
        <div aria-hidden className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-white via-white/70 to-transparent" />
      </div>

      <div className="hero-bar gutter relative max-lg:-mt-24 lg:absolute lg:inset-x-0 lg:bottom-12">
        <BookingSearch className="max-lg:p-5 max-lg:pt-1 lg:shadow-[0_24px_60px_-30px_rgb(17_17_17/0.45)]" />
      </div>
    </section>
  );
}
