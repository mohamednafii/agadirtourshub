import { Star } from "lucide-react";
import { cn } from "@/lib/cn";

/** Star rating display. Only render with genuine review data. */
export function Rating({ value, count, className }: { value: number; count?: number; className?: string }) {
  const rounded = Math.round(value * 2) / 2;
  return (
    <p className={cn("flex items-center gap-1.5 text-sm", className)}>
      <span className="flex" aria-hidden>
        {Array.from({ length: 5 }, (_, i) => (
          <Star
            key={i}
            className={cn("size-4", i + 1 <= rounded ? "fill-sun-500 text-sun-500" : i + 0.5 === rounded ? "fill-sun-500/50 text-sun-500" : "fill-sand-200 text-sand-300")}
          />
        ))}
      </span>
      <span className="font-semibold text-ink">{value.toFixed(1)}</span>
      {count !== undefined && <span className="text-ink-muted">({count.toLocaleString("en-US")})</span>}
      <span className="sr-only">
        Rated {value.toFixed(1)} out of 5{count !== undefined ? ` from ${count} reviews` : ""}
      </span>
    </p>
  );
}
