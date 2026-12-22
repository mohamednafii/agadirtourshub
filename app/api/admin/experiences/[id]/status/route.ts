import { adminHandler } from "@/lib/server/auth";
import { execute } from "@/lib/server/db";
import { getExperienceRow, photosFor, refreshCatalog } from "@/lib/server/experiences";
import { json, parseId, readJson } from "@/lib/server/http";
import { StatusIn } from "@/lib/server/schemas";
import { experienceOut } from "@/lib/server/serialize";

/** Publish or hide an excursion / activity. */
export const PATCH = adminHandler<{ id: string }>(async (request, { id }) => {
  const experienceId = parseId(id);
  const { status } = await readJson(request, StatusIn);
  await getExperienceRow(experienceId);
  await execute(
    "UPDATE experiences SET status = ?, published_at = IF(? = 'published' AND published_at IS NULL, NOW(), published_at) WHERE id = ?",
    [status, status, experienceId],
  );
  refreshCatalog();
  const e = await getExperienceRow(experienceId);
  return json(experienceOut(e, (await photosFor([experienceId])).get(experienceId) ?? []));
});
