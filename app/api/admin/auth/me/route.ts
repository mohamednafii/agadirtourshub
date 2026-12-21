import { adminOut } from "@/lib/server/auth";
import { adminRoute, ok } from "@/lib/server/http";

export const GET = adminRoute(async (_req, _ctx, admin) => ok(adminOut(admin)));
