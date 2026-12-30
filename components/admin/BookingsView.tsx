"use client";

import { Download, Plus, RefreshCw, Search, SlidersHorizontal } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";
import { fill } from "@/lib/i18n";
import { adminFetch, type Booking, type Page } from "./api";
import { BookingDrawer, NewBookingDrawer } from "./BookingDrawer";
import { useAdminI18n } from "./i18n";
import { Button, buttonClass, Card, Empty, ErrorNote, formatTime, Input, PageHeader, Pagination, Select, Spinner, StatusBadge, Toast } from "./ui";

const STATUS_TABS = ["all", "pending", "confirmed", "completed", "rejected", "cancelled"] as const;
const FILTER_KEYS = ["status", "service_type", "q", "date_from", "date_to", "sort", "page"] as const;

export function BookingsView() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const { lang, t, formatDate, formatDateTime, formatMoney } = useAdminI18n();
  const [result, setResult] = useState<{ key: string; page: Page<Booking> } | null>(null);
  const [error, setError] = useState<unknown>(null);
  const [nonce, setNonce] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [q, setQ] = useState(params.get("q") ?? "");

  const filterQuery = new URLSearchParams();
  for (const k of FILTER_KEYS) {
    const v = params.get(k);
    if (v) filterQuery.set(k, v);
  }
  const filterString = filterQuery.toString();
  const openId = params.get("id");

  const setParams = (patch: Record<string, string | null>, resetPage = true) => {
    const next = new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(patch)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    if (resetPage && !("page" in patch)) next.delete("page");
    router.replace(`${pathname}?${next.toString()}`, { scroll: false });
  };

  const requestKey = `${filterString}#${nonce}`;
  useEffect(() => {
    let live = true;
    adminFetch<Page<Booking>>(`/bookings?page_size=25&${filterString}`).then(
      (page) => {
        if (!live) return;
        setResult({ key: requestKey, page });
        setError(null);
      },
      (e: unknown) => live && setError(e),
    );
    return () => {
      live = false;
    };
  }, [filterString, requestKey]);

  const data = result?.page ?? null;
  const loading = result?.key !== requestKey && !error;
  const load = () => setNonce((n) => n + 1);

  const onSaved = (b: Booking, message: string) => {
    setToast(message);
    setResult((r) => (r ? { ...r, page: { ...r.page, items: r.page.items.map((x) => (x.id === b.id ? b : x)) } } : r));
  };

  const status = params.get("status") ?? "";
  // Phones show the search only; the other filters open on request.
  const activeFilters = ["service_type", "date_from", "date_to", "sort"].filter((k) => params.get(k)).length;
  const extraFilter = filtersOpen ? undefined : "max-sm:hidden";
  const exportQuery = new URLSearchParams([...filterQuery].filter(([k]) => k !== "page" && k !== "sort"));
  exportQuery.set("lang", lang);

  return (
    <>
      <PageHeader
        title={t.nav.bookings}
        description={t.bookings.description}
        actions={
          <>
            <Button onClick={load} aria-label={t.bookings.refresh} title={t.bookings.refresh} className="max-sm:order-2 max-sm:w-11 max-sm:px-0">
              <RefreshCw className={cn("size-4", loading && "animate-spin")} aria-hidden />
            </Button>
            <a
              href={`/api/admin/bookings/export.csv?${exportQuery}`}
              aria-label={t.bookings.export}
              title={t.bookings.export}
              className={cn(buttonClass(), "max-sm:order-3 max-sm:w-11 max-sm:px-0")}
            >
              <Download className="size-4" aria-hidden /> <span className="max-sm:hidden">{t.bookings.export}</span>
            </a>
            <Button variant="primary" onClick={() => setCreating(true)} className="max-sm:order-1 max-sm:flex-1">
              <Plus className="size-4" aria-hidden /> {t.bookings.new}
            </Button>
          </>
        }
      />

      <div className="mb-4 flex gap-1 overflow-x-auto rounded-xl border border-line bg-white p-1 scrollbar-none">
        {STATUS_TABS.map((tab) => (
          <button
            key={tab}
            onClick={() => setParams({ status: tab === "all" ? null : tab })}
            className={cn(
              "h-10 shrink-0 rounded-lg sm:h-9 px-3.5 text-sm font-semibold transition-colors",
              status === (tab === "all" ? "" : tab) ? "bg-ocean-700 text-white" : "text-ink-muted hover:bg-sand-100 hover:text-ink",
            )}
          >
            {t.bookings.tabs[tab]}
          </button>
        ))}
      </div>

      <div className="mb-4 grid grid-cols-2 gap-2 lg:grid-cols-[1fr_1fr_1fr_1.3fr] xl:grid-cols-[1fr_170px_150px_150px_190px]">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setParams({ q: q.trim() || null });
          }}
          className="relative col-span-2 max-sm:pr-[3.25rem] lg:col-span-4 xl:col-span-1"
        >
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-subtle" aria-hidden />
          <Input value={q} onChange={(e) => setQ(e.target.value)} onBlur={() => setParams({ q: q.trim() || null })} placeholder={t.bookings.searchHint} type="search" enterKeyHint="search" className="pl-9" aria-label={t.common.search} />
          <button
            type="button"
            onClick={() => setFiltersOpen((o) => !o)}
            aria-expanded={filtersOpen}
            aria-label={t.bookings.filters}
            className={cn("absolute inset-y-0 right-0 inline-flex w-11 items-center justify-center rounded-lg border sm:hidden", filtersOpen || activeFilters ? "border-ocean-700 bg-ocean-700 text-white" : "border-line-strong bg-white")}
          >
            <SlidersHorizontal className="size-[18px]" aria-hidden />
          </button>
        </form>
        <Select value={params.get("service_type") ?? ""} onChange={(e) => setParams({ service_type: e.target.value || null })} aria-label={t.bookings.type} className={cn("max-sm:order-1", extraFilter)}>
          <option value="">{t.bookings.allTypes}</option>
          <option value="excursion">{t.bookings.types.excursion}</option>
          <option value="activity">{t.bookings.types.activity}</option>
          <option value="transfer">{t.bookings.types.transfer}</option>
        </Select>
        {(["from", "to"] as const).map((side) => (
          <label key={side} className={cn("relative block max-sm:order-2", extraFilter)}>
            <span className="mb-1 block text-xs font-semibold text-ink-muted sm:sr-only">{t.bookings[side]}</span>
            <Input type="date" value={params.get(`date_${side}`) ?? ""} onChange={(e) => setParams({ [`date_${side}`]: e.target.value || null })} title={t.bookings[side]} />
          </label>
        ))}
        <Select value={params.get("sort") ?? "created"} onChange={(e) => setParams({ sort: e.target.value === "created" ? null : e.target.value })} aria-label={t.bookings.sort} className={cn("max-sm:order-1", extraFilter)}>
          <option value="created">{t.bookings.newest}</option>
          <option value="service_date">{t.bookings.byDate}</option>
        </Select>
      </div>

      {Boolean(error) && <ErrorNote error={error} />}
      <Card>
        {!data ? (
          <Spinner />
        ) : data.items.length === 0 ? (
          <Empty>{t.bookings.empty}</Empty>
        ) : (
          <>
            <div className="hidden overflow-x-auto xl:block">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-line text-xs uppercase tracking-wide text-ink-muted">
                  <tr>
                    <th className="px-5 py-3 font-semibold">{t.bookings.columns.reference}</th>
                    <th className="px-3 py-3 font-semibold">{t.bookings.columns.service}</th>
                    <th className="px-3 py-3 font-semibold">{t.bookings.columns.date}</th>
                    <th className="px-3 py-3 font-semibold">{t.bookings.columns.customer}</th>
                    <th className="px-3 py-3 font-semibold">{t.bookings.columns.people}</th>
                    <th className="px-3 py-3 font-semibold">{t.bookings.columns.price}</th>
                    <th className="px-5 py-3 font-semibold">{t.bookings.columns.status}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {data.items.map((b) => (
                    <tr key={b.id} onClick={() => setParams({ id: String(b.id) }, false)} className="cursor-pointer hover:bg-sand-50">
                      <td className="px-5 py-3">
                        <button className="font-mono text-[13px] font-semibold text-ocean-700 hover:underline" onClick={(e) => { e.stopPropagation(); setParams({ id: String(b.id) }, false); }}>
                          {b.reference}
                        </button>
                        <p className="text-xs text-ink-muted">{fill(t.bookings.received, { date: formatDateTime(b.created_at) })}</p>
                      </td>
                      <td className="max-w-[200px] px-3 py-3 min-[1400px]:max-w-[300px]">
                        <p className="truncate font-medium">{b.service_title}</p>
                        <p className="text-xs text-ink-muted">{t.service[b.service_type]}</p>
                      </td>
                      <td className="whitespace-nowrap px-3 py-3">
                        {formatDate(b.service_date)}
                        {b.service_time && <p className="text-xs text-ink-muted">{formatTime(b.service_time)}</p>}
                      </td>
                      <td className="max-w-[160px] px-3 py-3 min-[1400px]:max-w-[220px]">
                        <p className="truncate font-medium">{b.customer_name}</p>
                        <p className="truncate text-xs text-ink-muted">{b.customer_phone}</p>
                      </td>
                      <td className="px-3 py-3">{b.adults + b.children}</td>
                      <td className="whitespace-nowrap px-3 py-3">{formatMoney(b.quoted_amount, b.currency)}</td>
                      <td className="px-5 py-3">
                        <StatusBadge kind="booking" status={b.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <ul className="divide-y divide-line xl:hidden">
              {data.items.map((b) => (
                <li key={b.id}>
                  <button onClick={() => setParams({ id: String(b.id) }, false)} className="flex w-full items-start gap-3 px-4 py-3.5 text-left hover:bg-sand-50 active:bg-sand-100">
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-2 font-semibold">{b.service_title}</p>
                      <p className="mt-0.5 text-sm">
                        {formatDate(b.service_date)}
                        {b.service_time && <> · {formatTime(b.service_time)}</>}
                        {b.quoted_amount !== null && <span className="whitespace-nowrap"> · {formatMoney(b.quoted_amount, b.currency)}</span>}
                      </p>
                      <p className="truncate text-sm text-ink-muted">
                        {b.customer_name} · {fill(t.common.people, { n: b.adults + b.children })}
                        <span className="max-sm:hidden"> · {b.reference}</span>
                      </p>
                    </div>
                    <StatusBadge kind="booking" status={b.status} />
                  </button>
                </li>
              ))}
            </ul>
            <Pagination page={data.page} pageSize={data.page_size} total={data.total} onPage={(p) => setParams({ page: p > 1 ? String(p) : null }, false)} />
          </>
        )}
      </Card>

      <BookingDrawer key={openId ?? "closed"} bookingId={openId ? Number(openId) : null} onClose={() => setParams({ id: null }, false)} onSaved={onSaved} onDeleted={() => { setToast(t.bookings.deleted); setParams({ id: null }, false); load(); }} />
      <NewBookingDrawer open={creating} onClose={() => setCreating(false)} onCreated={(b) => { setCreating(false); setToast(fill(t.bookings.added, { reference: b.reference })); load(); }} />
      <Toast message={toast} onDone={() => setToast(null)} />
    </>
  );
}
