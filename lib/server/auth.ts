import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { argon2id, argon2Verify } from "hash-wasm";
import { jwtVerify, SignJWT } from "jose";
import type { NextRequest } from "next/server";
import { isoUtc, one } from "./db";
import { cookieSecure, jwtSecret, SESSION_HOURS } from "./env";

/** Admin login: Argon2id password hashes + a signed token in an httpOnly cookie. */

const COOKIE = "ath_admin";

export interface AdminRow {
  id: number;
  email: string;
  password_hash: string;
  full_name: string | null;
  is_active: number;
  last_login_at: string | null;
}

// Same settings as scripts/create-admin.mjs.
export function hashPassword(password: string): Promise<string> {
  return argon2id({ password, salt: randomBytes(16), parallelism: 1, iterations: 3, memorySize: 32768, hashLength: 32, outputType: "encoded" });
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  try {
    return await argon2Verify({ password, hash });
  } catch {
    return false;
  }
}

let dummy: Promise<string> | undefined;
/** Checked when the email is unknown, so response time does not reveal which emails exist. */
export const dummyHash = () => (dummy ??= hashPassword(randomBytes(12).toString("hex")));

/** Changes with the password, which signs out every older session. */
const passwordVersion = (u: AdminRow) => createHash("sha256").update(u.password_hash).digest("hex").slice(0, 16);

const cookie = (value: string, maxAge: number) =>
  `${COOKIE}=${value}; Path=/; Max-Age=${maxAge}; HttpOnly; SameSite=Lax${cookieSecure() ? "; Secure" : ""}`;

export async function sessionCookie(u: AdminRow): Promise<string> {
  const token = await new SignJWT({ pv: passwordVersion(u) })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(String(u.id))
    .setIssuedAt()
    .setExpirationTime(`${SESSION_HOURS}h`)
    .sign(jwtSecret());
  return cookie(token, SESSION_HOURS * 3600);
}

export const clearedCookie = () => cookie("", 0);

export async function currentAdmin(req: NextRequest): Promise<AdminRow | null> {
  const token = req.cookies.get(COOKIE)?.value;
  if (!token) return null;
  const secret = jwtSecret();
  let sub: string | undefined;
  let pv: unknown;
  try {
    const { payload } = await jwtVerify(token, secret, { algorithms: ["HS256"], requiredClaims: ["exp", "sub"] });
    sub = payload.sub;
    pv = payload.pv;
  } catch {
    return null;
  }
  const user = await one<AdminRow>("SELECT * FROM admin_users WHERE id = ?", [Number(sub)]);
  return user && user.is_active && pv === passwordVersion(user) ? user : null;
}

export const adminOut = (u: AdminRow) => ({ id: u.id, email: u.email, full_name: u.full_name, last_login_at: isoUtc(u.last_login_at) });
