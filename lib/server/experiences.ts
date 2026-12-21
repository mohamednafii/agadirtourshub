import "server-only";
import type { Catalog } from "@/lib/catalog";
import type { Experience as PublicExperience, Transfer } from "@/types/catalog";
import { insert, isDuplicate, isoUtc, json, nowUtc, num, one, rows, run, transaction, update, type Db } from "./db";
import { HttpError } from "./http";
import type { ExperienceIn, TransferIn } from "./schemas";

// --- Rows ---------------------------------------------------------------------

export interface PhotoRow {
  id: number;
  experience_id: number;
  file_path: string | null;
  alt_text: string | null;
  hint: string | null;
  width: number | null;
  height: number | null;
  focus: string | null;
  is_cover: number;
  position: number;
}

interface ExperienceRow {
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
  price_amount: string | null;
  price_currency: string;
  price_basis: string | null;
  price_qualifier: string;
  price_confirmed: number;
  overview: unknown;
  highlights: unknown;
  itinerary: unknown;
  included: unknown;
  not_included: unknown;
  good_to_know: unknown;
  content_confirmed: number;
  sort_order: number;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

interface TransferRow {
  id: number;
  code: string;
  slug: string;
  kind: string;
  status: string;
  from_location_code: string;
  to_location_code: string;
  from_label: string;
  to_label: string;
  distance_km: number | null;
  duration_minutes: number | null;
  price_amount: string | null;
  price_currency: string;
  price_basis: string;
  price_qualifier: string;
  price_confirmed: number;
  sort_order: number;
  updated_at: string;
}

type Stop = { title: string; description?: string | null; time?: string | null };
const PHOTO_ORDER = "ORDER BY is_cover DESC, position, id";

// --- Public catalogue (shapes of types/catalog.ts) ------------------------------

const VEHICLE_IDS = ["ford-tourneo-custom", "peugeot-traveller"];

function publicImage(p: PhotoRow | undefined, fallbackAlt: string) {
  if (!p?.file_path) return null;
  return {
    src: p.file_path,
    alt: p.alt_text || fallbackAlt,
    // Photos added by hand in phpMyAdmin may have no stored size.
    width: p.width || 1600,
    height: p.height || 1000,
    ...(p.focus ? { focus: p.focus } : {}),
  };
}

function pricing(r: { price_amount: string | null; price_currency: string; price_basis: string | null; price_qualifier: string; price_confirmed: number }) {
  if (r.price_amount === null) return null;
  return {
    amount: Number(r.price_amount),
    currency: r.price_currency,
    basis: r.price_basis ?? "per_person",
    qualifier: r.price_qualifier,
    confirmed: Boolean(r.price_confirmed),
  };
}

function publicExperience(e: ExperienceRow, photos: PhotoRow[]): PublicExperience {
  const cover = photos.find((p) => p.is_cover);
  const overview = json<string[]>(e.overview);
  const notIncluded = json<string[]>(e.not_included);
  const goodToKnow = json<string[]>(e.good_to_know);
  return {
    id: e.code,
    type: e.type,
    title: e.title,
    location: e.location,
    summary: e.summary,
    duration: { minMinutes: e.duration_min_minutes, ...(e.duration_max_minutes ? { maxMinutes: e.duration_max_minutes } : {}) },
    pricing: pricing(e),
    rating: null,
    image: publicImage(cover, e.title),
    destinationId: e.destination_code,
    slug: e.slug,
    ...(e.pickup ? { pickup: e.pickup } : {}),
    ...(e.badge ? { highlight: e.badge } : {}),
    ...(cover && !cover.file_path ? { imageHint: cover.hint || e.title } : {}),
    ...(overview
      ? {
          details: {
            overview,
            highlights: json<string[]>(e.highlights) ?? [],
            itinerary: (json<Stop[]>(e.itinerary) ?? [])
              .filter((s) => s.title)
              .map((s) => ({ title: s.title, ...(s.description ? { description: s.description } : {}), ...(s.time ? { time: s.time } : {}) })),
            included: json<string[]>(e.included) ?? [],
            gallery: photos.filter((p) => !p.is_cover).map((p) => ({ hint: p.hint ?? "", image: publicImage(p, p.hint || e.title) })),
            confirmed: Boolean(e.content_confirmed),
            ...(notIncluded?.length ? { notIncluded } : {}),
            ...(e.schedule ? { schedule: e.schedule } : {}),
            ...(goodToKnow?.length ? { goodToKnow } : {}),
          },
        }
      : {}),
  } as PublicExperience;
}

function publicTransfer(t: TransferRow): Transfer {
  return {
    id: t.code,
    fromLocationId: t.from_location_code,
    toLocationId: t.to_location_code,
    fromLabel: t.from_label,
    toLabel: t.to_label,
    distanceKm: t.distance_km ?? 0,
    duration: { minMinutes: t.duration_minutes ?? 0 },
    vehicles: VEHICLE_IDS,
    pricing: pricing(t) ?? { amount: 0, currency: t.price_currency, basis: t.price_basis, qualifier: "from", confirmed: false },
    kind: t.kind,
    slug: t.slug,
  } as Transfer;
}

function groupPhotos(photos: PhotoRow[]): Map<number, PhotoRow[]> {
  const map = new Map<number, PhotoRow[]>();
  for (const p of photos) map.set(p.experience_id, [...(map.get(p.experience_id) ?? []), p]);
  return map;
}

/** Everything the website shows: published excursions, activities and transfer routes. */
export async function loadCatalog(): Promise<Catalog> {
  const [experiences, photos, transfers] = await Promise.all([
    rows<ExperienceRow>("SELECT * FROM experiences WHERE status = 'published' ORDER BY sort_order, id"),
    rows<PhotoRow>(`SELECT * FROM experience_photos ${PHOTO_ORDER}`),
    rows<TransferRow>("SELECT * FROM transfer_routes WHERE status = 'published' ORDER BY sort_order, id"),
  ]);
  const byExperience = groupPhotos(photos);
  const all = experiences.map((e) => publicExperience(e, byExperience.get(e.id) ?? []));
  return {
    excursions: all.filter((e) => e.type === "excursion"),
    activities: all.filter((e) => e.type === "activity"),
    transfers: transfers.map(publicTransfer),
  };
}

// --- Admin: experiences -----------------------------------------------------------

export const photoOut = (p: PhotoRow) => ({
  id: p.id,
  file_path: p.file_path,
  alt_text: p.alt_text,
  hint: p.hint,
  width: p.width,
  height: p.height,
  focus: p.focus,
  is_cover: Boolean(p.is_cover),
  position: p.position,
});

export const photosOf = (experienceId: number, db?: Db) =>
  rows<PhotoRow>(`SELECT * FROM experience_photos WHERE experience_id = ? ${PHOTO_ORDER}`, [experienceId], db);

export async function getExperience(id: number) {
  const e = await one<ExperienceRow>("SELECT * FROM experiences WHERE id = ?", [id]);
  if (!e) throw new HttpError(404, "Excursion or activity not found");
  const overview = json<string[]>(e.overview);
  return {
    ...e,
    price_amount: num(e.price_amount),
    price_confirmed: Boolean(e.price_confirmed),
    content_confirmed: Boolean(e.content_confirmed),
    has_page: overview !== null,
    overview,
    highlights: json<string[]>(e.highlights),
    itinerary: json<Stop[]>(e.itinerary),
    included: json<string[]>(e.included),
    not_included: json<string[]>(e.not_included),
    good_to_know: json<string[]>(e.good_to_know),
    published_at: isoUtc(e.published_at),
    created_at: isoUtc(e.created_at),
    updated_at: isoUtc(e.updated_at),
    photos: (await photosOf(id)).map(photoOut),
  };
}

export async function listExperiences() {
  const [list, photos] = await Promise.all([
    rows<ExperienceRow>("SELECT * FROM experiences ORDER BY type, sort_order, id"),
    rows<PhotoRow>(`SELECT * FROM experience_photos ${PHOTO_ORDER}`),
  ]);
  const byExperience = groupPhotos(photos);
  return list.map((e) => {
    const own = byExperience.get(e.id) ?? [];
    return {
      id: e.id,
      code: e.code,
      slug: e.slug,
      type: e.type,
      status: e.status,
      title: e.title,
      location: e.location,
      price_amount: num(e.price_amount),
      price_currency: e.price_currency,
      price_basis: e.price_basis,
      price_confirmed: Boolean(e.price_confirmed),
      content_confirmed: Boolean(e.content_confirmed),
      sort_order: e.sort_order,
      updated_at: isoUtc(e.updated_at),
      cover_path: own.find((p) => p.is_cover)?.file_path ?? null,
      photo_count: own.filter((p) => p.file_path).length,
      empty_slots: own.filter((p) => !p.file_path).length,
    };
  });
}

function columns(b: ExperienceIn) {
  const list = (v: unknown[]) => (b.has_page ? JSON.stringify(v) : null);
  return {
    code: b.code,
    slug: b.slug,
    type: b.type,
    status: b.status,
    title: b.title,
    location: b.location,
    destination_code: b.destination_code,
    summary: b.summary,
    badge: b.badge ?? null,
    duration_min_minutes: b.duration_min_minutes,
    duration_max_minutes: b.duration_max_minutes ?? null,
    pickup: b.pickup ?? null,
    schedule: b.schedule ?? null,
    price_amount: b.price_amount ?? null,
    price_currency: b.price_currency,
    price_basis: b.price_basis ?? null,
    price_qualifier: b.price_qualifier,
    price_confirmed: b.price_confirmed ? 1 : 0,
    overview: list(b.overview),
    highlights: list(b.highlights),
    itinerary: list(b.itinerary.map((s) => ({ title: s.title, ...(s.description ? { description: s.description } : {}), ...(s.time ? { time: s.time } : {}) }))),
    included: list(b.included),
    not_included: list(b.not_included),
    good_to_know: list(b.good_to_know),
    content_confirmed: b.content_confirmed ? 1 : 0,
    sort_order: b.sort_order,
  };
}

const conflict = (e: unknown, what: string): never => {
  if (!isDuplicate(e)) throw e;
  // "Duplicate entry 'x' for key 'uq_experiences_slug'"
  const key = (e as Error).message.split("for key").pop() ?? "";
  const field = key.includes("slug") ? "slug" : key.includes("code") ? "code" : null;
  throw new HttpError(409, field ? `Another ${what} already uses this ${field}` : `Could not save the ${what}`);
};

const stampPublished = (id: number, db?: Db) =>
  run("UPDATE experiences SET published_at = ? WHERE id = ? AND status = 'published' AND published_at IS NULL", [nowUtc(), id], db);

export async function createExperience(b: ExperienceIn) {
  const id = await transaction(async (c) => {
    const { insertId } = await insert("experiences", columns(b), c);
    await stampPublished(insertId, c);
    // Every experience gets a cover slot so the site can show a placeholder.
    await insert("experience_photos", { experience_id: insertId, is_cover: 1, position: 0, hint: b.title }, c);
    return insertId;
  }).catch((e) => conflict(e, "excursion"));
  return getExperience(id);
}

export async function updateExperience(id: number, b: ExperienceIn) {
  await getExperience(id); // 404 when missing
  await transaction(async (c) => {
    await update("experiences", id, columns(b), c);
    await stampPublished(id, c);
  }).catch((e) => conflict(e, "excursion"));
  return getExperience(id);
}

export async function setExperienceStatus(id: number, status: "draft" | "published") {
  await getExperience(id);
  await update("experiences", id, { status });
  await stampPublished(id);
  return getExperience(id);
}

/** Returns the photo files to delete. Bookings keep their copy of the title. */
export async function deleteExperience(id: number): Promise<(string | null)[]> {
  const e = await getExperience(id);
  await run("DELETE FROM experiences WHERE id = ?", [id]);
  return e.photos.map((p) => p.file_path);
}

// --- Admin: transfers -----------------------------------------------------------------

const transferOut = (t: TransferRow) => ({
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
  price_amount: num(t.price_amount),
  price_currency: t.price_currency,
  price_basis: t.price_basis,
  price_qualifier: t.price_qualifier,
  price_confirmed: Boolean(t.price_confirmed),
  sort_order: t.sort_order,
  updated_at: isoUtc(t.updated_at),
});

export const listTransfers = async () => (await rows<TransferRow>("SELECT * FROM transfer_routes ORDER BY sort_order, id")).map(transferOut);

async function getTransfer(id: number) {
  const t = await one<TransferRow>("SELECT * FROM transfer_routes WHERE id = ?", [id]);
  if (!t) throw new HttpError(404, "Transfer route not found");
  return transferOut(t);
}

const transferColumns = (b: TransferIn) => ({
  ...b,
  distance_km: b.distance_km ?? null,
  duration_minutes: b.duration_minutes ?? null,
  price_amount: b.price_amount ?? null,
  price_confirmed: b.price_confirmed ? 1 : 0,
});

export async function createTransfer(b: TransferIn) {
  const r = await insert("transfer_routes", transferColumns(b)).catch((e) => conflict(e, "transfer route"));
  return getTransfer(r.insertId);
}

export async function updateTransfer(id: number, b: TransferIn) {
  await getTransfer(id);
  await update("transfer_routes", id, transferColumns(b)).catch((e) => conflict(e, "transfer route"));
  return getTransfer(id);
}

export async function deleteTransfer(id: number) {
  await getTransfer(id);
  await run("DELETE FROM transfer_routes WHERE id = ?", [id]);
}
