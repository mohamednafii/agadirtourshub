"use client";

import { ArrowLeft, ArrowDown, ArrowUp, ExternalLink, Plus, Trash2, X } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { destinations } from "@/data/destinations";
import { adminFetch, type Experience, type ExperienceFields, type ItineraryStop } from "./api";
import { PhotoManager } from "./PhotoManager";
import { Badge, Button, Card, Checkbox, ErrorNote, Field, Input, PageHeader, PUBLISH_STATUS, Select, Spinner, Textarea, Toast } from "./ui";

export function slugify(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 100);
}

function minutesLabel(min: number | null): string {
  if (!min) return "";
  const h = Math.floor(min / 60);
  const m = min % 60;
  return h ? `= ${h} h${m ? ` ${String(m).padStart(2, "0")}` : ""}` : `= ${m} min`;
}

function blank(type: "excursion" | "activity"): ExperienceFields {
  return {
    code: "",
    slug: "",
    type,
    status: "draft",
    title: "",
    location: "",
    destination_code: "agadir",
    summary: "",
    badge: null,
    duration_min_minutes: type === "excursion" ? 480 : 120,
    duration_max_minutes: null,
    pickup: "Pickup from Agadir & Taghazout",
    schedule: null,
    price_amount: null,
    price_currency: "MAD",
    price_basis: "per_person",
    price_qualifier: "from",
    price_confirmed: false,
    has_page: type === "excursion",
    overview: [],
    highlights: [],
    itinerary: [],
    included: ["Hotel pickup and drop-off"],
    not_included: [],
    good_to_know: [],
    content_confirmed: false,
    sort_order: 100,
  };
}

function fieldsOf(e: Experience): ExperienceFields {
  return {
    code: e.code,
    slug: e.slug,
    type: e.type,
    status: e.status,
    title: e.title,
    location: e.location,
    destination_code: e.destination_code,
    summary: e.summary,
    badge: e.badge,
    duration_min_minutes: e.duration_min_minutes,
    duration_max_minutes: e.duration_max_minutes,
    pickup: e.pickup,
    schedule: e.schedule,
    price_amount: e.price_amount,
    price_currency: e.price_currency,
    price_basis: e.price_basis,
    price_qualifier: e.price_qualifier,
    price_confirmed: e.price_confirmed,
    has_page: e.has_page,
    overview: e.overview ?? [],
    highlights: e.highlights ?? [],
    itinerary: e.itinerary ?? [],
    included: e.included ?? [],
    not_included: e.not_included ?? [],
    good_to_know: e.good_to_know ?? [],
    content_confirmed: e.content_confirmed,
    sort_order: e.sort_order,
  };
}

/** Editable list of text lines (highlights, included…). */
function ListEditor({ items, onChange, placeholder, multiline }: { items: string[]; onChange: (v: string[]) => void; placeholder: string; multiline?: boolean }) {
  const set = (i: number, v: string) => onChange(items.map((x, j) => (j === i ? v : x)));
  const move = (i: number, d: -1 | 1) => {
    const next = [...items];
    [next[i], next[i + d]] = [next[i + d], next[i]];
    onChange(next);
  };
  return (
    <div className="space-y-2">
      {items.map((it, i) => (
        <div key={i} className="flex items-start gap-1.5">
          {multiline ? (
            <Textarea rows={3} value={it} onChange={(e) => set(i, e.target.value)} placeholder={placeholder} />
          ) : (
            <Input value={it} onChange={(e) => set(i, e.target.value)} placeholder={placeholder} />
          )}
          <Button size="sm" variant="ghost" className="mt-1 px-2" disabled={i === 0} onClick={() => move(i, -1)} aria-label="Monter">
            <ArrowUp className="size-4" aria-hidden />
          </Button>
          <Button size="sm" variant="ghost" className="mt-1 px-2" disabled={i === items.length - 1} onClick={() => move(i, 1)} aria-label="Descendre">
            <ArrowDown className="size-4" aria-hidden />
          </Button>
          <Button size="sm" variant="ghost" className="mt-1 px-2" onClick={() => onChange(items.filter((_, j) => j !== i))} aria-label="Supprimer la ligne">
            <X className="size-4" aria-hidden />
          </Button>
        </div>
      ))}
      <Button size="sm" onClick={() => onChange([...items, ""])}>
        <Plus className="size-4" aria-hidden /> Ajouter une ligne
      </Button>
    </div>
  );
}

