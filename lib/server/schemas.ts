import { z } from "zod";
import { defaultLocale, locales } from "@/config/i18n";

/**
 * Request bodies and query strings accepted by the API, with the same rules
 * the admin and the website forms already follow.
 */

// --- Building blocks ------------------------------------------------------------

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** Empty strings count as "not given". */
const blankToNull = (v: unknown) => (typeof v === "string" && !v.trim() ? null : v);

/** Trimmed text with length limits. */
const text = (max: number, min = 0) => z.string().trim().min(min).max(max);

/** Optional text: absent, null or blank → null. */
const optText = (max: number) => z.preprocess(blankToNull, z.string().trim().max(max).nullish()).transform((v) => v ?? null);

const code = z.string().trim().min(2).max(64).regex(SLUG_RE, "Use lowercase letters, digits and dashes");
const slug = z.string().trim().min(2).max(120).regex(SLUG_RE, "Use lowercase letters, digits and dashes");
const optCode = z.preprocess(blankToNull, code.nullish()).transform((v) => v ?? null);

const isoDate = z
  .string()
  .trim()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Use the format YYYY-MM-DD")
  .refine((s) => {
    const d = new Date(`${s}T00:00:00Z`);
    return !Number.isNaN(d.getTime()) && d.toISOString().startsWith(s);
  }, "Not a valid date");

/** "14:30" or "14:30:00" → "14:30:00". */
const isoTime = z
  .string()
  .trim()
  .regex(/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/, "Use the format HH:MM")
  .transform((s) => (s.length === 5 ? `${s}:00` : s));

const optDate = z.preprocess(blankToNull, isoDate.nullish()).transform((v) => v ?? null);
const optTime = z.preprocess(blankToNull, isoTime.nullish()).transform((v) => v ?? null);

/** Numbers may arrive as numbers or numeric strings. */
const toNumber = (v: unknown) => (typeof v === "string" && v.trim() !== "" && !Number.isNaN(Number(v)) ? Number(v) : v);
const money = z.preprocess(toNumber, z.number().min(0).max(99_999_999));
const optMoney = z.preprocess(blankToNull, money.nullish()).transform((v) => v ?? null);
const int = (min: number, max: number) => z.preprocess(toNumber, z.number().int().min(min).max(max));

const email = z.string().trim().max(190).pipe(z.email("Enter a valid email address"));
const name = text(120, 2);
const phone = z
  .string()
  .trim()
  .min(6)
  .max(40)
  .regex(/^[0-9+()\-.\s]+$/, "Use digits, spaces and + ( ) - only");
const longText = optText(3000);
const lineList = z.array(z.string().trim().min(1).max(500)).default([]);

export const EXPERIENCE_TYPES = ["excursion", "activity"] as const;
export const PUBLISH_STATUSES = ["draft", "published"] as const;
export const PRICE_BASES = ["per_person", "per_vehicle", "per_group"] as const;
export const PRICE_QUALIFIERS = ["from", "fixed"] as const;
export const CURRENCIES = ["MAD", "EUR", "USD", "GBP"] as const;
export const BOOKING_STATUSES = ["pending", "confirmed", "rejected", "cancelled", "completed"] as const;
export const SERVICE_TYPES = ["excursion", "activity", "transfer"] as const;
export const BOOKING_SOURCES = ["website", "whatsapp", "phone", "email", "other"] as const;
export const TRIP_TYPES = ["one_way", "round_trip"] as const;
export const MESSAGE_STATUSES = ["new", "read", "replied", "archived"] as const;

// --- Auth -------------------------------------------------------------------------

export const LoginIn = z.object({
  email: text(190, 3),
  password: z.string().min(1).max(200),
});

export const PasswordChangeIn = z.object({
  current_password: z.string().min(1).max(200),
  new_password: z.string().min(10, "Use at least 10 characters").max(200),
});

// --- Experiences -------------------------------------------------------------------

const ItineraryStop = z.object({
  title: text(160, 1),
  description: optText(1000),
  time: optText(40),
});

export const ExperienceIn = z
  .object({
    code,
    slug,
    type: z.enum(EXPERIENCE_TYPES),
    status: z.enum(PUBLISH_STATUSES).default("draft"),
    title: text(160, 2),
    location: text(120, 1),
    destination_code: code,
    summary: text(2000, 1),
    badge: optText(40),
    duration_min_minutes: int(15, 10080),
    duration_max_minutes: z.preprocess(blankToNull, int(15, 10080).nullish()).transform((v) => v ?? null),
    pickup: optText(160),
    schedule: optText(160),
    price_amount: optMoney,
    price_currency: z.enum(CURRENCIES).default("MAD"),
    price_basis: z.preprocess(blankToNull, z.enum(PRICE_BASES).nullish()).transform((v) => v ?? null),
    price_qualifier: z.enum(PRICE_QUALIFIERS).default("from"),
    price_confirmed: z.boolean().default(false),
    has_page: z.boolean().default(true),
    overview: lineList,
    highlights: lineList,
    itinerary: z.array(ItineraryStop).default([]),
    included: lineList,
    not_included: lineList,
    good_to_know: lineList,
    content_confirmed: z.boolean().default(false),
    sort_order: int(-32768, 32767).default(0),
  })
  .refine((e) => e.duration_max_minutes === null || e.duration_max_minutes >= e.duration_min_minutes, {
    path: ["duration_max_minutes"],
    message: "must be greater than the minimum duration",
  });
export type ExperienceInput = z.output<typeof ExperienceIn>;

export const StatusIn = z.object({ status: z.enum(PUBLISH_STATUSES) });

