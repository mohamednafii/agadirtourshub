import Image from "next/image";
import { cn } from "@/lib/cn";
import type { ImageAsset } from "@/types/catalog";
import { Film } from "./Film";

interface PhotoProps {
  image: ImageAsset;
  sizes: string;
  className?: string;
  /** Main photo of the page: loaded first. */
  priority?: boolean;
  /** Where the pause button of a film sits. */
  controlClassName?: string;
}

/**
 * A catalogue photo filling its frame. When the photo has a film, the film
 * fades in over it once it plays; the photo alone stays for visitors who
 * prefer no motion or save data.
 */
export function Photo({ image, sizes, className, priority, controlClassName }: PhotoProps) {
  return (
    <>
      <Image
        src={image.src}
        alt={image.alt}
        fill
        sizes={sizes}
        {...(priority ? { preload: true, fetchPriority: "high" as const } : {})}
        className={cn("object-cover", className)}
        style={{ objectPosition: image.focus }}
      />
      {image.film && <Film src={image.film} className={className} controlClassName={controlClassName} />}
    </>
  );
}
