import { adminRoute, ok } from "@/lib/server/http";
import { dashboard } from "@/lib/server/inbox";

export const GET = adminRoute(async () => ok(await dashboard()));
