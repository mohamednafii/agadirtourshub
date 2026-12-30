"use client";

import { ArrowLeft, ArrowDown, ArrowUp, ExternalLink, Plus, Trash2, X } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { destinations } from "@/data/destinations";
import { cn } from "@/lib/cn";
import { fill } from "@/lib/i18n";
import { adminFetch, type Experience, type ExperienceFields, type ItineraryStop } from "./api";
import { useAdminI18n } from "./i18n";
import { PhotoManager } from "./PhotoManager";
import { Button, buttonClass, Card, Checkbox, ErrorNote, Field, Input, PageHeader, Select, Spinner, StatusBadge, Textarea, Toast } from "./ui";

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

/** Up, down and delete for one line of a list. */
function RowTools({ index, count, onMove, onDelete, deleteLabel, className }: { index: number; count: number; onMove: (d: -1 | 1) => void; onDelete: () => void; deleteLabel: string; className?: string }) {
  const { t } = useAdminI18n();
  const cls = "max-sm:w-10 max-sm:px-0 sm:px-2";
  return (
    <div className={cn("flex shrink-0", className)}>
      <Button size="sm" variant="ghost" className={cls} disabled={index === 0} onClick={() => onMove(-1)} aria-label={t.common.moveUp}>
        <ArrowUp className="size-4" aria-hidden />
      </Button>
      <Button size="sm" variant="ghost" className={cls} disabled={index === count - 1} onClick={() => onMove(1)} aria-label={t.common.moveDown}>
        <ArrowDown className="size-4" aria-hidden />
      </Button>
      <Button size="sm" variant="ghost" className={cls} onClick={onDelete} aria-label={deleteLabel}>
        <X className="size-4" aria-hidden />
      </Button>
    </div>
  );
}

/** Editable list of text lines (highlights, included…). On phones the line takes the full width, its buttons go below. */
function ListEditor({ items, onChange, placeholder, multiline }: { items: string[]; onChange: (v: string[]) => void; placeholder: string; multiline?: boolean }) {
  const { t } = useAdminI18n();
  const set = (i: number, v: string) => onChange(items.map((x, j) => (j === i ? v : x)));
  const move = (i: number, d: -1 | 1) => {
    const next = [...items];
    [next[i], next[i + d]] = [next[i + d], next[i]];
    onChange(next);
  };
  return (
    <div className="space-y-2">
      {items.map((it, i) => (
        <div key={i} className="flex items-start gap-1.5 max-sm:flex-col max-sm:items-end max-sm:gap-0">
          {/* A text area for single lines too: long ones stay readable on a phone. */}
          <Textarea
            rows={multiline ? 3 : 1}
            value={it}
            onChange={(e) => set(i, multiline ? e.target.value : e.target.value.replace(/\n/g, " "))}
            placeholder={placeholder}
            className={cn("field-sizing-content", multiline && "min-h-20")}
          />
          <RowTools index={i} count={items.length} onMove={(d) => move(i, d)} onDelete={() => onChange(items.filter((_, j) => j !== i))} deleteLabel={t.editor.deleteLine} className="sm:mt-1" />
        </div>
      ))}
      <Button size="sm" onClick={() => onChange([...items, ""])}>
        <Plus className="size-4" aria-hidden /> {t.editor.addLine}
      </Button>
    </div>
  );
}

