import { adminRoute, ok, query } from "@/lib/server/http";
import { listMessages } from "@/lib/server/inbox";
import { messageFilters } from "@/lib/server/schemas";

export const GET = adminRoute(async (req) => ok(await listMessages(query(req, messageFilters))));
