import "server-only";
import path from "node:path";

/** Server settings, read when they are needed (never at import time). See .env.example. */

const get = (name: string) => (process.env[name] ?? "").trim();

export interface DbConfig {
  host: string;
  port: number;
  database: string;
  user: string;
  password: string;
}

/** DB_* variables, or DATABASE_URL (the variable Hostinger creates when a database is linked). */
export function dbConfig(): DbConfig | null {
  if (get("DB_HOST")) {
    return {
      host: get("DB_HOST"),
      port: Number(get("DB_PORT")) || 3306,
      database: get("DB_NAME"),
      user: get("DB_USER"),
      password: process.env.DB_PASSWORD ?? "",
    };
  }
  const raw = get("DATABASE_URL");
  if (!raw) return null;
  try {
    const u = new URL(raw);
    return {
      host: u.hostname,
      port: Number(u.port) || 3306,
      database: decodeURIComponent(u.pathname.slice(1)),
      user: decodeURIComponent(u.username),
      password: decodeURIComponent(u.password),
    };
  } catch {
    console.error("[env] DATABASE_URL is not a valid URL");
    return null;
  }
}

export function siteUrl(): string {
  return (get("SITE_URL") || get("NEXT_PUBLIC_SITE_URL") || "http://localhost:3000").replace(/\/$/, "");
}

export const SESSION_HOURS = 12;
export const TIMEZONE = "Africa/Casablanca";

export function jwtSecret(): Uint8Array {
  const s = get("JWT_SECRET");
  if (s.length < 32) throw new Error("JWT_SECRET is missing or shorter than 32 characters");
  return new TextEncoder().encode(s);
}

/** Secure cookies everywhere except on a plain http:// address (local tests). */
export function cookieSecure(): boolean {
  return process.env.NODE_ENV === "production" && !siteUrl().startsWith("http://");
}

/**
 * Where uploaded photos are kept. In production, set UPLOAD_DIR to a folder
 * OUTSIDE the application: Hostinger replaces the application folder on
 * every deployment.
 */
export function uploadDir(): string {
  return get("UPLOAD_DIR") || path.join(/* turbopackIgnore: true */ process.cwd(), "uploads");
}

export function smtpConfig() {
  const host = get("SMTP_HOST");
  const user = get("SMTP_USER");
  const pass = process.env.SMTP_PASSWORD ?? "";
  if (!host || !user || !pass) return null;
  return { host, port: Number(get("SMTP_PORT")) || 465, user, pass, from: get("MAIL_FROM") || user };
}

export const adminNotifyEmail = () => get("ADMIN_NOTIFY_EMAIL");
