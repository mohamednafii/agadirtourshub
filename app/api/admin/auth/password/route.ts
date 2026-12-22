import { adminHandler, createSessionToken, hashPassword, sessionCookie, verifyPassword } from "@/lib/server/auth";
import { execute } from "@/lib/server/db";
import { HttpError, noContent, readJson } from "@/lib/server/http";
import { PasswordChangeIn } from "@/lib/server/schemas";

export const POST = adminHandler(async (request, _params, admin) => {
  const body = await readJson(request, PasswordChangeIn);
  if (!(await verifyPassword(body.current_password, admin.password_hash))) {
    throw new HttpError(400, "The current password is wrong");
  }
  const password_hash = await hashPassword(body.new_password);
  await execute("UPDATE admin_users SET password_hash = ? WHERE id = ?", [password_hash, admin.id]);
  // Other sessions stop working; this browser stays signed in.
  const res = noContent();
  res.headers.append("Set-Cookie", sessionCookie(createSessionToken({ id: admin.id, password_hash })));
  return res;
});
