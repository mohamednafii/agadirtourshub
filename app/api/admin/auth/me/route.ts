import { adminHandler, adminOut } from "@/lib/server/auth";
import { json } from "@/lib/server/http";

export const GET = adminHandler(async (_request, _params, admin) => json(adminOut(admin)));
