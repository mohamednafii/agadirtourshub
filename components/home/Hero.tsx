import Image from "next/image";
import { BookingSearch } from "@/components/booking/BookingSearch";

/**
 * Hero photo: Agadir's seafront promenade at sunset — the bay and sky on the
 * left (room for the headline), the kasbah hill and the palm-lined promenade
 * on the right.
 *
 * Phones: the photo is a band behind the copy and the panel straddles its
 * bottom edge. From tablet up the photo fills the whole hero, so it shows
 * around and below the search panel. The copy block's minimum height leaves
 * an open band of photo above the panel; on xl it grows with the viewport
 * width but is capped by its height, keeping the whole panel above the fold. 1024–1279 keeps natural flow so
 * the Search button stays above a 768px fold.
 *
 * The hero is pulled up under the sticky header (65px / 73px with its border),
 * which is transparent while it sits on the photo (see HeaderShell); the top
 * padding adds the header height back.
 */
export function Hero() {
  return (
    <section aria-labelledby="hero-title" className="relative -mt-[65px] md:z-20 md:-mt-[73px] md:pb-12 lg:pb-14">
      {/* Phones: photo band behind the copy, panel straddling its edge. Tablet up: full-bleed photo behind the whole hero, panel included. */}
      <div className="absolute inset-x-0 top-0 h-[505px] overflow-hidden bg-ocean-900 md:bottom-0 md:h-auto">
        <Image
          src="/images/hero/agadir-promenade-kasbah-sunset.webp"
          alt="Agadir’s palm-lined seafront promenade at sunset, with the sandy beach, the bay and the kasbah on the hill above the city"
          width={1672}
          height={941}
          preload
          fetchPriority="high"
          sizes="(min-width: 1280px) 100vw, (min-width: 768px) 1400px, 750px"
          className="absolute inset-0 size-full object-cover object-[80%_50%] md:object-[60%_50%] lg:object-[50%_40%] xl:object-[50%_35%]"
        />
        {/* Progressive navy shading: strongest behind the copy, clear over the kasbah and promenade. */}
        <div
          aria-hidden
          className="absolute inset-0 bg-[linear-gradient(180deg,rgb(4_26_45/0.62)_0%,rgb(4_26_45/0.4)_38%,rgb(4_26_45/0.22)_62%,rgb(4_26_45/0.55)_100%)] md:bg-[linear-gradient(90deg,rgb(4_26_45/0.74)_0%,rgb(4_26_45/0.52)_30%,rgb(4_26_45/0.14)_56%,rgb(4_26_45/0)_72%)]"
        />
        {/* Keeps the transparent header readable over the bright sky. */}
        <div aria-hidden className="absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-ocean-950/55 to-transparent" />
        <div aria-hidden className="absolute inset-x-0 bottom-0 hidden h-64 bg-gradient-to-t from-ocean-950/60 to-transparent md:block" />
      </div>

      <div className="container-page relative pt-[101px] sm:pt-[113px] md:pt-[137px] lg:pt-[153px]">
        <div className="min-h-[280px] max-w-[640px] sm:min-h-[260px] md:min-h-[258px] lg:min-h-0 xl:min-h-[clamp(250px,calc(min(36vw,calc(100svh-210px))-190px),510px)]">
          <h1 id="hero-title" className="text-display font-extrabold text-white [text-shadow:0_2px_24px_rgb(4_26_45/0.35)] md:max-w-[15ch]">
            Your next adventure starts in Agadir.
          </h1>
          <p className="mt-4 max-w-[520px] text-base leading-relaxed text-white/90 sm:text-[17px] md:mt-5 md:max-w-[440px] md:text-lg lg:max-w-[480px]">
            Book private transfers, day trips and authentic Moroccan experiences — all in one place.
          </p>
        </div>
        <div className="mt-7 sm:mt-9 md:mt-12 lg:mt-14 xl:mt-0">
          <BookingSearch />
        </div>
      </div>
    </section>
  );
}
