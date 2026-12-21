/**
 * Creates the admin account, or resets its password.
 *
 *   npm run create-admin -- you@example.com --sql
 *     prints one SQL line to paste in phpMyAdmin (no database connection needed)
 *
 *   npm run create-admin -- you@example.com
 *     writes directly to the database set in .env.local (DB_* variables)
 *
 * The password is asked twice and never shown.
 */
import { randomBytes } from "node:crypto";
import { existsSync } from "node:fs";
import { createInterface } from "node:readline";
import { Writable } from "node:stream";
import { argon2id } from "hash-wasm";

const args = process.argv.slice(2);
const sqlOnly = args.includes("--sql");
const email = (args.find((a) => !a.startsWith("--")) ?? "").trim().toLowerCase();

const fail = (msg) => {
  console.error(msg);
  process.exit(1);
};

if (!/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/.test(email) || email.length > 190) {
  fail("Usage: npm run create-admin -- you@example.com [--sql]");
}

// Prompts go to stderr, so that `--sql > file.sql` holds only the SQL.
const silent = new Writable({ write: (_c, _e, done) => done() });
const rl = createInterface({ input: process.stdin, output: silent, terminal: Boolean(process.stdin.isTTY) });
const answers = rl[Symbol.asyncIterator]();
rl.on("SIGINT", () => process.exit(130));

async function ask(label) {
  process.stderr.write(label);
  const { value } = await answers.next();
  process.stderr.write("\n");
  return value ?? "";
}

const password = await ask("New admin password (min. 10 characters, hidden while typing): ");
if (password.length < 10) fail("Password too short (min. 10 characters).");
if ((await ask("Repeat the password: ")) !== password) fail("The passwords do not match.");
rl.close();

// Same settings as lib/server/auth.ts.
const hash = await argon2id({
  password,
  salt: randomBytes(16),
  parallelism: 1,
  iterations: 3,
  memorySize: 32768,
  hashLength: 32,
  outputType: "encoded",
});

const statement = (e, h) =>
  `INSERT INTO admin_users (email, password_hash, is_active) VALUES (${e}, ${h}, 1) ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash), is_active = 1`;

if (sqlOnly) {
  // The checked email and the hash cannot contain a quote.
  console.log(`${statement(`'${email}'`, `'${hash}'`)};`);
} else {
  if (existsSync(".env.local")) process.loadEnvFile(".env.local");
  const { DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD } = process.env;
  if (!DB_HOST || !DB_NAME || !DB_USER) fail("Set DB_HOST, DB_NAME, DB_USER and DB_PASSWORD in .env.local, or add --sql.");
  const { createConnection } = await import("mysql2/promise");
  const db = await createConnection({ host: DB_HOST, port: Number(DB_PORT) || 3306, database: DB_NAME, user: DB_USER, password: DB_PASSWORD });
  await db.execute(statement("?", "?"), [email, hash]);
  await db.end();
  console.log(`Admin account ready: ${email}`);
}
