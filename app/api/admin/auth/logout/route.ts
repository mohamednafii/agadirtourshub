import { clearedSessionCookie, requireAdminHeader } from "@/lib/server/auth";
import { handler, noContent } from "@/lib/server/http";

export const POST = handler(
  async (request) => {
    requireAdminHeader(request);
    const res = noContent();
    res.headers.append("Set-Cookie", clearedSessionCookie());
    return res;
  },
  { noStore: true },
);
