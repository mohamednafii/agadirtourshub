import "server-only";
import { z } from "zod";

/** Request bodies. Response shapes are typed in components/admin/api.ts. */

const trimmed = (min: number, max: number) => z.string().trim().min(min).max(max);
const blankToNull = (v: unknown) => (typeof v === "string" && !v.trim() ? null : v);
/** Optional field: missing stays undefined, "" becomes null. */
const opt = <S extends z.ZodType>(s: S) => z.preprocess(blankToNull, s.nullish());
const toNumber = (v: unknown) => (typeof v === "string" && v.trim() ? Number(v) : v);
const int = (min: number, max: number) => z.preprocess(toNumber, z.int().min(min).max(max));
const optInt = (min: number, max: number) => z.preprocess((v) => toNumber(blankToNull(v)), z.int().min(min).max(max).nullish());

const slugLike = (max: number) => trimmed(2, max).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and hyphens");
const code = slugLike(64);
const slug = slugLike(120);
const date = z.iso.date("Invalid date");
const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/, "Invalid time");
const money = z.preprocess(
  (v) => toNumber(blankToNull(v)),
  z.number().min(0).max(99_999_999).transform((n) => Math.round(n * 100) / 100).nullish(),
);
const currency = z.enum(["MAD", "EUR", "USD", "GBP"]);
const lines = z.array(trimmed(1, 500)).max(50).default([]);

const publishStatus = z.enum(["draft", "published"]);
const priceBasis = z.enum(["per_person", "per_vehicle", "per_group"]);
const priceQualifier = z.enum(["from", "fixed"]);
const bookingStatus = z.enum(["pending", "confirmed", "rejected", "cancelled", "completed"]);
const serviceType = z.enum(["excursion", "activity", "transfer"]);
const messageStatus = z.enum(["new", "read", "replied", "archived"]);

const name = trimmed(2, 120);
const email = z.string().trim().max(190).pipe(z.email("Invalid email address"));
const phone = trimmed(6, 40).regex(/^[0-9+()\-.\s]+$/, "Invalid phone number");
const shortText = z.string().trim().max(200);
const longText = z.string().trim().max(3000);

// --- Auth ---------------------------------------------------------------------

export const loginIn = z.object({ email: trimmed(3, 190), password: z.string().min(1).max(200) });
export const passwordChangeIn = z.object({ current_password: z.string().min(1).max(200), new_password: z.string().min(10).max(200) });

// --- Catalogue ------------------------------------------------------------------

export const experienceIn = z
  .object({
    code,
    slug,
    type: z.enum(["excursion", "activity"]),
    status: publishStatus.default("draft"),
    title: trimmed(2, 160),
    location: trimmed(1, 120),
    destination_code: code,
    summary: trimmed(1, 2000),
    badge: opt(z.string().trim().max(40)),
    duration_min_minutes: int(15, 10080),
    duration_max_minutes: optInt(15, 10080),
    pickup: opt(z.string().trim().max(160)),
    schedule: opt(z.string().trim().max(160)),
    price_amount: money,
    price_currency: currency.default("MAD"),
    price_basis: opt(priceBasis),
    price_qualifier: priceQualifier.default("from"),
    price_confirmed: z.boolean().default(false),
    /** false = no page of its own: every list is stored as NULL. */
    has_page: z.boolean().default(true),
    overview: lines,
    highlights: lines,
    itinerary: z
      .array(z.object({ title: trimmed(1, 160), description: opt(z.string().trim().max(1000)), time: opt(z.string().trim().max(40)) }))
      .max(50)
      .default([]),
    included: lines,
    not_included: lines,
    good_to_know: lines,
    content_confirmed: z.boolean().default(false),
    sort_order: int(-32768, 32767).default(0),
  })
  .refine((e) => e.duration_max_minutes == null || e.duration_max_minutes >= e.duration_min_minutes, {
    path: ["duration_max_minutes"],
    message: "must be greater than the minimum duration",
  });
export type ExperienceIn = z.output<typeof experienceIn>;

export const statusIn = z.object({ status: publishStatus });

