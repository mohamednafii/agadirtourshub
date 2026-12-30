"use client";

import { Loader2, X } from "lucide-react";
import { useEffect, useRef, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/cn";
import { fill } from "@/lib/i18n";
import type { BookingStatus, MessageStatus, PublishStatus } from "./api";
import { useAdminI18n } from "./i18n";

export function formatTime(t: string | null | undefined): string {
  return t ? t.slice(0, 5) : "";
}

// --- Status badges ------------------------------------------------------------

const TONE = {
  todo: "bg-sun-100 text-sun-700 ring-sun-400/40",
  good: "bg-emerald-50 text-success ring-success/30",
  bad: "bg-red-50 text-danger ring-danger/25",
  off: "bg-sand-200 text-ink-muted ring-line-strong",
  info: "bg-ocean-50 text-ocean-700 ring-ocean-200",
};

const STATUS_TONE: { booking: Record<BookingStatus, string>; message: Record<MessageStatus, string>; publish: Record<PublishStatus, string> } = {
  booking: { pending: TONE.todo, confirmed: TONE.good, rejected: TONE.bad, cancelled: TONE.off, completed: TONE.info },
  message: { new: TONE.todo, read: TONE.info, replied: TONE.good, archived: TONE.off },
  publish: { published: TONE.good, draft: TONE.off },
};

type StatusProps = { kind: "booking"; status: BookingStatus } | { kind: "message"; status: MessageStatus } | { kind: "publish"; status: PublishStatus };

export function StatusBadge({ kind, status, className }: StatusProps & { className?: string }) {
  const { t } = useAdminI18n();
  const tones: Record<string, string> = STATUS_TONE[kind];
  const labels: Record<string, string> = t.status[kind];
  return (
    <span className={cn("inline-flex shrink-0 items-center whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-semibold ring-1 ring-inset", tones[status], className)}>
      {labels[status]}
    </span>
  );
}

// --- Controls: 44 px high on phones, where they are pressed with a thumb -------

type Variant = "primary" | "secondary" | "ghost" | "danger" | "success";

const VARIANTS: Record<Variant, string> = {
  primary: "bg-ocean-700 text-white hover:bg-ocean-800",
  secondary: "border border-line-strong bg-white text-ink hover:bg-sand-100",
  ghost: "text-ink-muted hover:bg-sand-100 hover:text-ink",
  danger: "border border-danger/30 bg-white text-danger hover:bg-red-50",
  success: "bg-success text-white hover:brightness-110",
};

const BUTTON_SIZE = { sm: "h-10 px-3 text-sm sm:h-8 sm:text-[13px]", md: "h-11 px-4 text-sm sm:h-10" };

/** A link that looks like a button. */
export function buttonClass(variant: Variant = "secondary", size: "sm" | "md" = "md") {
  return cn("inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-lg font-semibold transition-colors [&>svg]:shrink-0", BUTTON_SIZE[size], VARIANTS[variant]);
}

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
        "inline-flex items-center justify-center gap-1.5 rounded-lg font-semibold leading-tight transition-colors [&>svg]:shrink-0 disabled:cursor-not-allowed disabled:opacity-60",
        BUTTON_SIZE[size],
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
  // 16 px text on phones: iPhones zoom into the page when a field is smaller.
  "w-full rounded-lg border border-line-strong bg-white px-3 text-base text-ink sm:text-sm placeholder:text-ink-subtle focus:border-ocean-600 focus:outline-none focus:ring-2 focus:ring-ocean-600/20 disabled:bg-sand-100";

export function Input({ className, ...rest }: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...rest} className={cn(control, "h-11 sm:h-10", className)} />;
}

// The browser adds its own space around the text and the arrow of a list.
export function Select({ className, children, ...rest }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select {...rest} className={cn(control, "h-11 text-ellipsis pl-2 pr-1 sm:h-10", className)}>
      {children}
    </select>
  );
}

export function Textarea({ className, ...rest }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...rest} className={cn(control, "py-2 leading-6", className)} />;
}

/** `group`: several controls under one title. A <label> would send every tap to the first one. */
export function Field({ label, hint, children, className, group }: { label: string; hint?: ReactNode; children: ReactNode; className?: string; group?: boolean }) {
  const Tag = group ? "div" : "label";
  return (
    <Tag className={cn("block min-w-0", className)} {...(group ? { role: "group", "aria-label": label } : {})}>
      <span className="mb-1 block text-[13px] font-semibold text-ink">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-ink-muted">{hint}</span>}
    </Tag>
  );
}

