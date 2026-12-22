import { adminHandler } from "@/lib/server/auth";
import { execute } from "@/lib/server/db";
import { getExperienceRow, photosFor, refreshCatalog } from "@/lib/server/experiences";
import { HttpError, json, parseId, readJson } from "@/lib/server/http";
import { ReorderIn } from "@/lib/server/schemas";
import { photoOut } from "@/lib/server/serialize";

/** New gallery order: every gallery photo id (not the cover), first to last. */
export const POST = adminHandler<{ id: string }>(async (request, { id }) => {
  const experienceId = parseId(id);
  const { photo_ids } = await readJson(request, ReorderIn);
  await getExperienceRow(experienceId);
  const gallery = ((await photosFor([experienceId])).get(experienceId) ?? []).filter((p) => !p.is_cover);
  const known = new Set(gallery.map((p) => p.id));
  if (photo_ids.length !== known.size || new Set(photo_ids).size !== known.size || !photo_ids.every((pid) => known.has(pid))) {
    throw new HttpError(422, "Send every gallery photo id exactly once");
  }
  for (const [i, pid] of photo_ids.entries()) {
    await execute("UPDATE experience_photos SET position = ? WHERE id = ?", [i + 1, pid]);
  }
  refreshCatalog();
  return json(((await photosFor([experienceId])).get(experienceId) ?? []).map(photoOut));
});
