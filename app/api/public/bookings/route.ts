import { after } from "next/server";
import { addDays, insertBooking, today } from "@/lib/server/bookings";
import { query, queryOne } from "@/lib/server/db";
import { guardForm } from "@/lib/server/forms";
import { handler, HttpError, json, readJson } from "@/lib/server/http";
import { bookingReceived } from "@/lib/server/mail";
import { PublicBookingIn } from "@/lib/server/schemas";

/** Booking request sent from the website. Saved as "pending" for the admin to confirm. */
export const POST = handler(async (request) => {
  const body = await readJson(request, PublicBookingIn);
  guardForm(request, body.website);

  const now = today();
  if (body.service_date < now || body.service_date > addDays(now, 730)) {
    throw new HttpError(422, "Choose a date between today and two years from now", "service_date");
  }
  if (body.service_type === "transfer" && body.trip_type === "round_trip") {
    if (!body.return_date) throw new HttpError(422, "Choose your return date", "return_date");
    const sameDay = body.return_date === body.service_date;
    const tooEarly = sameDay && body.return_time && body.service_time && body.return_time <= body.service_time;
    if (body.return_date < body.service_date || tooEarly) {
      throw new HttpError(422, "The return must be after the pickup", "return_order");
    }
  }

  const fields: Record<string, unknown> = {
    service_type: body.service_type,
    service_date: body.service_date,
    service_time: body.service_time,
    adults: body.adults,
    children: body.children,
    customer_name: body.customer_name,
    customer_email: body.customer_email,
    customer_phone: body.customer_phone,
    customer_country: body.customer_country,
    customer_message: body.customer_message,
    pickup_location: body.pickup_location,
    source: "website",
    status: "pending",
  };

  if (body.service_type === "transfer") {
    if (!body.pickup_location || !body.dropoff_location) {
      throw new HttpError(422, "Pickup and drop-off are required");
    }
    const tripType = body.trip_type ?? "one_way";
    Object.assign(fields, {
      dropoff_location: body.dropoff_location,
      flight_number: body.flight_number,
      trip_type: tripType,
      return_date: tripType === "round_trip" ? body.return_date : null,
      return_time: tripType === "round_trip" ? body.return_time : null,
      service_title: `Transfer ${body.pickup_location} → ${body.dropoff_location}`.slice(0, 200),
    });
    if (body.from_location_code && body.to_location_code) {
      const pair = [body.from_location_code, body.to_location_code].sort().join("|");
      const routes = await query<{ id: number; from_location_code: string; to_location_code: string }>(
        "SELECT id, from_location_code, to_location_code FROM transfer_routes",
      );
      const match = routes.find((r) => [r.from_location_code, r.to_location_code].sort().join("|") === pair);
      if (match) fields.transfer_route_id = match.id;
    }
  } else {
    const exp = body.experience_code
      ? await queryOne<{ id: number; title: string; type: string }>(
          "SELECT id, title, type FROM experiences WHERE code = ? AND status = 'published'",
          [body.experience_code],
        )
      : null;
    if (exp) {
      Object.assign(fields, { experience_id: exp.id, service_title: exp.title, service_type: exp.type });
    } else if (body.service_label) {
      fields.service_title = body.service_label;
    } else {
      throw new HttpError(422, "Choose an excursion or activity");
    }
  }

  const booking = await insertBooking(fields);
  after(() => bookingReceived(booking, body.locale));
  return json({ reference: booking.reference, status: booking.status }, 201);
});
