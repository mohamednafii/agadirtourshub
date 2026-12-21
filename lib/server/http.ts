import "server-only";
import { connection, type NextRequest } from "next/server";
import type { z } from "zod";
import { currentAdmin, type AdminRow } from "./auth";

export class HttpError extends Error {
  constructor(
    readonly status: number,
    readonly detail: string,
  ) {
    super(detail);
  }
}

const NO_STORE = { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" };

export const ok = (body: unknown, status = 200) => Response.json(body, { status, headers: NO_STORE });
export const noContent = () => new Response(null, { status: 204, headers: NO_STORE });

class ValidationError extends Error {
  constructor(readonly issues: { loc: PropertyKey[]; msg: string }[]) {
    super("Invalid request");
  }
}

const DB_DOWN = new Set(["ECONNREFUSED", "ETIMEDOUT", "ENOTFOUND", "ECONNRESET", "EHOSTUNREACH", "PROTOCOL_CONNECTION_LOST", "ER_ACCESS_DENIED_ERROR", "ER_CON_COUNT_ERROR"]);

function toResponse(e: unknown): Response {
  if (e instanceof HttpError) return ok({ detail: e.detail }, e.status);
  if (e instanceof ValidationError) return ok({ detail: e.issues }, 422);
  const code = (e as { code?: string } | null)?.code;
  // The message goes to the hosting logs, never to the visitor.
  console.error("[api]", code ?? "", (e as Error)?.message);
  if (code && DB_DOWN.has(code)) return ok({ detail: "The database is not available right now. Please try again." }, 503);
  return ok({ detail: "The server had a problem. Please try again." }, 500);
}

type Ctx = { params: Promise<Record<string, string | string[]>> };

/** Public endpoint. */
export function route<C = Ctx>(handler: (req: NextRequest, ctx: C) => Promise<Response>) {
  return async (req: NextRequest, ctx: C): Promise<Response> => {
    await connection(); // always run at request time, never prerender
    try {
      return await handler(req, ctx);
    } catch (e) {
      return toResponse(e);
    }
  };
}

/** CSRF guard: other sites cannot send this header without a CORS preflight, which we never allow. */
export function requireAdminHeader(req: NextRequest) {
  if (req.method !== "GET" && req.method !== "HEAD" && req.headers.get("x-requested-with") !== "agadirtourshub-admin") {
    throw new HttpError(403, "Missing admin request header");
  }
}

/** Admin endpoint: valid session required, plus the header on writes. */
export function adminRoute<C = Ctx>(handler: (req: NextRequest, ctx: C, admin: AdminRow) => Promise<Response>) {
  return route<C>(async (req, ctx) => {
    requireAdminHeader(req);
    const admin = await currentAdmin(req);
    if (!admin) throw new HttpError(401, "Not signed in");
    return handler(req, ctx, admin);
  });
}

function check<S extends z.ZodType>(schema: S, value: unknown, where: "body" | "query"): z.output<S> {
  const r = schema.safeParse(value);
  if (r.success) return r.data;
  throw new ValidationError(r.error.issues.map((i) => ({ loc: [where, ...i.path], msg: i.message })));
}

export async function body<S extends z.ZodType>(req: NextRequest, schema: S): Promise<z.output<S>> {
  let data: unknown;
  try {
    data = await req.json();
  } catch {
    throw new HttpError(400, "Invalid JSON");
  }
  return check(schema, data, "body");
}

export function query<S extends z.ZodType>(req: NextRequest, schema: S): z.output<S> {
  return check(schema, Object.fromEntries(req.nextUrl.searchParams), "query");
}

export type IdCtx = { params: Promise<{ id: string }> };

export async function idParam(ctx: IdCtx): Promise<number> {
  const { id } = await ctx.params;
  if (!/^\d{1,9}$/.test(id)) throw new HttpError(404, "Not found");
  return Number(id);
}

/** First address of X-Forwarded-For: the visitor, behind the hosting proxy. */
export function clientIp(req: NextRequest): string {
  return req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
}
