import { revalidateTag } from "next/cache";
import { after } from "next/server";
import type { PoolConnection } from "mysql2/promise";
import { isBuiltInPath } from "@/data/photos";
import type { TripCatalog } from "@/lib/catalog";
import { execute, isDuplicateKey, query, queryOne } from "./db";
import { HttpError } from "./http";
import type { ExperienceInput } from "./schemas";
import {
  experienceToPublic,
  sortPhotos,
  transferToPublic,
  type ExperienceRow,
  type PhotoRow,
  type TransferRow,
} from "./serialize";

type Db = PoolConnection | undefined;

/** Photos of these experiences, grouped by experience id (cover first). */
export async function photosFor(ids: number[], db?: Db): Promise<Map<number, PhotoRow[]>> {
  const map = new Map<number, PhotoRow[]>(ids.map((id) => [id, []]));
  if (!ids.length) return map;
  const rows = await query<PhotoRow>(
    "SELECT * FROM experience_photos WHERE experience_id IN (?) ORDER BY is_cover DESC, position, id",
    [ids],
    db,
  );
  for (const p of rows) map.get(p.experience_id)?.push(p);
  for (const [id, list] of map) map.set(id, sortPhotos(list));
  return map;
}

export async function getExperienceRow(id: number, db?: Db): Promise<ExperienceRow> {
  const e = await queryOne<ExperienceRow>("SELECT * FROM experiences WHERE id = ?", [id], db);
  if (!e) throw new HttpError(404, "Excursion or activity not found");
  return e;
}

export async function getPhotoRow(id: number, db?: Db): Promise<PhotoRow> {
  const p = await queryOne<PhotoRow>("SELECT * FROM experience_photos WHERE id = ?", [id], db);
  if (!p) throw new HttpError(404, "Photo not found");
  return p;
}

/** Everything the website shows: published experiences and transfer routes. */
export async function loadPublicCatalog(): Promise<TripCatalog> {
  const experiences = await query<ExperienceRow>(
    "SELECT * FROM experiences WHERE status = 'published' ORDER BY sort_order, id",
  );
  const transfers = await query<TransferRow>(
    "SELECT * FROM transfer_routes WHERE status = 'published' ORDER BY sort_order, id",
  );
  const photos = await photosFor(experiences.map((e) => e.id));
  const pub = (e: ExperienceRow) => experienceToPublic(e, photos.get(e.id) ?? []);
  return {
    excursions: experiences.filter((e) => e.type === "excursion").map(pub),
    activities: experiences.filter((e) => e.type === "activity").map(pub),
    transfers: transfers.map(transferToPublic),
  };
}

/**
 * Drops the site's cached catalogue after an admin edit, so the next visit
 * shows the change. A visit that was reading the catalogue at the very
 * moment of the edit can put the old copy back in the cache; a second
 * refresh a few seconds later clears it.
 */
export function refreshCatalog(): void {
  revalidateTag("catalog", { expire: 0 });
  after(async () => {
    await new Promise((r) => setTimeout(r, 3000));
    revalidateTag("catalog", { expire: 0 });
  });
}

/** Duplicate slug / code → 409 with a readable message. */
export function conflictError(err: unknown, what: string): unknown {
  if (!isDuplicateKey(err)) return err;
  const field = /for key '[^']*(slug|code)'/.exec(err.sqlMessage ?? "")?.[1];
  return new HttpError(409, field ? `Another ${what} already uses this ${field}` : `Could not save the ${what}`);
}

const LIST_COLUMNS = ["overview", "highlights", "itinerary", "included", "not_included", "good_to_know"] as const;

/** Form values → experiences columns. Lists are stored as JSON; NULL overview = no page. */
export function experienceColumns(body: ExperienceInput): Record<string, unknown> {
  const { has_page, itinerary, ...rest } = body;
  const cols: Record<string, unknown> = { ...rest };
  if (has_page) {
    const stops = itinerary.map((s) => Object.fromEntries(Object.entries(s).filter(([, v]) => v !== null)));
    for (const k of LIST_COLUMNS) cols[k] = JSON.stringify(k === "itinerary" ? stops : body[k]);
  } else {
    for (const k of LIST_COLUMNS) cols[k] = null;
  }
  return cols;
}

export const MAX_PHOTOS = 12;

/** Makes this photo the cover; the previous cover moves to the end of the gallery, unless it shipped with the code. */
export async function makeCover(experienceId: number, photoId: number): Promise<void> {
  const photos = (await photosFor([experienceId])).get(experienceId) ?? [];
  let next = Math.max(0, ...photos.map((p) => p.position)) + 1;
  for (const p of photos) {
    if (p.is_cover && p.id !== photoId) {
      if (p.file_path && isBuiltInPath(p.file_path)) {
        await execute("DELETE FROM experience_photos WHERE id = ?", [p.id]);
        continue;
      }
      await execute("UPDATE experience_photos SET is_cover = 0, position = ? WHERE id = ?", [next++, p.id]);
    }
  }
  await execute("UPDATE experience_photos SET is_cover = 1, position = 0 WHERE id = ?", [photoId]);
}
