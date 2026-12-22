import { adminHandler } from "@/lib/server/auth";
import { addDays, today } from "@/lib/server/bookings";
import { query } from "@/lib/server/db";
import { json } from "@/lib/server/http";
import { bookingOut, messageOut, type BookingRow, type MessageRow } from "@/lib/server/serialize";

const ACTIVE = "status IN ('pending', 'confirmed')";

export const GET = adminHandler(async () => {
  const day = today();
  const weekEnd = addDays(day, 7);
  const monthStart = `${day.slice(0, 7)}-01 00:00:00`;

  const [counts] = await query<Record<string, number>>(
    `SELECT
       (SELECT COUNT(*) FROM bookings WHERE status = 'pending') AS bookings_pending,
       (SELECT COUNT(*) FROM bookings WHERE service_date = ? AND ${ACTIVE}) AS bookings_today,
       (SELECT COUNT(*) FROM bookings WHERE service_date BETWEEN ? AND ? AND ${ACTIVE}) AS bookings_next_7_days,
       (SELECT COUNT(*) FROM bookings WHERE created_at >= ?) AS bookings_this_month,
       (SELECT COUNT(*) FROM contact_messages WHERE status = 'new') AS messages_new,
       (SELECT COUNT(*) FROM experiences WHERE status = 'published') AS experiences_published,
       (SELECT COUNT(*) FROM experiences WHERE status = 'draft') AS experiences_draft`,
    [day, day, weekEnd, monthStart],
  );
  const upcoming = await query<BookingRow>(
    `SELECT * FROM bookings WHERE service_date BETWEEN ? AND ? AND ${ACTIVE}
     ORDER BY service_date, service_time IS NOT NULL, service_time LIMIT 10`,
    [day, weekEnd],
  );
  const latestBookings = await query<BookingRow>("SELECT * FROM bookings ORDER BY created_at DESC, id DESC LIMIT 6");
  const latestMessages = await query<MessageRow>(
    "SELECT * FROM contact_messages WHERE status <> 'archived' ORDER BY created_at DESC, id DESC LIMIT 5",
  );

  return json({
    today: day,
    counts: Object.fromEntries(Object.entries(counts).map(([k, v]) => [k, Number(v)])),
    upcoming: upcoming.map(bookingOut),
    latest_bookings: latestBookings.map(bookingOut),
    latest_messages: latestMessages.map(messageOut),
  });
});
