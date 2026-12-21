/**
 * Central business configuration.
 *
 * ⚠️  Anything marked `TODO(business)` must be confirmed by AgadirToursHub
 * before launch. Empty values are intentionally hidden in the UI rather than
 * replaced by invented data. See docs/LAUNCH-CHECKLIST.md.
 */

export const siteConfig = {
  name: "AgadirToursHub",
  tagline: "Explore Agadir & Beyond",
  description:
    "Book private airport transfers, day trips and activities in Agadir, Taghazout and across Morocco. Clear prices per vehicle and local drivers and guides.",

  /** Canonical origin, no trailing slash. TODO(business): set NEXT_PUBLIC_SITE_URL. */
  url: (process.env.NEXT_PUBLIC_SITE_URL || "https://www.agadirtourshub.com").replace(/\/$/, ""),

  defaultLocale: "en",
  defaultCurrency: "MAD" as const,

  contact: {
    /**
     * WhatsApp support number in international format, digits only
     * (e.g. 2126XXXXXXXX). TODO(business): set NEXT_PUBLIC_WHATSAPP_NUMBER.
     * WhatsApp is an optional support channel — not the booking mechanism.
     */
    whatsappNumber: (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "").replace(/\D/g, ""),
    /** TODO(business) */
    phone: (process.env.NEXT_PUBLIC_CONTACT_PHONE ?? "").trim(),
    /** TODO(business) */
    email: (process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "").trim(),
    /** City-level location is known; full address TODO(business). */
    city: "Agadir",
    country: "Morocco",
    countryCode: "MA",
    streetAddress: "",
    /** Support hours as stated by the client brief ("24/7 on WhatsApp"). TODO(business): confirm. */
    supportHours: "24/7",
  },

  /** Social profiles. Empty = not rendered. TODO(business). */
  social: {
    instagram: (process.env.NEXT_PUBLIC_SOCIAL_INSTAGRAM ?? "").trim(),
    facebook: (process.env.NEXT_PUBLIC_SOCIAL_FACEBOOK ?? "").trim(),
    tiktok: (process.env.NEXT_PUBLIC_SOCIAL_TIKTOK ?? "").trim(),
    youtube: (process.env.NEXT_PUBLIC_SOCIAL_YOUTUBE ?? "").trim(),
  },

  /** Official Google Business profile (reviews link). TODO(business). */
  googleBusinessUrl: (process.env.NEXT_PUBLIC_GOOGLE_BUSINESS_URL ?? "").trim(),

  /** Feature flags for platform capabilities that ship with the backend. */
  features: {
    /** Native online booking & checkout (backend phase). */
    onlineBooking: false,
    /** Account area for managing bookings (backend phase). */
    myBookings: false,
    /** Show the reviews section — only when genuine review data exists. */
    reviews: false,
  },

  analytics: {
    ga4MeasurementId: (process.env.NEXT_PUBLIC_GA4_ID ?? "").trim(),
    googleAdsId: (process.env.NEXT_PUBLIC_GOOGLE_ADS_ID ?? "").trim(),
  },

  /** Booking API base URL. Empty during the frontend-only phase. */
  bookingApiUrl: (process.env.NEXT_PUBLIC_BOOKING_API_URL ?? "").trim(),
} as const;

export type SiteConfig = typeof siteConfig;

export const hasWhatsApp = siteConfig.contact.whatsappNumber.length >= 8;
