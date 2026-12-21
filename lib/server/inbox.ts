import "server-only";
import { randomInt } from "node:crypto";
import type { z } from "zod";
import type { Booking, Message } from "@/components/admin/api";
import { insert, isDuplicate, isoUtc, nowUtc, num, one, rows, run, update } from "./db";
import { TIMEZONE } from "./env";
import { HttpError } from "./http";
import type { adminBookingIn, BookingFilters, bookingUpdateIn, messageFilters, messageUpdateIn, publicBookingIn, publicMessageIn } from "./schemas";

type Param = string | number | null;

/** Today in Morocco, "2026-12-21". */
export const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: TIMEZONE, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());

const addDays = (isoDate: string, days: number) => {
  const d = new Date(`${isoDate}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
};

const like = (q: string) => `%${q.trim().replace(/[\\%_]/g, "\\$&")}%`;

// --- Bookings ---------------------------------------------------------------------

type BookingRow = Omit<Booking, "quoted_amount"> & { quoted_amount: string | null };

const bookingOut = (b: BookingRow): Booking => ({
  ...b,
  quoted_amount: num(b.quoted_amount),
  confirmed_at: isoUtc(b.confirmed_at),
  cancelled_at: isoUtc(b.cancelled_at),
  created_at: isoUtc(b.created_at) as string,
  updated_at: isoUtc(b.updated_at) as string,
});

export async function getBooking(id: number): Promise<Booking> {
  const b = await one<BookingRow>("SELECT * FROM bookings WHERE id = ?", [id]);
  if (!b) throw new HttpError(404, "Booking not found");
  return bookingOut(b);
}

// Unambiguous characters, for references people read over the phone.
const REF_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const newReference = () => `ATH-${Array.from({ length: 6 }, () => REF_ALPHABET[randomInt(REF_ALPHABET.length)]).join("")}`;

async function insertBooking(data: Record<string, Param>): Promise<Booking> {
  for (let i = 0; i < 5; i++) {
    try {
      const { insertId } = await insert("bookings", { ...data, reference: newReference() });
      return await getBooking(insertId);
    } catch (e) {
      if (!isDuplicate(e)) throw e; // a reference already used: try another one
    }
  }
  throw new HttpError(503, "Please try again");
}

export async function createPublicBooking(b: z.output<typeof publicBookingIn>): Promise<Booking> {
  const day = today();
  if (b.service_date < day || b.service_date > addDays(day, 730)) throw new HttpError(422, "Choose a date between today and two years from now");
  if (b.trip_type === "round_trip" && b.return_date && b.return_date < b.service_date) {
    throw new HttpError(422, "The return date must be after the pickup date");
  }

  const data: Record<string, Param> = {
    service_type: b.service_type,
    service_date: b.service_date,
    service_time: b.service_time ?? null,
    adults: b.adults,
    children: b.children,
    customer_name: b.customer_name,
    customer_email: b.customer_email,
    customer_phone: b.customer_phone,
    customer_country: b.customer_country ?? null,
    customer_message: b.customer_message ?? null,
    pickup_location: b.pickup_location ?? null,
    source: "website",
    status: "pending",
  };

  if (b.service_type === "transfer") {
    if (!b.pickup_location || !b.dropoff_location) throw new HttpError(422, "Pickup and drop-off are required");
    data.dropoff_location = b.dropoff_location;
    data.flight_number = b.flight_number ?? null;
    data.trip_type = b.trip_type ?? "one_way";
    if (data.trip_type === "round_trip") {
      data.return_date = b.return_date ?? null;
      data.return_time = b.return_time ?? null;
    }
    data.service_title = `Transfer ${b.pickup_location} → ${b.dropoff_location}`.slice(0, 200);
    if (b.from_location_code && b.to_location_code) {
      const route = await one<{ id: number }>(
        `SELECT id FROM transfer_routes WHERE (from_location_code = ? AND to_location_code = ?)
           OR (from_location_code = ? AND to_location_code = ?) ORDER BY id LIMIT 1`,
        [b.from_location_code, b.to_location_code, b.to_location_code, b.from_location_code],
      );
      data.transfer_route_id = route?.id ?? null;
    }
  } else {
    const exp = b.experience_code
      ? await one<{ id: number; title: string; type: string }>("SELECT id, title, type FROM experiences WHERE code = ? AND status = 'published'", [b.experience_code])
      : null;
    if (exp) Object.assign(data, { experience_id: exp.id, service_title: exp.title, service_type: exp.type });
    else if (b.service_label) data.service_title = b.service_label;
    else throw new HttpError(422, "Choose an excursion or activity");
  }
  return insertBooking(data);
}

export async function createAdminBooking(b: z.output<typeof adminBookingIn>): Promise<Booking> {
  if (b.experience_id && !(await one("SELECT id FROM experiences WHERE id = ?", [b.experience_id]))) throw new HttpError(422, "Excursion or activity not found");
  if (b.transfer_route_id && !(await one("SELECT id FROM transfer_routes WHERE id = ?", [b.transfer_route_id]))) throw new HttpError(422, "Transfer route not found");
  const data = Object.fromEntries(Object.entries(b).map(([k, v]) => [k, v ?? null])) as Record<string, Param>;
  return insertBooking({ ...data, currency: "MAD", confirmed_at: b.status === "confirmed" ? nowUtc() : null });
}

const REQUIRED = new Set(["status", "currency", "service_title", "service_date", "adults", "children", "customer_name", "customer_email", "customer_phone"]);

export async function updateBooking(id: number, b: z.output<typeof bookingUpdateIn>) {
  const before = await getBooking(id);
  const fields = Object.fromEntries(Object.entries(b).filter(([k]) => k !== "notify_customer"));
  const data: Record<string, Param> = {};
  for (const [k, v] of Object.entries(fields) as [string, Param | undefined][]) {
    if (v === undefined || (v === null && REQUIRED.has(k))) continue; // required columns cannot be emptied
    data[k] = v;
  }
  const statusChanged = Boolean(b.status && b.status !== before.status);
  if (statusChanged && b.status === "confirmed") data.confirmed_at = nowUtc();
  if (statusChanged && b.status === "cancelled") data.cancelled_at = nowUtc();
  await update("bookings", id, data);
  return { booking: await getBooking(id), statusChanged };
}

export async function deleteBooking(id: number) {
  await getBooking(id);
  await run("DELETE FROM bookings WHERE id = ?", [id]);
}

function bookingWhere(f: BookingFilters): { where: string; params: Param[] } {
  const parts: string[] = [];
  const params: Param[] = [];
  const add = (sql: string, ...p: Param[]) => {
    parts.push(sql);
    params.push(...p);
  };
  if (f.status) add("status = ?", f.status);
  if (f.service_type) add("service_type = ?", f.service_type);
  if (f.date_from) add("service_date >= ?", f.date_from);
  if (f.date_to) add("service_date <= ?", f.date_to);
  if (f.q) {
    const cols = ["reference", "customer_name", "customer_email", "customer_phone", "service_title"];
    add(`(${cols.map((c) => `${c} LIKE ?`).join(" OR ")})`, ...cols.map(() => like(f.q as string)));
  }
  return { where: parts.length ? `WHERE ${parts.join(" AND ")}` : "", params };
}

const count = async (from: string, params: Param[] = []) => Number((await one<{ n: number }>(`SELECT COUNT(*) AS n FROM ${from}`, params))?.n ?? 0);
// page and page_size are validated integers.
const limit = (f: { page: number; page_size: number }) => `LIMIT ${f.page_size} OFFSET ${(f.page - 1) * f.page_size}`;

export async function listBookings(f: BookingFilters) {
  const { where, params } = bookingWhere(f);
  const order = f.sort === "service_date" ? "service_date, service_time, id" : "created_at DESC, id DESC";
  const [total, list] = await Promise.all([
    count(`bookings ${where}`, params),
    rows<BookingRow>(`SELECT * FROM bookings ${where} ORDER BY ${order} ${limit(f)}`, params),
  ]);
  return { items: list.map(bookingOut), total, page: f.page, page_size: f.page_size };
}

const CSV_COLUMNS = [
  "reference", "status", "service_type", "service_title", "service_date", "service_time", "adults", "children",
  "pickup_location", "dropoff_location", "flight_number", "trip_type", "return_date", "return_time",
  "customer_name", "customer_email", "customer_phone", "customer_country", "customer_message",
  "quoted_amount", "currency", "admin_note", "source", "created_at",
] as const;

export async function bookingsCsv(f: BookingFilters): Promise<string> {
  const { where, params } = bookingWhere(f);
  const list = await rows<BookingRow>(`SELECT * FROM bookings ${where} ORDER BY service_date, id`, params);
  const cell = (v: unknown) => {
    let s = v === null || v === undefined ? "" : String(v);
    if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`; // stops Excel from running a cell as a formula
    return /[";\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const table = [CSV_COLUMNS.join(";"), ...list.map((b) => CSV_COLUMNS.map((c) => cell(b[c])).join(";"))];
  return `\ufeff${table.join("\r\n")}\r\n`; // the BOM lets Excel read accents
}

// --- Messages -----------------------------------------------------------------------

type MessageRow = Message & { updated_at?: string };

const messageOut = (m: MessageRow): Message => ({
  id: m.id,
  name: m.name,
  email: m.email,
  phone: m.phone,
  subject: m.subject,
  body: m.body,
  status: m.status,
  admin_note: m.admin_note,
  read_at: isoUtc(m.read_at),
  replied_at: isoUtc(m.replied_at),
  created_at: isoUtc(m.created_at) as string,
});

async function findMessage(id: number): Promise<Message> {
  const m = await one<MessageRow>("SELECT * FROM contact_messages WHERE id = ?", [id]);
  if (!m) throw new HttpError(404, "Message not found");
  return messageOut(m);
}

export async function createMessage(b: z.output<typeof publicMessageIn>): Promise<Message> {
  const { insertId } = await insert("contact_messages", {
    name: b.name,
    email: b.email,
    phone: b.phone ?? null,
    subject: b.subject ?? null,
    body: b.body,
    status: "new",
  });
  return findMessage(insertId);
}

/** Opening a new message marks it as read. */
export async function openMessage(id: number): Promise<Message> {
  const m = await findMessage(id);
  if (m.status !== "new") return m;
  await update("contact_messages", id, { status: "read", read_at: nowUtc() });
  return findMessage(id);
}

export async function updateMessage(id: number, b: z.output<typeof messageUpdateIn>): Promise<Message> {
  const m = await findMessage(id);
  const data: Record<string, Param> = {};
  if (b.admin_note !== undefined) data.admin_note = b.admin_note;
  if (b.status) {
    data.status = b.status;
    if (b.status === "replied" && !m.replied_at) data.replied_at = nowUtc();
    if ((b.status === "read" || b.status === "replied") && !m.read_at) data.read_at = nowUtc();
  }
  await update("contact_messages", id, data);
  return findMessage(id);
}

export async function deleteMessage(id: number) {
  await findMessage(id);
  await run("DELETE FROM contact_messages WHERE id = ?", [id]);
}

export async function listMessages(f: z.output<typeof messageFilters>) {
  const parts = [f.status ? "status = ?" : "status <> 'archived'"];
  const params: Param[] = f.status ? [f.status] : [];
  if (f.q) {
    parts.push("(name LIKE ? OR email LIKE ? OR subject LIKE ? OR body LIKE ?)");
    params.push(...Array(4).fill(like(f.q)));
  }
  const where = `WHERE ${parts.join(" AND ")}`;
  const [total, list] = await Promise.all([
    count(`contact_messages ${where}`, params),
    rows<MessageRow>(`SELECT * FROM contact_messages ${where} ORDER BY created_at DESC, id DESC ${limit(f)}`, params),
  ]);
  return { items: list.map(messageOut), total, page: f.page, page_size: f.page_size };
}

// --- Dashboard ------------------------------------------------------------------------

export async function dashboard() {
  const day = today();
  const week = addDays(day, 7);
  const active = "status IN ('pending','confirmed')";
  // Sequential on purpose: these are tiny queries and connections are scarce.
  return {
    today: day,
    counts: {
      bookings_pending: await count("bookings WHERE status = 'pending'"),
      bookings_today: await count(`bookings WHERE service_date = ? AND ${active}`, [day]),
      bookings_next_7_days: await count(`bookings WHERE service_date BETWEEN ? AND ? AND ${active}`, [day, week]),
      bookings_this_month: await count("bookings WHERE created_at >= ?", [`${day.slice(0, 7)}-01`]),
      messages_new: await count("contact_messages WHERE status = 'new'"),
      experiences_published: await count("experiences WHERE status = 'published'"),
      experiences_draft: await count("experiences WHERE status = 'draft'"),
    },
    upcoming: (
      await rows<BookingRow>(`SELECT * FROM bookings WHERE service_date BETWEEN ? AND ? AND ${active} ORDER BY service_date, service_time LIMIT 10`, [day, week])
    ).map(bookingOut),
    latest_bookings: (await rows<BookingRow>("SELECT * FROM bookings ORDER BY created_at DESC, id DESC LIMIT 6")).map(bookingOut),
    latest_messages: (
      await rows<MessageRow>("SELECT * FROM contact_messages WHERE status <> 'archived' ORDER BY created_at DESC, id DESC LIMIT 5")
    ).map(messageOut),
  };
}
