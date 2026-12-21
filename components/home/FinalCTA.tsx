import { ArrowRight, Plane } from "lucide-react";
import Image from "next/image";
import { SearchTrigger } from "@/components/booking/SearchTrigger";

/**
 * Closing call to action over the Agadir bay panorama. Copy sits bottom-left
 * over the sea, where a progressive navy gradient keeps it readable while the
 * sunset, beach and kasbah stay bright.
 */
export function FinalCTA() {
  return (
    <section aria-labelledby="cta-title" className="container-page pb-16 md:pb-24">
      <div className="relative isolate flex min-h-[520px] flex-col justify-end overflow-hidden rounded-xl bg-ocean-900 shadow-panel sm:min-h-[480px] lg:min-h-[540px]">
        <Image
          src="/images/hero/agadir-bay-sunset-panorama.webp"
          alt="Agadir bay at sunset: the long sandy beach, palm-lined promenade and the kasbah hill above the city"
          fill
          sizes="(min-width: 1280px) 1216px, (min-width: 860px) 100vw, 930px"
          className="-z-10 object-cover object-[84%_50%] md:object-[50%_58%]"
        />
        <div
          aria-hidden
          className="absolute inset-0 -z-10 bg-[linear-gradient(0deg,rgb(4_26_45/0.92)_0%,rgb(4_26_45/0.66)_34%,rgb(4_26_45/0.12)_66%,rgb(4_26_45/0)_100%)] md:bg-[linear-gradient(0deg,rgb(4_26_45/0.88)_0%,rgb(4_26_45/0.5)_36%,rgb(4_26_45/0)_68%),linear-gradient(90deg,rgb(4_26_45/0.55)_0%,rgb(4_26_45/0)_55%)]"
        />

        <div className="flex flex-col gap-7 p-6 sm:p-8 md:flex-row md:items-end md:justify-between md:p-10 lg:p-12">
          <div className="max-w-xl">
            <h2 id="cta-title" className="text-h2 font-bold text-white [text-shadow:0_2px_20px_rgb(4_26_45/0.4)]">
              Discover Morocco, your way.
            </h2>
            <p className="mt-3 text-base leading-relaxed text-white/85 md:text-[17px]">
              Transfers, day trips and activities across Agadir and beyond — planned in one place.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <SearchTrigger
              prefill={{ tab: "excursions" }}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-md bg-sun-500 px-6 font-display text-[15px] font-bold text-ocean-950 shadow-lift transition-colors hover:bg-sun-600"
            >
              Explore experiences
              <ArrowRight className="size-4" aria-hidden />
            </SearchTrigger>
            <SearchTrigger
              prefill={{ tab: "transfers" }}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-md border border-white/45 bg-ocean-950/30 px-6 text-[15px] font-semibold text-white backdrop-blur-[2px] transition-colors hover:border-white hover:bg-white/10"
            >
              <Plane className="size-4" aria-hidden />
              Find a transfer
            </SearchTrigger>
          </div>
        </div>
      </div>
    </section>
  );
}