/** Only the fields sent are changed. */
export const PhotoUpdateIn = z.object({
  alt_text: optText(255).optional(),
  hint: optText(160).optional(),
  focus: z
    .preprocess(blankToNull, z.string().trim().max(20).regex(/^\d{1,3}% \d{1,3}%$/, 'Use the format "50% 50%"').nullish())
    .transform((v) => v ?? null)
    .optional(),
  is_cover: z.boolean().nullish(),
});

export const ReorderIn = z.object({ photo_ids: z.array(z.number().int()) });

// --- Transfers -----------------------------------------------------------------------

export const TransferIn = z.object({
  code,
  slug,
  kind: z.enum(["airport", "intercity"]),
  status: z.enum(PUBLISH_STATUSES).default("published"),
  from_location_code: code,
  to_location_code: code,
  from_label: text(120, 1),
  to_label: text(120, 1),
  distance_km: z.preprocess(blankToNull, int(0, 5000).nullish()).transform((v) => v ?? null),
  duration_minutes: z.preprocess(blankToNull, int(0, 5000).nullish()).transform((v) => v ?? null),
  price_amount: optMoney,
  price_currency: z.enum(CURRENCIES).default("MAD"),
  price_basis: z.enum(PRICE_BASES).default("per_vehicle"),
  price_qualifier: z.enum(PRICE_QUALIFIERS).default("from"),
  price_confirmed: z.boolean().default(false),
  sort_order: int(-32768, 32767).default(0),
});
export type TransferInput = z.output<typeof TransferIn>;

// --- Bookings -----------------------------------------------------------------------

export const PublicBookingIn = z.object({
  service_type: z.enum(SERVICE_TYPES),
  // excursions / activities: the website id ("paradise-valley")
  experience_code: optCode,
  // what the visitor picked, used when no experience matches (e.g. a destination)
  service_label: optText(200),
  service_date: isoDate,
  service_time: optTime,
  adults: int(1, 50),
  children: int(0, 50).default(0),
  // transfers
  from_location_code: optCode,
  to_location_code: optCode,
  pickup_location: optText(200),
  dropoff_location: optText(200),
  flight_number: optText(20),
  trip_type: z.enum(TRIP_TYPES).nullish().transform((v) => v ?? null),
  return_date: optDate,
  return_time: optTime,
  // customer
  customer_name: name,
  customer_email: email,
  customer_phone: phone,
  customer_country: optText(80),
  customer_message: longText,
  /** Language of the page the request was sent from: the confirmation email uses it. */
  locale: z.enum(locales.map((l) => l.code)).catch(defaultLocale),
  // honeypot: real visitors never fill it
  website: z.string().nullish(),
});

/** Every field is optional: only the ones sent are changed. */
export const BookingUpdateIn = z.object({
  status: z.enum(BOOKING_STATUSES).nullish(),
  quoted_amount: optMoney.optional(),
  currency: z.enum(CURRENCIES).nullish(),
  admin_note: longText.optional(),
  service_title: optText(200).optional(),
  service_date: optDate.optional(),
  service_time: optTime.optional(),
  adults: int(1, 50).nullish(),
  children: int(0, 50).nullish(),
  pickup_location: optText(200).optional(),
  dropoff_location: optText(200).optional(),
  flight_number: optText(20).optional(),
  return_date: optDate.optional(),
  return_time: optTime.optional(),
  customer_name: name.nullish(),
  customer_email: email.nullish(),
  customer_phone: phone.nullish(),
  // email the customer about the new status (confirmed / rejected / cancelled)
  notify_customer: z.boolean().default(false),
});

/** Booking typed in by the admin (phone / WhatsApp request). */
export const AdminBookingIn = z.object({
  service_type: z.enum(SERVICE_TYPES),
  experience_id: z.number().int().nullish().transform((v) => v ?? null),
  transfer_route_id: z.number().int().nullish().transform((v) => v ?? null),
  service_title: text(200, 1),
  service_date: isoDate,
  service_time: optTime,
  adults: int(1, 50),
  children: int(0, 50).default(0),
  pickup_location: optText(200),
  dropoff_location: optText(200),
  flight_number: optText(20),
  customer_name: name,
  customer_email: email,
  customer_phone: phone,
  customer_message: longText,
  status: z.enum(BOOKING_STATUSES).default("confirmed"),
  quoted_amount: optMoney,
  admin_note: longText,
  source: z.enum(BOOKING_SOURCES).default("phone"),
});

const page = z.preprocess(toNumber, z.number().int().min(1)).default(1);
const pageSize = z.preprocess(toNumber, z.number().int().min(1).max(100)).default(25);

export const BookingFilters = z.object({
  status: z.enum(BOOKING_STATUSES).optional(),
  service_type: z.enum(SERVICE_TYPES).optional(),
  q: z.string().max(100).optional(),
  date_from: isoDate.optional(),
  date_to: isoDate.optional(),
});

export const BookingListQuery = BookingFilters.extend({
  sort: z.enum(["created", "service_date"]).default("created"),
  page,
  page_size: pageSize,
});

// --- Messages ---------------------------------------------------------------------

export const PublicMessageIn = z.object({
  name,
  email,
  phone: z.preprocess(blankToNull, phone.nullish()).transform((v) => v ?? null),
  subject: optText(200),
  body: text(5000, 5),
  website: z.string().nullish(), // honeypot
});

export const MessageUpdateIn = z.object({
  status: z.enum(MESSAGE_STATUSES).nullish(),
  admin_note: longText.optional(),
});

export const MessageListQuery = z.object({
  status: z.enum(MESSAGE_STATUSES).optional(),
  q: z.string().max(100).optional(),
  page,
  page_size: pageSize,
});
