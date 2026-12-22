"use client";

import { CheckCircle2, Loader2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { useI18n } from "@/components/i18n/I18nProvider";
import { track } from "@/lib/analytics";
import { apiFetch } from "@/lib/api-client";
import { cn } from "@/lib/cn";
import { visitorError } from "@/lib/i18n/errors";

const input =
  "w-full border-b border-line-strong bg-white text-lg text-ink focus:border-ink focus:shadow-[inset_0_-1px_0_var(--color-ink)] focus:outline-none rtl:text-right";

/** Contact form → POST /api/public/messages → admin inbox. */
export function ContactForm() {
  const { t } = useI18n();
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
      setState({ status: "error", message: visitorError(err, t.errors) });
    }
  };

  if (state.status === "sent") {
    return (
      <div role="status" className="lg:pt-4">
        <p className="flex items-center gap-2 text-lg font-semibold">
          <CheckCircle2 className="size-6 text-success" aria-hidden />
          {t.form.messageSent}
        </p>
        <p className="mt-2 text-[15px] leading-6 text-ink-muted">{t.form.messageSentText}</p>
        <button onClick={() => setState({ status: "idle" })} className="mt-4 text-sm font-semibold text-ocean-700 hover:underline">
          {t.form.another}
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-8 lg:pt-4">
      <div className="grid gap-8 sm:grid-cols-2">
        <label className="block">
          <span className="block text-[15px] text-ink-muted">{t.form.name}</span>
          <input name="name" required minLength={2} maxLength={120} autoComplete="name" className={cn(input, "h-12")} />
        </label>
        <label className="block">
          <span className="block text-[15px] text-ink-muted">{t.form.email}</span>
          <input name="email" type="email" dir="ltr" required maxLength={190} autoComplete="email" className={cn(input, "h-12")} />
        </label>
        <label className="block">
          <span className="block text-[15px] text-ink-muted">
            {t.form.phone} <span className="font-normal text-ink-muted">{t.form.optional}</span>
          </span>
          <input name="phone" type="tel" dir="ltr" minLength={6} maxLength={40} autoComplete="tel" className={cn(input, "h-12")} />
        </label>
        <label className="block">
          <span className="block text-[15px] text-ink-muted">
            {t.form.subject} <span className="font-normal text-ink-muted">{t.form.optional}</span>
          </span>
          <input name="subject" maxLength={200} className={cn(input, "h-12")} />
        </label>
      </div>
      <label className="block">
        <span className="block text-[15px] text-ink-muted">{t.form.message}</span>
        <textarea name="body" required minLength={5} maxLength={5000} rows={5} className={cn(input, "py-2")} />
      </label>
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="sr-only" />
      {state.status === "error" && (
        <p role="alert" className="text-sm text-danger">
          {state.message}
        </p>
      )}
      <button
        type="submit"
        disabled={state.status === "sending"}
        className="inline-flex h-16 items-center justify-center gap-2 bg-brand px-10 text-[17px] font-semibold text-white transition-colors hover:bg-brand-dark disabled:opacity-70"
      >
        {state.status === "sending" && <Loader2 className="size-5 animate-spin" aria-hidden />}
        {t.form.sendMessage}
      </button>
    </form>
  );
}
