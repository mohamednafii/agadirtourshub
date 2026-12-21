"use client";

import {
  Building2,
  Compass,
  MapPin,
  Mountain,
  Plane,
  Search,
  Sparkles,
  Umbrella,
  type LucideIcon,
} from "lucide-react";
import { useId, useMemo, useState, type ComponentType, type KeyboardEvent } from "react";
import { filterGroups, findOption, type OptionKind, type SearchOptionGroup } from "@/lib/booking/search-options";
import { cn } from "@/lib/cn";
import { FieldShell } from "./FieldShell";

const KIND_ICON: Record<OptionKind, LucideIcon> = {
  airport: Plane,
  city: Building2,
  area: Umbrella,
  attraction: Mountain,
  destination: MapPin,
  excursion: Compass,
  activity: Sparkles,
};

interface LocationSelectorProps {
  id: string;
  label: string;
  placeholder: string;
  sheetTitle: string;
  icon: ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
  groups: SearchOptionGroup[];
  value: string | null;
  onChange: (id: string) => void;
  /** Option shown as unavailable (e.g. the pickup when choosing a destination). */
  disabledId?: string | null;
  disabledReason?: string;
  error?: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  className?: string;
  searchPlaceholder?: string;
}

export function LocationSelector({
  id,
  label,
  placeholder,
  sheetTitle,
  icon,
  groups,
  value,
  onChange,
  disabledId,
  disabledReason = "Already selected",
  error,
  open,
  onOpenChange,
  className,
  searchPlaceholder = "Type a city, area or airport",
}: LocationSelectorProps) {
  const selected = findOption(groups, value);

  return (
    <FieldShell
      id={id}
      label={label}
      icon={icon}
      value={selected?.label}
      placeholder={placeholder}
      error={error}
      open={open}
      onOpenChange={onOpenChange}
      sheetTitle={sheetTitle}
      sheet="full"
      className={className}
      panelClassName="md:w-[380px]"
    >
      <OptionList
        label={label}
        groups={groups}
        value={value}
        disabledId={disabledId}
        disabledReason={disabledReason}
        searchPlaceholder={searchPlaceholder}
        onSelect={(optionId) => {
          onChange(optionId);
          onOpenChange(false);
        }}
      />
    </FieldShell>
  );
}

function OptionList({
  label,
  groups,
  value,
  disabledId,
  disabledReason,
  searchPlaceholder,
  onSelect,
}: {
  label: string;
  groups: SearchOptionGroup[];
  value: string | null;
  disabledId?: string | null;
  disabledReason: string;
  searchPlaceholder: string;
  onSelect: (id: string) => void;
}) {
  const uid = useId();
  const listId = `${uid}-list`;
  const [query, setQuery] = useState("");
  const filtered = useMemo(() => filterGroups(groups, query), [groups, query]);
  const flat = useMemo(() => filtered.flatMap((g) => g.options).filter((o) => o.id !== disabledId), [filtered, disabledId]);
  const [active, setActive] = useState<string | null>(null);

  // Active option resolves to the current value, then the first match.
  const activeId = active && flat.some((o) => o.id === active) ? active : (flat.find((o) => o.id === value)?.id ?? flat[0]?.id ?? null);
  const optionDomId = (optionId: string) => `${uid}-opt-${optionId.replace(/[^a-z0-9-]/gi, "_")}`;

  const move = (delta: number) => {
    if (!flat.length) return;
    const idx = flat.findIndex((o) => o.id === activeId);
    const next = flat[(idx + delta + flat.length) % flat.length];
    setActive(next.id);
    document.getElementById(optionDomId(next.id))?.scrollIntoView({ block: "nearest" });
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      move(1);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      move(-1);
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (activeId) onSelect(activeId);
    } else if (e.key === "Home" && e.ctrlKey) {
      e.preventDefault();
      if (flat[0]) setActive(flat[0].id);
    }
  };

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-line p-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-muted" aria-hidden />
          <input
            data-autofocus
            type="text"
            role="combobox"
            aria-label={`Search ${label.toLowerCase()}`}
            aria-expanded="true"
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={activeId ? optionDomId(activeId) : undefined}
            autoComplete="off"
            spellCheck={false}
            placeholder={searchPlaceholder}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(null);
            }}
            onKeyDown={onKeyDown}
            className="h-12 w-full rounded-md border border-line-strong bg-sand-50 pl-9 pr-3 text-base text-ink placeholder:text-ink-muted focus:border-ocean-600 focus:bg-white focus:outline-none focus:ring-1 focus:ring-ocean-600 md:h-11 md:text-[15px]"
          />
        </div>
      </div>

      <div id={listId} role="listbox" aria-label={label} className="min-h-0 flex-1 overflow-y-auto overscroll-contain py-1.5 md:max-h-[360px]">
        {filtered.length === 0 && (
          <p className="px-4 py-8 text-center text-sm text-ink-muted">
            No matches for “{query}”. Try another spelling, or contact us for routes not listed.
          </p>
        )}
        {filtered.map((group) => (
          <div key={group.id} role="group" aria-labelledby={`${uid}-g-${group.id}`} className="py-1">
            <p id={`${uid}-g-${group.id}`} className="px-4 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-muted">
              {group.label}
            </p>
            {group.options.map((o) => {
              const Icon = KIND_ICON[o.kind];
              const isDisabled = o.id === disabledId;
              const isSelected = o.id === value;
              const isActive = o.id === activeId;
              return (
                <div
                  key={o.id}
                  id={optionDomId(o.id)}
                  role="option"
                  aria-selected={isSelected}
                  aria-disabled={isDisabled || undefined}
                  onPointerMove={() => !isDisabled && setActive(o.id)}
                  onPointerDown={(e) => e.preventDefault() /* keep input focus */}
                  onClick={() => !isDisabled && onSelect(o.id)}
                  className={cn(
                    "mx-1.5 flex min-h-12 items-center gap-3 rounded-md px-2.5 py-2",
                    isDisabled ? "cursor-not-allowed opacity-45" : "cursor-pointer",
                    isActive && !isDisabled && "bg-ocean-50",
                  )}
                >
                  <span
                    className={cn(
                      "flex size-9 shrink-0 items-center justify-center rounded-md",
                      isSelected ? "bg-ocean-700 text-white" : "bg-sand-100 text-ocean-700",
                    )}
                  >
                    <Icon className="size-[18px]" aria-hidden />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[15px] font-medium text-ink">{o.label}</span>
                    {(o.detail || isDisabled) && (
                      <span className="block truncate text-[13px] text-ink-muted">{isDisabled ? disabledReason : o.detail}</span>
                    )}
                  </span>
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
