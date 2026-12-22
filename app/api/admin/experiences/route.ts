import { adminHandler } from "@/lib/server/auth";
import { execute, NOW, query, transaction } from "@/lib/server/db";
import { conflictError, experienceColumns, getExperienceRow, photosFor, refreshCatalog } from "@/lib/server/experiences";
import { json, readJson } from "@/lib/server/http";
import { ExperienceIn } from "@/lib/server/schemas";
import { experienceListItem, experienceOut, type ExperienceRow } from "@/lib/server/serialize";

export const GET = adminHandler(async () => {
  const rows = await query<ExperienceRow>("SELECT * FROM experiences ORDER BY type, sort_order, id");
  const photos = await photosFor(rows.map((e) => e.id));
  return json(rows.map((e) => experienceListItem(e, photos.get(e.id) ?? [])));
});

export const POST = adminHandler(async (request) => {
  const body = await readJson(request, ExperienceIn);
  const cols = experienceColumns(body);
  if (body.status === "published") cols.published_at = NOW;
  let id: number;
  try {
    id = await transaction(async (conn) => {
      const res = await execute("INSERT INTO experiences SET ?", [cols], conn);
      // Every experience gets a cover slot so the site can show a placeholder.
      await execute(
        "INSERT INTO experience_photos SET ?",
        [{ experience_id: res.insertId, is_cover: true, position: 0, hint: body.title }],
        conn,
      );
      return res.insertId;
    });
  } catch (err) {
    throw conflictError(err, "excursion");
  }
  refreshCatalog();
  const e = await getExperienceRow(id);
  return json(experienceOut(e, (await photosFor([id])).get(id) ?? []), 201);
});
