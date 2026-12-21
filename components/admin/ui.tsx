"use client";

import { Loader2, X } from "lucide-react";
import { useEffect, useRef, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/cn";
import type { BookingStatus, MessageStatus, PublishStatus } from "./api";

// --- Formatting ---------------------------------------------------------------

const dateFmt = new Intl.DateTimeFormat("fr-FR", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
const dateTimeFmt = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

/** "2027-01-15" → "ven. 15 janv. 2027" (no timezone shift). */
export function formatDate(iso: string | null | undefined): string {
  if (!iso) return "—";
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  return dateFmt.format(new Date(y, m - 1, d));
}

export function formatDateTime(iso: string | null | undefined): string {
  return iso ? dateTimeFmt.format(new Date(iso)) : "—";
}

export function formatTime(t: string | null | undefined): string {
  return t ? t.slice(0, 5) : "";
}

export function formatMoney(amount: number | null | undefined, currency = "MAD"): string {
  if (amount === null || amount === undefined) return "—";
  return `${amount.toLocaleString("fr-FR", { maximumFractionDigits: 2 })} ${currency}`;
}

export const BASIS_LABEL = { per_person: "par personne", per_vehicle: "par véhicule", per_group: "par groupe" } as const;

// --- Status badges ------------------------------------------------------------

export const BOOKING_STATUS: Record<BookingStatus, { label: string; cls: string }> = {
  pending: { label: "En attente", cls: "bg-sun-100 text-sun-700 ring-sun-400/40" },
  confirmed: { label: "Confirmée", cls: "bg-emerald-50 text-success ring-success/30" },
  rejected: { label: "Refusée", cls: "bg-red-50 text-danger ring-danger/25" },
  cancelled: { label: "Annulée", cls: "bg-sand-200 text-ink-muted ring-line-strong" },
  completed: { label: "Terminée", cls: "bg-ocean-50 text-ocean-700 ring-ocean-200" },
};

export const MESSAGE_STATUS: Record<MessageStatus, { label: string; cls: string }> = {
  new: { label: "Nouveau", cls: "bg-sun-100 text-sun-700 ring-sun-400/40" },
  read: { label: "Lu", cls: "bg-ocean-50 text-ocean-700 ring-ocean-200" },
  replied: { label: "Répondu", cls: "bg-emerald-50 text-success ring-success/30" },
  archived: { label: "Archivé", cls: "bg-sand-200 text-ink-muted ring-line-strong" },
};

export const PUBLISH_STATUS: Record<PublishStatus, { label: string; cls: string }> = {
  published: { label: "En ligne", cls: "bg-emerald-50 text-success ring-success/30" },
  draft: { label: "Brouillon", cls: "bg-sand-200 text-ink-muted ring-line-strong" },
};

export function Badge({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span className={cn("inline-flex items-center whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-semibold ring-1 ring-inset", className)}>
      {children}
    </span>
  );
}

// --- Controls -----------------------------------------------------------------

type Variant = "primary" | "secondary" | "ghost" | "danger" | "success";

const VARIANTS: Record<Variant, string> = {
  primary: "bg-ocean-700 text-white hover:bg-ocean-800",
  secondary: "border border-line-strong bg-white text-ink hover:bg-sand-100",
  ghost: "text-ink-muted hover:bg-sand-100 hover:text-ink",
  danger: "border border-danger/30 bg-white text-danger hover:bg-red-50",
  success: "bg-success text-white hover:brightness-110",
};

export function Button({
  variant = "secondary",
  size = "md",
  loading,
  className,
  children,
  disabled,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: "sm" | "md"; loading?: boolean }) {
  return (
    <button
      type="button"
      {...rest}
      disabled={disabled || loading}
      className={cn(
        "inline-flex items-center justify-center gap-1.5 rounded-lg font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60",
        size === "sm" ? "h-8 px-3 text-[13px]" : "h-10 px-4 text-sm",
        VARIANTS[variant],
        className,
      )}
    >
      {loading && <Loader2 className="size-4 animate-spin" aria-hidden />}
      {children}
    </button>
  );
}

const control =
  "w-full rounded-lg border border-line-strong bg-white px-3 text-sm text-ink placeholder:text-ink-subtle focus:border-ocean-600 focus:outline-none focus:ring-2 focus:ring-ocean-600/20 disabled:bg-sand-100";

export function Input({ className, ...rest }: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...rest} className={cn(control, "h-10", className)} />;
}

export function Select({ className, children, ...rest }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select {...rest} className={cn(control, "h-10 pr-8", className)}>
      {children}
    </select>
  );
}

