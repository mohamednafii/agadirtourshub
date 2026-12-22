import { adminHandler } from "@/lib/server/auth";
import { execute, NOW } from "@/lib/server/db";
import { conflictError, experienceColumns, getExperienceRow, photosFor, refreshCatalog } from "@/lib/server/experiences";
import { json, noContent, parseId, readJson } from "@/lib/server/http";
import { ExperienceIn } from "@/lib/server/schemas";
import { experienceOut } from "@/lib/server/serialize";
import { deletePhotoFile } from "@/lib/server/storage";

type P = { id: string };

async function out(id: number) {
  const e = await getExperienceRow(id);
  return experienceOut(e, (await photosFor([id])).get(id) ?? []);
}

export const GET = adminHandler<P>(async (_request, { id }) => json(await out(parseId(id))));

export const PUT = adminHandler<P>(async (request, { id }) => {
  const experienceId = parseId(id);
  const body = await readJson(request, ExperienceIn);
  const current = await getExperienceRow(experienceId);
  const cols = experienceColumns(body);
  if (body.status === "published" && !current.published_at) cols.published_at = NOW;
  try {
    await execute("UPDATE experiences SET ? WHERE id = ?", [cols, experienceId]);
  } catch (err) {
    throw conflictError(err, "excursion");
  }
  refreshCatalog();
  return json(await out(experienceId));
});

/** Bookings keep their copy of the title (experience_id becomes NULL). */
export const DELETE = adminHandler<P>(async (_request, { id }) => {
  const experienceId = parseId(id);
  await getExperienceRow(experienceId);
  const photos = (await photosFor([experienceId])).get(experienceId) ?? [];
  await execute("DELETE FROM experiences WHERE id = ?", [experienceId]);
  await Promise.all(photos.map((p) => deletePhotoFile(p.file_path)));
  refreshCatalog();
  return noContent();
});