function ItineraryEditor({ stops, onChange }: { stops: ItineraryStop[]; onChange: (v: ItineraryStop[]) => void }) {
  const { t } = useAdminI18n();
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
          <div className="flex flex-wrap items-center gap-2 sm:flex-nowrap">
            <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-ocean-700 text-xs font-bold text-white">{i + 1}</span>
            <div className="min-w-0 flex-1 max-sm:basis-[calc(100%-2.5rem)]">
              <Input value={s.title} onChange={(e) => set(i, { title: e.target.value })} placeholder={t.editor.stepHint} aria-label={t.editor.stepHint} />
            </div>
            <div className="w-28 shrink-0 max-sm:flex-1">
              <Input value={s.time ?? ""} onChange={(e) => set(i, { time: e.target.value || null })} placeholder={t.editor.timeHint} aria-label={t.editor.timeHint} />
            </div>
            <RowTools index={i} count={stops.length} onMove={(d) => move(i, d)} onDelete={() => onChange(stops.filter((_, j) => j !== i))} deleteLabel={t.editor.deleteStep} />
          </div>
          <Textarea className="field-sizing-content mt-2 min-h-16" rows={2} value={s.description ?? ""} onChange={(e) => set(i, { description: e.target.value || null })} placeholder={t.editor.stepText} aria-label={t.editor.stepText} />
        </div>
      ))}
      <Button size="sm" onClick={() => onChange([...stops, { title: "" }])}>
        <Plus className="size-4" aria-hidden /> {t.editor.addStep}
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
  const { t } = useAdminI18n();

  const [experience, setExperience] = useState<Experience | null>(null);
  const [form, setForm] = useState<ExperienceFields | null>(id ? null : blank(newType));
  const [saved, setSaved] = useState<string>(id ? "" : JSON.stringify(blank(newType)));
  const [error, setError] = useState<unknown>(null);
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
      setError,
    );
  }, [id]);

  const dirty = useMemo(() => form !== null && JSON.stringify(form) !== saved, [form, saved]);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  if (error && !form) return <ErrorNote error={error} />;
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
      setToast(status === "published" ? t.editor.savedOnline : status === "draft" ? t.editor.savedDraft : t.editor.saved);
      if (!experience) router.replace(`/admin/experiences/edit?id=${e.id}`);
    } catch (err) {
      setError(err);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } finally {
      setBusy(null);
    }
  };

  const remove = async () => {
    if (!experience || !window.confirm(fill(t.editor.confirmDelete, { title: experience.title }))) return;
    setBusy("delete");
    try {
      await adminFetch(`/experiences/${experience.id}`, { method: "DELETE" });
      router.replace("/admin/experiences");
    } catch (err) {
      setError(err);
      setBusy(null);
    }
  };

  const isExcursion = form.type === "excursion";
  const publicHref = experience && experience.status === "published" ? `/${isExcursion ? "excursions" : "activities"}/${experience.slug}` : null;

  return (
    <div className="pb-20">
      <Link href="/admin/experiences" className="-mt-2 mb-1 inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-ocean-700 hover:underline sm:mb-2">
        <ArrowLeft className="size-4" aria-hidden /> {t.editor.back}
      </Link>
      <PageHeader
        title={experience ? experience.title : isExcursion ? t.editor.newExcursion : t.editor.newActivity}
        actions={
          <>
            {experience && <StatusBadge kind="publish" status={experience.status} className="self-center" />}
            {publicHref && (
              <a href={publicHref} target="_blank" className={cn(buttonClass(), "max-sm:ml-auto")}>
                <ExternalLink className="size-4" aria-hidden /> {t.editor.viewOnSite}
              </a>
            )}
          </>
        }
      />
      {Boolean(error) && (
        <div className="mb-4">
          <ErrorNote error={error} />
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-4 sm:space-y-6">
          <Card title={t.editor.info}>
            <div className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-2 sm:p-5">
              <Field label={t.editor.title} className="sm:col-span-2">
                <Input value={form.title} onChange={(e) => setTitle(e.target.value)} maxLength={160} required />
              </Field>
              <Field label={t.editor.summary} hint={t.editor.summaryHint} className="sm:col-span-2">
                <Textarea rows={3} className="field-sizing-content min-h-24" value={form.summary} onChange={(e) => set("summary", e.target.value)} maxLength={2000} />
              </Field>
              <Field label={t.editor.location} hint={t.editor.locationHint}>
                <Input value={form.location} onChange={(e) => set("location", e.target.value)} maxLength={120} />
              </Field>
              <Field label={t.editor.destination}>
                <Select value={form.destination_code} onChange={(e) => set("destination_code", e.target.value)}>
                  {destinations.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                  {!destinations.some((d) => d.id === form.destination_code) && <option value={form.destination_code}>{form.destination_code}</option>}
                </Select>
              </Field>
              <Field label={t.editor.type}>
                <Select value={form.type} onChange={(e) => set("type", e.target.value as "excursion" | "activity")}>
                  <option value="excursion">{t.service.excursion}</option>
                  <option value="activity">{t.service.activity}</option>
                </Select>
              </Field>
              <Field label={t.editor.badge} hint={t.editor.badgeHint}>
                <Input value={form.badge ?? ""} onChange={(e) => set("badge", e.target.value || null)} maxLength={40} />
              </Field>
            </div>
          </Card>

          <Card title={t.editor.price}>
            <div className="grid grid-cols-2 gap-4 p-4 sm:p-5 lg:grid-cols-4 xl:grid-cols-2 min-[1400px]:grid-cols-4">
              <Field label={t.editor.amount} hint={t.editor.amountHint}>
                <Input type="number" min={0} step="any" value={form.price_amount ?? ""} onChange={(e) => set("price_amount", e.target.value === "" ? null : Number(e.target.value))} />
              </Field>
              <Field label={t.editor.currency}>
                <Select value={form.price_currency} onChange={(e) => set("price_currency", e.target.value)}>
                  <option>MAD</option>
                  <option>EUR</option>
                </Select>
              </Field>
              <Field label={t.editor.basis}>
                <Select value={form.price_basis ?? "per_person"} onChange={(e) => set("price_basis", e.target.value as ExperienceFields["price_basis"])}>
                  <option value="per_person">{t.basis.per_person}</option>
                  <option value="per_vehicle">{t.basis.per_vehicle}</option>
                  <option value="per_group">{t.basis.per_group}</option>
                </Select>
              </Field>
              <Field label={t.editor.display}>
                <Select value={form.price_qualifier} onChange={(e) => set("price_qualifier", e.target.value as "from" | "fixed")}>
                  <option value="from">{t.editor.from}</option>
                  <option value="fixed">{t.editor.fixed}</option>
                </Select>
              </Field>
              <div className="col-span-full">
                <Checkbox label={t.common.priceConfirmed} hint={t.editor.priceConfirmedHint} checked={form.price_confirmed} onChange={(v) => set("price_confirmed", v)} />
              </div>
            </div>
          </Card>

          <Card title={t.editor.durationAndPickup}>
            <div className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-2 sm:p-5">
              <Field label={t.editor.durationMin} hint={minutesLabel(form.duration_min_minutes)}>
                <Input type="number" min={15} step={15} value={form.duration_min_minutes} onChange={(e) => set("duration_min_minutes", Number(e.target.value))} />
              </Field>
              <Field label={t.editor.durationMax} hint={minutesLabel(form.duration_max_minutes) || t.common.optional}>
                <Input type="number" min={15} step={15} value={form.duration_max_minutes ?? ""} onChange={(e) => set("duration_max_minutes", e.target.value === "" ? null : Number(e.target.value))} />
              </Field>
              <Field label={t.editor.pickup} hint={t.editor.pickupHint}>
                <Input value={form.pickup ?? ""} onChange={(e) => set("pickup", e.target.value || null)} maxLength={160} />
              </Field>
              <Field label={t.editor.schedule} hint={t.editor.scheduleHint}>
                <Input value={form.schedule ?? ""} onChange={(e) => set("schedule", e.target.value || null)} maxLength={160} />
              </Field>
            </div>
          </Card>

          <Card title={isExcursion ? t.editor.excursionPage : t.editor.activityPage}>
            <div className="space-y-6 p-4 sm:p-5">
              <Checkbox
                label={t.editor.ownPage}
                hint={fill(t.editor.ownPageHint, { path: `/${isExcursion ? "excursions" : "activities"}/${form.slug || "…"}` })}
                checked={form.has_page}
                onChange={(v) => set("has_page", v)}
              />
              {form.has_page && (
                <>
                  <Field group label={t.editor.overview} hint={t.editor.overviewHint}>
                    <ListEditor items={form.overview} onChange={(v) => set("overview", v)} placeholder={t.editor.paragraph} multiline />
                  </Field>
                  <Field group label={t.editor.highlights}>
                    <ListEditor items={form.highlights} onChange={(v) => set("highlights", v)} placeholder={t.editor.highlightsHint} />
                  </Field>
                  <Field group label={t.editor.itinerary} hint={t.editor.itineraryHint}>
                    <ItineraryEditor stops={form.itinerary} onChange={(v) => set("itinerary", v)} />
                  </Field>
                  <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                    <Field group label={t.editor.included}>
                      <ListEditor items={form.included} onChange={(v) => set("included", v)} placeholder={t.editor.includedHint} />
                    </Field>
                    <Field group label={t.editor.notIncluded}>
                      <ListEditor items={form.not_included} onChange={(v) => set("not_included", v)} placeholder={t.editor.notIncludedHint} />
                    </Field>
                  </div>
                  <Field group label={t.editor.goodToKnow}>
                    <ListEditor items={form.good_to_know} onChange={(v) => set("good_to_know", v)} placeholder={t.editor.goodToKnowHint} />
                  </Field>
                </>
              )}
            </div>
          </Card>

          {experience ? (
            <PhotoManager experience={experience} onChange={setExperience} onToast={setToast} onError={setError} />
          ) : (
            <Card title={t.photos.title}>
              <p className="p-5 text-sm text-ink-muted">{t.editor.photosAfterSave}</p>
            </Card>
          )}
        </div>

        <aside className="space-y-4 sm:space-y-6 xl:sticky xl:top-6 xl:self-start">
          <Card title={t.editor.publication}>
            <div className="space-y-4 p-4 sm:p-5">
              <Checkbox label={t.editor.checked} hint={t.editor.checkedHint} checked={form.content_confirmed} onChange={(v) => set("content_confirmed", v)} />
              <div className="grid gap-2">
                <Button variant="primary" onClick={() => save("published")} loading={busy === "published"}>
                  {form.status === "published" ? t.editor.saveOnline : t.editor.saveAndPublish}
                </Button>
                <Button onClick={() => save("draft")} loading={busy === "draft"}>
                  {form.status === "published" ? t.editor.hide : t.editor.saveDraft}
                </Button>
              </div>
              {dirty && <p className="text-xs font-medium text-sun-700">{t.common.unsaved}</p>}
            </div>
          </Card>
          <Card title={t.editor.advanced}>
            <div className="space-y-4 p-4 sm:p-5">
              <Field label={t.editor.slug} hint={t.editor.slugHint}>
                <Input
                  value={form.slug}
                  onChange={(e) => {
                    setSlugTouched(true);
                    set("slug", slugify(e.target.value));
                  }}
                />
              </Field>
              <Field label={t.editor.code} hint={experience ? t.editor.codeLocked : t.editor.codeAuto}>
                <Input value={form.code} disabled={Boolean(experience)} onChange={(e) => set("code", slugify(e.target.value).slice(0, 64))} />
              </Field>
              <Field label={t.editor.order} hint={t.editor.orderHint}>
                <Input type="number" value={form.sort_order} onChange={(e) => set("sort_order", Number(e.target.value))} />
              </Field>
              {experience && (
                <Button variant="danger" className="w-full" onClick={remove} loading={busy === "delete"}>
                  <Trash2 className="size-4" aria-hidden /> {t.common.delete}
                </Button>
              )}
            </div>
          </Card>
        </aside>
      </div>

      {dirty && (
        <div className="fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom))] z-20 border-t border-line bg-white px-4 py-2.5 lg:bottom-0 lg:left-[248px] lg:py-3">
          <div className="mx-auto flex max-w-5xl items-center justify-between gap-3">
            <p className="text-sm font-medium text-sun-700">{t.common.unsaved}</p>
            <Button variant="primary" onClick={() => save()} loading={busy === "save"}>
              {t.common.save}
            </Button>
          </div>
        </div>
      )}
      <Toast message={toast} onDone={() => setToast(null)} />
    </div>
  );
}
