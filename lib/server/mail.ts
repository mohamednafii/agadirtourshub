import nodemailer, { type Transporter } from "nodemailer";
import { getLocaleDefinition, type Locale } from "@/config/i18n";
import { fill } from "@/lib/i18n";
import { i18nFor } from "@/lib/i18n/dictionaries";
import { translate } from "@/lib/i18n/translate";
import { env } from "./env";
import type { BookingRow, MessageRow } from "./serialize";

/**
 * Emails through the Hostinger mailbox (SMTP). Sent after the response with
 * after(): a mail problem is logged and never shown to the visitor.
 */

let transporter: Transporter | undefined;

function getTransporter(): Transporter {
  transporter ??= nodemailer.createTransport({
    host: env.smtp.host,
    port: env.smtp.port,
    secure: env.smtp.port === 465,
    auth: { user: env.smtp.user, pass: env.smtp.password },
    connectionTimeout: 20_000,
  });
  return transporter;
}

async function send(to: string, subject: string, text: string, replyTo?: string | null): Promise<void> {
  if (!env.smtpEnabled || !to) {
    console.info(`[mail] skipped (SMTP not configured): ${subject} -> ${to || "(no address)"}`);
    return;
  }
  try {
    await getTransporter().sendMail({
      from: { name: "AgadirToursHub", address: env.mailFrom },
      to,
      subject: subject.replace(/\s+/g, " ").trim(), // no line breaks in headers
      text,
      ...(replyTo ? { replyTo } : {}),
    });
  } catch (err) {
    console.error(`[mail] to ${to} failed:`, (err as Error).message);
  }
}

function longDate(iso: string): string {
  const d = new Date(`${iso}T12:00:00Z`);
  return d.toLocaleDateString("en-GB", { weekday: "long", day: "2-digit", month: "long", year: "numeric", timeZone: "UTC" });
}

/** "1,950 MAD", or "1,950.50 MAD" when there are cents: the exact agreed price, never rounded. */
function money(amount: number, currency: string): string {
  const minimumFractionDigits = Number.isInteger(amount) ? 0 : 2;
  return `${amount.toLocaleString("en-US", { minimumFractionDigits, maximumFractionDigits: 2 })} ${currency}`;
}

const hhmm = (t: string | null) => (t ? t.slice(0, 5) : "");
const dmy = (iso: string) => iso.split("-").reverse().join("/");

function bookingLines(b: BookingRow): string[] {
  const party = `${b.adults} adult(s)` + (b.children ? `, ${b.children} child(ren)` : "");
  const when = longDate(b.service_date) + (b.service_time ? ` at ${hhmm(b.service_time)}` : "");
  const lines = [`Reference: ${b.reference}`, `Service: ${b.service_title}`, `Date: ${when}`, `People: ${party}`];
  if (b.pickup_location) lines.push(`Pickup: ${b.pickup_location}`);
  if (b.dropoff_location) lines.push(`Drop-off: ${b.dropoff_location}`);
  if (b.trip_type === "round_trip" && b.return_date) {
    lines.push(`Return: ${dmy(b.return_date)}` + (b.return_time ? ` at ${hhmm(b.return_time)}` : ""));
  }
  if (b.flight_number) lines.push(`Flight: ${b.flight_number}`);
  return lines;
}

/** The request as the customer wrote it, in their language. */
function customerLines(b: BookingRow, locale: Locale): string[] {
  const { t, longDate, count } = i18nFor(locale);
  const words = t.server.mail;
  const place = (name: string) => translate(locale, name);
  const when = (date: string, time: string | null) => longDate(date) + (time ? ` · ${hhmm(time)}` : "");
  const service = b.service_type === "transfer" ? t.transfer.kind : translate(locale, b.service_title);
  const people = count(t.party.adult, b.adults) + (b.children ? ` · ${count(t.party.child, b.children)}` : "");
  const line = (label: string, value: string) => `${label}${locale === "fr" ? "\u00a0" : ""}: ${value}`;
  const lines = [line(words.reference, b.reference), line(words.service, service), line(words.date, when(b.service_date, b.service_time)), line(words.people, people)];
  if (b.pickup_location) lines.push(line(words.pickup, place(b.pickup_location)));
  if (b.dropoff_location) lines.push(line(words.dropoff, place(b.dropoff_location)));
  if (b.trip_type === "round_trip" && b.return_date) lines.push(line(words.return, when(b.return_date, b.return_time)));
  if (b.flight_number) lines.push(line(words.flight, b.flight_number));
  return lines;
}

export async function bookingReceived(b: BookingRow, locale: Locale): Promise<void> {
  const site = env.siteUrl;
  const { t, href } = i18nFor(locale);
  const words = t.server.mail;
  const details = bookingLines(b).join("\n");
  await send(
    env.adminNotifyEmail,
    `New booking request ${b.reference} — ${b.service_title}`,
    `${details}\n\nCustomer: ${b.customer_name}\nEmail: ${b.customer_email}\nPhone: ${b.customer_phone}\n` +
      `Language: ${getLocaleDefinition(locale).nativeName}\nMessage: ${b.customer_message || "-"}\n\nOpen the admin: ${site}/admin/bookings?id=${b.id}\n`,
    b.customer_email,
  );
  await send(
    b.customer_email,
    `${fill(words.subject, { reference: b.reference })} — AgadirToursHub`,
    `${fill(words.hello, { name: b.customer_name })}\n\n${words.intro}\n\n${customerLines(b, locale).join("\n")}\n\nAgadirToursHub\n${site}${href("/")}\n`,
    env.adminNotifyEmail || null,
  );
}

const STATUS_TEXT: Partial<Record<BookingRow["status"], [string, string]>> = {
  confirmed: ["Your booking {ref} is confirmed", "Good news: your booking is confirmed."],
  rejected: [
    "About your request {ref}",
    "Unfortunately we cannot offer this trip on the requested date. Reply to this email and we will suggest another option.",
  ],
  cancelled: ["Your booking {ref} is cancelled", "Your booking has been cancelled. Reply to this email if this is a mistake."],
};

export async function bookingStatusChanged(b: BookingRow): Promise<void> {
  const text = STATUS_TEXT[b.status];
  if (!text) return;
  const [subject, intro] = text;
  const price =
    b.quoted_amount !== null && b.status === "confirmed"
      ? `\nPrice: ${money(b.quoted_amount, b.currency)}`
      : "";
  await send(
    b.customer_email,
    `${subject.replace("{ref}", b.reference)} — AgadirToursHub`,
    `Hello ${b.customer_name},\n\n${intro}\n\n${bookingLines(b).join("\n")}${price}\n\nAgadirToursHub\n${env.siteUrl}\n`,
    env.adminNotifyEmail || null,
  );
}

export async function messageReceived(m: MessageRow): Promise<void> {
  await send(
    env.adminNotifyEmail,
    `New message from ${m.name}` + (m.subject ? ` — ${m.subject}` : ""),
    `From: ${m.name} <${m.email}>\nPhone: ${m.phone || "-"}\n\n${m.body}\n\nOpen the admin: ${env.siteUrl}/admin/messages?id=${m.id}\n`,
    m.email,
  );
}