function ItineraryEditor({ stops, onChange }: { stops: ItineraryStop[]; onChange: (v: ItineraryStop[]) => void }) {
  const set = (i: number, patch: Partial<ItineraryStop>) => onChange(stops.map((s, j) => (j === i ? { ...s, ...patch } : s)));
  const move = (i: number, d: -1 | 1) => {
    const next = [...stops];
    [next[i], next[i + d]] = [next[i + d], next[i]];
    onChange(next);
  };
  return (
    <div className="space-y-3">
      {stops.map((s, i) => (
        <div key={i} className="rounded-lg border border-line bg-sand-50 p-3">
          <div className="flex items-center gap-2">
            <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-ocean-700 text-xs font-bold text-white">{i + 1}</span>
            <div className="min-w-0 flex-1">
              <Input value={s.title} onChange={(e) => set(i, { title: e.target.value })} placeholder="Étape (ex. Natural pools)" />
            </div>
            <div className="w-28 shrink-0">
              <Input value={s.time ?? ""} onChange={(e) => set(i, { time: e.target.value || null })} placeholder="Heure" />
            </div>
            <Button size="sm" variant="ghost" className="px-2" disabled={i === 0} onClick={() => move(i, -1)} aria-label="Monter">
              <ArrowUp className="size-4" aria-hidden />
            </Button>
            <Button size="sm" variant="ghost" className="px-2" disabled={i === stops.length - 1} onClick={() => move(i, 1)} aria-label="Descendre">
              <ArrowDown className="size-4" aria-hidden />
            </Button>
            <Button size="sm" variant="ghost" className="px-2" onClick={() => onChange(stops.filter((_, j) => j !== i))} aria-label="Supprimer l’étape">
              <X className="size-4" aria-hidden />
            </Button>
          </div>
          <Textarea className="mt-2" rows={2} value={s.description ?? ""} onChange={(e) => set(i, { description: e.target.value || null })} placeholder="Description (optionnelle)" />
        </div>
      ))}
      <Button size="sm" onClick={() => onChange([...stops, { title: "" }])}>
        <Plus className="size-4" aria-hidden /> Ajouter une étape
      </Button>
    </div>
  );
}

const clean = (xs: string[]) => xs.map((x) => x.trim()).filter(Boolean);

export function ExperienceEditor() {
  const params = useSearchParams();
  const id = params.get("id");
  const newType = params.get("new") === "activity" ? "activity" : "excursion";
  // A new key = a fresh form when switching between experiences.
  return <Editor key={id ?? `new-${newType}`} id={id} newType={newType} />;
}

