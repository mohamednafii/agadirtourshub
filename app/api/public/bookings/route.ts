import { body, clientIp, HttpError, ok, route } from "@/lib/server/http";
import { createPublicBooking } from "@/lib/server/inbox";
import { bookingReceived } from "@/lib/server/notify";
import { publicForms } from "@/lib/server/rate-limit";
import { publicBookingIn } from "@/lib/server/schemas";

export const POST = route(async (req) => {
  const data = await body(req, publicBookingIn);
  if (data.website) throw new HttpError(400, "Invalid request"); // honeypot
  const ip = clientIp(req);
  if (publicForms.blocked(ip)) throw new HttpError(429, "Too many requests. Please try again later or contact us on WhatsApp.");
  publicForms.hit(ip);
  const booking = await createPublicBooking(data);
  bookingReceived(booking);
  return ok({ reference: booking.reference, status: booking.status }, 201);
});
