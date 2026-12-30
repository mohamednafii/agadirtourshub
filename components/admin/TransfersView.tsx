"use client";

import { ChevronDown, Plus, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { locations } from "@/data/locations";
import { cn } from "@/lib/cn";
import { fill } from "@/lib/i18n";
import { adminFetch, type TransferRoute } from "./api";
import { slugify } from "./ExperienceEditor";
import { useAdminI18n } from "./i18n";
import { Button, Card, Checkbox, Empty, ErrorNote, Field, Input, PageHeader, Select, Spinner, StatusBadge, Toast } from "./ui";

type Draft = Omit<TransferRoute, "id" | "updated_at">;

function draftOf(t: TransferRoute): Draft {
  const d: Partial<TransferRoute> = { ...t };
  delete d.id;
  delete d.updated_at;
  return d as Draft;
}

function blankRoute(): Draft {
  return {
    code: "",
    slug: "",
    kind: "airport",
    status: "published",
    from_location_code: "aga-airport",
    to_location_code: "agadir-bay",
    from_label: "Agadir Airport",
    to_label: "",
    distance_km: null,
    duration_minutes: null,
    price_amount: null,
    price_currency: "MAD",
    price_basis: "per_vehicle",
    price_qualifier: "from",
    price_confirmed: false,
    sort_order: 100,
  };
}

function RouteForm({ initial, onSave, onDelete, saving, className }: { initial: Draft; onSave: (d: Draft) => void; onDelete?: () => void; saving: boolean; className?: string }) {
  const { t } = useAdminI18n();
  const [d, setD] = useState(initial);
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setD((x) => ({ ...x, [k]: v }));
  const dirty = JSON.stringify(d) !== JSON.stringify(initial);
  const isNew = !onDelete;

  const setLocation = (side: "from" | "to", id: string) => {
    const loc = locations.find((l) => l.id === id);
    setD((x) => {
      const next = { ...x, [`${side}_location_code`]: id } as Draft;
      if (loc && (!x[`${side}_label`] || isNew)) next[`${side}_label`] = loc.name;
      if (isNew) {
        const code = slugify(`${next.from_location_code}-${next.to_location_code}`).slice(0, 64);
        next.code = code;
        next.slug = slugify(`${next.from_label}-to-${next.to_label}`);
      }
      return next;
    });
  };

  return (
    <div className={cn("grid grid-cols-2 gap-3 p-4 sm:p-5 lg:grid-cols-3 xl:grid-cols-6", className)}>
      <Field group label={t.transfers.departure} className="col-span-2 lg:col-span-3">
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <Select aria-label={t.transfers.departure} value={d.from_location_code} onChange={(e) => setLocation("from", e.target.value)}>
            {locations.map((l) => (
              <option key={l.id} value={l.id}>
                {l.name}
              </option>
            ))}
          </Select>
          <Input value={d.from_label} onChange={(e) => set("from_label", e.target.value)} placeholder={t.transfers.label} aria-label={t.transfers.label} />
        </div>
      </Field>
      <Field group label={t.transfers.arrival} className="col-span-2 lg:col-span-3">
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <Select aria-label={t.transfers.arrival} value={d.to_location_code} onChange={(e) => setLocation("to", e.target.value)}>
            {locations.map((l) => (
              <option key={l.id} value={l.id}>
                {l.name}
              </option>
            ))}
          </Select>
          <Input value={d.to_label} onChange={(e) => set("to_label", e.target.value)} placeholder={t.transfers.label} aria-label={t.transfers.label} />
        </div>
      </Field>
      <Field label={t.transfers.price}>
        <Input type="number" min={0} step="any" value={d.price_amount ?? ""} onChange={(e) => set("price_amount", e.target.value === "" ? null : Number(e.target.value))} />
      </Field>
      <Field label={t.transfers.basis}>
        <Select value={d.price_basis} onChange={(e) => set("price_basis", e.target.value as Draft["price_basis"])}>
          <option value="per_vehicle">{t.basis.per_vehicle}</option>
          <option value="per_person">{t.basis.per_person}</option>
          <option value="per_group">{t.basis.per_group}</option>
        </Select>
      </Field>
      <Field label={t.transfers.type}>
        <Select value={d.kind} onChange={(e) => set("kind", e.target.value as Draft["kind"])}>
          <option value="airport">{t.transfers.kinds.airport}</option>
          <option value="intercity">{t.transfers.kinds.intercity}</option>
        </Select>
      </Field>
      <Field label={t.transfers.distance}>
        <Input type="number" min={0} value={d.distance_km ?? ""} onChange={(e) => set("distance_km", e.target.value === "" ? null : Number(e.target.value))} />
      </Field>
      <Field label={t.transfers.duration}>
        <Input type="number" min={0} value={d.duration_minutes ?? ""} onChange={(e) => set("duration_minutes", e.target.value === "" ? null : Number(e.target.value))} />
      </Field>
      <Field label={t.transfers.order}>
        <Input type="number" value={d.sort_order} onChange={(e) => set("sort_order", Number(e.target.value))} />
      </Field>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 col-span-2 lg:col-span-3 xl:col-span-6">
        <Checkbox label={t.common.priceConfirmed} checked={d.price_confirmed} onChange={(v) => set("price_confirmed", v)} />
        <Checkbox label={t.transfers.shown} checked={d.status === "published"} onChange={(v) => set("status", v ? "published" : "draft")} />
        <span className="flex-1 max-sm:hidden" />
        {onDelete && (
          <Button variant="ghost" size="sm" onClick={onDelete} className="max-sm:px-0">
            <Trash2 className="size-4" aria-hidden /> {t.common.delete}
          </Button>
        )}
        <Button variant="primary" size="sm" disabled={!dirty && !isNew} loading={saving} onClick={() => onSave(d)} className="max-sm:flex-1">
          {isNew ? t.transfers.add : t.common.save}
        </Button>
      </div>
    </div>
  );
}

export function TransfersView() {
  const { t, formatMoney } = useAdminI18n();
  const [routes, setRoutes] = useState<TransferRoute[] | null>(null);
  // Phones show a short line per route; pressing it opens the form. Wide screens show every form.
  const [openId, setOpenId] = useState<number | null>(null);
  const [error, setError] = useState<unknown>(null);
  const [busy, setBusy] = useState<number | "new" | null>(null);
  const [adding, setAdding] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    adminFetch<TransferRoute[]>("/transfers").then(setRoutes, setError);
  }, []);

  const save = async (id: number | "new", d: Draft) => {
    setBusy(id);
    setError(null);
    try {
      if (id === "new") {
        const route = await adminFetch<TransferRoute>("/transfers", { method: "POST", json: d });
        setRoutes((r) => [...(r ?? []), route]);
        setAdding(false);
        setToast(t.transfers.added);
      } else {
        const route = await adminFetch<TransferRoute>(`/transfers/${id}`, { method: "PUT", json: d });
        setRoutes((r) => r?.map((x) => (x.id === id ? route : x)) ?? null);
        setToast(t.transfers.saved);
      }
    } catch (e) {
      setError(e);
    } finally {
      setBusy(null);
    }
  };

  const remove = async (route: TransferRoute) => {
    if (!window.confirm(fill(t.transfers.confirmDelete, { from: route.from_label, to: route.to_label }))) return;
    try {
      await adminFetch(`/transfers/${route.id}`, { method: "DELETE" });
      setRoutes((r) => r?.filter((x) => x.id !== route.id) ?? null);
      setToast(t.transfers.deleted);
    } catch (e) {
      setError(e);
    }
  };

  if (!routes) return error ? <ErrorNote error={error} /> : <Spinner />;

  return (
    <>
      <PageHeader
        title={t.nav.transfers}
        description={t.transfers.description}
        actions={
          !adding && (
            <Button variant="primary" onClick={() => setAdding(true)} className="max-sm:flex-1">
              <Plus className="size-4" aria-hidden /> {t.transfers.new}
            </Button>
          )
        }
      />
      {Boolean(error) && (
        <div className="mb-4">
          <ErrorNote error={error} />
        </div>
      )}
      <div className="space-y-3 sm:space-y-4">
        {adding && (
          <Card title={t.transfers.new} action={<Button size="sm" variant="ghost" onClick={() => setAdding(false)}>{t.common.cancel}</Button>}>
            <RouteForm initial={blankRoute()} saving={busy === "new"} onSave={(d) => save("new", d)} />
          </Card>
        )}
        {routes.length === 0 && !adding && (
          <Card>
            <Empty>{t.transfers.none}</Empty>
          </Card>
        )}
        {routes.map((route) => {
          const open = openId === route.id;
          return (
            <section key={route.id} className="rounded-xl border border-line bg-white shadow-xs">
              <header className="relative flex items-center justify-between gap-3 px-4 py-3.5 sm:border-b sm:border-line sm:px-5">
                <h2 className="min-w-0 text-[15px] font-bold">
                  {route.from_label} → {route.to_label}
                  <span className="block text-sm font-normal text-ink-muted sm:hidden">
                    {route.price_amount === null ? t.common.onRequest : `${formatMoney(route.price_amount, route.price_currency)} ${t.basis[route.price_basis]}`}
                  </span>
                </h2>
                <span className="flex shrink-0 items-center gap-2">
                  <StatusBadge kind="publish" status={route.status} />
                  <ChevronDown className={cn("size-5 text-ink-muted transition-transform sm:hidden", open && "rotate-180")} aria-hidden />
                </span>
                <button type="button" className="absolute inset-0 rounded-xl sm:hidden" aria-expanded={open} aria-label={`${t.common.edit} : ${route.from_label} → ${route.to_label}`} onClick={() => setOpenId(open ? null : route.id)} />
              </header>
              <RouteForm key={route.updated_at} initial={draftOf(route)} saving={busy === route.id} onSave={(d) => save(route.id, d)} onDelete={() => remove(route)} className={cn("max-sm:border-t max-sm:border-line", !open && "max-sm:hidden")} />
            </section>
          );
        })}
      </div>
      <Toast message={toast} onDone={() => setToast(null)} />
    </>
  );
}
