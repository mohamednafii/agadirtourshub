import { connection, type NextRequest } from "next/server";
import { z } from "zod";

/**
 * Route Handler helpers. Errors keep the shape the browser code already
 * reads (lib/api-client.ts): {"detail": "message"} or, for invalid input,
 * {"detail": [{"loc": ["body", "field"], "msg": "..."}]}.
 */

export class HttpError extends Error {
  constructor(
    readonly status: number,
    readonly detail: string,
    /** Lets the website show the problem in the visitor's language (lib/i18n/errors.ts). */
    readonly code?: string,
  ) {
    super(detail);
  }
}

export function json(data: unknown, status = 200): Response {
  return Response.json(data, { status });
}

export function noContent(): Response {
  return new Response(null, { status: 204 });
}

type ValidationItem = { loc: (string | number)[]; msg: string; type: string };

function validationResponse(items: ValidationItem[]): Response {
  return json({ detail: items }, 422);
}

function zodItems(err: z.ZodError, where: "body" | "query"): ValidationItem[] {
  return err.issues.map((i) => ({
    loc: [where, ...i.path.map((p) => (typeof p === "symbol" ? String(p) : p))],
    msg: i.message,
    type: i.code,
  }));
}

class ValidationFailure extends Error {
  constructor(readonly items: ValidationItem[]) {
    super("validation");
  }
}

/** Reads and validates a JSON body. */
export async function readJson<S extends z.ZodType>(request: Request, schema: S): Promise<z.output<S>> {
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    throw new ValidationFailure([{ loc: ["body"], msg: "Invalid JSON body", type: "json_invalid" }]);
  }
  const parsed = schema.safeParse(raw);
  if (!parsed.success) throw new ValidationFailure(zodItems(parsed.error, "body"));
  return parsed.data;
}

/** Validates query-string parameters (empty values count as missing). */
export function readQuery<S extends z.ZodType>(request: NextRequest, schema: S): z.output<S> {
  const raw: Record<string, string> = {};
  request.nextUrl.searchParams.forEach((v, k) => {
    if (v !== "") raw[k] = v;
  });
  const parsed = schema.safeParse(raw);
  if (!parsed.success) throw new ValidationFailure(zodItems(parsed.error, "query"));
  return parsed.data;
}

/** A numeric id from the URL. */
export function parseId(value: string, name = "id"): number {
  if (!/^\d{1,10}$/.test(value)) {
    throw new ValidationFailure([{ loc: ["path", name], msg: "Must be a number", type: "int_parsing" }]);
  }
  return Number(value);
}

export function fieldError(field: string, msg: string): never {
  throw new ValidationFailure([{ loc: ["body", field], msg, type: "value_error" }]);
}

function toResponse(err: unknown): Response {
  if (err instanceof HttpError) return json({ detail: err.detail, ...(err.code ? { code: err.code } : {}) }, err.status);
  if (err instanceof ValidationFailure) return validationResponse(err.items);
  console.error("[api]", err);
  return json({ detail: "The server had a problem. Please try again." }, 500);
}

type Ctx<P> = { params: Promise<P> };

/**
 * Wraps a Route Handler: waits for a real request (never prerendered at
 * build time), turns thrown errors into JSON responses and adds safe headers.
 */
export function handler<P = Record<string, never>>(
  fn: (request: NextRequest, params: P) => Promise<Response>,
  options: { noStore?: boolean } = {},
) {
  return async (request: NextRequest, ctx: Ctx<P>): Promise<Response> => {
    await connection();
    let res: Response;
    try {
      res = await fn(request, (await ctx.params) ?? ({} as P));
    } catch (err) {
      res = toResponse(err);
    }
    res.headers.set("X-Content-Type-Options", "nosniff");
    if (options.noStore) res.headers.set("Cache-Control", "no-store");
    return res;
  };
}
