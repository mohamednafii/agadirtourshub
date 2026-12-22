import type { NextRequest } from "next/server";
import { clientIp, publicForms } from "./auth";
import { HttpError } from "./http";

/** Spam guard for the public forms: honeypot field + 8 sends per hour per visitor. */
export function guardForm(request: NextRequest, honeypot: string | null | undefined): void {
  if (honeypot) throw new HttpError(400, "Invalid request");
  const key = clientIp(request);
  if (publicForms.blocked(key)) {
    throw new HttpError(429, "Too many requests. Please try again later or contact us on WhatsApp.");
  }
  publicForms.hit(key);
}
