import { adminRoute, query } from "@/lib/server/http";
import { bookingsCsv, today } from "@/lib/server/inbox";
import { bookingFilters } from "@/lib/server/schemas";

export const GET = adminRoute(
  async (req) =>
    new Response(await bookingsCsv(query(req, bookingFilters)), {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="bookings-${today()}.csv"`,
        "Cache-Control": "no-store",
      },
    }),
);
