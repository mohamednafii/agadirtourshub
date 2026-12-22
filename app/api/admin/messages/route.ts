import { adminHandler } from "@/lib/server/auth";
import { paged } from "@/lib/server/bookings";
import { json, readQuery } from "@/lib/server/http";
import { MessageListQuery } from "@/lib/server/schemas";
import { messageOut, type MessageRow } from "@/lib/server/serialize";

export const GET = adminHandler(async (request) => {
  const q = readQuery(request, MessageListQuery);
  const clauses: string[] = [];
  const params: unknown[] = [];
  if (q.status) {
    clauses.push("status = ?");
    params.push(q.status);
  } else {
    clauses.push("status <> 'archived'");
  }
  const search = q.q?.trim();
  if (search) {
    const like = `%${search.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
    clauses.push("(name LIKE ? OR email LIKE ? OR subject LIKE ? OR body LIKE ?)");
    params.push(like, like, like, like);
  }
  const page = await paged<MessageRow>(
    "contact_messages",
    { sql: `WHERE ${clauses.join(" AND ")}`, params },
    "created_at DESC, id DESC",
    q.page,
    q.page_size,
  );
  return json({ ...page, items: page.items.map(messageOut) });
});
