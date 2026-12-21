import { createExperience, listExperiences } from "@/lib/server/experiences";
import { adminRoute, body, ok } from "@/lib/server/http";
import { refreshCatalog } from "@/lib/server/notify";
import { experienceIn } from "@/lib/server/schemas";

export const GET = adminRoute(async () => ok(await listExperiences()));
export const POST = adminRoute(async (req) => {
  const e = await createExperience(await body(req, experienceIn));
  refreshCatalog();
  return ok(e, 201);
});
