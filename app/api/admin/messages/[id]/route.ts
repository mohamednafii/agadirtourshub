import { adminHandler } from "@/lib/server/auth";
import { execute, NOW, queryOne } from "@/lib/server/db";
import { HttpError, json, noContent, parseId, readJson } from "@/lib/server/http";
import { MessageUpdateIn } from "@/lib/server/schemas";
import { messageOut, type MessageRow } from "@/lib/server/serialize";

type P = { id: string };

async function getMessage(id: number): Promise<MessageRow> {
  const m = await queryOne<MessageRow>("SELECT * FROM contact_messages WHERE id = ?", [id]);
  if (!m) throw new HttpError(404, "Message not found");
  return m;
}

/** Opening a new message marks it as read. */
export const GET = adminHandler<P>(async (_request, { id }) => {
  const m = await getMessage(parseId(id));
  if (m.status !== "new") return json(messageOut(m));
  await execute("UPDATE contact_messages SET status = 'read', read_at = NOW() WHERE id = ?", [m.id]);
  return json(messageOut(await getMessage(m.id)));
});

export const PATCH = adminHandler<P>(async (request, { id }) => {
  const messageId = parseId(id);
  const body = await readJson(request, MessageUpdateIn);
  const m = await getMessage(messageId);
  const set: Record<string, unknown> = {};
  if (body.admin_note !== undefined) set.admin_note = body.admin_note;
  if (body.status) {
    set.status = body.status;
    if (body.status === "replied" && !m.replied_at) set.replied_at = NOW;
    if ((body.status === "read" || body.status === "replied") && !m.read_at) set.read_at = NOW;
  }
  if (Object.keys(set).length) await execute("UPDATE contact_messages SET ? WHERE id = ?", [set, messageId]);
  return json(messageOut(await getMessage(messageId)));
});

export const DELETE = adminHandler<P>(async (_request, { id }) => {
  const m = await getMessage(parseId(id));
  await execute("DELETE FROM contact_messages WHERE id = ?", [m.id]);
  return noContent();
});
