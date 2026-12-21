/**
 * Analytics boundary. Every tracked interaction goes through `track()` so the
 * vendor (GA4 / Google Ads / a CDP) can change without touching components.
 *
 * Nothing is sent unless GA4 is configured (NEXT_PUBLIC_GA4_ID) and the gtag
 * script is loaded. TODO(legal): add a consent banner (Consent Mode v2)
 * before enabling tracking for EU/UK travellers.
 */

type GtagParams = Record<string, string | number | boolean | undefined>;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

export type AnalyticsEvent =
  /** GA4 recommended event for searches. */
  | { name: "search"; params: { search_term: string; service: string; [k: string]: string | number | undefined } }
  /** User opened a product from a list (card CTA, menu shortcut). */
  | { name: "select_item"; params: { item_id: string; item_name: string; item_list_name: string; item_category?: string } }
  | { name: "select_content"; params: { content_type: string; content_id: string } }
  /** Support contact — a lead signal, NOT a booking. */
  | { name: "contact_support"; params: { channel: "whatsapp" | "email" | "phone"; context: string } }
  | { name: "add_to_wishlist"; params: { item_id: string; item_name: string } }
  /** Booking request or contact form sent to the team (not a paid booking). */
  | { name: "generate_lead"; params: { service: string } };

export function track(event: AnalyticsEvent): void {
  if (typeof window === "undefined") return;
  if (process.env.NODE_ENV === "development") {
    console.debug("[analytics]", event.name, event.params);
  }
  window.gtag?.("event", event.name, event.params as GtagParams);
}
