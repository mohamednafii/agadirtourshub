import path from "node:path";

/**
 * Server settings, read from environment variables (.env.local locally,
 * hPanel → Node.js app → Environment variables on Hostinger).
 * Only server code imports this file: none of these values reach the browser.
 */

function str(name: string, fallback = ""): string {
  return process.env[name]?.trim() || fallback;
}

function int(name: string, fallback: number): number {
  const n = Number.parseInt(process.env[name] ?? "", 10);
  return Number.isFinite(n) ? n : fallback;
}

function bool(name: string, fallback: boolean): boolean {
  const v = process.env[name]?.trim().toLowerCase();
  if (!v) return fallback;
  return v === "1" || v === "true" || v === "yes";
}

function databaseUrl(): URL | null {
  const raw = str("DATABASE_URL");
  if (!raw) return null;
  try {
    return new URL(raw);
  } catch {
    return null;
  }
}

export const env = {
  get isProduction() {
    return process.env.NODE_ENV === "production";
  },

  // --- MySQL (hPanel → Databases) ---------------------------------------
  // Either DB_HOST / DB_PORT / DB_NAME / DB_USER / DB_PASSWORD, or the single
  // DATABASE_URL (mysql://user:password@127.0.0.1:3306/name) that Hostinger
  // adds when a database is attached to the Node.js app. On Hostinger the
  // host is 127.0.0.1 ("localhost" is refused by Node.js 17+).
  db: {
    get host() {
      return str("DB_HOST", databaseUrl()?.hostname || "127.0.0.1");
    },
    get port() {
      return int("DB_PORT", Number(databaseUrl()?.port) || 3306);
    },
    get name() {
      return str("DB_NAME", decodeURIComponent(databaseUrl()?.pathname.replace(/^\//, "") ?? ""));
    },
    get user() {
      return str("DB_USER", decodeURIComponent(databaseUrl()?.username ?? ""));
    },
    get password() {
      return process.env.DB_PASSWORD || decodeURIComponent(databaseUrl()?.password ?? "");
    },
  },

  /** True when the database settings are filled in. */
  get dbConfigured() {
    return Boolean(this.db.name && this.db.user);
  },

  // --- Admin session -----------------------------------------------------
  get jwtSecret() {
    const s = str("JWT_SECRET");
    if (s.length < 32) throw new Error("JWT_SECRET must be set to a random string of at least 32 characters");
    return s;
  },
  get sessionHours() {
    return int("SESSION_HOURS", 12);
  },
  /** Secure cookies need HTTPS: on by default in production. */
  get cookieSecure() {
    return bool("COOKIE_SECURE", this.isProduction);
  },

  // --- Website -----------------------------------------------------------
  get siteUrl() {
    return str("SITE_URL", str("NEXT_PUBLIC_SITE_URL", "http://localhost:3000")).replace(/\/$/, "");
  },
  get timezone() {
    return str("TIMEZONE", "Africa/Casablanca");
  },

  // --- Photos ------------------------------------------------------------
  /** local = files on this server's disk; cloudinary = cloudinary.com. */
  get storage(): "local" | "cloudinary" {
    return str("STORAGE", "local") === "cloudinary" ? "cloudinary" : "local";
  },
  /**
   * Where uploaded photos are kept. On Hostinger, every deployment replaces
   * the app folder (hbuilds/) and public_html: use a folder outside both,
   * e.g. /home/u123456789/agadirtourshub-uploads.
   */
  get uploadDir() {
    // Runtime folder, not a source file: tell the bundler not to trace it.
    return path.resolve(/*turbopackIgnore: true*/ str("UPLOAD_DIR", path.join(/*turbopackIgnore: true*/ process.cwd(), "uploads")));
  },
  get maxUploadMb() {
    return int("MAX_UPLOAD_MB", 10);
  },
  cloudinary: {
    get cloudName() {
      return str("CLOUDINARY_CLOUD_NAME");
    },
    get apiKey() {
      return str("CLOUDINARY_API_KEY");
    },
    get apiSecret() {
      return str("CLOUDINARY_API_SECRET");
    },
    get folder() {
      return str("CLOUDINARY_FOLDER", "agadirtourshub");
    },
  },

  // --- Email (Hostinger mailbox) -------------------------------------------
  smtp: {
    get host() {
      return str("SMTP_HOST");
    },
    get port() {
      return int("SMTP_PORT", 465);
    },
    get user() {
      return str("SMTP_USER");
    },
    get password() {
      return process.env.SMTP_PASSWORD ?? "";
    },
  },
  get mailFrom() {
    return str("MAIL_FROM", this.smtp.user);
  },
  /** Where "new booking / new message" alerts go. */
  get adminNotifyEmail() {
    return str("ADMIN_NOTIFY_EMAIL");
  },
  get smtpEnabled() {
    return Boolean(this.smtp.host && this.smtp.user && this.smtp.password && this.mailFrom);
  },
};
