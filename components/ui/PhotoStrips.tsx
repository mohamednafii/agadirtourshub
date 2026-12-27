import Image from "next/image";
import { cn } from "@/lib/cn";
import type { ImageAsset } from "@/types/catalog";

/**
 * Many photos in little room: narrow strips side by side, and the one under the
 * cursor opens up. Decoration only — the link around it says where it goes.
 */
export function PhotoStrips({ images, sizes, className }: { images: ImageAsset[]; sizes: string; className?: string }) {
  return (
    <span aria-hidden className={cn("flex overflow-hidden", className)}>
      {images.map((image, i) => (
        <span key={`${image.src}-${i}`} className="relative min-w-0 flex-1 overflow-hidden bg-sand-200 transition-[flex-grow] duration-700 ease-out-soft lg:hover:grow-[4]">
          <Image src={image.src} alt="" fill sizes={sizes} className="object-cover" style={{ objectPosition: image.focus }} />
        </span>
      ))}
    </span>
  );
}
