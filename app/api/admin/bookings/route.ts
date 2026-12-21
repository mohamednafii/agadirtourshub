import { adminRoute, body, ok, query } from "@/lib/server/http";
import { createAdminBooking, listBookings } from "@/lib/server/inbox";
import { adminBookingIn, bookingFilters } from "@/lib/server/schemas";

export const GET = adminRoute(async (req) => ok(await listBookings(query(req, bookingFilters))));
export const POST = adminRoute(async (req) => ok(await createAdminBooking(await body(req, adminBookingIn)), 201));
