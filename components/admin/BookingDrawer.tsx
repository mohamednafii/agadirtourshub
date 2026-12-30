"use client";

import { Mail, MessageCircle, Phone, Trash2 } from "lucide-react";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { fill } from "@/lib/i18n";
import { adminFetch, type Booking, type BookingStatus } from "./api";
import { useAdminI18n } from "./i18n";
import { Button, Checkbox, Drawer, ErrorNote, Field, formatTime, Input, Select, Spinner, StatusBadge, Textarea } from "./ui";

const ACTIONS: { status: BookingStatus; variant: "success" | "danger" | "secondary" | "primary" }[] = [
  { status: "confirmed", variant: "success" },
  { status: "rejected", variant: "danger" },
  { status: "cancelled", variant: "secondary" },
  { status: "completed", variant: "primary" },
  { status: "pending", variant: "secondary" },
];

/** The decisions the customer can be told about by email. */
const NOTIFIED: BookingStatus[] = ["confirmed", "rejected", "cancelled"];

function waLink(phone: string, text: string): string {
  const digits = phone.replace(/[^\d+]/g, "").replace(/^\+/, "").replace(/^00/, "").replace(/^0/, "212");
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex gap-3 py-2 text-sm">
      <dt className="w-24 shrink-0 text-ink-muted sm:w-32">{label}</dt>
      <dd className="min-w-0 flex-1 break-words font-medium text-ink">{children}</dd>
    </div>
  );
}

type Editable = Pick<
  Booking,
  "service_title" | "service_date" | "service_time" | "adults" | "children" | "pickup_location" | "dropoff_location" | "flight_number" | "quoted_amount" | "admin_note"
>;

function editableOf(b: Booking): Editable {
  return {
    service_title: b.service_title,
    service_date: b.service_date,
    service_time: b.service_time ? b.service_time.slice(0, 5) : null,
    adults: b.adults,
    children: b.children,
    pickup_location: b.pickup_location,
    dropoff_location: b.dropoff_location,
    flight_number: b.flight_number,
    quoted_amount: b.quoted_amount,
    admin_note: b.admin_note,
  };
}

