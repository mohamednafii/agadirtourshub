import { after } from "next/server";
import { adminHandler } from "@/lib/server/auth";
import { getBookingRow } from "@/lib/server/bookings";
import { execute, NOW } from "@/lib/server/db";
import { json, noContent, parseId, readJson } from "@/lib/server/http";
import { bookingStatusChanged } from "@/lib/server/mail";
import { BookingUpdateIn } from "@/lib/server/schemas";
import { bookingOut } from "@/lib/server/serialize";

type P = { id: string };

// Required columns: a null in the request leaves them unchanged.
const REQUIRED = new Set(["service_title", "service_date", "adults", "customer_name", "customer_email", "customer_phone", "status", "currency"]);

export const GET = adminHandler<P>(async (_request, { id }) => json(bookingOut(await getBookingRow(parseId(id)))));

/** Only the fields sent are changed. */
export const PATCH = adminHandler<P>(async (request, { id }) => {
  const bookingId = parseId(id);
  const { notify_customer, ...changes } = await readJson(request, BookingUpdateIn);
  const before = await getBookingRow(bookingId);

  const set: Record<string, unknown> = {};
  for (const [field, value] of Object.entries(changes)) {
    if (value === undefined) continue;
    if (value === null && REQUIRED.has(field)) continue;
    set[field] = value;
  }
  const newStatus = (set.status as string | undefined) ?? before.status;
  if (newStatus !== before.status) {
    if (newStatus === "confirmed") set.confirmed_at = NOW;
    if (newStatus === "cancelled") set.cancelled_at = NOW;
  }
  if (Object.keys(set).length) await execute("UPDATE bookings SET ? WHERE id = ?", [set, bookingId]);

  const booking = await getBookingRow(bookingId);
  if (notify_customer && booking.status !== before.status) after(() => bookingStatusChanged(booking));
  return json(bookingOut(booking));
});

export const DELETE = adminHandler<P>(async (_request, { id }) => {
  const booking = await getBookingRow(parseId(id));
  await execute("DELETE FROM bookings WHERE id = ?", [booking.id]);
  return noContent();
});
