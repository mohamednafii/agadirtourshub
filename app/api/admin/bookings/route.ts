import { adminHandler } from "@/lib/server/auth";
import { bookingWhere, insertBooking, paged } from "@/lib/server/bookings";
import { NOW } from "@/lib/server/db";
import { json, readJson, readQuery } from "@/lib/server/http";
import { AdminBookingIn, BookingListQuery } from "@/lib/server/schemas";
import { bookingOut, type BookingRow } from "@/lib/server/serialize";

export const GET = adminHandler(async (request) => {
  const q = readQuery(request, BookingListQuery);
  const orderBy =
    q.sort === "service_date"
      ? "service_date, service_time IS NOT NULL, service_time, id"
      : "created_at DESC, id DESC";
  const page = await paged<BookingRow>("bookings", bookingWhere(q), orderBy, q.page, q.page_size);
  return json({ ...page, items: page.items.map(bookingOut) });
});

/** Booking typed in by the admin (phone / WhatsApp request). */
export const POST = adminHandler(async (request) => {
  const body = await readJson(request, AdminBookingIn);
  const booking = await insertBooking({
    ...body,
    currency: "MAD",
    confirmed_at: body.status === "confirmed" ? NOW : null,
  });
  return json(bookingOut(booking), 201);
});
