"use client";

import { Mail, MessageCircle, Phone, Trash2 } from "lucide-react";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { adminFetch, type Booking, type BookingStatus } from "./api";
import { Badge, BOOKING_STATUS, Button, Checkbox, Drawer, ErrorNote, Field, formatDate, formatDateTime, formatTime, Input, Select, Spinner, Textarea } from "./ui";

const SOURCE_LABEL = { website: "Site web", whatsapp: "WhatsApp", phone: "Téléphone", email: "Email", other: "Autre" } as const;

const ACTIONS: { status: BookingStatus; label: string; variant: "success" | "danger" | "secondary" | "primary" }[] = [
  { status: "confirmed", label: "Confirmer", variant: "success" },
  { status: "rejected", label: "Refuser", variant: "danger" },
  { status: "cancelled", label: "Annuler", variant: "secondary" },
  { status: "completed", label: "Marquer terminée", variant: "primary" },
  { status: "pending", label: "Remettre en attente", variant: "secondary" },
];

const NOTIFY_TEXT: Partial<Record<BookingStatus, string>> = {
  confirmed: "confirmation",
  rejected: "refus",
  cancelled: "annulation",
};

function waLink(phone: string, text: string): string {
  const digits = phone.replace(/[^\d+]/g, "").replace(/^\+/, "").replace(/^00/, "").replace(/^0/, "212");
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex gap-3 py-2 text-sm">
      <dt className="w-32 shrink-0 text-ink-muted">{label}</dt>
      <dd className="min-w-0 flex-1 font-medium text-ink">{children}</dd>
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
  const [booking, setBooking] = useState<Booking | null>(null);
  const [form, setForm] = useState<Editable | null>(null);
  const [notify, setNotify] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // The parent remounts this component (key) when the id changes.
  useEffect(() => {
    if (bookingId === null) return;
    adminFetch<Booking>(`/bookings/${bookingId}`).then(
      (b) => {
        setBooking(b);
        setForm(editableOf(b));
      },
      (e: Error) => setError(e.message),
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
      setError((e as Error).message);
    } finally {
      setBusy(null);
    }
  };

  const setStatus = (status: BookingStatus) =>
    patch({ status, notify_customer: notify && Boolean(NOTIFY_TEXT[status]) }, status, `Statut : ${BOOKING_STATUS[status].label}`);

  const saveDetails = () => {
    if (!form) return;
    patch(
      {
        ...form,
        service_time: form.service_time || null,
        quoted_amount: form.quoted_amount === null || Number.isNaN(form.quoted_amount) ? null : form.quoted_amount,
      },
      "save",
      "Modifications enregistrées",
    );
  };

  const remove = async () => {
    if (!booking || !window.confirm(`Supprimer définitivement la réservation ${booking.reference} ?`)) return;
    setBusy("delete");
    try {
      await adminFetch(`/bookings/${booking.id}`, { method: "DELETE" });
      onDeleted();
    } catch (e) {
      setError((e as Error).message);
      setBusy(null);
    }
  };

  const set = <K extends keyof Editable>(k: K, v: Editable[K]) => setForm((f) => (f ? { ...f, [k]: v } : f));
  const b = booking;
  const greeting = b ? `Bonjour ${b.customer_name}, concernant votre demande ${b.reference} (${b.service_title}, ${formatDate(b.service_date)}) : ` : "";

  return (
    <Drawer
      open={bookingId !== null}
      onClose={onClose}
      title={
        b ? (
          <>
            <p className="font-mono text-xs text-ink-muted">{b.reference}</p>
            <h2 className="truncate text-lg font-bold">{b.service_title}</h2>
            <div className="mt-1 flex items-center gap-2">
              <Badge className={BOOKING_STATUS[b.status].cls}>{BOOKING_STATUS[b.status].label}</Badge>
              <span className="text-xs text-ink-muted">
                {SOURCE_LABEL[b.source]} · reçue {formatDateTime(b.created_at)}
              </span>
            </div>
          </>
        ) : (
          <h2 className="text-lg font-bold">Réservation</h2>
        )
      }
      footer={
        b && (
          <div className="flex items-center justify-between gap-2">
            <Button variant="ghost" size="sm" onClick={remove} loading={busy === "delete"}>
              <Trash2 className="size-4" aria-hidden /> Supprimer
            </Button>
            <Button variant="primary" onClick={saveDetails} loading={busy === "save"}>
              Enregistrer les modifications
            </Button>
          </div>
        )
      }
    >
      {error && <ErrorNote>{error}</ErrorNote>}
      {!b || !form ? (
        !error && <Spinner />
      ) : (
        <div className="space-y-6">
          <section className="rounded-xl border border-line bg-white p-4">
            <h3 className="mb-3 text-sm font-bold">Décision</h3>
            <div className="flex flex-wrap gap-2">
              {ACTIONS.filter((a) => a.status !== b.status).map((a) => (
                <Button key={a.status} size="sm" variant={a.variant} loading={busy === a.status} onClick={() => setStatus(a.status)}>
                  {a.label}
                </Button>
              ))}
            </div>
            <div className="mt-3">
              <Checkbox label="Prévenir le client par email" hint="Envoie un email de confirmation, de refus ou d’annulation." checked={notify} onChange={setNotify} />
            </div>
          </section>

          <section className="rounded-xl border border-line bg-white p-4">
            <h3 className="mb-1 text-sm font-bold">Client</h3>
            <dl className="divide-y divide-line">
              <Row label="Nom">{b.customer_name}</Row>
              <Row label="Email">
                <a className="text-ocean-700 hover:underline" href={`mailto:${b.customer_email}?subject=${encodeURIComponent(`Votre demande ${b.reference} — AgadirToursHub`)}`}>
                  {b.customer_email}
                </a>
              </Row>
              <Row label="Téléphone">{b.customer_phone}</Row>
              {b.customer_country && <Row label="Pays">{b.customer_country}</Row>}
              {b.customer_message && <Row label="Message">
                <span className="whitespace-pre-line font-normal">{b.customer_message}</span>
              </Row>}
            </dl>
            <div className="mt-3 flex flex-wrap gap-2">
              <a href={waLink(b.customer_phone, greeting)} target="_blank" rel="noopener noreferrer" className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-whatsapp px-3 text-[13px] font-semibold text-white">
                <MessageCircle className="size-4" aria-hidden /> WhatsApp
              </a>
              <a href={`tel:${b.customer_phone.replace(/\s/g, "")}`} className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-line-strong px-3 text-[13px] font-semibold">
                <Phone className="size-4" aria-hidden /> Appeler
              </a>
              <a href={`mailto:${b.customer_email}?subject=${encodeURIComponent(`Votre demande ${b.reference} — AgadirToursHub`)}&body=${encodeURIComponent(greeting)}`} className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-line-strong px-3 text-[13px] font-semibold">
                <Mail className="size-4" aria-hidden /> Email
              </a>
            </div>
          </section>

          <section className="rounded-xl border border-line bg-white p-4">
            <h3 className="mb-3 text-sm font-bold">Détails de la sortie</h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Service" className="sm:col-span-2">
                <Input value={form.service_title} onChange={(e) => set("service_title", e.target.value)} />
              </Field>
              <Field label="Date">
                <Input type="date" value={form.service_date} onChange={(e) => set("service_date", e.target.value)} />
              </Field>
              <Field label="Heure">
                <Input type="time" value={form.service_time ?? ""} onChange={(e) => set("service_time", e.target.value || null)} />
              </Field>
              <Field label="Adultes">
                <Input type="number" min={1} max={50} value={form.adults} onChange={(e) => set("adults", Number(e.target.value))} />
              </Field>
              <Field label="Enfants">
                <Input type="number" min={0} max={50} value={form.children} onChange={(e) => set("children", Number(e.target.value))} />
              </Field>
              <Field label={b.service_type === "transfer" ? "Départ" : "Hôtel / lieu de prise en charge"} className="sm:col-span-2">
                <Input value={form.pickup_location ?? ""} onChange={(e) => set("pickup_location", e.target.value || null)} />
              </Field>
              {b.service_type === "transfer" && (
                <>
                  <Field label="Arrivée" className="sm:col-span-2">
                    <Input value={form.dropoff_location ?? ""} onChange={(e) => set("dropoff_location", e.target.value || null)} />
                  </Field>
                  <Field label="N° de vol">
                    <Input value={form.flight_number ?? ""} onChange={(e) => set("flight_number", e.target.value || null)} />
                  </Field>
                  {b.trip_type === "round_trip" && (
                    <div className="text-sm">
                      <p className="mb-1 font-semibold">Retour</p>
                      <p>
                        {formatDate(b.return_date)} {formatTime(b.return_time)}
                      </p>
                    </div>
                  )}
                </>
              )}
              <Field label={`Prix convenu (${b.currency})`} hint="Prix final annoncé au client.">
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
            <Field label="Note interne" hint="Visible uniquement dans l’admin (chauffeur, acompte, remarques…).">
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
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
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
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Drawer open={open} onClose={onClose} title={<h2 className="text-lg font-bold">Nouvelle réservation</h2>}>
      <form onSubmit={submit} className="grid gap-3 sm:grid-cols-2">
        <Field label="Type">
          <Select value={type} onChange={(e) => setType(e.target.value as typeof type)}>
            <option value="excursion">Excursion</option>
            <option value="activity">Activité</option>
            <option value="transfer">Transfert</option>
          </Select>
        </Field>
        <Field label="Source">
          <Select name="source" defaultValue="phone">
            <option value="phone">Téléphone</option>
            <option value="whatsapp">WhatsApp</option>
            <option value="email">Email</option>
            <option value="other">Autre</option>
          </Select>
        </Field>
        <Field label="Service" className="sm:col-span-2">
          <Input name="service_title" required maxLength={200} placeholder="ex. Paradise Valley day trip" />
        </Field>
        <Field label="Date">
          <Input name="service_date" type="date" required />
        </Field>
        <Field label="Heure">
          <Input name="service_time" type="time" />
        </Field>
        <Field label="Adultes">
          <Input name="adults" type="number" min={1} max={50} defaultValue={2} required />
        </Field>
        <Field label="Enfants">
          <Input name="children" type="number" min={0} max={50} defaultValue={0} />
        </Field>
        <Field label={type === "transfer" ? "Départ" : "Hôtel / prise en charge"} className="sm:col-span-2">
          <Input name="pickup_location" maxLength={200} />
        </Field>
        {type === "transfer" && (
          <Field label="Arrivée" className="sm:col-span-2">
            <Input name="dropoff_location" maxLength={200} />
          </Field>
        )}
        <Field label="Nom du client" className="sm:col-span-2">
          <Input name="customer_name" required minLength={2} maxLength={120} />
        </Field>
        <Field label="Email">
          <Input name="customer_email" type="email" required />
        </Field>
        <Field label="Téléphone">
          <Input name="customer_phone" type="tel" required minLength={6} />
        </Field>
        <Field label="Prix convenu (MAD)">
          <Input name="quoted_amount" type="number" min={0} step="any" />
        </Field>
        <Field label="Statut">
          <Select name="status" defaultValue="confirmed">
            <option value="confirmed">Confirmée</option>
            <option value="pending">En attente</option>
          </Select>
        </Field>
        <Field label="Note interne" className="sm:col-span-2">
          <Textarea name="admin_note" rows={2} />
        </Field>
        {error && (
          <div className="sm:col-span-2">
            <ErrorNote>{error}</ErrorNote>
          </div>
        )}
        <div className="flex justify-end gap-2 sm:col-span-2">
          <Button onClick={onClose}>Annuler</Button>
          <Button type="submit" variant="primary" loading={busy}>
            Ajouter
          </Button>
        </div>
      </form>
    </Drawer>
  );
}
