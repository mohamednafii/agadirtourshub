"use client";

import { Loader2 } from "lucide-react";
import type { ReactNode } from "react";
import { useI18n } from "@/components/i18n/I18nProvider";
import { cn } from "@/lib/cn";

export function SearchButton({ pending, className, children }: { pending: boolean; className?: string; children: ReactNode }) {
  return (
    <button
      type="submit"
      disabled={pending}
      aria-busy={pending || undefined}
      className={cn(
        "inline-flex h-14 w-full items-center justify-center gap-2 whitespace-nowrap bg-brand px-8 text-[17px] font-semibold text-white transition-colors duration-200 hover:bg-brand-dark disabled:cursor-wait disabled:opacity-80 max-lg:mt-4 lg:h-20 lg:w-auto lg:px-10",
        className,
      )}
    >
      {pending && <Loader2 className="size-5 animate-spin" aria-hidden />}
      {children}
    </button>
  );
}

/** Screen-reader announcement of validation problems after a submit attempt. */
export function ValidationSummary({ count }: { count: number }) {
  const i18n = useI18n();
  return (
    <p role="status" aria-live="polite" className="sr-only">
      {count > 0 ? i18n.count(i18n.t.search.toCheck, count) : ""}
    </p>
  );
}
