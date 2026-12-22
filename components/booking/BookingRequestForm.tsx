"use client";

import { Loader2 } from "lucide-react";
import { useState, type FormEvent, type ReactNode } from "react";
import { useI18n } from "@/components/i18n/I18nProvider";
import { track } from "@/lib/analytics";
import { apiFetch } from "@/lib/api-client";
import { cn } from "@/lib/cn";
import { visitorError } from "@/lib/i18n/errors";

/** What the trip page already knows; the form adds the traveller's details. */
export interface BookingRequestDraft {
  service_type: "excursion" | "activity" | "transfer";
  experience_code?: string;
  service_label?: string;
  service_date: string;
  service_time?: string;
  adults: number;
  children: number;
  from_location_code?: string;
  to_location_code?: string;
  pickup_location?: string;
  dropoff_location?: string;
  trip_type?: "one_way" | "round_trip";
  return_date?: string;
  return_time?: string;
}

const input =
  "h-12 w-full border-b border-line-strong bg-white text-lg text-ink placeholder:text-ink-subtle focus:border-ink focus:shadow-[inset_0_-1px_0_var(--color-ink)] focus:outline-none rtl:text-right";

function Field({ label, optional, children, className }: { label: string; optional?: boolean; children: ReactNode; className?: string }) {
  const { t } = useI18n();
  return (
    <label className={cn("block", className)}>
      <span className="block text-[15px] text-ink-muted">
        {label}
        {optional && ` ${t.form.optional}`}
      </span>
      {children}
    </label>
  );
}

interface BookingRequestFormProps {
  service: BookingRequestDraft["service_type"];
  /** null while the date is missing: sending then calls `onMissing`. */
  draft: BookingRequestDraft | null;
  onMissing: () => void;
  onDone?: () => void;
}

/**
 * Sends a booking request to the admin (POST /api/public/bookings). Nothing
 * is charged: the team confirms availability and the final price.
 */
export function BookingRequestForm({ service, draft, onMissing, onDone }: BookingRequestFormProps) {
  const { t, fill, locale } = useI18n();
  const [state, setState] = useState<{ status: "idle" | "sending" | "error"; message?: string } | { status: "sent"; reference: string; email: string }>({
    status: "idle",
  });
  const isTransfer = service === "transfer";

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!draft) {
      onMissing();
      return;
    }
    const f = new FormData(e.currentTarget);
    const text = (k: string) => String(f.get(k) ?? "").trim() || undefined;
    setState({ status: "sending" });
    try {
      const res = await apiFetch<{ reference: string }>("/api/public/bookings", {
        method: "POST",
        json: {
          ...draft,
          customer_name: text("name"),
          customer_email: text("email"),
          customer_phone: text("phone"),
          customer_message: text("message"),
          flight_number: isTransfer ? text("flight") : undefined,
          pickup_location: isTransfer ? draft.pickup_location : text("hotel"),
          website: text("website"),
          locale,
        },
      });
      track({ name: "generate_lead", params: { service } });
      setState({ status: "sent", reference: res.reference, email: text("email") ?? "" });
      onDone?.();
    } catch (err) {
      setState({ status: "error", message: visitorError(err, t.errors) });
    }
  };

  if (state.status === "sent") {
    return (
      <div role="status" className="self-start border-t border-ink pt-8">
        <p className="text-[15px] text-ink-muted">{t.form.reference}</p>
        <p className="type-title mt-2" dir="ltr">{state.reference}</p>
        <p className="mt-6 max-w-[46ch] text-[17px] leading-relaxed">
          {fill(t.form.sentText, { email: state.email })}
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-8 lg:pt-4">
      <div className="grid gap-8 sm:grid-cols-2">
        <Field label={t.form.name}>
          <input name="name" required minLength={2} maxLength={120} autoComplete="name" className={input} />
        </Field>
        <Field label={t.form.email}>
          <input name="email" type="email" dir="ltr" required maxLength={190} autoComplete="email" className={input} />
        </Field>
        <Field label={t.form.phone}>
          <input name="phone" type="tel" dir="ltr" required minLength={6} maxLength={40} autoComplete="tel" placeholder="+212 6…" className={input} />
        </Field>
        {!isTransfer ? (
          <Field label={t.form.hotel} optional>
            <input name="hotel" maxLength={200} className={input} />
          </Field>
        ) : (
          <Field label={t.form.flight} optional>
            <input name="flight" dir="ltr" maxLength={20} placeholder="FR1234" className={input} />
          </Field>
        )}
      </div>
      <Field label={isTransfer ? t.form.messageTransfer : t.form.message} optional>
        <textarea name="message" rows={3} maxLength={3000} className={cn(input, "h-auto py-2")} />
      </Field>
      {/* Honeypot: hidden from people, filled by bots. */}
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="sr-only" />

      {state.status === "error" && (
        <p role="alert" className="text-[15px] text-danger">
          {state.message}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <button
          type="submit"
          disabled={state.status === "sending"}
          className="inline-flex h-16 items-center justify-center gap-2 bg-brand px-10 text-[17px] font-semibold text-white transition-colors hover:bg-brand-dark disabled:opacity-70 max-sm:w-full"
        >
          {state.status === "sending" && <Loader2 className="size-5 animate-spin" aria-hidden />}
          {t.form.sendRequest}
        </button>
        <p className="text-[15px] text-ink-muted">{t.form.noPayment}</p>
      </div>
    </form>
  );
}
