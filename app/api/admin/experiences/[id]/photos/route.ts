import { adminHandler } from "@/lib/server/auth";
import { execute } from "@/lib/server/db";
import { getExperienceRow, getPhotoRow, makeCover, MAX_PHOTOS, photosFor, refreshCatalog } from "@/lib/server/experiences";
import { fieldError, HttpError, json, parseId } from "@/lib/server/http";
import { photoOut } from "@/lib/server/serialize";
import { deletePhotoFile, savePhoto } from "@/lib/server/storage";

const TRUE = new Set(["1", "true", "on", "yes"]);

/**
 * Upload a photo (multipart form: file, optional slot_id to fill or replace
 * that photo, alt_text, is_cover). Converted to WebP before it is stored.
 */
export const POST = adminHandler<{ id: string }>(async (request, { id }) => {
  const experienceId = parseId(id);
  await getExperienceRow(experienceId);

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    fieldError("file", "Send the photo as a file upload");
  }
  const file = form.get("file");
  if (!(file instanceof File)) fieldError("file", "Field required");
  const slotRaw = form.get("slot_id");
  const altRaw = form.get("alt_text");
  const alt = typeof altRaw === "string" ? altRaw.trim() : "";
  if (alt.length > 255) fieldError("alt_text", "String should have at most 255 characters");
  const wantsCover = TRUE.has(String(form.get("is_cover") ?? "").toLowerCase());

  const photos = (await photosFor([experienceId])).get(experienceId) ?? [];
  let slot = null;
  if (typeof slotRaw === "string" && slotRaw !== "") {
    slot = await getPhotoRow(parseId(slotRaw, "slot_id"));
    if (slot.experience_id !== experienceId) throw new HttpError(404, "Photo not found");
  } else if (photos.length >= MAX_PHOTOS) {
    throw new HttpError(422, `Maximum ${MAX_PHOTOS} photos`);
  }

  const stored = await savePhoto(file);
  const fields = { file_path: stored.path, width: stored.width, height: stored.height, ...(alt ? { alt_text: alt } : {}) };
  let photoId: number;
  if (slot) {
    await execute("UPDATE experience_photos SET ? WHERE id = ?", [fields, slot.id]);
    photoId = slot.id;
  } else {
    const position = Math.max(0, ...photos.map((p) => p.position)) + 1;
    const res = await execute("INSERT INTO experience_photos SET ?", [{ ...fields, experience_id: experienceId, position, is_cover: false }]);
    photoId = res.insertId;
  }
  if (wantsCover || !photos.some((p) => p.is_cover)) await makeCover(experienceId, photoId);
  if (slot?.file_path && slot.file_path !== stored.path) await deletePhotoFile(slot.file_path);

  refreshCatalog();
  return json(photoOut(await getPhotoRow(photoId)), 201);
});
