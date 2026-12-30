"use client";

import { apiFetch, ApiError } from "@/lib/api-client";

/** Admin calls: same-origin cookie + the header the API requires on writes. */
export function adminFetch<T>(path: string, init: RequestInit & { json?: unknown } = {}): Promise<T> {
  return apiFetch<T>(`/api/admin${path}`, {
    ...init,
    headers: { "X-Requested-With": "agadirtourshub-admin", ...init.headers },
  }).catch((err: unknown) => {
    if (err instanceof ApiError && err.status === 401 && !path.startsWith("/auth/login")) {
      window.dispatchEvent(new Event("admin:unauthorized"));
    }
    throw err;
  });
}

export function adminUpload<T>(path: string, form: FormData): Promise<T> {
  return adminFetch<T>(path, { method: "POST", body: form });
}

export { ApiError };

// --- Shapes returned by the API (lib/server/serialize.ts) ---------------------

export type BookingStatus = "pending" | "confirmed" | "rejected" | "cancelled" | "completed";
export type ServiceType = "excursion" | "activity" | "transfer";
export type MessageStatus = "new" | "read" | "replied" | "archived";
export type PublishStatus = "draft" | "published";
export type PriceBasis = "per_person" | "per_vehicle" | "per_group";

export interface Page<T> {
  items: T[];
  total: number;
  page: number;
  page_size: number;
}

export interface Admin {
  id: number;
  email: string;
  full_name: string | null;
  last_login_at: string | null;
}

export interface Booking {
  id: number;
  reference: string;
  service_type: ServiceType;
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
  status: BookingStatus;
  quoted_amount: number | null;
  currency: string;
  admin_note: string | null;
  source: "website" | "whatsapp" | "phone" | "email" | "other";
  confirmed_at: string | null;
  cancelled_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface Message {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  subject: string | null;
  body: string;
  status: MessageStatus;
  admin_note: string | null;
  read_at: string | null;
  replied_at: string | null;
  created_at: string;
}

export interface Photo {
  id: number;
  file_path: string | null;
  alt_text: string | null;
  hint: string | null;
  width: number | null;
  height: number | null;
  focus: string | null;
  is_cover: boolean;
  position: number;
}

export interface SitePhoto {
  src: string;
  alt: string;
  focus: string | null;
}

export interface ItineraryStop {
  title: string;
  description?: string | null;
  time?: string | null;
}

export interface ExperienceFields {
  code: string;
  slug: string;
  type: "excursion" | "activity";
  status: PublishStatus;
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
  price_basis: PriceBasis | null;
  price_qualifier: "from" | "fixed";
  price_confirmed: boolean;
  has_page: boolean;
  overview: string[];
  highlights: string[];
  itinerary: ItineraryStop[];
  included: string[];
  not_included: string[];
  good_to_know: string[];
  content_confirmed: boolean;
  sort_order: number;
}

export interface Experience extends Omit<ExperienceFields, "overview" | "highlights" | "itinerary" | "included" | "not_included" | "good_to_know"> {
  id: number;
  overview: string[] | null;
  highlights: string[] | null;
  itinerary: ItineraryStop[] | null;
  included: string[] | null;
  not_included: string[] | null;
  good_to_know: string[] | null;
  published_at: string | null;
  created_at: string;
  updated_at: string;
  photos: Photo[];
  /** Built-in photos the website shows until the business uploads its own. */
  site_cover: SitePhoto | null;
  site_gallery: SitePhoto[];
}

export interface ExperienceListItem {
  id: number;
  code: string;
  slug: string;
  type: "excursion" | "activity";
  status: PublishStatus;
  title: string;
  location: string;
  price_amount: number | null;
  price_currency: string;
  price_basis: PriceBasis | null;
  price_confirmed: boolean;
  content_confirmed: boolean;
  sort_order: number;
  updated_at: string;
  /** The main photo on the website: uploaded, or the built-in one. */
  cover_path: string | null;
  cover_focus: string | null;
  missing_photos: number;
}

export interface TransferRoute {
  id: number;
  code: string;
  slug: string;
  kind: "airport" | "intercity";
  status: PublishStatus;
  from_location_code: string;
  to_location_code: string;
  from_label: string;
  to_label: string;
  distance_km: number | null;
  duration_minutes: number | null;
  price_amount: number | null;
  price_currency: string;
  price_basis: PriceBasis;
  price_qualifier: "from" | "fixed";
  price_confirmed: boolean;
  sort_order: number;
  updated_at: string;
}

export interface Dashboard {
  today: string;
  counts: {
    bookings_pending: number;
    bookings_today: number;
    bookings_next_7_days: number;
    bookings_this_month: number;
    messages_new: number;
    experiences_published: number;
    experiences_draft: number;
  };
  upcoming: Booking[];
  latest_bookings: Booking[];
  latest_messages: Message[];
}
