import { ArrowRight, Clock3, MapPin, UserRound } from "lucide-react";
import { SearchTrigger } from "@/components/booking/SearchTrigger";
import { FavoriteButton } from "@/components/ui/FavoriteButton";
import { PhotoSlotImage } from "@/components/ui/PhotoSlotImage";
import { Price } from "@/components/ui/Price";
import { Rating } from "@/components/ui/Rating";
import { TrackedLink } from "@/components/ui/TrackedLink";
import { cn } from "@/lib/cn";
import { formatDuration } from "@/lib/format";
import { experienceHref } from "@/lib/catalog";
import type { Experience } from "@/types/catalog";

interface ExperienceCardProps {
  experience: Experience;
  /** `sizes` hint for the responsive image. */
  sizes: string;
  variant?: "default" | "compact";
  listName: string;
}

export function ExperienceCard({ experience: e, sizes, variant = "default", listName }: ExperienceCardProps) {
  const compact = variant === "compact";
  const tab = e.type === "excursion" ? "excursions" : "activities";
  const href = experienceHref(e);
  const item = { id: e.id, name: e.title, list: listName, category: e.type };
  const ctaCls = "inline-flex h-10 shrink-0 items-center gap-1 rounded-md px-1 text-sm font-semibold text-ocean-700 underline-offset-4 group-hover:underline";
  const ctaContent = (
    <>
      {compact ? "Check dates" : "View experience"}
      <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
    </>
  );

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-lg border border-line bg-white shadow-xs transition-[box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:shadow-lift">
      <div className={cn("relative overflow-hidden bg-sand-200", compact ? "aspect-[3/2]" : "aspect-[4/3]")}>
        <PhotoSlotImage
          image={e.image}
          hint={e.imageHint}
          sizes={sizes}
          compact={compact}
          imgClassName="transition-transform duration-700 ease-out group-hover:scale-[1.04]"
        />
        {e.highlight && (
          <span className="absolute left-3 top-3 rounded-sm bg-white px-2 py-1 text-xs font-semibold text-ocean-900 shadow-xs">
            {e.highlight}
          </span>
        )}
        <FavoriteButton id={e.id} name={e.title} className="absolute right-3 top-3" />
      </div>

      <div className={cn("flex flex-1 flex-col", compact ? "p-4" : "p-4 sm:p-5")}>
        <p className="flex items-center gap-1 text-[13px] text-ink-muted">
          <MapPin className="size-3.5 shrink-0" aria-hidden />
          {e.location}
        </p>
        <h3 className={cn("mt-1 font-display font-semibold leading-snug text-ocean-900", compact ? "text-base" : "text-[17px]")}>
          {e.title}
        </h3>
        {!compact && <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-ink-muted">{e.summary}</p>}

        <ul className="mt-3 flex flex-wrap gap-x-3.5 gap-y-1 text-[13px] text-ink-muted">
          <li className="inline-flex items-center gap-1.5">
            <Clock3 className="size-3.5 text-ocean-700" aria-hidden />
            {formatDuration(e.duration)}
          </li>
          {e.pickup && !compact && (
            <li className="inline-flex items-center gap-1.5">
              <UserRound className="size-3.5 text-ocean-700" aria-hidden />
              {e.pickup}
            </li>
          )}
        </ul>

        {e.rating && <Rating value={e.rating.average} count={e.rating.count} className="mt-2.5" />}

        <div className="mt-auto flex items-end justify-between gap-3 pt-4">
          {e.pricing ? (
            <Price pricing={e.pricing} stacked size={compact ? "sm" : "md"} />
          ) : (
            <p className="text-sm leading-tight text-ink-muted">
              <span className="block text-[13px]">Price</span>
              <span className="font-semibold text-ocean-900">On request</span>
            </p>
          )}
          {href ? (
            <TrackedLink stretched href={href} item={item} aria-label={`View experience: ${e.title}`} className={ctaCls}>
              {ctaContent}
            </TrackedLink>
          ) : (
            <SearchTrigger
              stretched
              prefill={{ tab, query: `exp:${e.id}` }}
              item={item}
              aria-label={`Check availability: ${e.title}`}
              className={ctaCls}
            >
              {ctaContent}
            </SearchTrigger>
          )}
        </div>
      </div>
    </article>
  );
}
