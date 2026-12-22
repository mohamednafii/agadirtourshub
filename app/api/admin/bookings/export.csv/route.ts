import { adminHandler } from "@/lib/server/auth";
import { bookingWhere, today } from "@/lib/server/bookings";
import { query } from "@/lib/server/db";
import { readQuery } from "@/lib/server/http";
import { BookingFilters } from "@/lib/server/schemas";
import type { BookingRow } from "@/lib/server/serialize";

const COLUMNS: (keyof BookingRow)[] = [
  "reference", "status", "service_type", "service_title", "service_date", "service_time", "adults", "children",
  "pickup_location", "dropoff_location", "flight_number", "trip_type", "return_date", "return_time",
  "customer_name", "customer_email", "customer_phone", "customer_country", "customer_message",
  "quoted_amount", "currency", "admin_note", "source", "created_at",
];

function cell(value: unknown): string {
  let s = value === null || value === undefined ? "" : String(value);
  // Stop Excel from running cell content as a formula.
  if (/^[=+\-@]/.test(s)) s = `'${s}`;
  return /[;"\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

/** The bookings list as a spreadsheet (semicolons, opens directly in Excel). */
export const GET = adminHandler(async (request) => {
  const where = bookingWhere(readQuery(request, BookingFilters));
  const rows = await query<BookingRow>(`SELECT * FROM bookings ${where.sql} ORDER BY service_date, id`, where.params);
  const lines = [COLUMNS.join(";"), ...rows.map((b) => COLUMNS.map((c) => cell(b[c])).join(";"))];
  // The BOM lets Excel show accents correctly.
  return new Response(`\ufeff${lines.join("\r\n")}\r\n`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="bookings-${today()}.csv"`,
    },
  });
});
