"use client";

import { CheckCircle2, Loader2 } from "lucide-react";
import { useId, useState, type FormEvent, type ReactNode } from "react";
import { track } from "@/lib/analytics";
import { apiFetch, ApiError } from "@/lib/api-client";
import { cn } from "@/lib/cn";

/** What the search already knows; the form adds the traveller's details. */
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
  "h-11 w-full rounded-md border border-line-strong bg-white px-3 text-[15px] text-ink placeholder:text-ink-subtle focus:border-ocean-600 focus:outline-none focus:ring-2 focus:ring-ocean-600/25";

function Field({ label, optional, children, className }: { label: string; optional?: boolean; children: ReactNode; className?: string }) {
  return (
    <label className={cn("block", className)}>
      <span className="mb-1 block text-[13px] font-semibold text-ink">
        {label}
        {optional && <span className="ml-1 font-normal text-ink-muted">(optional)</span>}
      </span>
      {children}
    </label>
  );
}

/**
 * Sends a booking request to the admin (POST /api/public/bookings). Nothing
 * is charged: the team confirms availability and the final price.
 */
export function BookingRequestForm({ draft, onDone }: { draft: BookingRequestDraft; onDone?: (reference: string) => void }) {
  const id = useId();
  const [state, setState] = useState<{ status: "idle" | "sending" | "error"; message?: string } | { status: "sent"; reference: string; email: string }>({
    status: "idle",
  });
  const isTransfer = draft.service_type === "transfer";

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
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
        },
      });
      track({ name: "generate_lead", params: { service: draft.service_type } });
      setState({ status: "sent", reference: res.reference, email: text("email") ?? "" });
      onDone?.(res.reference);
    } catch (err) {
      setState({ status: "error", message: err instanceof ApiError ? err.message : "Something went wrong. Please try again." });
    }
  };

  if (state.status === "sent") {
    return (
      <div role="status" className="mt-5 rounded-lg border border-success/30 bg-success/5 p-4">
        <p className="flex items-center gap-2 font-semibold text-ink">
          <CheckCircle2 className="size-5 text-success" aria-hidden />
          Request sent — reference {state.reference}
        </p>
        <p className="mt-1.5 text-sm leading-6 text-ink-muted">
          Our team will confirm availability and the final price shortly{state.email ? ` at ${state.email}` : ""}. Nothing is booked or
          charged yet.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="mt-5 space-y-3" aria-labelledby={`${id}-title`} noValidate={false}>
      <h3 id={`${id}-title`} className="text-[15px] font-bold text-ink">
        Request this booking
      </h3>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Full name" className="sm:col-span-2">
          <input name="name" required minLength={2} maxLength={120} autoComplete="name" className={input} />
        </Field>
        <Field label="Email">
          <input name="email" type="email" required maxLength={190} autoComplete="email" className={input} />
        </Field>
        <Field label="Phone / WhatsApp">
          <input name="phone" type="tel" required minLength={6} maxLength={40} autoComplete="tel" placeholder="+212 6…" className={input} />
        </Field>
        {isTransfer ? (
          <Field label="Flight number" optional className="sm:col-span-2">
            <input name="flight" maxLength={20} placeholder="e.g. FR1234" className={input} />
          </Field>
        ) : (
          <Field label="Hotel or pickup address" optional className="sm:col-span-2">
            <input name="hotel" maxLength={200} className={input} />
          </Field>
        )}
        <Field label="Message" optional className="sm:col-span-2">
          <textarea name="message" rows={2} maxLength={3000} className={cn(input, "h-auto py-2")} />
        </Field>
      </div>
      {/* Honeypot: hidden from people, filled by bots. */}
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="absolute left-[-9999px] h-0 w-0 opacity-0" />

      {state.status === "error" && (
        <p role="alert" className="text-sm text-danger">
          {state.message}
        </p>
      )}
      <button
        type="submit"
        disabled={state.status === "sending"}
        className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-md bg-sun-500 px-5 text-[15px] font-semibold text-ocean-950 hover:bg-sun-400 disabled:opacity-70"
      >
        {state.status === "sending" && <Loader2 className="size-5 animate-spin" aria-hidden />}
        Send booking request
      </button>
      <p className="text-xs leading-5 text-ink-muted">Free request · No payment now · We reply by email or WhatsApp.</p>
    </form>
  );
}
