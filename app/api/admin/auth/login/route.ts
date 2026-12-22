import {
  adminOut,
  clientIp,
  createSessionToken,
  findAdminByEmail,
  getDummyHash,
  loginFailures,
  requireAdminHeader,
  sessionCookie,
  verifyPassword,
} from "@/lib/server/auth";
import { execute } from "@/lib/server/db";
import { handler, HttpError, json, readJson } from "@/lib/server/http";
import { LoginIn } from "@/lib/server/schemas";

export const POST = handler(
  async (request) => {
    requireAdminHeader(request);
    const body = await readJson(request, LoginIn);
    const email = body.email.toLowerCase();
    const keys = [`ip:${clientIp(request)}`, `email:${email}`];
    if (keys.some((k) => loginFailures.blocked(k))) {
      throw new HttpError(429, "Too many attempts. Wait 15 minutes and try again.");
    }

    const admin = await findAdminByEmail(email);
    const ok = await verifyPassword(body.password, admin?.password_hash ?? (await getDummyHash()));
    if (!admin || !ok || !admin.is_active) {
      keys.forEach((k) => loginFailures.hit(k));
      throw new HttpError(401, "Wrong email or password");
    }

    keys.forEach((k) => loginFailures.reset(k));
    await execute("UPDATE admin_users SET last_login_at = NOW() WHERE id = ?", [admin.id]);
    const fresh = (await findAdminByEmail(email)) ?? admin;
    const res = json(adminOut(fresh));
    res.headers.append("Set-Cookie", sessionCookie(createSessionToken(fresh)));
    return res;
  },
  { noStore: true },
);
