import { withPages } from "@/data/activity-pages";
import { isBuiltInPath, withEditorialPhotos } from "@/data/photos";
import type { Experience as PublicExperience, ImageAsset, Transfer as PublicTransfer } from "@/types/catalog";
import { isoDateTime, jsonColumn } from "./db";

/**
 * Database rows → JSON. The admin shapes match components/admin/api.ts;
 * the public shapes match types/catalog.ts (what the website renders).
 */

// --- Rows (as mysql2 returns them) ----------------------------------------------

export interface PhotoRow {
  id: number;
  experience_id: number;
  file_path: string | null;
  alt_text: string | null;
  hint: string | null;
  width: number | null;
  height: number | null;
  focus: string | null;
  is_cover: boolean;
  position: number;
}

export interface ExperienceRow {
  id: number;
  code: string;
  slug: string;
  type: "excursion" | "activity";
  status: "draft" | "published";
  title: string;
  location: string;
  destination_code: string;
  summary: string;
  badge: string | null;
  duration_min_minutes: number;
  duration_max_minutes: number | null;
  pickup: string | null;
  schedule: string | null;
  price_amount: number | null;
  price_currency: string;
  price_basis: "per_person" | "per_vehicle" | "per_group" | null;
  price_qualifier: "from" | "fixed";
  price_confirmed: boolean;
  overview: unknown;
  highlights: unknown;
  itinerary: unknown;
  included: unknown;
  not_included: unknown;
  good_to_know: unknown;
  content_confirmed: boolean;
  sort_order: number;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface TransferRow {
  id: number;
  code: string;
  slug: string;
  kind: "airport" | "intercity";
  status: "draft" | "published";
  from_location_code: string;
  to_location_code: string;
  from_label: string;
  to_label: string;
  distance_km: number | null;
  duration_minutes: number | null;
  price_amount: number | null;
  price_currency: string;
  price_basis: "per_person" | "per_vehicle" | "per_group";
  price_qualifier: "from" | "fixed";
  price_confirmed: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface BookingRow {
  id: number;
  reference: string;
  service_type: "excursion" | "activity" | "transfer";
  experience_id: number | null;
  transfer_route_id: number | null;
  service_title: string;
  service_date: string;
  service_time: string | null;
  adults: number;
  children: number;
  pickup_location: string | null;
  dropoff_location: string | null;
  flight_number: string | null;
  trip_type: "one_way" | "round_trip" | null;
  return_date: string | null;
  return_time: string | null;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  customer_country: string | null;
  customer_message: string | null;
  status: "pending" | "confirmed" | "rejected" | "cancelled" | "completed";
  quoted_amount: number | null;
  currency: string;
  admin_note: string | null;
  source: "website" | "whatsapp" | "phone" | "email" | "other";
  confirmed_at: string | null;
  cancelled_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface MessageRow {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  subject: string | null;
  body: string;
  status: "new" | "read" | "replied" | "archived";
  admin_note: string | null;
  read_at: string | null;
  replied_at: string | null;
  created_at: string;
  updated_at: string;
}

type ItineraryStop = { title?: string; description?: string | null; time?: string | null };

/** Cover first, then gallery order. */
export function sortPhotos(photos: PhotoRow[]): PhotoRow[] {
  return [...photos].sort((a, b) => Number(b.is_cover) - Number(a.is_cover) || a.position - b.position || a.id - b.id);
}

// --- Admin shapes ---------------------------------------------------------------------

export function photoOut(p: PhotoRow) {
  return {
    id: p.id,
    file_path: p.file_path,
    alt_text: p.alt_text,
    hint: p.hint,
    width: p.width,
    height: p.height,
    focus: p.focus,
    is_cover: p.is_cover,
    position: p.position,
  };
}

function lists(e: ExperienceRow) {
  return {
    overview: jsonColumn<string[]>(e.overview),
    highlights: jsonColumn<string[]>(e.highlights),
    itinerary: jsonColumn<ItineraryStop[]>(e.itinerary),
    included: jsonColumn<string[]>(e.included),
    not_included: jsonColumn<string[]>(e.not_included),
    good_to_know: jsonColumn<string[]>(e.good_to_know),
  };
}

/** NULL overview = the experience has no page of its own yet. */
export function hasPage(e: ExperienceRow): boolean {
  return jsonColumn(e.overview) !== null;
}

/**
 * The photos visitors see: the ones uploaded by the business, completed by the
 * ones that ship with the code. Same steps as the website, so both always agree.
 */
function photosOnSite(e: ExperienceRow, photos: PhotoRow[]) {
  const one = { excursions: [experienceToPublic(e, photos)], activities: [], transfers: [] };
  const [shown] = withEditorialPhotos(withPages(one)).excursions;
  return { cover: shown.image, gallery: shown.details?.gallery ?? [] };
}

const builtInOut = ({ src, alt, focus }: ImageAsset) => ({ src, alt, focus: focus ?? null });

export function experienceOut(e: ExperienceRow, photos: PhotoRow[]) {
  const site = photosOnSite(e, photos);
  return {
    id: e.id,
    code: e.code,
    slug: e.slug,
    type: e.type,
    status: e.status,
    title: e.title,
    location: e.location,
    destination_code: e.destination_code,
    summary: e.summary,
    badge: e.badge,
    duration_min_minutes: e.duration_min_minutes,
    duration_max_minutes: e.duration_max_minutes,
    pickup: e.pickup,
    schedule: e.schedule,
    price_amount: e.price_amount,
    price_currency: e.price_currency,
    price_basis: e.price_basis,
    price_qualifier: e.price_qualifier,
    price_confirmed: e.price_confirmed,
    has_page: hasPage(e),
    ...lists(e),
    content_confirmed: e.content_confirmed,
    sort_order: e.sort_order,
    published_at: isoDateTime(e.published_at),
    created_at: isoDateTime(e.created_at),
    updated_at: isoDateTime(e.updated_at),
    photos: sortPhotos(photos).map(photoOut),
    // Shown on the website until the business uploads its own.
    site_cover: site.cover && isBuiltInPath(site.cover.src) ? builtInOut(site.cover) : null,
    site_gallery: site.gallery.flatMap((s) => (s.image && isBuiltInPath(s.image.src) ? [builtInOut(s.image)] : [])),
  };
}

export function experienceListItem(e: ExperienceRow, photos: PhotoRow[]) {
  const site = photosOnSite(e, photos);
  return {
    id: e.id,
    code: e.code,
    slug: e.slug,
    type: e.type,
    status: e.status,
    title: e.title,
    location: e.location,
    price_amount: e.price_amount,
    price_currency: e.price_currency,
    price_basis: e.price_basis,
    price_confirmed: e.price_confirmed,
    content_confirmed: e.content_confirmed,
    sort_order: e.sort_order,
    updated_at: isoDateTime(e.updated_at),
    cover_path: site.cover?.src ?? null,
    cover_focus: site.cover?.focus ?? null,
    missing_photos: (site.cover ? 0 : 1) + site.gallery.filter((s) => !s.image).length,
  };
}

export function transferOut(t: TransferRow) {
  return {
    id: t.id,
    code: t.code,
    slug: t.slug,
    kind: t.kind,
    status: t.status,
    from_location_code: t.from_location_code,
    to_location_code: t.to_location_code,
    from_label: t.from_label,
    to_label: t.to_label,
    distance_km: t.distance_km,
    duration_minutes: t.duration_minutes,
    price_amount: t.price_amount,
    price_currency: t.price_currency,
    price_basis: t.price_basis,
    price_qualifier: t.price_qualifier,
    price_confirmed: t.price_confirmed,
    sort_order: t.sort_order,
    updated_at: isoDateTime(t.updated_at),
  };
}

export function bookingOut(b: BookingRow) {
  return {
    ...b,
    confirmed_at: isoDateTime(b.confirmed_at),
    cancelled_at: isoDateTime(b.cancelled_at),
    created_at: isoDateTime(b.created_at),
    updated_at: isoDateTime(b.updated_at),
  };
}

export function messageOut(m: MessageRow) {
  return {
    id: m.id,
    name: m.name,
    email: m.email,
    phone: m.phone,
    subject: m.subject,
    body: m.body,
    status: m.status,
    admin_note: m.admin_note,
    read_at: isoDateTime(m.read_at),
    replied_at: isoDateTime(m.replied_at),
    created_at: isoDateTime(m.created_at),
  };
}

// --- Public (website) shapes -----------------------------------------------------------

const VEHICLE_IDS = ["ford-tourneo-custom", "peugeot-traveller"];
// Used when a photo has no stored size (e.g. added by hand in phpMyAdmin).
const FALLBACK_SIZE = { width: 1600, height: 1000 };

function image(photo: PhotoRow | undefined, fallbackAlt: string) {
  if (!photo?.file_path) return null;
  return {
    src: photo.file_path,
    alt: photo.alt_text || fallbackAlt,
    width: photo.width || FALLBACK_SIZE.width,
    height: photo.height || FALLBACK_SIZE.height,
    ...(photo.focus ? { focus: photo.focus } : {}),
  };
}

function pricing(
  amount: number | null,
  currency: string,
  basis: string | null,
  qualifier: string,
  confirmed: boolean,
) {
  if (amount === null) return null;
  return { amount: Number(amount), currency, basis: basis || "per_person", qualifier, confirmed: Boolean(confirmed) };
}

export function experienceToPublic(e: ExperienceRow, photos: PhotoRow[]): PublicExperience {
  const cover = photos.find((p) => p.is_cover);
  const gallery = photos.filter((p) => !p.is_cover).sort((a, b) => a.position - b.position || a.id - b.id);
  const l = lists(e);

  const out: Record<string, unknown> = {
    id: e.code,
    type: e.type,
    title: e.title,
    location: e.location,
    summary: e.summary,
    duration: { minMinutes: e.duration_min_minutes, ...(e.duration_max_minutes ? { maxMinutes: e.duration_max_minutes } : {}) },
    pricing: pricing(e.price_amount, e.price_currency, e.price_basis, e.price_qualifier, e.price_confirmed),
    rating: null,
    image: image(cover, e.title),
    destinationId: e.destination_code,
    slug: e.slug,
    updatedAt: e.updated_at.slice(0, 10),
  };
  if (e.pickup) out.pickup = e.pickup;
  if (e.badge) out.highlight = e.badge;
  if (cover && !cover.file_path) out.imageHint = cover.hint || e.title;

  if (l.overview !== null) {
    const details: Record<string, unknown> = {
      overview: l.overview,
      highlights: l.highlights ?? [],
      itinerary: (l.itinerary ?? [])
        .filter((s) => s.title)
        .map((s) => ({
          title: s.title,
          ...(s.description ? { description: s.description } : {}),
          ...(s.time ? { time: s.time } : {}),
        })),
      included: l.included ?? [],
      gallery: gallery.map((p) => ({ hint: p.hint ?? "", image: image(p, p.hint || e.title) })),
      confirmed: Boolean(e.content_confirmed),
    };
    if (l.not_included?.length) details.notIncluded = l.not_included;
    if (e.schedule) details.schedule = e.schedule;
    if (l.good_to_know?.length) details.goodToKnow = l.good_to_know;
    out.details = details;
  } else if (gallery.some((p) => p.file_path)) {
    out.gallery = gallery.map((p) => ({ hint: p.hint ?? "", image: image(p, p.hint || e.title) }));
  }
  return out as unknown as PublicExperience;
}

export function transferToPublic(t: TransferRow): PublicTransfer {
  return {
    id: t.code,
    fromLocationId: t.from_location_code,
    toLocationId: t.to_location_code,
    fromLabel: t.from_label,
    toLabel: t.to_label,
    distanceKm: t.distance_km ?? 0,
    duration: { minMinutes: t.duration_minutes ?? 0 },
    vehicles: VEHICLE_IDS,
    pricing: pricing(t.price_amount, t.price_currency, t.price_basis, t.price_qualifier, t.price_confirmed) ?? {
      amount: 0,
      currency: t.price_currency,
      basis: t.price_basis,
      qualifier: "from",
      confirmed: false,
    },
    kind: t.kind,
    slug: t.slug,
    updatedAt: t.updated_at.slice(0, 10),
  } as unknown as PublicTransfer;
}
