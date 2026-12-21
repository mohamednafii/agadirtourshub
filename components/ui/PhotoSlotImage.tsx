import { Camera } from "lucide-react";
import Image from "next/image";
import { cn } from "@/lib/cn";
import type { ImageAsset } from "@/types/catalog";

interface PhotoSlotImageProps {
  image: ImageAsset | null;
  /** What the photo should show; displayed by the placeholder. */
  hint?: string;
  sizes: string;
  className?: string;
  imgClassName?: string;
  preload?: boolean;
  /** Smaller placeholder text for thumbnails. */
  compact?: boolean;
}

/**
 * Fills its (relatively positioned, sized) parent with the photo, or with a
 * placeholder while the photo hasn't been supplied yet.
 */
export function PhotoSlotImage({ image, hint, sizes, className, imgClassName, preload, compact }: PhotoSlotImageProps) {
  if (image) {
    return (
      <Image
        src={image.src}
        alt={image.alt}
        fill
        sizes={sizes}
        preload={preload}
        className={cn("object-cover", imgClassName)}
        style={{ objectPosition: image.focus ?? "50% 50%" }}
      />
    );
  }

  return (
    <div
      role="img"
      aria-label={hint ? `Photo coming soon: ${hint}` : "Photo coming soon"}
      className={cn(
        "absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[linear-gradient(135deg,var(--color-sand-100),var(--color-sand-200))] p-3 text-center text-ink-subtle",
        className,
      )}
    >
      <Camera className={compact ? "size-5" : "size-7"} strokeWidth={1.5} aria-hidden />
      {hint && <span className={cn("max-w-[24ch] font-medium leading-snug", compact ? "text-xs" : "text-sm")}>{hint}</span>}
    </div>
  );
}
