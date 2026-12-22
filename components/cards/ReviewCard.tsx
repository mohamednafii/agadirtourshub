import { BadgeCheck } from "lucide-react";
import { Rating } from "@/components/ui/Rating";
import { getI18n } from "@/lib/i18n/server";
import type { Review } from "@/types/catalog";

export async function ReviewCard({ review: r }: { review: Review }) {
  const { t, monthYear } = await getI18n();
  const written = new Date(r.date);
  const date = monthYear(written.getFullYear(), written.getMonth());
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
            {t.reviews.verifiedBooking}
          </span>
        )}
      </figcaption>
    </figure>
  );
}
