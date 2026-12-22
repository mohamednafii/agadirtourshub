#!/usr/bin/env node
/**
 * Creates the admin account, or sets a new password if it already exists.
 * There is no public sign-up: this script is the only way to add the admin.
 *
 *   npm run create-admin -- owner@example.com
 *       Asks for the password (twice) and saves it in the database set in
 *       .env.local (DB_HOST, DB_NAME, DB_USER, DB_PASSWORD).
 *
 *   npm run create-admin -- owner@example.com --sql
 *       Asks for the password and prints an SQL line to paste in phpMyAdmin
 *       (SQL tab). Nothing to configure, no remote database access needed.
 *
 * The password is never shown on screen or stored in plain text.
 */

import { randomBytes, scrypt } from "node:crypto";
import { createInterface } from "node:readline";
import { promisify } from "node:util";

const scryptAsync = promisify(scrypt);
const N = 32768, R = 8, P = 1, KEY_LEN = 64; // same as lib/server/auth.ts

async function hashPassword(password) {
  const salt = randomBytes(16);
  const key = await scryptAsync(password, salt, KEY_LEN, { N, r: R, p: P, maxmem: 256 * N * R });
  return ["scrypt", N, R, P, salt.toString("base64"), key.toString("base64")].join("$");
}

/** Reads one line; hides what is typed when run in a terminal. */
function lineReader() {
  if (!process.stdin.isTTY) {
    const rl = createInterface({ input: process.stdin });
    const lines = [];
    const waiting = [];
    rl.on("line", (l) => (waiting.length ? waiting.shift()(l) : lines.push(l)));
    rl.on("close", () => waiting.splice(0).forEach((w) => w("")));
    return {
      ask: (q) => {
        process.stdout.write(q + "\n");
        return lines.length ? Promise.resolve(lines.shift()) : new Promise((r) => waiting.push(r));
      },
      close: () => rl.close(),
    };
  }
  return {
    ask: (q) =>
      new Promise((resolve) => {
        process.stdout.write(q);
        const stdin = process.stdin;
        stdin.setRawMode(true);
        stdin.resume();
        stdin.setEncoding("utf8");
        let value = "";
        const onData = (ch) => {
          if (ch === "\r" || ch === "\n" || ch === "\u0004") {
            stdin.setRawMode(false);
            stdin.pause();
            stdin.off("data", onData);
            process.stdout.write("\n");
            resolve(value);
          } else if (ch === "\u0003") {
            process.stdout.write("\n");
            process.exit(1);
          } else if (ch === "\u007f" || ch === "\b") {
            value = value.slice(0, -1);
          } else {
            value += ch;
          }
        };
        stdin.on("data", onData);
      }),
    close: () => {},
  };
}

const sqlString = (s) => "'" + s.replace(/\\/g, "\\\\").replace(/'/g, "''") + "'";

async function main() {
  const args = process.argv.slice(2);
  const sqlMode = args.includes("--sql");
  const email = args.find((a) => !a.startsWith("--"))?.trim().toLowerCase();
  if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    console.error("Usage: npm run create-admin -- owner@example.com [--sql]");
    process.exit(1);
  }

  const reader = lineReader();
  const password = await reader.ask("New admin password (min. 10 characters): ");
  const again = await reader.ask("Type it again: ");
  reader.close();
  if (password.length < 10) {
    console.error("The password must have at least 10 characters.");
    process.exit(1);
  }
  if (password !== again) {
    console.error("The two passwords are different.");
    process.exit(1);
  }

  const hash = await hashPassword(password);

  if (sqlMode) {
    console.log("\nPaste this in phpMyAdmin (your database -> SQL tab -> Go):\n");
    console.log(
      `INSERT INTO admin_users (email, password_hash, is_active) VALUES (${sqlString(email)}, ${sqlString(hash)}, 1) ` +
        `ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash), is_active = 1;\n`,
    );
    return;
  }

  // DB_* variables, or DATABASE_URL (mysql://user:password@host:3306/name).
  let url = null;
  try {
    url = process.env.DATABASE_URL ? new URL(process.env.DATABASE_URL) : null;
  } catch {
    url = null;
  }
  const dec = (v) => decodeURIComponent(v ?? "");
  const DB_HOST = process.env.DB_HOST || url?.hostname || "127.0.0.1";
  const DB_PORT = process.env.DB_PORT || url?.port || "3306";
  const DB_NAME = process.env.DB_NAME || dec(url?.pathname.replace(/^\//, ""));
  const DB_USER = process.env.DB_USER || dec(url?.username);
  const DB_PASSWORD = process.env.DB_PASSWORD || dec(url?.password);
  if (!DB_NAME || !DB_USER) {
    console.error("DB_NAME and DB_USER are not set (.env.local). Or add --sql to get a line for phpMyAdmin.");
    process.exit(1);
  }
  const mysql = await import("mysql2/promise");
  const conn = await mysql.createConnection({
    host: DB_HOST,
    port: Number(DB_PORT),
    user: DB_USER,
    password: DB_PASSWORD,
    database: DB_NAME,
    connectTimeout: 15_000,
  });
  try {
    const [rows] = await conn.query("SELECT id FROM admin_users WHERE LOWER(email) = ?", [email]);
    if (rows.length) {
      await conn.query("UPDATE admin_users SET password_hash = ?, is_active = 1 WHERE id = ?", [hash, rows[0].id]);
      console.log(`Password updated for ${email}. Other sessions are signed out.`);
    } else {
      await conn.query("INSERT INTO admin_users (email, password_hash, is_active) VALUES (?, ?, 1)", [email, hash]);
      console.log(`Admin account created for ${email}. Sign in at /admin.`);
    }
  } finally {
    await conn.end();
  }
}

main().catch((err) => {
  console.error("Failed:", err.message);
  process.exit(1);
});