export function BookingDrawer({
  bookingId,
  onClose,
  onSaved,
  onDeleted,
}: {
  bookingId: number | null;
  onClose: () => void;
  onSaved: (b: Booking, message: string) => void;
  onDeleted: () => void;
}) {
  const { t, formatDate, formatDateTime } = useAdminI18n();
  const [booking, setBooking] = useState<Booking | null>(null);
  const [form, setForm] = useState<Editable | null>(null);
  const [notify, setNotify] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<unknown>(null);

  // The parent remounts this component (key) when the id changes.
  useEffect(() => {
    if (bookingId === null) return;
    adminFetch<Booking>(`/bookings/${bookingId}`).then(
      (b) => {
        setBooking(b);
        setForm(editableOf(b));
      },
      setError,
    );
  }, [bookingId]);

  const patch = async (body: Record<string, unknown>, label: string, message: string) => {
    if (!booking) return;
    setBusy(label);
    setError(null);
    try {
      const b = await adminFetch<Booking>(`/bookings/${booking.id}`, { method: "PATCH", json: body });
      setBooking(b);
      setForm(editableOf(b));
      onSaved(b, message);
    } catch (e) {
      setError(e);
    } finally {
      setBusy(null);
    }
  };

  const setStatus = (status: BookingStatus) =>
    patch({ status, notify_customer: notify && NOTIFIED.includes(status) }, status, fill(t.booking.statusChanged, { status: t.status.booking[status] }));

  const saveDetails = () => {
    if (!form) return;
    patch(
      {
        ...form,
        service_time: form.service_time || null,
        quoted_amount: form.quoted_amount === null || Number.isNaN(form.quoted_amount) ? null : form.quoted_amount,
      },
      "save",
      t.booking.saved,
    );
  };

  const remove = async () => {
    if (!booking || !window.confirm(fill(t.booking.confirmDelete, { reference: booking.reference }))) return;
    setBusy("delete");
    try {
      await adminFetch(`/bookings/${booking.id}`, { method: "DELETE" });
      onDeleted();
    } catch (e) {
      setError(e);
      setBusy(null);
    }
  };

  const set = <K extends keyof Editable>(k: K, v: Editable[K]) => setForm((f) => (f ? { ...f, [k]: v } : f));
  const b = booking;
  const greeting = b ? fill(t.booking.greeting, { name: b.customer_name, reference: b.reference, service: b.service_title, date: formatDate(b.service_date) }) : "";

  return (
    <Drawer
      open={bookingId !== null}
      onClose={onClose}
      title={
        b ? (
          <>
            <p className="font-mono text-xs text-ink-muted">{b.reference}</p>
            <h2 className="line-clamp-2 text-lg font-bold leading-tight">{b.service_title}</h2>
            <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1">
              <StatusBadge kind="booking" status={b.status} />
              <span className="text-xs text-ink-muted">
                {t.source[b.source]} · {fill(t.bookings.received, { date: formatDateTime(b.created_at) })}
              </span>
            </div>
          </>
        ) : (
          <h2 className="text-lg font-bold">{t.booking.title}</h2>
        )
      }
      footer={
        b && (
          <div className="flex items-center justify-between gap-2">
            <Button variant="ghost" size="sm" onClick={remove} loading={busy === "delete"}>
              <Trash2 className="size-4" aria-hidden /> {t.common.delete}
            </Button>
            <Button variant="primary" onClick={saveDetails} loading={busy === "save"} className="max-sm:flex-1">
              {t.common.save}
            </Button>
          </div>
        )
      }
    >
      {Boolean(error) && <ErrorNote error={error} />}
      {!b || !form ? (
        !error && <Spinner />
      ) : (
        <div className="space-y-6">
          <section className="rounded-xl border border-line bg-white p-4">
            <h3 className="mb-3 text-sm font-bold">{t.booking.decision}</h3>
            <div className="flex flex-wrap gap-2 max-sm:grid max-sm:grid-cols-2">
              {ACTIONS.filter((a) => a.status !== b.status).map((a) => (
                <Button key={a.status} size="sm" variant={a.variant} loading={busy === a.status} onClick={() => setStatus(a.status)} className="max-sm:h-auto max-sm:min-h-11 max-sm:py-1.5 max-sm:leading-tight">
                  {t.booking.actions[a.status]}
                </Button>
              ))}
            </div>
            <div className="mt-3">
              <Checkbox label={t.booking.notify} hint={t.booking.notifyHint} checked={notify} onChange={setNotify} />
            </div>
          </section>

          <section className="rounded-xl border border-line bg-white p-4">
            <h3 className="mb-1 text-sm font-bold">{t.booking.customer}</h3>
            <dl className="divide-y divide-line">
              <Row label={t.booking.name}>{b.customer_name}</Row>
              <Row label={t.booking.email}>
                <a className="text-ocean-700 hover:underline" href={`mailto:${b.customer_email}?subject=${encodeURIComponent(fill(t.booking.mailSubject, { reference: b.reference }))}`}>
                  {b.customer_email}
                </a>
              </Row>
              <Row label={t.booking.phone}>{b.customer_phone}</Row>
              {b.customer_country && <Row label={t.booking.country}>{b.customer_country}</Row>}
              {b.customer_message && <Row label={t.booking.message}>
                <span className="whitespace-pre-line font-normal">{b.customer_message}</span>
              </Row>}
            </dl>
            <div className="mt-3 flex flex-wrap gap-2 max-sm:grid max-sm:grid-cols-3 max-[370px]:[&_svg]:hidden [&_svg]:shrink-0">
              <a href={waLink(b.customer_phone, greeting)} target="_blank" rel="noopener noreferrer" className="inline-flex h-11 items-center justify-center gap-1.5 rounded-lg bg-whatsapp px-2 text-[13px] sm:px-3 font-semibold text-white sm:h-8">
                <MessageCircle className="size-4" aria-hidden /> WhatsApp
              </a>
              <a href={`tel:${b.customer_phone.replace(/\s/g, "")}`} className="inline-flex h-11 items-center justify-center gap-1.5 rounded-lg border border-line-strong px-2 text-[13px] sm:px-3 font-semibold sm:h-8">
                <Phone className="size-4" aria-hidden /> {t.booking.call}
              </a>
              <a href={`mailto:${b.customer_email}?subject=${encodeURIComponent(fill(t.booking.mailSubject, { reference: b.reference }))}&body=${encodeURIComponent(greeting)}`} className="inline-flex h-11 items-center justify-center gap-1.5 rounded-lg border border-line-strong px-2 text-[13px] sm:px-3 font-semibold sm:h-8">
                <Mail className="size-4" aria-hidden /> Email
              </a>
            </div>
          </section>

          <section className="rounded-xl border border-line bg-white p-4">
            <h3 className="mb-3 text-sm font-bold">{t.booking.details}</h3>
            <div className="grid grid-cols-2 gap-3">
              <Field label={t.booking.service} className="col-span-2">
                <Input value={form.service_title} onChange={(e) => set("service_title", e.target.value)} />
              </Field>
              <Field label={t.booking.date}>
                <Input type="date" value={form.service_date} onChange={(e) => set("service_date", e.target.value)} />
              </Field>
              <Field label={t.booking.time}>
                <Input type="time" value={form.service_time ?? ""} onChange={(e) => set("service_time", e.target.value || null)} />
              </Field>
              <Field label={t.booking.adults}>
                <Input type="number" min={1} max={50} value={form.adults} onChange={(e) => set("adults", Number(e.target.value))} />
              </Field>
              <Field label={t.booking.children}>
                <Input type="number" min={0} max={50} value={form.children} onChange={(e) => set("children", Number(e.target.value))} />
              </Field>
              <Field label={b.service_type === "transfer" ? t.booking.departure : t.booking.pickup} className="col-span-2">
                <Input value={form.pickup_location ?? ""} onChange={(e) => set("pickup_location", e.target.value || null)} />
              </Field>
              {b.service_type === "transfer" && (
                <>
                  <Field label={t.booking.arrival} className="col-span-2">
                    <Input value={form.dropoff_location ?? ""} onChange={(e) => set("dropoff_location", e.target.value || null)} />
                  </Field>
                  <Field label={t.booking.flight}>
                    <Input value={form.flight_number ?? ""} onChange={(e) => set("flight_number", e.target.value || null)} />
                  </Field>
                  {b.trip_type === "round_trip" && (
                    <div className="text-sm">
                      <p className="mb-1 font-semibold">{t.booking.return}</p>
                      <p>
                        {formatDate(b.return_date)} {formatTime(b.return_time)}
                      </p>
                    </div>
                  )}
                </>
              )}
              <Field label={fill(t.booking.price, { currency: b.currency })} hint={t.booking.priceHint} className="max-sm:col-span-2">
                <Input
                  type="number"
                  min={0}
                  step="any"
                  value={form.quoted_amount ?? ""}
                  onChange={(e) => set("quoted_amount", e.target.value === "" ? null : Number(e.target.value))}
                />
              </Field>
            </div>
          </section>

          <section className="rounded-xl border border-line bg-white p-4">
            <Field label={t.common.internalNote} hint={t.booking.noteHint}>
              <Textarea rows={3} value={form.admin_note ?? ""} onChange={(e) => set("admin_note", e.target.value || null)} />
            </Field>
          </section>
        </div>
      )}
    </Drawer>
  );
}

