import { adminOut, dummyHash, sessionCookie, verifyPassword, type AdminRow } from "@/lib/server/auth";
import { nowUtc, one, update } from "@/lib/server/db";
import { body, clientIp, HttpError, ok, requireAdminHeader, route } from "@/lib/server/http";
import { loginFailures } from "@/lib/server/rate-limit";
import { loginIn } from "@/lib/server/schemas";

export const POST = route(async (req) => {
  requireAdminHeader(req);
  const data = await body(req, loginIn);
  const email = data.email.toLowerCase();
  const keys = [`ip:${clientIp(req)}`, `email:${email}`];
  if (keys.some((k) => loginFailures.blocked(k))) throw new HttpError(429, "Too many attempts. Wait 15 minutes and try again.");

  const user = await one<AdminRow>("SELECT * FROM admin_users WHERE LOWER(email) = ?", [email]);
  const valid = await verifyPassword(data.password, user?.password_hash ?? (await dummyHash()));
  if (!user || !valid || !user.is_active) {
    keys.forEach((k) => loginFailures.hit(k));
    throw new HttpError(401, "Wrong email or password");
  }
  keys.forEach((k) => loginFailures.reset(k));
  const last_login_at = nowUtc();
  await update("admin_users", user.id, { last_login_at });
  const res = ok(adminOut({ ...user, last_login_at }));
  res.headers.append("Set-Cookie", await sessionCookie(user));
  return res;
});
