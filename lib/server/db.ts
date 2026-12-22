import mysql, { type Pool, type PoolConnection, type ResultSetHeader, type RowDataPacket } from "mysql2/promise";
import { env } from "./env";

/**
 * MySQL connection pool (the Hostinger database). One pool per server
 * process, kept on globalThis so dev hot-reloads don't open new ones.
 *
 * - dates come back as strings ("2027-01-20", "2026-12-21 17:42:20"), so no
 *   time-zone shifting happens between MySQL and the API;
 * - DECIMAL comes back as a number, TINYINT(1) as a boolean.
 */

type Db = Pool | PoolConnection;

const globalForDb = globalThis as unknown as { __athPool?: Pool };

function createPool(): Pool {
  if (!env.dbConfigured) {
    throw new Error("Database is not configured: set DB_HOST, DB_NAME, DB_USER and DB_PASSWORD");
  }
  return mysql.createPool({
    host: env.db.host,
    port: env.db.port,
    database: env.db.name,
    user: env.db.user,
    password: env.db.password,
    charset: "utf8mb4_unicode_ci",
    // Shared hosting limits simultaneous connections: keep the pool small.
    connectionLimit: 5,
    maxIdle: 2,
    idleTimeout: 60_000,
    enableKeepAlive: true,
    connectTimeout: 10_000,
    dateStrings: true,
    decimalNumbers: true,
    typeCast(field, next) {
      if (field.type === "TINY" && field.length === 1) {
        const v = field.string();
        return v === null ? null : v === "1";
      }
      return next();
    },
  });
}

export function pool(): Pool {
  globalForDb.__athPool ??= createPool();
  return globalForDb.__athPool;
}

export async function query<T>(sql: string, params: unknown[] = [], db: Db = pool()): Promise<T[]> {
  const [rows] = await db.query<RowDataPacket[]>(sql, params);
  return rows as T[];
}

export async function queryOne<T>(sql: string, params: unknown[] = [], db: Db = pool()): Promise<T | null> {
  const rows = await query<T>(sql, params, db);
  return rows[0] ?? null;
}

export async function execute(sql: string, params: unknown[] = [], db: Db = pool()): Promise<ResultSetHeader> {
  const [result] = await db.query<ResultSetHeader>(sql, params);
  return result;
}

export async function transaction<T>(fn: (conn: PoolConnection) => Promise<T>): Promise<T> {
  const conn = await pool().getConnection();
  try {
    await conn.beginTransaction();
    const out = await fn(conn);
    await conn.commit();
    return out;
  } catch (err) {
    await conn.rollback().catch(() => {});
    throw err;
  } finally {
    conn.release();
  }
}

/** MySQL duplicate-key error (a unique column such as slug or reference). */
export function isDuplicateKey(err: unknown): err is { code: string; sqlMessage?: string } {
  return typeof err === "object" && err !== null && (err as { code?: string }).code === "ER_DUP_ENTRY";
}

/** JSON columns: MySQL returns parsed values, MariaDB returns text. */
export function jsonColumn<T>(value: unknown): T | null {
  if (value === null || value === undefined) return null;
  if (typeof value === "string") {
    try {
      return JSON.parse(value) as T;
    } catch {
      return null;
    }
  }
  return value as T;
}

/** "2026-12-21 17:42:20" → "2026-12-21T17:42:20" (the API's datetime format). */
export function isoDateTime(value: string | null | undefined): string | null {
  return value ? value.replace(" ", "T") : null;
}

/** The database's current time, for timestamp columns (same clock as created_at). */
export const NOW = mysql.raw("NOW()");
