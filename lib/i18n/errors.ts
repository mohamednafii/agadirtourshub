import type { ClientDictionary } from "@/i18n/types";
import { ApiError } from "@/lib/api-client";

type Errors = ClientDictionary["errors"];

/** Field or code sent by the API → the sentence shown to the visitor. */
const REASONS: Record<string, keyof Errors> = {
  customer_name: "name",
  name: "name",
  customer_email: "email",
  email: "email",
  customer_phone: "phone",
  phone: "phone",
  body: "message",
  service_date: "date",
  return_date: "return_date",
  return_order: "return_order",
};

/** The API answers in English; visitors read the problem in their language. */
export function visitorError(err: unknown, t: Errors): string {
  if (!(err instanceof ApiError)) return t.generic;
  if (err.status === 0) return t.network;
  if (err.status === 429) return t.tooMany;
  if (err.status === 404) return t.unavailable;
  if (err.status >= 500) return t.server;
  return t[REASONS[err.reason ?? ""] ?? "generic"];
}