export const photoUpdateIn = z.object({
  alt_text: opt(z.string().trim().max(255)),
  hint: opt(z.string().trim().max(160)),
  focus: opt(z.string().trim().max(20).regex(/^\d{1,3}% \d{1,3}%$/)),
  is_cover: z.boolean().nullish(),
});

export const reorderIn = z.object({ photo_ids: z.array(z.int()).max(100) });

export const transferIn = z.object({
  code,
  slug,
  kind: z.enum(["airport", "intercity"]),
  status: publishStatus.default("published"),
  from_location_code: code,
  to_location_code: code,
  from_label: trimmed(1, 120),
  to_label: trimmed(1, 120),
  distance_km: optInt(0, 5000),
  duration_minutes: optInt(0, 5000),
  price_amount: money,
  price_currency: currency.default("MAD"),
  price_basis: priceBasis.default("per_vehicle"),
  price_qualifier: priceQualifier.default("from"),
  price_confirmed: z.boolean().default(false),
  sort_order: int(-32768, 32767).default(0),
});
export type TransferIn = z.output<typeof transferIn>;

// --- Bookings ---------------------------------------------------------------------

export const publicBookingIn = z.object({
  service_type: serviceType,
  experience_code: opt(code),
  service_label: opt(shortText),
  service_date: date,
  service_time: opt(time),
  adults: int(1, 50),
  children: int(0, 50).default(0),
  from_location_code: opt(code),
  to_location_code: opt(code),
  pickup_location: opt(shortText),
  dropoff_location: opt(shortText),
  flight_number: opt(z.string().trim().max(20)),
  trip_type: opt(z.enum(["one_way", "round_trip"])),
  return_date: opt(date),
  return_time: opt(time),
  customer_name: name,
  customer_email: email,
  customer_phone: phone,
  customer_country: opt(z.string().trim().max(80)),
  customer_message: opt(longText),
  /** Honeypot: real visitors never fill it. */
  website: z.string().nullish(),
});

export const adminBookingIn = z.object({
  service_type: serviceType,
  experience_id: optInt(1, 1e9),
  transfer_route_id: optInt(1, 1e9),
  service_title: trimmed(1, 200),
  service_date: date,
  service_time: opt(time),
  adults: int(1, 50),
  children: int(0, 50).default(0),
  pickup_location: opt(shortText),
  dropoff_location: opt(shortText),
  flight_number: opt(z.string().trim().max(20)),
  customer_name: name,
  customer_email: email,
  customer_phone: phone,
  customer_message: opt(longText),
  status: bookingStatus.default("confirmed"),
  quoted_amount: money,
  admin_note: opt(longText),
  source: z.enum(["website", "whatsapp", "phone", "email", "other"]).default("phone"),
});

/** Every field is optional: only the ones sent are changed. */
export const bookingUpdateIn = z.object({
  status: bookingStatus.nullish(),
  quoted_amount: money,
  currency: currency.nullish(),
  admin_note: opt(longText),
  service_title: opt(shortText),
  service_date: opt(date),
  service_time: opt(time),
  adults: optInt(1, 50),
  children: optInt(0, 50),
  pickup_location: opt(shortText),
  dropoff_location: opt(shortText),
  flight_number: opt(z.string().trim().max(20)),
  return_date: opt(date),
  return_time: opt(time),
  customer_name: opt(name),
  customer_email: opt(email),
  customer_phone: opt(phone),
  notify_customer: z.boolean().default(false),
});

const paging = {
  q: opt(z.string().max(100)),
  page: int(1, 1e6).default(1),
  page_size: int(1, 100).default(25),
};
export const bookingFilters = z.object({
  status: opt(bookingStatus),
  service_type: opt(serviceType),
  date_from: opt(date),
  date_to: opt(date),
  sort: z.enum(["created", "service_date"]).default("created"),
  ...paging,
});
export type BookingFilters = z.output<typeof bookingFilters>;

// --- Messages -----------------------------------------------------------------------

export const publicMessageIn = z.object({
  name,
  email,
  phone: opt(phone),
  subject: opt(shortText),
  body: trimmed(5, 5000),
  website: z.string().nullish(),
});
export const messageUpdateIn = z.object({ status: messageStatus.nullish(), admin_note: opt(longText) });
export const messageFilters = z.object({ status: opt(messageStatus), ...paging });
