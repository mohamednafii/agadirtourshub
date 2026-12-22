import { ExternalLink } from "lucide-react";
import { ReviewCard } from "@/components/cards/ReviewCard";
import { Rating } from "@/components/ui/Rating";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { siteConfig } from "@/config/site";
import { reviewSummary, reviews } from "@/data/reviews";
import { getI18n } from "@/lib/i18n/server";

/**
 * Customer reviews. Renders nothing until genuine data exists and the
 * feature flag is on — fictional testimonials are never shown.
 */
export async function Reviews() {
  if (!siteConfig.features.reviews || !reviewSummary || reviews.length === 0) return null;
  const { t } = await getI18n();
  const profile = reviewSummary.profileUrl || siteConfig.googleBusinessUrl;

  return (
    <section id="reviews" aria-labelledby="reviews-title" className="scroll-mt-20 py-14 md:py-20">
      <div className="container-page">
        <SectionHeader
          id="reviews-title"
          title={t.reviews.title}
          description={
            <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <Rating value={reviewSummary.average} count={reviewSummary.count} />
              <span>{reviewSummary.source === "google" ? t.reviews.google : t.reviews.verified}</span>
            </span>
          }
          action={
            profile ? (
              <a
                href={profile}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center gap-2 rounded-md border border-line-strong bg-white px-4 text-[15px] font-semibold text-ocean-900 hover:border-ocean-600"
              >
                {t.reviews.all}
                <ExternalLink className="size-4" aria-hidden />
              </a>
            ) : undefined
          }
        />
        <ul className="grid gap-4 md:grid-cols-3">
          {reviews.slice(0, 3).map((r) => (
            <li key={r.id}>
              <ReviewCard review={r} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
