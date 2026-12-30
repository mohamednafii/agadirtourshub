"use client";

import { AlertTriangle, Camera, Eye, EyeOff, Pencil, Plus } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { adminFetch, type ExperienceListItem } from "./api";
import { Badge, BASIS_LABEL, Button, Card, Empty, ErrorNote, formatMoney, PageHeader, PUBLISH_STATUS, Spinner, Toast } from "./ui";

function Thumb({ src, alt, focus }: { src: string | null; alt: string; focus: string | null }) {
  if (!src)
    return (
      <span className="flex size-16 shrink-0 items-center justify-center rounded-lg bg-sand-200 text-ink-subtle">
        <Camera className="size-5" aria-hidden />
      </span>
    );
  const style = { objectPosition: focus ?? undefined };
  return (
    <span className="relative size-16 shrink-0 overflow-hidden rounded-lg bg-sand-200">
      {src.startsWith("/images/") ? (
        <Image src={src} alt={alt} fill sizes="96px" className="object-cover" style={style} />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element -- uploaded photo, any host
        <img src={src} alt={alt} className="absolute inset-0 size-full object-cover" style={style} loading="lazy" />
      )}
    </span>
  );
}

export function ExperiencesView() {
  const [items, setItems] = useState<ExperienceListItem[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<number | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    adminFetch<ExperienceListItem[]>("/experiences").then(setItems, (e: Error) => setError(e.message));
  }, []);

  const toggle = async (e: ExperienceListItem) => {
    const status = e.status === "published" ? "draft" : "published";
    setBusy(e.id);
    try {
      await adminFetch(`/experiences/${e.id}/status`, { method: "PATCH", json: { status } });
      setItems((list) => list?.map((x) => (x.id === e.id ? { ...x, status } : x)) ?? null);
      setToast(status === "published" ? `« ${e.title} » est en ligne` : `« ${e.title} » est masqué du site`);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(null);
    }
  };

  if (error && !items) return <ErrorNote>{error}</ErrorNote>;
  if (!items) return <Spinner />;

  const groups = [
    { type: "excursion" as const, title: "Excursions", items: items.filter((e) => e.type === "excursion") },
    { type: "activity" as const, title: "Activités", items: items.filter((e) => e.type === "activity") },
  ];

  return (
    <>
      <PageHeader
        title="Excursions & activités"
        description="Modifiez les textes, les prix et les photos. Les changements apparaissent sur le site après l’enregistrement."
        actions={
          <>
            <Link href="/admin/experiences/edit?new=activity" className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-line-strong bg-white px-4 text-sm font-semibold hover:bg-sand-100">
              <Plus className="size-4" aria-hidden /> Activité
            </Link>
            <Link href="/admin/experiences/edit?new=excursion" className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-ocean-700 px-4 text-sm font-semibold text-white hover:bg-ocean-800">
              <Plus className="size-4" aria-hidden /> Excursion
            </Link>
          </>
        }
      />
      {error && <ErrorNote>{error}</ErrorNote>}

      <div className="space-y-6">
        {groups.map((g) => (
          <Card key={g.type} title={`${g.title} (${g.items.length})`}>
            {g.items.length === 0 ? (
              <Empty>Aucune pour le moment.</Empty>
            ) : (
              <ul className="divide-y divide-line">
                {g.items.map((e) => {
                  const warnings = [
                    e.missing_photos > 0 && `${e.missing_photos} photo${e.missing_photos > 1 ? "s" : ""} à ajouter`,
                    e.price_amount !== null && !e.price_confirmed && "prix à confirmer",
                    !e.content_confirmed && "textes à vérifier",
                  ].filter(Boolean) as string[];
                  return (
                    <li key={e.id} className="flex flex-wrap items-center gap-4 px-5 py-4 sm:flex-nowrap">
                      <Thumb src={e.cover_path} alt={e.title} focus={e.cover_focus} />
                      <div className="min-w-0 flex-1 basis-40 sm:basis-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <Link href={`/admin/experiences/edit?id=${e.id}`} className="font-semibold hover:text-ocean-700 hover:underline">
                            {e.title}
                          </Link>
                          <Badge className={PUBLISH_STATUS[e.status].cls}>{PUBLISH_STATUS[e.status].label}</Badge>
                        </div>
                        <p className="text-sm text-ink-muted">
                          {e.location} · {e.price_amount === null ? "Prix sur demande" : `${formatMoney(e.price_amount, e.price_currency)} ${e.price_basis ? BASIS_LABEL[e.price_basis] : ""}`}
                        </p>
                        {warnings.length > 0 && (
                          <p className="mt-0.5 flex items-center gap-1 text-xs text-sun-700">
                            <AlertTriangle className="size-3.5" aria-hidden /> {warnings.join(" · ")}
                          </p>
                        )}
                      </div>
                      <div className="flex shrink-0 gap-2">
                        <Button size="sm" onClick={() => toggle(e)} loading={busy === e.id} title={e.status === "published" ? "Masquer du site" : "Mettre en ligne"}>
                          {e.status === "published" ? <EyeOff className="size-4" aria-hidden /> : <Eye className="size-4" aria-hidden />}
                          {e.status === "published" ? "Masquer" : "Publier"}
                        </Button>
                        <Link href={`/admin/experiences/edit?id=${e.id}`} className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-ocean-700 px-3 text-[13px] font-semibold text-white hover:bg-ocean-800">
                          <Pencil className="size-3.5" aria-hidden /> Modifier
                        </Link>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>
        ))}
      </div>
      <Toast message={toast} onDone={() => setToast(null)} />
    </>
  );
}