export function Checkbox({ label, checked, onChange, hint }: { label: string; checked: boolean; onChange: (v: boolean) => void; hint?: string }) {
  return (
    <label className="flex items-start gap-2.5 text-sm max-sm:py-1.5">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="size-5 shrink-0 accent-ocean-700 sm:mt-0.5 sm:size-4" />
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
        <header className="flex items-center justify-between gap-3 border-b border-line px-4 py-3.5 sm:px-5">
          <h2 className="min-w-0 text-[15px] font-bold">{title}</h2>
          {action}
        </header>
      )}
      {children}
    </section>
  );
}

export function PageHeader({ title, description, actions }: { title: string; description?: string; actions?: ReactNode }) {
  // The page is served with its French title: the browser tab follows the language and the open trip.
  useEffect(() => {
    document.title = `${title} · Admin AgadirToursHub`;
  }, [title]);
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-4 sm:mb-6">
      <div className="min-w-0">
        <h1 className="text-[22px] font-bold leading-tight sm:text-2xl">{title}</h1>
        {description && <p className="mt-1 text-sm text-ink-muted">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2 max-sm:w-full">{actions}</div>}
    </div>
  );
}

export function Spinner({ label }: { label?: string }) {
  const { t } = useAdminI18n();
  return (
    <div className="flex items-center justify-center gap-2 py-16 text-sm text-ink-muted" role="status">
      <Loader2 className="size-5 animate-spin" aria-hidden />
      {label ?? t.common.loading}
    </div>
  );
}

/** What went wrong: an error of the API, or a sentence already in the admin's language. */
export function ErrorNote({ error }: { error: unknown }) {
  const { errorText } = useAdminI18n();
  return (
    <p role="alert" className="rounded-lg border border-danger/25 bg-red-50 px-4 py-3 text-sm text-danger">
      {errorText(error)}
    </p>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="px-5 py-8 text-center sm:py-12 text-sm text-ink-muted">{children}</p>;
}

/** Side panel (desktop) / full-height sheet (mobile), built on <dialog>. */
export function Drawer({ open, onClose, title, children, footer }: { open: boolean; onClose: () => void; title: ReactNode; children: ReactNode; footer?: ReactNode }) {
  const { t } = useAdminI18n();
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
          <header className="flex items-start justify-between gap-3 border-b border-line bg-white px-4 py-3 sm:px-5 sm:py-4">
            <div className="min-w-0">{title}</div>
            <button onClick={() => ref.current?.close()} className="-mr-2 inline-flex size-11 shrink-0 items-center justify-center rounded-full hover:bg-sand-100 sm:size-9" aria-label={t.common.close}>
              <X className="size-5" aria-hidden />
            </button>
          </header>
          <div className="flex-1 overflow-y-auto overscroll-contain px-4 py-4 sm:px-5 sm:py-5">{children}</div>
          {footer && <footer className="border-t border-line bg-white px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-3 sm:px-5">{footer}</footer>}
        </div>
      )}
    </dialog>
  );
}

export function Pagination({ page, pageSize, total, onPage }: { page: number; pageSize: number; total: number; onPage: (p: number) => void }) {
  const { t } = useAdminI18n();
  const pages = Math.max(1, Math.ceil(total / pageSize));
  if (pages <= 1) return null;
  return (
    <div className="flex items-center justify-between gap-3 border-t border-line px-4 py-3 text-sm text-ink-muted sm:px-5">
      <span>
        {fill(t.common.results, { n: total, page, pages })}
      </span>
      <div className="flex gap-2">
        <Button size="sm" disabled={page <= 1} onClick={() => onPage(page - 1)}>
          {t.common.previous}
        </Button>
        <Button size="sm" disabled={page >= pages} onClick={() => onPage(page + 1)}>
          {t.common.next}
        </Button>
      </div>
    </div>
  );
}

/** Small transient confirmation ("Saved"). */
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
    <div role="status" className="fixed bottom-[calc(5rem+env(safe-area-inset-bottom))] left-1/2 z-50 w-max max-w-[calc(100vw-2rem)] -translate-x-1/2 rounded-lg bg-ocean-900 px-4 py-2.5 text-center text-sm font-medium text-white shadow-pop lg:bottom-5">
      {message}
    </div>
  );
}
