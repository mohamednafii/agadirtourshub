import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

interface SectionHeaderProps {
  id: string;
  title: ReactNode;
  description?: ReactNode;
  eyebrow?: string;
  action?: ReactNode;
  tone?: "default" | "inverse";
  className?: string;
}

/** Section title block. `id` labels the parent <section> via aria-labelledby. */
export function SectionHeader({ id, title, description, eyebrow, action, tone = "default", className }: SectionHeaderProps) {
  const inverse = tone === "inverse";
  return (
    <div className={cn("mb-8 flex flex-col gap-4 md:mb-10 md:flex-row md:items-end md:justify-between md:gap-10", className)}>
      <div className="max-w-2xl">
        {eyebrow && (
          <p className={cn("mb-3 text-[13px] font-semibold uppercase tracking-[0.12em]", inverse ? "text-sun-400" : "text-sun-700")}>
            {eyebrow}
          </p>
        )}
        <h2 id={id} className={cn("text-h2 font-bold", inverse && "text-white")}>
          {title}
        </h2>
        {description && (
          <p className={cn("mt-3 text-base leading-relaxed md:text-[17px]", inverse ? "text-ocean-100/80" : "text-ink-muted")}>
            {description}
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
