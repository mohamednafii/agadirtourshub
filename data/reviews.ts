import type { Review, ReviewSummary } from "@/types/catalog";

/**
 * Customer reviews.
 *
 * Intentionally empty: no genuine review data has been supplied. The reviews
 * section stays hidden until both a summary and at least one review exist
 * (and `siteConfig.features.reviews` is enabled). Connect the Google Business
 * Profile API or the booking backend here — never add sample reviews.
 */
export const reviewSummary: ReviewSummary | null = null;

export const reviews: Review[] = [];