function Editor({ id, newType }: { id: string | null; newType: "excursion" | "activity" }) {
  const router = useRouter();

  const [experience, setExperience] = useState<Experience | null>(null);
  const [form, setForm] = useState<ExperienceFields | null>(id ? null : blank(newType));
  const [saved, setSaved] = useState<string>(id ? "" : JSON.stringify(blank(newType)));
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [slugTouched, setSlugTouched] = useState(Boolean(id));

  useEffect(() => {
    if (!id) return;
    adminFetch<Experience>(`/experiences/${id}`).then(
      (e) => {
        setExperience(e);
        const f = fieldsOf(e);
        setForm(f);
        setSaved(JSON.stringify(f));
        setSlugTouched(true);
      },
      (e: Error) => setError(e.message),
    );
  }, [id]);

  const dirty = useMemo(() => form !== null && JSON.stringify(form) !== saved, [form, saved]);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  if (error && !form) return <ErrorNote>{error}</ErrorNote>;
  if (!form) return <Spinner />;

  const set = <K extends keyof ExperienceFields>(k: K, v: ExperienceFields[K]) => setForm((f) => (f ? { ...f, [k]: v } : f));

  const setTitle = (title: string) =>
    setForm((f) => {
      if (!f) return f;
      const next = { ...f, title };
      if (!slugTouched) {
        next.slug = slugify(title);
        next.code = slugify(title).slice(0, 64);
      }
      return next;
    });

  const payload = (status = form.status) => ({
    ...form,
    status,
    overview: clean(form.overview),
    highlights: clean(form.highlights),
    included: clean(form.included),
    not_included: clean(form.not_included),
    good_to_know: clean(form.good_to_know),
    itinerary: form.itinerary.filter((s) => s.title.trim()).map((s) => ({ title: s.title.trim(), description: s.description?.trim() || null, time: s.time?.trim() || null })),
    badge: form.badge?.trim() || null,
    pickup: form.pickup?.trim() || null,
    schedule: form.schedule?.trim() || null,
  });

  const save = async (status?: "draft" | "published") => {
    setBusy(status ?? "save");
    setError(null);
    try {
      const body = payload(status);
      const e = experience
        ? await adminFetch<Experience>(`/experiences/${experience.id}`, { method: "PUT", json: body })
        : await adminFetch<Experience>("/experiences", { method: "POST", json: body });
      const f = fieldsOf(e);
      setExperience(e);
      setForm(f);
      setSaved(JSON.stringify(f));
      setToast(status === "published" ? "Enregistré et mis en ligne" : status === "draft" ? "Enregistré en brouillon (masqué du site)" : "Modifications enregistrées");
      if (!experience) router.replace(`/admin/experiences/edit?id=${e.id}`);
    } catch (err) {
      setError((err as Error).message);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } finally {
      setBusy(null);
    }
  };

  const remove = async () => {
    if (!experience || !window.confirm(`Supprimer « ${experience.title} » et ses photos ? Les réservations existantes sont gardées.`)) return;
    setBusy("delete");
    try {
      await adminFetch(`/experiences/${experience.id}`, { method: "DELETE" });
      router.replace("/admin/experiences");
    } catch (err) {
      setError((err as Error).message);
      setBusy(null);
    }
  };

  const isExcursion = form.type === "excursion";
  const publicHref = experience && experience.status === "published" ? `/${isExcursion ? "excursions" : "activities"}/${experience.slug}` : null;

  return (
    <div className="pb-24">
      <Link href="/admin/experiences" className="mb-3 inline-flex items-center gap-1 text-sm font-semibold text-ocean-700 hover:underline">
        <ArrowLeft className="size-4" aria-hidden /> Toutes les excursions & activités
      </Link>
      <PageHeader
        title={experience ? experience.title : isExcursion ? "Nouvelle excursion" : "Nouvelle activité"}
        actions={
          <>
            {experience && <Badge className={`${PUBLISH_STATUS[experience.status].cls} self-center`}>{PUBLISH_STATUS[experience.status].label}</Badge>}
            {publicHref && (
              <a href={publicHref} target="_blank" className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-line-strong bg-white px-4 text-sm font-semibold hover:bg-sand-100">
                <ExternalLink className="size-4" aria-hidden /> Voir sur le site
              </a>
            )}
          </>
        }
      />
      {error && (
        <div className="mb-4">
          <ErrorNote>{error}</ErrorNote>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-6">
          <Card title="Informations">
            <div className="grid gap-4 p-5 sm:grid-cols-2">
              <Field label="Titre (affiché sur le site)" className="sm:col-span-2">
                <Input value={form.title} onChange={(e) => setTitle(e.target.value)} maxLength={160} required />
              </Field>
              <Field label="Résumé" hint="1 à 2 phrases, sur les cartes et en haut de la page." className="sm:col-span-2">
                <Textarea rows={3} value={form.summary} onChange={(e) => set("summary", e.target.value)} maxLength={2000} />
              </Field>
              <Field label="Lieu" hint="ex. Atlas foothills">
                <Input value={form.location} onChange={(e) => set("location", e.target.value)} maxLength={120} />
              </Field>
              <Field label="Destination (recherche du site)">
                <Select value={form.destination_code} onChange={(e) => set("destination_code", e.target.value)}>
                  {destinations.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                  {!destinations.some((d) => d.id === form.destination_code) && <option value={form.destination_code}>{form.destination_code}</option>}
                </Select>
              </Field>
              <Field label="Type">
                <Select value={form.type} onChange={(e) => set("type", e.target.value as "excursion" | "activity")}>
                  <option value="excursion">Excursion</option>
                  <option value="activity">Activité</option>
                </Select>
              </Field>
              <Field label="Étiquette sur la carte" hint="Optionnel, ex. Most popular">
                <Input value={form.badge ?? ""} onChange={(e) => set("badge", e.target.value || null)} maxLength={40} />
              </Field>
            </div>
          </Card>

          <Card title="Prix">
            <div className="grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-4">
              <Field label="Montant" hint="Vide = prix sur demande">
                <Input type="number" min={0} step="any" value={form.price_amount ?? ""} onChange={(e) => set("price_amount", e.target.value === "" ? null : Number(e.target.value))} />
              </Field>
              <Field label="Devise">
                <Select value={form.price_currency} onChange={(e) => set("price_currency", e.target.value)}>
                  <option>MAD</option>
                  <option>EUR</option>
                </Select>
              </Field>
              <Field label="Base">
                <Select value={form.price_basis ?? "per_person"} onChange={(e) => set("price_basis", e.target.value as ExperienceFields["price_basis"])}>
                  <option value="per_person">par personne</option>
                  <option value="per_vehicle">par véhicule</option>
                  <option value="per_group">par groupe</option>
                </Select>
              </Field>
              <Field label="Affichage">
                <Select value={form.price_qualifier} onChange={(e) => set("price_qualifier", e.target.value as "from" | "fixed")}>
                  <option value="from">« À partir de »</option>
                  <option value="fixed">Prix fixe</option>
                </Select>
              </Field>
              <div className="sm:col-span-2 lg:col-span-4">
                <Checkbox label="Prix confirmé" hint="Tant qu’il n’est pas confirmé, le site l’affiche comme indicatif." checked={form.price_confirmed} onChange={(v) => set("price_confirmed", v)} />
              </div>
            </div>
          </Card>

          <Card title="Durée et prise en charge">
            <div className="grid gap-4 p-5 sm:grid-cols-2">
              <Field label="Durée minimum (minutes)" hint={minutesLabel(form.duration_min_minutes)}>
                <Input type="number" min={15} step={15} value={form.duration_min_minutes} onChange={(e) => set("duration_min_minutes", Number(e.target.value))} />
              </Field>
              <Field label="Durée maximum (minutes)" hint={minutesLabel(form.duration_max_minutes) || "Optionnel"}>
                <Input type="number" min={15} step={15} value={form.duration_max_minutes ?? ""} onChange={(e) => set("duration_max_minutes", e.target.value === "" ? null : Number(e.target.value))} />
              </Field>
              <Field label="Prise en charge" hint="ex. Pickup from Agadir & Taghazout">
                <Input value={form.pickup ?? ""} onChange={(e) => set("pickup", e.target.value || null)} maxLength={160} />
              </Field>
              <Field label="Horaires" hint="ex. Departure around 3:00 pm, back after sunset">
                <Input value={form.schedule ?? ""} onChange={(e) => set("schedule", e.target.value || null)} maxLength={160} />
              </Field>
            </div>
          </Card>

          <Card title={isExcursion ? "Page de l’excursion" : "Page de l’activité"}>
            <div className="space-y-6 p-5">
              <Checkbox
                label="Écrire moi-même le contenu de la page"
                hint={`Adresse : /${isExcursion ? "excursions" : "activities"}/${form.slug || "…"}. Décoché, la page affiche un texte de base.`}
                checked={form.has_page}
                onChange={(v) => set("has_page", v)}
              />
              {form.has_page && (
                <>
                  <Field label="Présentation" hint="Un paragraphe par bloc.">
                    <ListEditor items={form.overview} onChange={(v) => set("overview", v)} placeholder="Paragraphe" multiline />
                  </Field>
                  <Field label="Ce que vous allez faire (liste)">
                    <ListEditor items={form.highlights} onChange={(v) => set("highlights", v)} placeholder="ex. Swim at the natural pools" />
                  </Field>
                  <Field label="Programme (étapes)" hint="La prise en charge à l’hôtel et le retour sont ajoutés automatiquement.">
                    <ItineraryEditor stops={form.itinerary} onChange={(v) => set("itinerary", v)} />
                  </Field>
                  <div className="grid gap-6 lg:grid-cols-2">
                    <Field label="Inclus">
                      <ListEditor items={form.included} onChange={(v) => set("included", v)} placeholder="ex. Hotel pickup and drop-off" />
                    </Field>
                    <Field label="Non inclus">
                      <ListEditor items={form.not_included} onChange={(v) => set("not_included", v)} placeholder="ex. Tips" />
                    </Field>
                  </div>
                  <Field label="Bon à savoir">
                    <ListEditor items={form.good_to_know} onChange={(v) => set("good_to_know", v)} placeholder="ex. Bring swimwear and a towel." />
                  </Field>
                </>
              )}
            </div>
          </Card>

          {experience ? (
            <PhotoManager experience={experience} onChange={setExperience} onToast={setToast} onError={setError} />
          ) : (
            <Card title="Photos">
              <p className="p-5 text-sm text-ink-muted">Enregistrez d’abord, puis vous pourrez ajouter les photos.</p>
            </Card>
          )}
        </div>

        <aside className="space-y-6 xl:sticky xl:top-6 xl:self-start">
          <Card title="Publication">
            <div className="space-y-4 p-5">
              <Checkbox label="Textes vérifiés" hint="Cochez quand le contenu est relu et validé." checked={form.content_confirmed} onChange={(v) => set("content_confirmed", v)} />
              <div className="grid gap-2">
                <Button variant="primary" onClick={() => save("published")} loading={busy === "published"}>
                  {form.status === "published" ? "Enregistrer (en ligne)" : "Enregistrer et publier"}
                </Button>
                <Button onClick={() => save("draft")} loading={busy === "draft"}>
                  {form.status === "published" ? "Masquer du site (brouillon)" : "Enregistrer en brouillon"}
                </Button>
              </div>
              {dirty && <p className="text-xs font-medium text-sun-700">Modifications non enregistrées</p>}
            </div>
          </Card>
          <Card title="Avancé">
            <div className="space-y-4 p-5">
              <Field label="Adresse de la page (slug)" hint="Lettres minuscules, chiffres et tirets.">
                <Input
                  value={form.slug}
                  onChange={(e) => {
                    setSlugTouched(true);
                    set("slug", slugify(e.target.value));
                  }}
                />
              </Field>
              <Field label="Identifiant interne" hint={experience ? "Ne se modifie pas après la création." : "Créé à partir du titre."}>
                <Input value={form.code} disabled={Boolean(experience)} onChange={(e) => set("code", slugify(e.target.value).slice(0, 64))} />
              </Field>
              <Field label="Ordre d’affichage" hint="Plus petit = affiché en premier.">
                <Input type="number" value={form.sort_order} onChange={(e) => set("sort_order", Number(e.target.value))} />
              </Field>
              {experience && (
                <Button variant="danger" className="w-full" onClick={remove} loading={busy === "delete"}>
                  <Trash2 className="size-4" aria-hidden /> Supprimer
                </Button>
              )}
            </div>
          </Card>
        </aside>
      </div>

      {dirty && (
        <div className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-white/95 px-4 py-3 backdrop-blur lg:left-[248px]">
          <div className="mx-auto flex max-w-5xl items-center justify-between gap-3">
            <p className="text-sm font-medium text-sun-700">Modifications non enregistrées</p>
            <Button variant="primary" onClick={() => save()} loading={busy === "save"}>
              Enregistrer
            </Button>
          </div>
        </div>
      )}
      <Toast message={toast} onDone={() => setToast(null)} />
    </div>
  );
}
