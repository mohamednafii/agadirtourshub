import { Star } from "lucide-react";
import { cn } from "@/lib/cn";
import { getI18n } from "@/lib/i18n/server";

/** Star rating display. Only render with genuine review data. */
export async function Rating({ value, count, className }: { value: number; count?: number; className?: string }) {
  const { t, fill } = await getI18n();
  const rounded = Math.round(value * 2) / 2;
  return (
    <p className={cn("flex items-center gap-1.5 text-sm", className)}>
      <span className="flex" aria-hidden>
        {Array.from({ length: 5 }, (_, i) => (
          <Star
            key={i}
            className={cn("size-4", i + 1 <= rounded ? "fill-brand text-brand" : i + 0.5 === rounded ? "fill-brand/50 text-brand" : "fill-sand-200 text-sand-300")}
          />
        ))}
      </span>
      <span className="font-semibold text-ink">{value.toFixed(1)}</span>
      {count !== undefined && <span className="text-ink-muted">({count.toLocaleString("en-US")})</span>}
      <span className="sr-only">
        {fill(t.reviews.rated, { value: value.toFixed(1) })}
      </span>
    </p>
  );
}
