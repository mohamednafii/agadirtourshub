"use client";

import { AlertTriangle, Camera, Eye, EyeOff, Pencil, Plus } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";
import { fill } from "@/lib/i18n";
import { adminFetch, type ExperienceListItem } from "./api";
import { useAdminI18n } from "./i18n";
import { Button, buttonClass, Card, Empty, ErrorNote, PageHeader, Spinner, StatusBadge, Toast } from "./ui";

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
  const { t, count, formatMoney } = useAdminI18n();
  const [items, setItems] = useState<ExperienceListItem[] | null>(null);
  const [error, setError] = useState<unknown>(null);
  const [busy, setBusy] = useState<number | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    adminFetch<ExperienceListItem[]>("/experiences").then(setItems, setError);
  }, []);

  const toggle = async (e: ExperienceListItem) => {
    const status = e.status === "published" ? "draft" : "published";
    setBusy(e.id);
    try {
      await adminFetch(`/experiences/${e.id}/status`, { method: "PATCH", json: { status } });
      setItems((list) => list?.map((x) => (x.id === e.id ? { ...x, status } : x)) ?? null);
      setToast(fill(status === "published" ? t.experiences.isOnline : t.experiences.isHidden, { title: e.title }));
    } catch (err) {
      setError(err);
    } finally {
      setBusy(null);
    }
  };

  if (error && !items) return <ErrorNote error={error} />;
  if (!items) return <Spinner />;

  const groups = [
    { type: "excursion" as const, title: t.experiences.excursions, items: items.filter((e) => e.type === "excursion") },
    { type: "activity" as const, title: t.experiences.activities, items: items.filter((e) => e.type === "activity") },
  ];

  return (
    <>
      <PageHeader
        title={t.nav.experiences}
        description={t.experiences.description}
        actions={
          <>
            <Link href="/admin/experiences/edit?new=activity" className={cn(buttonClass(), "max-sm:flex-1")}>
              <Plus className="size-4" aria-hidden /> {t.experiences.newActivity}
            </Link>
            <Link href="/admin/experiences/edit?new=excursion" className={cn(buttonClass("primary"), "max-sm:flex-1")}>
              <Plus className="size-4" aria-hidden /> {t.experiences.newExcursion}
            </Link>
          </>
        }
      />
      {Boolean(error) && <ErrorNote error={error} />}

      <div className="space-y-6">
        {groups.map((g) => (
          <Card key={g.type} title={`${g.title} (${g.items.length})`}>
            {g.items.length === 0 ? (
              <Empty>{t.experiences.none}</Empty>
            ) : (
              <ul className="divide-y divide-line">
                {g.items.map((e) => {
                  const warnings = [
                    e.missing_photos > 0 && count(t.experiences.missingPhotos, e.missing_photos),
                    e.price_amount !== null && !e.price_confirmed && t.experiences.priceToConfirm,
                    !e.content_confirmed && t.experiences.textsToCheck,
                  ].filter(Boolean) as string[];
                  return (
                    <li key={e.id} className="flex flex-wrap items-center gap-x-4 gap-y-3 px-4 py-4 sm:flex-nowrap sm:px-5">
                      <Thumb src={e.cover_path} alt={e.title} focus={e.cover_focus} />
                      <div className="min-w-0 flex-1 basis-40 sm:basis-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <Link href={`/admin/experiences/edit?id=${e.id}`} className="font-semibold hover:text-ocean-700 hover:underline">
                            {e.title}
                          </Link>
                          <StatusBadge kind="publish" status={e.status} />
                        </div>
                        <p className="text-sm text-ink-muted">
                          {e.location} · {e.price_amount === null ? t.common.onRequest : `${formatMoney(e.price_amount, e.price_currency)} ${e.price_basis ? t.basis[e.price_basis] : ""}`}
                        </p>
                        {warnings.length > 0 && (
                          <p className="mt-0.5 flex items-center gap-1 text-xs text-sun-700">
                            <AlertTriangle className="size-3.5 shrink-0" aria-hidden /> {warnings.join(" · ")}
                          </p>
                        )}
                      </div>
                      <div className="flex shrink-0 gap-2 max-sm:grid max-sm:w-full max-sm:grid-cols-2">
                        <Button size="sm" onClick={() => toggle(e)} loading={busy === e.id} title={e.status === "published" ? t.experiences.hideTitle : t.experiences.publishTitle}>
                          {e.status === "published" ? <EyeOff className="size-4" aria-hidden /> : <Eye className="size-4" aria-hidden />}
                          {e.status === "published" ? t.experiences.hide : t.experiences.publish}
                        </Button>
                        <Link href={`/admin/experiences/edit?id=${e.id}`} className={buttonClass("primary", "sm")}>
                          <Pencil className="size-3.5" aria-hidden /> {t.common.edit}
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
