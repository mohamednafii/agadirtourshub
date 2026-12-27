"use client";

import { Search } from "lucide-react";
import Image from "next/image";
import { useId, useMemo, useState, type KeyboardEvent } from "react";
import { useI18n } from "@/components/i18n/I18nProvider";
import { filterGroups, findOption, type SearchOptionGroup } from "@/lib/booking/search-options";
import { cn } from "@/lib/cn";
import { FieldShell } from "./FieldShell";

interface LocationSelectorProps {
  id: string;
  label: string;
  placeholder: string;
  sheetTitle: string;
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
  searchPlaceholder: string;
}

export function LocationSelector({
  id,
  label,
  placeholder,
  sheetTitle,
  groups,
  value,
  onChange,
  disabledId,
  disabledReason,
  error,
  open,
  onOpenChange,
  className,
  searchPlaceholder,
}: LocationSelectorProps) {
  const selected = findOption(groups, value);

  return (
    <FieldShell
      id={id}
      label={label}
      value={selected?.label}
      placeholder={placeholder}
      error={error}
      open={open}
      onOpenChange={onOpenChange}
      sheetTitle={sheetTitle}
      sheet="full"
      className={className}
      panelClassName="md:w-[400px]"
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
  disabledReason?: string;
  searchPlaceholder: string;
  onSelect: (id: string) => void;
}) {
  const { t, fill } = useI18n();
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
      <div className="border-b border-line">
        <div className="relative">
          <Search className="pointer-events-none absolute start-5 top-1/2 size-[18px] -translate-y-1/2 text-ink-muted" aria-hidden />
          <input
            data-autofocus
            type="text"
            role="combobox"
            aria-label={fill(t.search.searchIn, { label })}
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
            className="h-16 w-full bg-white ps-12 pe-5 text-[17px] text-ink placeholder:text-ink-subtle focus:outline-none"
          />
        </div>
      </div>

      <div id={listId} role="listbox" aria-label={label} className="min-h-0 flex-1 overflow-y-auto overscroll-contain py-2 [scrollbar-color:var(--color-line-strong)_transparent] [scrollbar-width:thin] md:max-h-[400px]">
        {filtered.length === 0 && (
          <p className="px-4 py-8 text-center text-sm text-ink-muted">
            {fill(t.search.noMatch, { query })}
          </p>
        )}
        {filtered.map((group) => (
          <div key={group.id} role="group" aria-labelledby={`${uid}-g-${group.id}`} className="py-1">
            <p id={`${uid}-g-${group.id}`} className="px-5 pb-1.5 pt-3 text-[13px] text-ink-muted">
              {group.label}
            </p>
            {group.options.map((o) => {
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
                    "flex min-h-12 items-center gap-4 px-5 py-2",
                    isDisabled ? "cursor-not-allowed opacity-45" : "cursor-pointer",
                    isActive && !isDisabled && "bg-sand-100",
                  )}
                >
                  {o.image && (
                    <span className="relative size-14 shrink-0 overflow-hidden bg-sand-200">
                      <Image src={o.image.src} alt="" fill sizes="112px" className="object-cover" style={{ objectPosition: o.image.focus }} />
                    </span>
                  )}
                  <span className={cn("line-clamp-2 min-w-0 flex-1 text-[17px] leading-snug text-ink", isSelected ? "font-semibold" : "font-medium")}>{o.label}</span>
                  {(o.detail || isDisabled) && (
                    <span className="max-w-[45%] shrink-0 truncate text-sm text-ink-muted">{isDisabled ? disabledReason : o.detail}</span>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
