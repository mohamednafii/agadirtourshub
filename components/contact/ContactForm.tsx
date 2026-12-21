"use client";

import { CheckCircle2, Loader2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { track } from "@/lib/analytics";
import { apiFetch, ApiError } from "@/lib/api-client";
import { cn } from "@/lib/cn";

const input =
  "w-full rounded-md border border-line-strong bg-white px-3 text-[15px] text-ink placeholder:text-ink-subtle focus:border-ocean-600 focus:outline-none focus:ring-2 focus:ring-ocean-600/25";

/** Contact form → POST /api/public/messages → admin inbox. */
export function ContactForm() {
  const [state, setState] = useState<{ status: "idle" | "sending" | "sent" | "error"; message?: string }>({ status: "idle" });

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    const text = (k: string) => String(f.get(k) ?? "").trim() || undefined;
    setState({ status: "sending" });
    try {
      await apiFetch("/api/public/messages", {
        method: "POST",
        json: { name: text("name"), email: text("email"), phone: text("phone"), subject: text("subject"), body: text("body"), website: text("website") },
      });
      track({ name: "generate_lead", params: { service: "contact" } });
      form.reset();
      setState({ status: "sent" });
    } catch (err) {
      setState({ status: "error", message: err instanceof ApiError ? err.message : "Something went wrong. Please try again." });
    }
  };

  if (state.status === "sent") {
    return (
      <div role="status" className="rounded-lg border border-success/30 bg-white p-6 shadow-card">
        <p className="flex items-center gap-2 text-lg font-semibold">
          <CheckCircle2 className="size-6 text-success" aria-hidden />
          Message sent
        </p>
        <p className="mt-2 text-[15px] leading-6 text-ink-muted">Thank you! Our team will reply by email as soon as possible.</p>
        <button onClick={() => setState({ status: "idle" })} className="mt-4 text-sm font-semibold text-ocean-700 hover:underline">
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-4 rounded-lg border border-line bg-white p-5 shadow-card sm:p-7">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1 block text-[13px] font-semibold">Full name</span>
          <input name="name" required minLength={2} maxLength={120} autoComplete="name" className={cn(input, "h-11")} />
        </label>
        <label className="block">
          <span className="mb-1 block text-[13px] font-semibold">Email</span>
          <input name="email" type="email" required maxLength={190} autoComplete="email" className={cn(input, "h-11")} />
        </label>
        <label className="block">
          <span className="mb-1 block text-[13px] font-semibold">
            Phone / WhatsApp <span className="font-normal text-ink-muted">(optional)</span>
          </span>
          <input name="phone" type="tel" minLength={6} maxLength={40} autoComplete="tel" className={cn(input, "h-11")} />
        </label>
        <label className="block">
          <span className="mb-1 block text-[13px] font-semibold">
            Subject <span className="font-normal text-ink-muted">(optional)</span>
          </span>
          <input name="subject" maxLength={200} className={cn(input, "h-11")} />
        </label>
      </div>
      <label className="block">
        <span className="mb-1 block text-[13px] font-semibold">Message</span>
        <textarea name="body" required minLength={5} maxLength={5000} rows={6} className={cn(input, "py-2")} />
      </label>
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="absolute left-[-9999px] h-0 w-0 opacity-0" />
      {state.status === "error" && (
        <p role="alert" className="text-sm text-danger">
          {state.message}
        </p>
      )}
      <button
        type="submit"
        disabled={state.status === "sending"}
        className="inline-flex h-12 items-center justify-center gap-2 rounded-md bg-sun-500 px-6 text-[15px] font-semibold text-ocean-950 hover:bg-sun-400 disabled:opacity-70"
      >
        {state.status === "sending" && <Loader2 className="size-5 animate-spin" aria-hidden />}
        Send message
      </button>
    </form>
  );
}
