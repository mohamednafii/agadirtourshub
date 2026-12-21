"use client";

import { X } from "lucide-react";
import { useCallback, useEffect, useRef, type ComponentType, type FocusEvent, type ReactNode } from "react";
import { useBodyScrollLock } from "@/hooks/useBodyScrollLock";
import { useDismiss } from "@/hooks/useDismiss";
import { cn } from "@/lib/cn";

const MOBILE_QUERY = "(max-width: 767.98px)";

interface FieldShellProps {
  id: string;
  label: string;
  icon: ComponentType<{ className?: string; strokeWidth?: number; "aria-hidden"?: boolean }>;
  /** Rendered value; when empty the placeholder is shown. */
  value?: ReactNode;
  placeholder: string;
  error?: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Title of the mobile sheet. */
  sheetTitle: string;
  /** "full" = full-screen sheet on mobile (for search lists). */
  sheet?: "bottom" | "full";
  align?: "start" | "end";
  panelClassName?: string;
  className?: string;
  children: ReactNode;
}

/**
 * A search field: a large touch-friendly trigger that opens a popover on
 * desktop and a sheet on mobile. Only one field is open at a time (the
 * parent form controls `open`).
 */
export function FieldShell({
  id,
  label,
  icon: Icon,
  value,
  placeholder,
  error,
  open,
  onOpenChange,
  sheetTitle,
  sheet = "bottom",
  align = "start",
  panelClassName,
  className,
  children,
}: FieldShellProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const errorId = `${id}-error`;
  const panelId = `${id}-panel`;

  const close = useCallback(() => {
    onOpenChange(false);
    triggerRef.current?.focus({ preventScroll: true });
  }, [onOpenChange]);

  useDismiss(wrapperRef, open, close);
  useBodyScrollLock(open, MOBILE_QUERY);

  // Move focus into the panel when it opens.
  useEffect(() => {
    if (!open) return;
    const panel = panelRef.current;
    if (!panel) return;
    const target =
      panel.querySelector<HTMLElement>("[data-autofocus]") ??
      panel.querySelector<HTMLElement>("button, input, select, [tabindex='0']");
    // On mobile, avoid popping the keyboard for search inputs before the sheet animates in.
    const t = window.setTimeout(() => target?.focus({ preventScroll: true }), 10);
    return () => window.clearTimeout(t);
  }, [open]);

  // Close when focus leaves the field entirely (desktop keyboard users tabbing on).
  const onBlur = (e: FocusEvent) => {
    if (!open) return;
    const next = e.relatedTarget as Node | null;
    if (next && !wrapperRef.current?.contains(next) && !window.matchMedia(MOBILE_QUERY).matches) {
      onOpenChange(false);
    }
  };

  return (
    <div ref={wrapperRef} className={cn("relative min-w-0", className)} onBlur={onBlur}>
      {/* Desktop single-row bar: thin divider between segments (hidden on the first one). */}
      <span
        aria-hidden
        className="pointer-events-none absolute left-0 top-1/2 hidden h-7 w-px -translate-y-1/2 bg-line-strong xl:block [:first-child>&]:hidden"
      />
      <button
        ref={triggerRef}
        id={id}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        aria-describedby={error ? errorId : undefined}
        onClick={() => onOpenChange(!open)}
        className={cn(
          // Filled fields on phones and tablets; on the desktop single-row bar they sit
          // flat on the white bar and only tint on hover.
          "group relative flex h-[60px] w-full items-center gap-3 rounded-xl border border-transparent px-2.5 text-left transition-[background-color,box-shadow] duration-200 md:h-14 xl:px-3",
          "focus-visible:outline-offset-0",
          open
            ? "bg-white ring-2 ring-ocean-600 xl:shadow-[0_8px_24px_-6px_rgb(6_36_61/0.28)] xl:ring-1 xl:ring-line"
            : error
              ? "bg-red-50 ring-1 ring-danger/70"
              : "bg-sand-100 hover:bg-sand-200/70 xl:bg-transparent xl:hover:bg-sand-100",
        )}
      >
        <span
          className={cn(
            "flex size-9 shrink-0 items-center justify-center rounded-full transition-colors duration-200",
            error ? "bg-white text-danger" : "bg-white text-ocean-700 shadow-xs xl:bg-ocean-50 xl:shadow-none xl:group-hover:bg-white",
          )}
        >
          <Icon className="size-[18px]" strokeWidth={1.9} aria-hidden />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-xs font-semibold leading-4 text-ink">{label}</span>
          <span className="mt-0.5 block truncate text-sm leading-5 text-ink">
            {value || <span className="text-ink-muted">{placeholder}</span>}
          </span>
        </span>
      </button>

      {error && (
        <p id={errorId} className="mt-1.5 px-1 text-[13px] font-medium leading-4 text-danger">
          {error}
        </p>
      )}

      {open && (
        <>
          {/* Mobile backdrop */}
          <div
            aria-hidden
            onClick={close}
            className="fixed inset-0 z-50 animate-fade-in bg-ocean-950/45 md:hidden"
          />
          <div
            ref={panelRef}
            id={panelId}
            role="dialog"
            aria-label={sheetTitle}
            className={cn(
              "fixed inset-x-0 bottom-0 z-50 flex flex-col bg-white shadow-pop",
              sheet === "full" ? "top-0 animate-sheet-in" : "max-h-[88dvh] animate-sheet-in rounded-t-xl",
              "md:absolute md:inset-x-auto md:bottom-auto md:top-[calc(100%+8px)] md:max-h-none md:animate-pop-in md:rounded-lg md:border md:border-line",
              align === "end" ? "md:right-0" : "md:left-0",
              panelClassName,
            )}
          >
            <div className="flex items-center justify-between border-b border-line px-4 py-3 md:hidden">
              <p className="font-display text-base font-semibold text-ocean-900">{sheetTitle}</p>
              <button
                type="button"
                onClick={close}
                className="-mr-2 inline-flex size-11 items-center justify-center rounded-full text-ink hover:bg-sand-100"
                aria-label="Close"
              >
                <X className="size-5" aria-hidden />
              </button>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain pb-[env(safe-area-inset-bottom)] md:overflow-visible md:pb-0">
              {children}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
