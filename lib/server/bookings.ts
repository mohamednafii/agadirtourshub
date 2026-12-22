import { randomInt } from "node:crypto";
import type { z } from "zod";
import { execute, isDuplicateKey, query, queryOne } from "./db";
import { env } from "./env";
import { HttpError } from "./http";
import type { BookingFilters } from "./schemas";
import type { BookingRow } from "./serialize";

// Unambiguous characters for references people read over the phone.
const REF_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

export function newReference(): string {
  let ref = "ATH-";
  for (let i = 0; i < 6; i++) ref += REF_ALPHABET[randomInt(REF_ALPHABET.length)];
  return ref;
}

/** Inserts a booking with a fresh random reference (retried on the rare clash). */
export async function insertBooking(fields: Record<string, unknown>): Promise<BookingRow> {
  for (let attempt = 0; attempt < 5; attempt++) {
    const reference = newReference();
    try {
      const res = await execute("INSERT INTO bookings SET ?", [{ ...fields, reference }]);
      return getBookingRow(res.insertId);
    } catch (err) {
      if (isDuplicateKey(err) && err.sqlMessage?.includes("reference")) continue;
      throw err;
    }
  }
  throw new HttpError(503, "Please try again");
}

export async function getBookingRow(id: number): Promise<BookingRow> {
  const b = await queryOne<BookingRow>("SELECT * FROM bookings WHERE id = ?", [id]);
  if (!b) throw new HttpError(404, "Booking not found");
  return b;
}

/** Today's date (YYYY-MM-DD) in Agadir. */
export function today(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: env.timezone, year: "numeric", month: "2-digit", day: "2-digit" }).format(
    new Date(),
  );
}

export function addDays(isoDate: string, days: number): string {
  const d = new Date(`${isoDate}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** WHERE clause for the bookings list and the CSV export. */
export function bookingWhere(f: z.output<typeof BookingFilters>): { sql: string; params: unknown[] } {
  const clauses: string[] = [];
  const params: unknown[] = [];
  if (f.status) {
    clauses.push("status = ?");
    params.push(f.status);
  }
  if (f.service_type) {
    clauses.push("service_type = ?");
    params.push(f.service_type);
  }
  if (f.date_from) {
    clauses.push("service_date >= ?");
    params.push(f.date_from);
  }
  if (f.date_to) {
    clauses.push("service_date <= ?");
    params.push(f.date_to);
  }
  const q = f.q?.trim();
  if (q) {
    const like = `%${q.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
    clauses.push(
      "(reference LIKE ? OR customer_name LIKE ? OR customer_email LIKE ? OR customer_phone LIKE ? OR service_title LIKE ?)",
    );
    params.push(like, like, like, like, like);
  }
  return { sql: clauses.length ? `WHERE ${clauses.join(" AND ")}` : "", params };
}

export async function paged<T>(
  table: string,
  where: { sql: string; params: unknown[] },
  orderBy: string,
  page: number,
  pageSize: number,
): Promise<{ items: T[]; total: number; page: number; page_size: number }> {
  const [{ total }] = await query<{ total: number }>(`SELECT COUNT(*) AS total FROM ${table} ${where.sql}`, where.params);
  const items = await query<T>(`SELECT * FROM ${table} ${where.sql} ORDER BY ${orderBy} LIMIT ? OFFSET ?`, [
    ...where.params,
    pageSize,
    (page - 1) * pageSize,
  ]);
  return { items, total: Number(total), page, page_size: pageSize };
}
