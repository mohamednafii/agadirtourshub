import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import { SearchTrigger } from "@/components/booking/SearchTrigger";
import { cn } from "@/lib/cn";
import type { Destination } from "@/types/catalog";

export function DestinationCard({
  destination: d,
  sizes,
  feature = false,
  className,
}: {
  destination: Destination;
  sizes: string;
  feature?: boolean;
  className?: string;
}) {
  return (
    <article className={cn("group relative isolate overflow-hidden rounded-lg bg-ocean-800", className)}>
      <Image
        src={d.image.src}
        alt={d.image.alt}
        fill
        sizes={sizes}
        className="-z-10 object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
        style={{ objectPosition: d.image.focus ?? "50% 50%" }}
      />
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,rgb(4_26_45/0.94)_0%,rgb(4_26_45/0.72)_38%,rgb(4_26_45/0.15)_72%,rgb(4_26_45/0)_100%)]"
      />

      <div className={cn("flex h-full flex-col justify-end", feature ? "p-6 md:p-8" : "p-4 sm:p-5")}>
        <p className={cn("text-[11px] font-semibold uppercase tracking-[0.12em] sm:text-[12px]", feature ? "text-sun-400" : "text-white/75")}>
          {d.kicker}
        </p>
        <h3 className={cn("mt-1 font-bold leading-tight text-white", feature ? "text-3xl md:text-4xl" : "text-lg sm:text-xl md:text-2xl")}>
          {d.name}
        </h3>
        <p
          className={cn(
            "mt-2 text-white/85",
            feature ? "max-w-md text-[15px] leading-relaxed md:text-base" : "line-clamp-2 text-sm max-sm:hidden",
          )}
        >
          {d.description}
        </p>
        <div className={cn("flex items-center justify-between gap-3", feature ? "mt-4" : "mt-2 sm:mt-3")}>
          {d.fromAgadir ? <span className="text-[13px] font-medium leading-tight text-white/80">{d.fromAgadir}</span> : <span />}
          <SearchTrigger
            stretched
            prefill={{ tab: "excursions", query: `dst:${d.id}` }}
            item={{ id: d.id, name: d.name, list: "Destinations", category: "destination" }}
            aria-label={`Explore ${d.name}`}
            className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-white/15 text-white ring-1 ring-white/30 backdrop-blur-[2px] transition-colors group-hover:bg-white group-hover:text-ocean-900"
          >
            <ArrowUpRight className="size-5" aria-hidden />
          </SearchTrigger>
        </div>
      </div>
    </article>
  );
}
