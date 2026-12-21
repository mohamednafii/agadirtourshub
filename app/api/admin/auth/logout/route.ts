import { clearedCookie } from "@/lib/server/auth";
import { noContent, requireAdminHeader, route } from "@/lib/server/http";

export const POST = route(async (req) => {
  requireAdminHeader(req);
  const res = noContent();
  res.headers.append("Set-Cookie", clearedCookie());
  return res;
});
