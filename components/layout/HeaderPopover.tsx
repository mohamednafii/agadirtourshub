"use client";

import { ChevronDown } from "lucide-react";
import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { useDismiss } from "@/hooks/useDismiss";
import { cn } from "@/lib/cn";

interface HeaderPopoverProps {
  trigger: ReactNode;
  /** Accessible name when the trigger has no visible text. */
  triggerLabel?: string;
  chevron?: boolean;
  align?: "start" | "end" | "center";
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
  chevron = true,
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
      className="relative"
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
          "inline-flex h-10 items-center gap-1.5 whitespace-nowrap rounded-md px-3 text-[15px] font-medium transition-colors",
          tone === "inverse"
            ? cn("border border-white/25 text-white hover:bg-white/10", open && "bg-white/10")
            : cn(
                "text-ink hover:bg-sand-100 group-data-over/hdr:text-white group-data-over/hdr:hover:bg-white/10",
                open && "bg-sand-100 group-data-over/hdr:bg-white/15",
              ),
          triggerClassName,
        )}
      >
        {trigger}
        {chevron && <ChevronDown className={cn("size-4 text-ink-muted transition-transform group-data-over/hdr:text-white/80", open && "rotate-180")} aria-hidden />}
      </button>
      <div
        id={panelId}
        data-panel
        hidden={!open}
        className={cn(
          "absolute z-50 animate-pop-in rounded-lg border border-line bg-white text-ink shadow-pop",
          side === "top" ? "bottom-[calc(100%+10px)]" : "top-[calc(100%+10px)]",
          align === "end" ? "right-0" : align === "center" ? "left-1/2 -translate-x-1/2" : "left-0",
          panelClassName,
        )}
      >
        {open && children(close)}
      </div>
    </div>
  );
}