export function Textarea({ className, ...rest }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...rest} className={cn(control, "py-2 leading-6", className)} />;
}

export function Field({ label, hint, children, className }: { label: string; hint?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <label className={cn("block", className)}>
      <span className="mb-1 block text-[13px] font-semibold text-ink">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-ink-muted">{hint}</span>}
    </label>
  );
}

export function Checkbox({ label, checked, onChange, hint }: { label: string; checked: boolean; onChange: (v: boolean) => void; hint?: string }) {
  return (
    <label className="flex items-start gap-2.5 text-sm">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="mt-0.5 size-4 accent-ocean-700" />
      <span>
        <span className="font-medium text-ink">{label}</span>
        {hint && <span className="block text-xs text-ink-muted">{hint}</span>}
      </span>
    </label>
  );
}

// --- Layout pieces ------------------------------------------------------------

export function Card({ children, className, title, action }: { children: ReactNode; className?: string; title?: string; action?: ReactNode }) {
  return (
    <section className={cn("rounded-xl border border-line bg-white shadow-xs", className)}>
      {title && (
        <header className="flex items-center justify-between gap-3 border-b border-line px-5 py-3.5">
          <h2 className="text-[15px] font-bold">{title}</h2>
          {action}
        </header>
      )}
      {children}
    </section>
  );
}

export function PageHeader({ title, description, actions }: { title: string; description?: string; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-bold">{title}</h1>
        {description && <p className="mt-1 text-sm text-ink-muted">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function Spinner({ label = "Chargement…" }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-2 py-16 text-sm text-ink-muted" role="status">
      <Loader2 className="size-5 animate-spin" aria-hidden />
      {label}
    </div>
  );
}

export function ErrorNote({ children }: { children: ReactNode }) {
  return (
    <p role="alert" className="rounded-lg border border-danger/25 bg-red-50 px-4 py-3 text-sm text-danger">
      {children}
    </p>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="px-5 py-12 text-center text-sm text-ink-muted">{children}</p>;
}

/** Side panel (desktop) / full-height sheet (mobile), built on <dialog>. */
export function Drawer({ open, onClose, title, children, footer }: { open: boolean; onClose: () => void; title: ReactNode; children: ReactNode; footer?: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && ref.current?.close()}
      className="m-0 ml-auto h-dvh max-h-none w-full max-w-xl overflow-hidden bg-sand-50 p-0 text-ink shadow-pop backdrop:bg-ocean-950/40"
    >
      {open && (
        <div className="flex h-full flex-col">
          <header className="flex items-start justify-between gap-3 border-b border-line bg-white px-5 py-4">
            <div className="min-w-0">{title}</div>
            <button onClick={() => ref.current?.close()} className="-mr-2 inline-flex size-9 items-center justify-center rounded-full hover:bg-sand-100" aria-label="Fermer">
              <X className="size-5" aria-hidden />
            </button>
          </header>
          <div className="flex-1 overflow-y-auto px-5 py-5">{children}</div>
          {footer && <footer className="border-t border-line bg-white px-5 py-3">{footer}</footer>}
        </div>
      )}
    </dialog>
  );
}

export function Pagination({ page, pageSize, total, onPage }: { page: number; pageSize: number; total: number; onPage: (p: number) => void }) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  if (pages <= 1) return null;
  return (
    <div className="flex items-center justify-between gap-3 border-t border-line px-5 py-3 text-sm text-ink-muted">
      <span>
        {total} résultats · page {page}/{pages}
      </span>
      <div className="flex gap-2">
        <Button size="sm" disabled={page <= 1} onClick={() => onPage(page - 1)}>
          Précédent
        </Button>
        <Button size="sm" disabled={page >= pages} onClick={() => onPage(page + 1)}>
          Suivant
        </Button>
      </div>
    </div>
  );
}

/** Small transient confirmation ("Enregistré"). */
export function Toast({ message, onDone }: { message: string | null; onDone: () => void }) {
  const done = useRef(onDone);
  useEffect(() => {
    done.current = onDone;
  });
  useEffect(() => {
    if (!message) return;
    const t = setTimeout(() => done.current(), 2600);
    return () => clearTimeout(t);
  }, [message]);
  if (!message) return null;
  return (
    <div role="status" className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-lg bg-ocean-900 px-4 py-2.5 text-sm font-medium text-white shadow-pop">
      {message}
    </div>
  );
}
