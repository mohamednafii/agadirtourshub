import { body, clientIp, HttpError, ok, route } from "@/lib/server/http";
import { createMessage } from "@/lib/server/inbox";
import { messageReceived } from "@/lib/server/notify";
import { publicForms } from "@/lib/server/rate-limit";
import { publicMessageIn } from "@/lib/server/schemas";

export const POST = route(async (req) => {
  const data = await body(req, publicMessageIn);
  if (data.website) throw new HttpError(400, "Invalid request"); // honeypot
  const ip = clientIp(req);
  if (publicForms.blocked(ip)) throw new HttpError(429, "Too many requests. Please try again later or contact us on WhatsApp.");
  publicForms.hit(ip);
  messageReceived(await createMessage(data));
  return ok({ ok: true }, 201);
});
