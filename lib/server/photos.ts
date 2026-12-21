import "server-only";
import { randomBytes } from "node:crypto";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { insert, one, run, transaction, update, type Db } from "./db";
import { uploadDir } from "./env";
import { photoOut, photosOf, type PhotoRow } from "./experiences";
import { HttpError } from "./http";

const MAX_MB = 10;
const MAX_PHOTOS = 12;
const MAX_SIDE = 2000;
const PREFIX = "/uploads/experiences/";
const FILE_NAME = /^[a-f0-9]{20}\.webp$/;

const folder = () => path.join(/* turbopackIgnore: true */ uploadDir(), "experiences");
const diskPath = (name: string) => path.join(/* turbopackIgnore: true */ folder(), name);

// --- Files ----------------------------------------------------------------------

/** Checks the image, straightens it, limits its size and converts it to WebP (which drops GPS data). */
async function toWebp(data: Buffer) {
  // Loaded only when a photo is uploaded, so the rest of the site never depends on it.
  const { default: sharp } = await import("sharp");
  const image = sharp(data, { limitInputPixels: 60_000_000 });
  const meta = await image.metadata().catch(() => {
    throw new HttpError(422, "This file is not a valid image");
  });
  if (!["jpeg", "png", "webp"].includes(meta.format ?? "")) throw new HttpError(422, "Use a JPG, PNG or WebP photo");
  return image
    .rotate()
    .resize({ width: MAX_SIDE, height: MAX_SIDE, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 82 })
    .toBuffer({ resolveWithObject: true })
    .catch(() => {
      throw new HttpError(422, "This file is not a valid image");
    });
}

async function savePhoto(file: File) {
  if (!file.size) throw new HttpError(422, "Empty file");
  if (file.size > MAX_MB * 1024 * 1024) throw new HttpError(422, `Photo is larger than ${MAX_MB} MB`);
  const { data, info } = await toWebp(Buffer.from(await file.arrayBuffer()));
  const name = `${randomBytes(10).toString("hex")}.webp`;
  try {
    await mkdir(folder(), { recursive: true });
    await writeFile(diskPath(name), data);
  } catch (e) {
    console.error("[photos] cannot write to UPLOAD_DIR:", (e as Error).message);
    throw new HttpError(500, "The photo folder is not writable. Check UPLOAD_DIR.");
  }
  return { file_path: PREFIX + name, width: info.width, height: info.height };
}

/** Deletes an uploaded file. Photos shipped with the site (/images/...) are left alone. */
export async function deletePhotoFile(filePath: string | null) {
  if (!filePath?.startsWith(PREFIX)) return;
  const name = filePath.slice(PREFIX.length);
  if (!FILE_NAME.test(name)) return;
  await unlink(diskPath(name)).catch((e: NodeJS.ErrnoException) => {
    if (e.code !== "ENOENT") console.warn("[photos] could not delete", name, e.code);
  });
}

export async function readPhotoFile(name: string): Promise<Buffer | null> {
  if (!FILE_NAME.test(name)) return null;
  return readFile(diskPath(name)).catch(() => null);
}

// --- Rows -----------------------------------------------------------------------

async function getPhoto(id: number, db?: Db): Promise<PhotoRow> {
  const p = await one<PhotoRow>("SELECT * FROM experience_photos WHERE id = ?", [id], db);
  if (!p) throw new HttpError(404, "Photo not found");
  return p;
}

async function makeCover(photo: { id: number; experience_id: number }, db: Db) {
  const all = await photosOf(photo.experience_id, db);
  let last = Math.max(0, ...all.map((p) => p.position));
  for (const p of all) if (p.is_cover && p.id !== photo.id) await update("experience_photos", p.id, { is_cover: 0, position: ++last }, db);
  await update("experience_photos", photo.id, { is_cover: 1, position: 0 }, db);
}

export async function uploadPhoto(experienceId: number, form: FormData) {
  if (!(await one("SELECT id FROM experiences WHERE id = ?", [experienceId]))) throw new HttpError(404, "Excursion or activity not found");
  const file = form.get("file");
  if (!(file instanceof File)) throw new HttpError(422, "Choose a photo");
  const slot = form.get("slot_id");
  const slotId = typeof slot === "string" && /^\d{1,9}$/.test(slot) ? Number(slot) : null;
  if (slot && slotId === null) throw new HttpError(404, "Photo not found");
  const alt = String(form.get("alt_text") ?? "").trim().slice(0, 255);
  const wantsCover = form.get("is_cover") === "true";

  const before = await photosOf(experienceId);
  const old = slotId === null ? null : before.find((p) => p.id === slotId);
  if (slotId !== null && !old) throw new HttpError(404, "Photo not found");
  if (slotId === null && before.length >= MAX_PHOTOS) throw new HttpError(422, `Maximum ${MAX_PHOTOS} photos`);

  const stored = await savePhoto(file);
  const values = { ...stored, ...(alt ? { alt_text: alt } : {}) };
  let id: number;
  try {
    id = await transaction(async (c) => {
      let photoId = slotId;
      if (photoId === null) {
        const position = Math.max(0, ...before.map((p) => p.position)) + 1;
        photoId = (await insert("experience_photos", { experience_id: experienceId, position, ...values }, c)).insertId;
      } else {
        await update("experience_photos", photoId, values, c);
      }
      if (wantsCover || !before.some((p) => p.is_cover)) await makeCover({ id: photoId, experience_id: experienceId }, c);
      return photoId;
    });
  } catch (e) {
    await deletePhotoFile(stored.file_path); // do not leave an unused file behind
    throw e;
  }
  if (old) await deletePhotoFile(old.file_path);
  return photoOut(await getPhoto(id));
}

export async function updatePhoto(id: number, b: { alt_text?: string | null; hint?: string | null; focus?: string | null; is_cover?: boolean | null }) {
  const photo = await getPhoto(id);
  const data: Record<string, string | null> = {};
  for (const k of ["alt_text", "hint", "focus"] as const) if (b[k] !== undefined) data[k] = b[k] ?? null;
  await transaction(async (c) => {
    await update("experience_photos", id, data, c);
    if (b.is_cover) await makeCover(photo, c);
  });
  return photoOut(await getPhoto(id));
}

/** keepSlot empties the photo but keeps its place, so the site shows the placeholder again. */
export async function deletePhoto(id: number, keepSlot: boolean) {
  const p = await getPhoto(id);
  if (keepSlot || p.is_cover) await update("experience_photos", id, { file_path: null, width: null, height: null });
  else await run("DELETE FROM experience_photos WHERE id = ?", [id]);
  await deletePhotoFile(p.file_path);
}

export async function reorderPhotos(experienceId: number, ids: number[]) {
  const gallery = (await photosOf(experienceId)).filter((p) => !p.is_cover).map((p) => p.id);
  if (ids.length !== gallery.length || new Set(ids).size !== ids.length || !ids.every((id) => gallery.includes(id))) {
    throw new HttpError(422, "Send every gallery photo id exactly once");
  }
  await transaction(async (c) => {
    for (const [i, id] of ids.entries()) await update("experience_photos", id, { position: i + 1 }, c);
  });
  return (await photosOf(experienceId)).map(photoOut);
}
