"use client";

import { X } from "lucide-react";
import { useCallback, useEffect, useLayoutEffect, useRef, type FocusEvent, type ReactNode } from "react";
import { useI18n } from "@/components/i18n/I18nProvider";
import { useBodyScrollLock } from "@/hooks/useBodyScrollLock";
import { useDismiss } from "@/hooks/useDismiss";
import { cn } from "@/lib/cn";

const MOBILE_QUERY = "(max-width: 767.98px)";

interface FieldShellProps {
  id: string;
  label: string;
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
  const { t } = useI18n();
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

  // Desktop: open upwards when the panel would run off the bottom of the screen.
  useLayoutEffect(() => {
    const panel = panelRef.current;
    const field = wrapperRef.current?.getBoundingClientRect();
    if (!open || !panel || !field) return;
    const below = window.innerHeight - field.bottom;
    panel.dataset.side = below < panel.offsetHeight + 16 && field.top > below ? "top" : "bottom";
  }, [open]);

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
          "relative flex h-[68px] w-full flex-col justify-center border-b px-0 text-start transition-colors duration-200 lg:h-20 lg:border-b-0 lg:border-s lg:px-6",
          error ? "border-danger" : "border-line lg:hover:bg-sand-100",
          open && "lg:bg-sand-100",
        )}
      >
        <span className={cn("block text-[13px] leading-4", error ? "text-danger" : "text-ink-muted")}>{label}</span>
        <span className="mt-1 block w-full truncate text-[17px] font-medium leading-6 text-ink">
          {value || <span className="text-ink-subtle">{placeholder}</span>}
        </span>
      </button>

      {error && (
        <p id={errorId} className="mt-1.5 text-[13px] font-medium leading-4 text-danger lg:absolute lg:start-0 lg:top-full lg:bg-danger lg:px-6 lg:py-2 lg:text-white">
          {error}
        </p>
      )}

      {open && (
        <>
          {/* Mobile backdrop */}
          <div
            aria-hidden
            onClick={close}
            className="fixed inset-0 z-50 animate-fade-in bg-black/45 md:hidden"
          />
          <div
            ref={panelRef}
            id={panelId}
            role="dialog"
            aria-label={sheetTitle}
            className={cn(
              "fixed inset-x-0 bottom-0 z-50 flex flex-col bg-white shadow-pop",
              sheet === "full" ? "top-0 animate-sheet-in" : "max-h-[88dvh] animate-sheet-in ",
              "md:absolute md:inset-x-auto md:bottom-auto md:top-full md:max-h-none md:animate-pop-in md:data-[side=top]:bottom-full md:data-[side=top]:top-auto",
              align === "end" ? "md:end-0" : "md:start-0",
              panelClassName,
            )}
          >
            <div className="flex items-center justify-between border-b border-line px-4 py-3 md:hidden">
              <p className="text-[17px] font-medium">{sheetTitle}</p>
              <button
                type="button"
                onClick={close}
                className="-me-2 inline-flex size-11 items-center justify-center text-ink"
                aria-label={t.fields.close}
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
