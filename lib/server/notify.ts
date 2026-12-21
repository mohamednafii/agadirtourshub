import "server-only";
import { revalidateTag } from "next/cache";
import { after } from "next/server";
import nodemailer from "nodemailer";
import type { Booking, Message } from "@/components/admin/api";
import { adminNotifyEmail, siteUrl, smtpConfig } from "./env";

// --- Website cache --------------------------------------------------------------

/** Shows an admin edit on the site at the next visit. */
export function refreshCatalog() {
  revalidateTag("catalog", { expire: 0 });
}

// --- Email (sent after the response; failures are logged, never shown) ------------

async function send(to: string, subject: string, text: string, replyTo?: string) {
  const cfg = smtpConfig();
  if (!cfg || !to) return;
  try {
    await nodemailer
      .createTransport({
        host: cfg.host,
        port: cfg.port,
        secure: cfg.port === 465,
        requireTLS: cfg.port !== 465,
        auth: { user: cfg.user, pass: cfg.pass },
        connectionTimeout: 20_000,
      })
      .sendMail({ from: { name: "AgadirToursHub", address: cfg.from }, to, subject: subject.replace(/\s+/g, " "), text, replyTo: replyTo || undefined });
  } catch (e) {
    console.error("[email] sending failed:", (e as Error).message);
  }
}

const longDate = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "2-digit", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${iso}T00:00:00Z`));
const at = (t: string | null) => (t ? ` at ${t.slice(0, 5)}` : "");

function bookingLines(b: Booking): string {
  return [
    `Reference: ${b.reference}`,
    `Service: ${b.service_title}`,
    `Date: ${longDate(b.service_date)}${at(b.service_time)}`,
    `People: ${b.adults} adult(s)${b.children ? `, ${b.children} child(ren)` : ""}`,
    b.pickup_location && `Pickup: ${b.pickup_location}`,
    b.dropoff_location && `Drop-off: ${b.dropoff_location}`,
    b.trip_type === "round_trip" && b.return_date && `Return: ${longDate(b.return_date)}${at(b.return_time)}`,
    b.flight_number && `Flight: ${b.flight_number}`,
  ]
    .filter(Boolean)
    .join("\n");
}

const signature = () => `AgadirToursHub\n${siteUrl()}\n`;

export function bookingReceived(b: Booking) {
  after(async () => {
    const admin = adminNotifyEmail();
    await send(
      admin,
      `New booking request ${b.reference} — ${b.service_title}`,
      `${bookingLines(b)}\n\nCustomer: ${b.customer_name}\nEmail: ${b.customer_email}\nPhone: ${b.customer_phone}\nMessage: ${b.customer_message ?? "-"}\n\nOpen the admin: ${siteUrl()}/admin/bookings?id=${b.id}\n`,
      b.customer_email,
    );
    await send(
      b.customer_email,
      `We received your request ${b.reference} — AgadirToursHub`,
      `Hello ${b.customer_name},\n\nThank you for your request. Our team will check availability and confirm the final price with you shortly. Nothing is booked or charged yet.\n\n${bookingLines(b)}\n\n${signature()}`,
      admin,
    );
  });
}

const STATUS_TEXT: Partial<Record<Booking["status"], [subject: string, intro: string]>> = {
  confirmed: ["Your booking {ref} is confirmed", "Good news: your booking is confirmed."],
  rejected: ["About your request {ref}", "Unfortunately we cannot offer this trip on the requested date. Reply to this email and we will suggest another option."],
  cancelled: ["Your booking {ref} is cancelled", "Your booking has been cancelled. Reply to this email if this is a mistake."],
};

export function bookingStatusChanged(b: Booking) {
  const text = STATUS_TEXT[b.status];
  if (!text) return;
  const price = b.status === "confirmed" && b.quoted_amount !== null ? `\nPrice: ${b.quoted_amount.toLocaleString("en-GB")} ${b.currency}` : "";
  after(() =>
    send(
      b.customer_email,
      `${text[0].replace("{ref}", b.reference)} — AgadirToursHub`,
      `Hello ${b.customer_name},\n\n${text[1]}\n\n${bookingLines(b)}${price}\n\n${signature()}`,
      adminNotifyEmail(),
    ),
  );
}

export function messageReceived(m: Message) {
  after(() =>
    send(
      adminNotifyEmail(),
      `New message from ${m.name}${m.subject ? ` — ${m.subject}` : ""}`,
      `From: ${m.name} <${m.email}>\nPhone: ${m.phone ?? "-"}\n\n${m.body}\n\nOpen the admin: ${siteUrl()}/admin/messages?id=${m.id}\n`,
      m.email,
    ),
  );
}
