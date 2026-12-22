import { after } from "next/server";
import { execute, queryOne } from "@/lib/server/db";
import { guardForm } from "@/lib/server/forms";
import { handler, json, readJson } from "@/lib/server/http";
import { messageReceived } from "@/lib/server/mail";
import { PublicMessageIn } from "@/lib/server/schemas";
import type { MessageRow } from "@/lib/server/serialize";

/** Contact form. */
export const POST = handler(async (request) => {
  const body = await readJson(request, PublicMessageIn);
  guardForm(request, body.website);
  const res = await execute("INSERT INTO contact_messages SET ?", [
    { name: body.name, email: body.email, phone: body.phone, subject: body.subject, body: body.body, status: "new" },
  ]);
  const msg = await queryOne<MessageRow>("SELECT * FROM contact_messages WHERE id = ?", [res.insertId]);
  if (msg) after(() => messageReceived(msg));
  return json({ ok: true }, 201);
});
