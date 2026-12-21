"use client";

import { Plus, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { locations } from "@/data/locations";
import { adminFetch, type TransferRoute } from "./api";
import { slugify } from "./ExperienceEditor";
import { Badge, Button, Card, Checkbox, Empty, ErrorNote, Field, Input, PageHeader, PUBLISH_STATUS, Select, Spinner, Toast } from "./ui";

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

function RouteForm({ initial, onSave, onDelete, saving }: { initial: Draft; onSave: (d: Draft) => void; onDelete?: () => void; saving: boolean }) {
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
    <div className="grid gap-3 p-5 sm:grid-cols-2 lg:grid-cols-6">
      <Field label="Départ" className="lg:col-span-3">
        <div className="grid grid-cols-2 gap-2">
          <Select value={d.from_location_code} onChange={(e) => setLocation("from", e.target.value)}>
            {locations.map((l) => (
              <option key={l.id} value={l.id}>
                {l.name}
              </option>
            ))}
          </Select>
          <Input value={d.from_label} onChange={(e) => set("from_label", e.target.value)} placeholder="Libellé affiché" />
        </div>
      </Field>
      <Field label="Arrivée" className="lg:col-span-3">
        <div className="grid grid-cols-2 gap-2">
          <Select value={d.to_location_code} onChange={(e) => setLocation("to", e.target.value)}>
            {locations.map((l) => (
              <option key={l.id} value={l.id}>
                {l.name}
              </option>
            ))}
          </Select>
          <Input value={d.to_label} onChange={(e) => set("to_label", e.target.value)} placeholder="Libellé affiché" />
        </div>
      </Field>
      <Field label="Prix (MAD)">
        <Input type="number" min={0} step="any" value={d.price_amount ?? ""} onChange={(e) => set("price_amount", e.target.value === "" ? null : Number(e.target.value))} />
      </Field>
      <Field label="Base">
        <Select value={d.price_basis} onChange={(e) => set("price_basis", e.target.value as Draft["price_basis"])}>
          <option value="per_vehicle">par véhicule</option>
          <option value="per_person">par personne</option>
          <option value="per_group">par groupe</option>
        </Select>
      </Field>
      <Field label="Type">
        <Select value={d.kind} onChange={(e) => set("kind", e.target.value as Draft["kind"])}>
          <option value="airport">Aéroport</option>
          <option value="intercity">Inter-villes</option>
        </Select>
      </Field>
      <Field label="Distance (km)">
        <Input type="number" min={0} value={d.distance_km ?? ""} onChange={(e) => set("distance_km", e.target.value === "" ? null : Number(e.target.value))} />
      </Field>
      <Field label="Durée (min)">
        <Input type="number" min={0} value={d.duration_minutes ?? ""} onChange={(e) => set("duration_minutes", e.target.value === "" ? null : Number(e.target.value))} />
      </Field>
      <Field label="Ordre">
        <Input type="number" value={d.sort_order} onChange={(e) => set("sort_order", Number(e.target.value))} />
      </Field>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 sm:col-span-2 lg:col-span-6">
        <Checkbox label="Prix confirmé" checked={d.price_confirmed} onChange={(v) => set("price_confirmed", v)} />
        <Checkbox label="Affiché sur le site" checked={d.status === "published"} onChange={(v) => set("status", v ? "published" : "draft")} />
        <span className="flex-1" />
        {onDelete && (
          <Button variant="ghost" size="sm" onClick={onDelete}>
            <Trash2 className="size-4" aria-hidden /> Supprimer
          </Button>
        )}
        <Button variant="primary" size="sm" disabled={!dirty && !isNew} loading={saving} onClick={() => onSave(d)}>
          {isNew ? "Ajouter le trajet" : "Enregistrer"}
        </Button>
      </div>
    </div>
  );
}

export function TransfersView() {
  const [routes, setRoutes] = useState<TransferRoute[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<number | "new" | null>(null);
  const [adding, setAdding] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    adminFetch<TransferRoute[]>("/transfers").then(setRoutes, (e: Error) => setError(e.message));
  }, []);

  const save = async (id: number | "new", d: Draft) => {
    setBusy(id);
    setError(null);
    try {
      if (id === "new") {
        const t = await adminFetch<TransferRoute>("/transfers", { method: "POST", json: d });
        setRoutes((r) => [...(r ?? []), t]);
        setAdding(false);
        setToast("Trajet ajouté");
      } else {
        const t = await adminFetch<TransferRoute>(`/transfers/${id}`, { method: "PUT", json: d });
        setRoutes((r) => r?.map((x) => (x.id === id ? t : x)) ?? null);
        setToast("Trajet enregistré");
      }
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(null);
    }
  };

  const remove = async (t: TransferRoute) => {
    if (!window.confirm(`Supprimer le trajet ${t.from_label} → ${t.to_label} ?`)) return;
    try {
      await adminFetch(`/transfers/${t.id}`, { method: "DELETE" });
      setRoutes((r) => r?.filter((x) => x.id !== t.id) ?? null);
      setToast("Trajet supprimé");
    } catch (e) {
      setError((e as Error).message);
    }
  };

  if (!routes) return error ? <ErrorNote>{error}</ErrorNote> : <Spinner />;

  return (
    <>
      <PageHeader
        title="Transferts"
        description="Trajets populaires et leurs prix « à partir de », affichés sur l’accueil et dans la recherche."
        actions={
          !adding && (
            <Button variant="primary" onClick={() => setAdding(true)}>
              <Plus className="size-4" aria-hidden /> Nouveau trajet
            </Button>
          )
        }
      />
      {error && (
        <div className="mb-4">
          <ErrorNote>{error}</ErrorNote>
        </div>
      )}
      <div className="space-y-4">
        {adding && (
          <Card title="Nouveau trajet" action={<Button size="sm" variant="ghost" onClick={() => setAdding(false)}>Annuler</Button>}>
            <RouteForm initial={blankRoute()} saving={busy === "new"} onSave={(d) => save("new", d)} />
          </Card>
        )}
        {routes.length === 0 && !adding && (
          <Card>
            <Empty>Aucun trajet.</Empty>
          </Card>
        )}
        {routes.map((t) => (
          <Card
            key={t.id}
            title={`${t.from_label} → ${t.to_label}`}
            action={<Badge className={PUBLISH_STATUS[t.status].cls}>{PUBLISH_STATUS[t.status].label}</Badge>}
          >
            <RouteForm key={t.updated_at} initial={draftOf(t)} saving={busy === t.id} onSave={(d) => save(t.id, d)} onDelete={() => remove(t)} />
          </Card>
        ))}
      </div>
      <Toast message={toast} onDone={() => setToast(null)} />
    </>
  );
}
