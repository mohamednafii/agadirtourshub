"use client";

import { Download, Plus, RefreshCw, Search } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";
import { adminFetch, type Booking, type BookingStatus, type Page } from "./api";
import { BookingDrawer, NewBookingDrawer } from "./BookingDrawer";
import { Badge, BOOKING_STATUS, Button, Card, Empty, ErrorNote, formatDate, formatDateTime, formatMoney, formatTime, Input, PageHeader, Pagination, Select, Spinner, Toast } from "./ui";

const STATUS_TABS: { value: BookingStatus | ""; label: string }[] = [
  { value: "", label: "Toutes" },
  { value: "pending", label: "En attente" },
  { value: "confirmed", label: "Confirmées" },
  { value: "completed", label: "Terminées" },
  { value: "rejected", label: "Refusées" },
  { value: "cancelled", label: "Annulées" },
];

const SERVICE_LABEL = { excursion: "Excursion", activity: "Activité", transfer: "Transfert" } as const;
const FILTER_KEYS = ["status", "service_type", "q", "date_from", "date_to", "sort", "page"] as const;

export function BookingsView() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [result, setResult] = useState<{ key: string; page: Page<Booking> } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [nonce, setNonce] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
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
      (e: Error) => live && setError(e.message),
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

  return (
    <>
      <PageHeader
        title="Réservations"
        description="Demandes envoyées depuis le site et réservations ajoutées à la main."
        actions={
          <>
            <Button onClick={load} aria-label="Actualiser">
              <RefreshCw className={cn("size-4", loading && "animate-spin")} aria-hidden />
            </Button>
            <a
              href={`/api/admin/bookings/export.csv?${new URLSearchParams([...filterQuery].filter(([k]) => k !== "page" && k !== "sort")).toString()}`}
              className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-line-strong bg-white px-4 text-sm font-semibold hover:bg-sand-100"
            >
              <Download className="size-4" aria-hidden /> Export Excel
            </a>
            <Button variant="primary" onClick={() => setCreating(true)}>
              <Plus className="size-4" aria-hidden /> Nouvelle réservation
            </Button>
          </>
        }
      />

      <div className="mb-4 flex gap-1 overflow-x-auto rounded-xl border border-line bg-white p-1 scrollbar-none">
        {STATUS_TABS.map((t) => (
          <button
            key={t.value}
            onClick={() => setParams({ status: t.value || null })}
            className={cn(
              "h-9 shrink-0 rounded-lg px-3.5 text-sm font-semibold transition-colors",
              status === t.value ? "bg-ocean-700 text-white" : "text-ink-muted hover:bg-sand-100 hover:text-ink",
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="mb-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-[1fr_160px_150px_150px_170px]">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setParams({ q: q.trim() || null });
          }}
          className="relative"
        >
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-subtle" aria-hidden />
          <Input value={q} onChange={(e) => setQ(e.target.value)} onBlur={() => setParams({ q: q.trim() || null })} placeholder="Nom, email, téléphone, référence…" className="pl-9" aria-label="Rechercher" />
        </form>
        <Select value={params.get("service_type") ?? ""} onChange={(e) => setParams({ service_type: e.target.value || null })} aria-label="Type">
          <option value="">Tous les types</option>
          <option value="excursion">Excursions</option>
          <option value="activity">Activités</option>
          <option value="transfer">Transferts</option>
        </Select>
        <Input type="date" value={params.get("date_from") ?? ""} onChange={(e) => setParams({ date_from: e.target.value || null })} aria-label="Du" title="Date de sortie : du" />
        <Input type="date" value={params.get("date_to") ?? ""} onChange={(e) => setParams({ date_to: e.target.value || null })} aria-label="Au" title="Date de sortie : au" />
        <Select value={params.get("sort") ?? "created"} onChange={(e) => setParams({ sort: e.target.value === "created" ? null : e.target.value })} aria-label="Trier">
          <option value="created">Plus récentes d’abord</option>
          <option value="service_date">Par date de sortie</option>
        </Select>
      </div>

      {error && <ErrorNote>{error}</ErrorNote>}
      <Card>
        {!data ? (
          <Spinner />
        ) : data.items.length === 0 ? (
          <Empty>Aucune réservation ne correspond à ces filtres.</Empty>
        ) : (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-line text-xs uppercase tracking-wide text-ink-muted">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Référence</th>
                    <th className="px-3 py-3 font-semibold">Service</th>
                    <th className="px-3 py-3 font-semibold">Date</th>
                    <th className="px-3 py-3 font-semibold">Client</th>
                    <th className="px-3 py-3 font-semibold">Pers.</th>
                    <th className="px-3 py-3 font-semibold">Prix</th>
                    <th className="px-5 py-3 font-semibold">Statut</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {data.items.map((b) => (
                    <tr key={b.id} onClick={() => setParams({ id: String(b.id) }, false)} className="cursor-pointer hover:bg-sand-50">
                      <td className="px-5 py-3">
                        <button className="font-mono text-[13px] font-semibold text-ocean-700 hover:underline" onClick={(e) => { e.stopPropagation(); setParams({ id: String(b.id) }, false); }}>
                          {b.reference}
                        </button>
                        <p className="text-xs text-ink-muted">reçue {formatDateTime(b.created_at)}</p>
                      </td>
                      <td className="max-w-[260px] px-3 py-3">
                        <p className="truncate font-medium">{b.service_title}</p>
                        <p className="text-xs text-ink-muted">{SERVICE_LABEL[b.service_type]}</p>
                      </td>
                      <td className="whitespace-nowrap px-3 py-3">
                        {formatDate(b.service_date)}
                        {b.service_time && <span className="text-ink-muted"> · {formatTime(b.service_time)}</span>}
                      </td>
                      <td className="max-w-[200px] px-3 py-3">
                        <p className="truncate font-medium">{b.customer_name}</p>
                        <p className="truncate text-xs text-ink-muted">{b.customer_phone}</p>
                      </td>
                      <td className="px-3 py-3">{b.adults + b.children}</td>
                      <td className="whitespace-nowrap px-3 py-3">{formatMoney(b.quoted_amount, b.currency)}</td>
                      <td className="px-5 py-3">
                        <Badge className={BOOKING_STATUS[b.status].cls}>{BOOKING_STATUS[b.status].label}</Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <ul className="divide-y divide-line md:hidden">
              {data.items.map((b) => (
                <li key={b.id}>
                  <button onClick={() => setParams({ id: String(b.id) }, false)} className="flex w-full items-start gap-3 px-4 py-3 text-left hover:bg-sand-50">
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium">{b.service_title}</p>
                      <p className="text-sm text-ink-muted">
                        {formatDate(b.service_date)} · {b.customer_name} · {b.adults + b.children} pers.
                      </p>
                      <p className="font-mono text-xs text-ink-subtle">{b.reference}</p>
                    </div>
                    <Badge className={BOOKING_STATUS[b.status].cls}>{BOOKING_STATUS[b.status].label}</Badge>
                  </button>
                </li>
              ))}
            </ul>
            <Pagination page={data.page} pageSize={data.page_size} total={data.total} onPage={(p) => setParams({ page: p > 1 ? String(p) : null }, false)} />
          </>
        )}
      </Card>

      <BookingDrawer key={openId ?? "closed"} bookingId={openId ? Number(openId) : null} onClose={() => setParams({ id: null }, false)} onSaved={onSaved} onDeleted={() => { setToast("Réservation supprimée"); setParams({ id: null }, false); load(); }} />
      <NewBookingDrawer open={creating} onClose={() => setCreating(false)} onCreated={(b) => { setCreating(false); setToast(`Réservation ${b.reference} ajoutée`); load(); }} />
      <Toast message={toast} onDone={() => setToast(null)} />
    </>
  );
}
