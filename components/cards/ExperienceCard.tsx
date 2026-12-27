import Image from "next/image";
import { InlinePrice } from "@/components/ui/Price";
import { TrackedLink } from "@/components/ui/TrackedLink";
import { experienceHref } from "@/lib/catalog";
import { cn } from "@/lib/cn";
import { getI18n } from "@/lib/i18n/server";
import type { Experience } from "@/types/catalog";

interface ExperienceCardProps {
  experience: Experience;
  /** `sizes` hint for the responsive image. */
  sizes: string;
  listName: string;
  /** Shape of the photo. */
  frameClassName?: string;
  /** In view when the page opens: loaded first. */
  priority?: boolean;
}

/** A tall photo, a name, and the two facts people choose by. The whole card is the link. */
export async function ExperienceCard({ experience: e, sizes, listName, frameClassName = "aspect-[3/4]", priority }: ExperienceCardProps) {
  const { t, duration, href } = await getI18n();
  const item = { id: e.id, name: e.title, list: listName, category: e.type };

  return (
    <article className="group relative">
      <div className={cn("relative overflow-hidden bg-ink", frameClassName)}>
        {e.image && (
          <Image
            src={e.image.src}
            alt={e.image.alt}
            fill
            sizes={sizes}
            {...(priority ? { preload: true, fetchPriority: "high" as const } : {})}
            className="object-cover transition-transform duration-[1200ms] ease-out-soft group-hover:scale-[1.04]"
            style={{ objectPosition: e.image.focus }}
          />
        )}
      </div>
      <h3 className="mt-4 text-[1.375rem] leading-tight tracking-[-0.015em]">
        <TrackedLink stretched href={href(experienceHref(e))} item={item} className="text-start">
          {e.title}
        </TrackedLink>
      </h3>
      <p className="mt-1 flex justify-between gap-4 text-[15px] text-ink-muted">
        <span>{duration(e.duration)}</span>
        <InlinePrice pricing={e.pricing} className="text-end" />
      </p>
      {e.type === "excursion" && e.pickup && <p className="text-[15px] text-ink-muted">{t.trip.pickupIncluded}</p>}
    </article>
  );
}
