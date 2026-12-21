import { BadgeCheck } from "lucide-react";
import { Rating } from "@/components/ui/Rating";
import type { Review } from "@/types/catalog";

export function ReviewCard({ review: r }: { review: Review }) {
  const date = new Date(r.date).toLocaleDateString("en-GB", { month: "long", year: "numeric" });
  return (
    <figure className="flex h-full flex-col rounded-lg border border-line bg-white p-5 sm:p-6">
      <Rating value={r.rating} />
      <blockquote className="mt-3 flex-1 text-[15px] leading-relaxed text-ink">“{r.text}”</blockquote>
      <figcaption className="mt-5 flex items-center justify-between gap-3 border-t border-line pt-4 text-sm">
        <span>
          <span className="block font-semibold text-ink">
            {r.authorName}
            {r.authorCountry && <span className="font-normal text-ink-muted"> · {r.authorCountry}</span>}
          </span>
          <span className="text-[13px] text-ink-muted">
            {r.serviceLabel ? `${r.serviceLabel} · ` : ""}
            {date}
          </span>
        </span>
        {r.verifiedBooking && (
          <span className="inline-flex items-center gap-1 text-[13px] font-medium text-success">
            <BadgeCheck className="size-4" aria-hidden />
            Verified booking
          </span>
        )}
      </figcaption>
    </figure>
  );
}
