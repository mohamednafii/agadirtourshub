import { ExternalLink } from "lucide-react";
import { ReviewCard } from "@/components/cards/ReviewCard";
import { Rating } from "@/components/ui/Rating";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { siteConfig } from "@/config/site";
import { reviewSummary, reviews } from "@/data/reviews";

/**
 * Customer reviews. Renders nothing until genuine data exists and the
 * feature flag is on — fictional testimonials are never shown.
 */
export function Reviews() {
  if (!siteConfig.features.reviews || !reviewSummary || reviews.length === 0) return null;
  const profile = reviewSummary.profileUrl || siteConfig.googleBusinessUrl;

  return (
    <section id="reviews" aria-labelledby="reviews-title" className="scroll-mt-20 py-14 md:py-20">
      <div className="container-page">
        <SectionHeader
          id="reviews-title"
          title="What our travellers say"
          description={
            <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <Rating value={reviewSummary.average} count={reviewSummary.count} />
              <span>{reviewSummary.source === "google" ? "on Google" : "from verified bookings"}</span>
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
                Read all reviews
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
