"use client";

import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { useDismiss } from "@/hooks/useDismiss";
import { cn } from "@/lib/cn";

interface HeaderPopoverProps {
  trigger: ReactNode;
  /** Accessible name when the trigger has no visible text. */
  triggerLabel?: string;
  /** "page": against the page margin instead of the trigger, for a panel too wide to hang from it. */
  align?: "start" | "end" | "center" | "page";
  panelClassName?: string;
  triggerClassName?: string;
  /** Open below (header) or above (footer) the trigger. */
  side?: "bottom" | "top";
  tone?: "default" | "inverse";
  children: (close: () => void) => ReactNode;
}

/** Disclosure-style dropdown used in the header (click to open, Esc/outside to close). */
export function HeaderPopover({
  trigger,
  triggerLabel,
  align = "start",
  panelClassName,
  triggerClassName,
  side = "bottom",
  tone = "default",
  children,
}: HeaderPopoverProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();
  const close = useCallback(() => setOpen(false), []);
  const closeAndFocus = useCallback(() => {
    setOpen(false);
    btnRef.current?.focus();
  }, []);

  useDismiss(ref, open, closeAndFocus);

  useEffect(() => {
    if (open) ref.current?.querySelector<HTMLElement>(`[data-panel] a, [data-panel] button, [data-panel] input`)?.focus();
  }, [open]);

  return (
    <div
      ref={ref}
      className={align === "page" ? undefined : "relative"}
      onBlur={(e) => {
        if (open && e.relatedTarget && !ref.current?.contains(e.relatedTarget as Node)) setOpen(false);
      }}
    >
      <button
        ref={btnRef}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={triggerLabel}
        onClick={() => setOpen((o) => !o)}
        className={cn(
          "inline-flex h-11 items-center whitespace-nowrap px-3.5 text-[15px] font-medium underline-offset-[6px] hover:underline",
          tone === "inverse" ? "text-white" : "text-ink group-data-over/hdr:text-white",
          open && "underline",
          triggerClassName,
        )}
      >
        {trigger}
      </button>
      <div
        id={panelId}
        data-panel
        hidden={!open}
        className={cn(
          "absolute z-50 animate-pop-in bg-white text-ink shadow-pop",
          align === "page" ? "top-[calc(100%-8px)]" : side === "top" ? "bottom-[calc(100%+10px)]" : "top-[calc(100%+10px)]",
          align === "page" ? "end-8 xl:end-12" : align === "end" ? "end-0" : align === "center" ? "left-1/2 -translate-x-1/2" : "start-0",
          panelClassName,
        )}
      >
        {open && children(close)}
      </div>
    </div>
  );
}
