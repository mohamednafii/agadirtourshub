import "server-only";
import mysql, { type Pool, type PoolConnection, type ResultSetHeader, type RowDataPacket } from "mysql2/promise";
import { dbConfig } from "./env";

type Param = string | number | boolean | null;
export type Row = RowDataPacket;
export type Db = Pool | PoolConnection;

// One small pool per process (shared hosting limits simultaneous
// connections), kept across hot reloads in development.
const store = globalThis as unknown as { __athPool?: Pool };

export function pool(): Pool {
  if (store.__athPool) return store.__athPool;
  const cfg = dbConfig();
  if (!cfg) throw new Error("Database not configured: set DB_HOST, DB_NAME, DB_USER, DB_PASSWORD");
  const p = mysql.createPool({
    ...cfg,
    charset: "utf8mb4_unicode_ci",
    connectionLimit: 5,
    maxIdle: 2,
    idleTimeout: 60_000,
    enableKeepAlive: true,
    connectTimeout: 8_000,
    // Dates stay text ("2026-12-21"), so no timezone can shift them.
    dateStrings: true,
  });
  // Timestamps are written and read in UTC.
  p.pool.on("connection", (c) => c.query("SET time_zone = '+00:00'"));
  store.__athPool = p;
  return p;
}

export async function rows<T = Row>(sql: string, params: Param[] = [], db: Db = pool()): Promise<T[]> {
  const [r] = await db.execute<Row[]>(sql, params);
  return r as unknown as T[];
}

export async function one<T = Row>(sql: string, params: Param[] = [], db: Db = pool()): Promise<T | null> {
  return (await rows<T>(sql, params, db))[0] ?? null;
}

export async function run(sql: string, params: Param[] = [], db: Db = pool()): Promise<ResultSetHeader> {
  const [r] = await db.execute<ResultSetHeader>(sql, params);
  return r;
}

export async function transaction<T>(fn: (c: PoolConnection) => Promise<T>): Promise<T> {
  const c = await pool().getConnection();
  try {
    await c.beginTransaction();
    const out = await fn(c);
    await c.commit();
    return out;
  } catch (e) {
    await c.rollback().catch(() => {});
    throw e;
  } finally {
    c.release();
  }
}

/** INSERT from an object. Column names come from our code, never from the request. */
export function insert(table: string, data: Record<string, Param>, db?: Db) {
  const cols = Object.keys(data);
  return run(`INSERT INTO ${table} (${cols.join(", ")}) VALUES (${cols.map(() => "?").join(", ")})`, Object.values(data), db);
}

export async function update(table: string, id: number, data: Record<string, Param>, db?: Db) {
  const cols = Object.keys(data);
  if (cols.length) await run(`UPDATE ${table} SET ${cols.map((c) => `${c} = ?`).join(", ")} WHERE id = ?`, [...Object.values(data), id], db);
}

export const isDuplicate = (e: unknown) => (e as { code?: string } | null)?.code === "ER_DUP_ENTRY";

/** Current time for DATETIME columns, in UTC. */
export const nowUtc = () => new Date().toISOString().slice(0, 19).replace("T", " ");

// --- Column conversions -----------------------------------------------------

export const isoUtc = (v: string | null) => (v ? `${v.slice(0, 19).replace(" ", "T")}Z` : null);
export const num = (v: string | number | null) => (v === null ? null : Number(v));
/** JSON columns are text on MariaDB and already parsed on MySQL. */
export function json<T>(v: unknown): T | null {
  if (v === null || v === undefined) return null;
  return (typeof v === "string" ? JSON.parse(v) : v) as T | null;
}
