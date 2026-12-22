import { createHash, createHmac, randomBytes, scrypt as scryptCb, timingSafeEqual, type ScryptOptions } from "node:crypto";
import { argon2Verify } from "hash-wasm";
import type { NextRequest } from "next/server";
import { queryOne } from "./db";
import { env } from "./env";
import { handler, HttpError } from "./http";

/**
 * Admin sign-in: scrypt password hashes (built into Node, nothing to
 * compile on the server), a signed session token in an httpOnly cookie,
 * a custom header on every admin call (CSRF guard) and an in-memory rate
 * limiter against password guessing and form spam.
 */

export const COOKIE_NAME = "ath_admin";
export const ADMIN_HEADER = "agadirtourshub-admin";

// --- Passwords --------------------------------------------------------------

const SCRYPT = { N: 32768, r: 8, p: 1, keyLen: 64 };

function scrypt(password: string, salt: Buffer, keyLen: number, options: ScryptOptions): Promise<Buffer> {
  return new Promise((resolve, reject) =>
    scryptCb(password, salt, keyLen, options, (err, key) => (err ? reject(err) : resolve(key))),
  );
}

function scryptOptions(N: number, r: number, p: number): ScryptOptions {
  return { N, r, p, maxmem: 256 * N * r };
}

/** "scrypt$N$r$p$salt$hash" (base64). Same format as scripts/create-admin.mjs. */
export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const key = await scrypt(password, salt, SCRYPT.keyLen, scryptOptions(SCRYPT.N, SCRYPT.r, SCRYPT.p));
  return ["scrypt", SCRYPT.N, SCRYPT.r, SCRYPT.p, salt.toString("base64"), key.toString("base64")].join("$");
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  // Accounts created before the scrypt format (first version online) are Argon2id.
  if (stored.startsWith("$argon2id$")) return argon2Verify({ password, hash: stored }).catch(() => false);
  const parts = stored.split("$");
  if (parts.length !== 6 || parts[0] !== "scrypt") return false;
  const [N, r, p] = parts.slice(1, 4).map(Number);
  if (![N, r, p].every((n) => Number.isInteger(n) && n > 0) || N > 1 << 20) return false;
  const salt = Buffer.from(parts[4], "base64");
  const expected = Buffer.from(parts[5], "base64");
  try {
    const key = await scrypt(password, salt, expected.length, scryptOptions(N, r, p));
    return key.length === expected.length && timingSafeEqual(key, expected);
  } catch {
    return false;
  }
}

let dummyHash: Promise<string> | undefined;
/** Checked when the email is unknown, so timing does not reveal which emails exist. */
export function getDummyHash(): Promise<string> {
  dummyHash ??= hashPassword("not-a-real-password");
  return dummyHash;
}

// --- Session token (HS256 JWT) ----------------------------------------------------

export interface AdminRow {
  id: number;
  email: string;
  password_hash: string;
  full_name: string | null;
  is_active: boolean;
  last_login_at: string | null;
}

function b64url(data: Buffer | string): string {
  return Buffer.from(data).toString("base64url");
}

function sign(input: string): string {
  return createHmac("sha256", env.jwtSecret).update(input).digest("base64url");
}

/** Changes when the password changes, which signs out every other session. */
function passwordVersion(admin: Pick<AdminRow, "password_hash">): string {
  return createHash("sha256").update(admin.password_hash).digest("hex").slice(0, 16);
}

export function createSessionToken(admin: Pick<AdminRow, "id" | "password_hash">): string {
  const now = Math.floor(Date.now() / 1000);
  const header = b64url(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const payload = b64url(
    JSON.stringify({ sub: String(admin.id), pv: passwordVersion(admin), iat: now, exp: now + env.sessionHours * 3600 }),
  );
  return `${header}.${payload}.${sign(`${header}.${payload}`)}`;
}

function readSessionToken(token: string): { sub: string; pv: string } | null {
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [header, payload, signature] = parts;
  const expected = Buffer.from(sign(`${header}.${payload}`));
  const given = Buffer.from(signature);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as { sub?: unknown; pv?: unknown; exp?: unknown };
    if (typeof data.sub !== "string" || typeof data.pv !== "string" || typeof data.exp !== "number") return null;
    if (data.exp * 1000 < Date.now()) return null;
    return { sub: data.sub, pv: data.pv };
  } catch {
    return null;
  }
}

