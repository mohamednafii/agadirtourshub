import { adminHandler } from "@/lib/server/auth";
import { execute } from "@/lib/server/db";
import { getPhotoRow, makeCover, refreshCatalog } from "@/lib/server/experiences";
import { json, noContent, parseId, readJson } from "@/lib/server/http";
import { PhotoUpdateIn } from "@/lib/server/schemas";
import { photoOut } from "@/lib/server/serialize";
import { deletePhotoFile } from "@/lib/server/storage";

type P = { id: string };

/** Description, placeholder hint, focus point or "make this the cover". */
export const PATCH = adminHandler<P>(async (request, { id }) => {
  const photoId = parseId(id);
  const body = await readJson(request, PhotoUpdateIn);
  const photo = await getPhotoRow(photoId);
  const set: Record<string, unknown> = {};
  for (const k of ["alt_text", "hint", "focus"] as const) {
    if (body[k] !== undefined) set[k] = body[k];
  }
  if (Object.keys(set).length) await execute("UPDATE experience_photos SET ? WHERE id = ?", [set, photoId]);
  if (body.is_cover) await makeCover(photo.experience_id, photoId);
  refreshCatalog();
  return json(photoOut(await getPhotoRow(photoId)));
});

/**
 * keep_slot=true (default) empties the photo but keeps its place, so the
 * site shows the placeholder again. keep_slot=false removes it entirely.
 */
export const DELETE = adminHandler<P>(async (request, { id }) => {
  const photo = await getPhotoRow(parseId(id));
  const keepSlot = request.nextUrl.searchParams.get("keep_slot") !== "false";
  if (keepSlot || photo.is_cover) {
    await execute("UPDATE experience_photos SET file_path = NULL, width = NULL, height = NULL WHERE id = ?", [photo.id]);
  } else {
    await execute("DELETE FROM experience_photos WHERE id = ?", [photo.id]);
  }
  await deletePhotoFile(photo.file_path);
  refreshCatalog();
  return noContent();
});