/** Booking typed in by the admin after a phone call or a WhatsApp message. */
export function NewBookingDrawer({ open, onClose, onCreated }: { open: boolean; onClose: () => void; onCreated: (b: Booking) => void }) {
  const { t } = useAdminI18n();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const [type, setType] = useState<"excursion" | "activity" | "transfer">("excursion");

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const s = (k: string) => String(f.get(k) ?? "").trim() || null;
    setBusy(true);
    setError(null);
    try {
      const b = await adminFetch<Booking>("/bookings", {
        method: "POST",
        json: {
          service_type: type,
          service_title: s("service_title"),
          service_date: s("service_date"),
          service_time: s("service_time"),
          adults: Number(f.get("adults") || 1),
          children: Number(f.get("children") || 0),
          pickup_location: s("pickup_location"),
          dropoff_location: type === "transfer" ? s("dropoff_location") : null,
          customer_name: s("customer_name"),
          customer_email: s("customer_email"),
          customer_phone: s("customer_phone"),
          quoted_amount: s("quoted_amount") ? Number(s("quoted_amount")) : null,
          status: s("status"),
          source: s("source"),
          admin_note: s("admin_note"),
        },
      });
      onCreated(b);
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Drawer open={open} onClose={onClose} title={<h2 className="text-lg font-bold">{t.bookings.new}</h2>}>
      <form onSubmit={submit} className="grid grid-cols-2 gap-3">
        <Field label={t.bookings.type}>
          <Select value={type} onChange={(e) => setType(e.target.value as typeof type)}>
            <option value="excursion">{t.service.excursion}</option>
            <option value="activity">{t.service.activity}</option>
            <option value="transfer">{t.service.transfer}</option>
          </Select>
        </Field>
        <Field label={t.booking.source}>
          <Select name="source" defaultValue="phone">
            <option value="phone">{t.source.phone}</option>
            <option value="whatsapp">{t.source.whatsapp}</option>
            <option value="email">{t.source.email}</option>
            <option value="other">{t.source.other}</option>
          </Select>
        </Field>
        <Field label={t.booking.service} className="col-span-2">
          <Input name="service_title" required maxLength={200} placeholder={t.booking.serviceHint} />
        </Field>
        <Field label={t.booking.date}>
          <Input name="service_date" type="date" required />
        </Field>
        <Field label={t.booking.time}>
          <Input name="service_time" type="time" />
        </Field>
        <Field label={t.booking.adults}>
          <Input name="adults" type="number" min={1} max={50} defaultValue={2} required />
        </Field>
        <Field label={t.booking.children}>
          <Input name="children" type="number" min={0} max={50} defaultValue={0} />
        </Field>
        <Field label={type === "transfer" ? t.booking.departure : t.booking.pickup} className="col-span-2">
          <Input name="pickup_location" maxLength={200} />
        </Field>
        {type === "transfer" && (
          <Field label={t.booking.arrival} className="col-span-2">
            <Input name="dropoff_location" maxLength={200} />
          </Field>
        )}
        <Field label={t.booking.customerName} className="col-span-2">
          <Input name="customer_name" required minLength={2} maxLength={120} />
        </Field>
        <Field label={t.booking.email} className="max-sm:col-span-2">
          <Input name="customer_email" type="email" required />
        </Field>
        <Field label={t.booking.phone} className="max-sm:col-span-2">
          <Input name="customer_phone" type="tel" required minLength={6} />
        </Field>
        <Field label={fill(t.booking.price, { currency: "MAD" })}>
          <Input name="quoted_amount" type="number" min={0} step="any" />
        </Field>
        <Field label={t.bookings.columns.status}>
          <Select name="status" defaultValue="confirmed">
            <option value="confirmed">{t.status.booking.confirmed}</option>
            <option value="pending">{t.status.booking.pending}</option>
          </Select>
        </Field>
        <Field label={t.common.internalNote} className="col-span-2">
          <Textarea name="admin_note" rows={2} />
        </Field>
        {Boolean(error) && (
          <div className="col-span-2">
            <ErrorNote error={error} />
          </div>
        )}
        <div className="col-span-2 flex justify-end gap-2">
          <Button onClick={onClose} className="max-sm:flex-1">
            {t.common.cancel}
          </Button>
          <Button type="submit" variant="primary" loading={busy} className="max-sm:flex-1">
            {t.booking.add}
          </Button>
        </div>
      </form>
    </Drawer>
  );
}