export function sessionCookie(token: string): string {
  const parts = [`${COOKIE_NAME}=${token}`, "Path=/", `Max-Age=${env.sessionHours * 3600}`, "HttpOnly", "SameSite=Lax"];
  if (env.cookieSecure) parts.push("Secure");
  return parts.join("; ");
}

export function clearedSessionCookie(): string {
  const parts = [`${COOKIE_NAME}=""`, "Path=/", "Max-Age=0", "Expires=Thu, 01 Jan 1970 00:00:00 GMT", "HttpOnly", "SameSite=Lax"];
  if (env.cookieSecure) parts.push("Secure");
  return parts.join("; ");
}

const ADMIN_COLUMNS = "id, email, password_hash, full_name, is_active, last_login_at";

export async function currentAdmin(request: NextRequest): Promise<AdminRow> {
  const token = request.cookies.get(COOKIE_NAME)?.value;
  const data = token ? readSessionToken(token) : null;
  if (!data || !/^\d+$/.test(data.sub)) throw new HttpError(401, "Not signed in");
  const admin = await queryOne<AdminRow>(`SELECT ${ADMIN_COLUMNS} FROM admin_users WHERE id = ?`, [Number(data.sub)]);
  if (!admin || !admin.is_active || data.pv !== passwordVersion(admin)) throw new HttpError(401, "Not signed in");
  return admin;
}

export async function findAdminByEmail(email: string): Promise<AdminRow | null> {
  return queryOne<AdminRow>(`SELECT ${ADMIN_COLUMNS} FROM admin_users WHERE LOWER(email) = ?`, [email.toLowerCase()]);
}

export function adminOut(a: AdminRow) {
  return { id: a.id, email: a.email, full_name: a.full_name, last_login_at: a.last_login_at?.replace(" ", "T") ?? null };
}

/**
 * Browsers cannot add this custom header to a cross-site request without a
 * CORS preflight, which this site never allows: a forged form or link from
 * another site is refused.
 */
export function requireAdminHeader(request: NextRequest): void {
  const writes = ["POST", "PUT", "PATCH", "DELETE"];
  if (writes.includes(request.method) && request.headers.get("x-requested-with") !== ADMIN_HEADER) {
    throw new HttpError(403, "Missing admin request header");
  }
}

/** Route Handler for signed-in admins only. */
export function adminHandler<P = Record<string, never>>(
  fn: (request: NextRequest, params: P, admin: AdminRow) => Promise<Response>,
) {
  return handler<P>(
    async (request, params) => {
      const admin = await currentAdmin(request);
      requireAdminHeader(request);
      return fn(request, params, admin);
    },
    { noStore: true },
  );
}

// --- Rate limiting ------------------------------------------------------------

class RateLimiter {
  private hits = new Map<string, number[]>();

  constructor(
    private readonly limit: number,
    private readonly windowMs: number,
  ) {}

  private recent(key: string, now: number): number[] {
    const list = (this.hits.get(key) ?? []).filter((t) => now - t <= this.windowMs);
    if (list.length) this.hits.set(key, list);
    else this.hits.delete(key);
    return list;
  }

  blocked(key: string): boolean {
    return this.recent(key, Date.now()).length >= this.limit;
  }

  hit(key: string): void {
    const now = Date.now();
    const list = this.recent(key, now);
    list.push(now);
    this.hits.set(key, list);
    if (this.hits.size > 10_000) this.hits.delete(this.hits.keys().next().value as string);
  }

  reset(key: string): void {
    this.hits.delete(key);
  }
}

const globalForLimits = globalThis as unknown as { __athLimits?: { login: RateLimiter; forms: RateLimiter } };
globalForLimits.__athLimits ??= {
  login: new RateLimiter(5, 15 * 60_000),
  forms: new RateLimiter(8, 60 * 60_000),
};

export const loginFailures = globalForLimits.__athLimits.login;
export const publicForms = globalForLimits.__athLimits.forms;

export function clientIp(request: NextRequest): string {
  const fwd = request.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}
