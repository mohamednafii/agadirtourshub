import { hashPassword, sessionCookie, verifyPassword } from "@/lib/server/auth";
import { update } from "@/lib/server/db";
import { adminRoute, body, HttpError, noContent } from "@/lib/server/http";
import { passwordChangeIn } from "@/lib/server/schemas";

export const POST = adminRoute(async (req, _ctx, admin) => {
  const data = await body(req, passwordChangeIn);
  if (!(await verifyPassword(data.current_password, admin.password_hash))) throw new HttpError(400, "The current password is wrong");
  const password_hash = await hashPassword(data.new_password);
  await update("admin_users", admin.id, { password_hash });
  // Older sessions stop working; this browser stays signed in.
  const res = noContent();
  res.headers.append("Set-Cookie", await sessionCookie({ ...admin, password_hash }));
  return res;
});
