"use client";

import { ArrowLeft, ArrowRight, Camera, ImagePlus, Loader2, Star, Trash2, Upload, X } from "lucide-react";
import Image from "next/image";
import { useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { adminFetch, adminUpload, type Experience, type Photo, type SitePhoto } from "./api";
import { Button, Card, Input } from "./ui";

const ACCEPT = "image/jpeg,image/png,image/webp";
const MAX_MB = 10;

/**
 * Photos of one experience. The first one is the cover (cards + top of the
 * page); the others form the gallery. The built-in photos that visitors see in
 * the meantime are shown too, marked "Photo du site". An empty slot is a photo
 * still to add, with a "hint" of what it should show.
 */
export function PhotoManager({
  experience,
  onChange,
  onToast,
  onError,
}: {
  experience: Experience;
  onChange: (e: Experience) => void;
  onToast: (m: string) => void;
  onError: (m: string) => void;
}) {
  const [busy, setBusy] = useState<string | null>(null);
  const addInput = useRef<HTMLInputElement>(null);
  const cover = experience.photos.find((p) => p.is_cover) ?? null;
  const gallery = experience.photos.filter((p) => !p.is_cover).sort((a, b) => a.position - b.position || a.id - b.id);

  const { site_cover: siteCover, site_gallery: siteGallery } = experience;
  const own = experience.photos.filter((p) => p.file_path && !(p.is_cover && siteCover)).length;

  const reload = async () => onChange(await adminFetch<Experience>(`/experiences/${experience.id}`));

  const run = async (key: string, fn: () => Promise<unknown>, message: string) => {
    setBusy(key);
    try {
      await fn();
      await reload();
      onToast(message);
    } catch (e) {
      onError((e as Error).message);
    } finally {
      setBusy(null);
    }
  };

  const upload = (file: File, slot: Photo | null) => {
    if (file.size > MAX_MB * 1024 * 1024) {
      onError(`La photo dépasse ${MAX_MB} Mo. Réduisez-la avant de l’envoyer.`);
      return;
    }
    const form = new FormData();
    form.append("file", file);
    if (slot) form.append("slot_id", String(slot.id));
    return run(`upload-${slot?.id ?? "new"}`, () => adminUpload(`/experiences/${experience.id}/photos`, form), "Photo ajoutée");
  };

  const patch = (p: Photo, body: Partial<Pick<Photo, "alt_text" | "hint" | "is_cover">>, message: string) =>
    run(`patch-${p.id}`, () => adminFetch(`/photos/${p.id}`, { method: "PATCH", json: body }), message);

  const move = (index: number, d: -1 | 1) => {
    const ids = gallery.map((p) => p.id);
    [ids[index], ids[index + d]] = [ids[index + d], ids[index]];
    return run("reorder", () => adminFetch(`/experiences/${experience.id}/photos/reorder`, { method: "POST", json: { photo_ids: ids } }), "Ordre enregistré");
  };

  const coverBadge = (
    <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-sun-500 px-2 py-0.5 text-[11px] font-bold text-ocean-950">
      <Star className="size-3" aria-hidden /> Couverture
    </span>
  );
  const spinner = (
    <div className="absolute inset-0 flex items-center justify-center bg-white/70">
      <Loader2 className="size-6 animate-spin text-ocean-700" aria-hidden />
    </div>
  );
  const uploadButton = (label: string, slot: Photo | null) => (
    <label className="inline-flex h-8 w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-ocean-700 px-3 text-[13px] font-semibold text-white hover:bg-ocean-800">
      <Upload className="size-4" aria-hidden />
      {label}
      <input
        type="file"
        accept={ACCEPT}
        className="sr-only"
        disabled={Boolean(busy)}
        onChange={(e) => {
          const f = e.target.files?.[0];
          e.target.value = "";
          if (f) upload(f, slot);
        }}
      />
    </label>
  );

  /** A built-in photo: only the cover can be replaced one for one. */
  const siteTile = (p: SitePhoto, isCover: boolean) => (
    <li key={`site-${isCover}-${p.src}`} className="self-start overflow-hidden rounded-xl border border-line bg-white">
      <div className="relative aspect-[4/3] bg-sand-100">
        <Image src={p.src} alt={p.alt} fill sizes="(max-width: 640px) 100vw, 400px" className="object-cover" style={{ objectPosition: p.focus ?? undefined }} />
        {isCover && coverBadge}
        <span className="absolute bottom-2 left-2 rounded-full bg-white px-2 py-0.5 text-[11px] font-semibold text-ink">Photo du site</span>
        {isCover && busy === `upload-${cover?.id ?? "new"}` && spinner}
      </div>
      {isCover && <div className="p-3">{uploadButton("Remplacer", cover)}</div>}
    </li>
  );

  const tile = (p: Photo, index: number | null) => {
    const uploading = busy === `upload-${p.id}`;
    return (
      <li key={p.id} className="overflow-hidden rounded-xl border border-line bg-white">
        <div className="relative aspect-[4/3] bg-sand-100">
          {p.file_path ? (
            // eslint-disable-next-line @next/next/no-img-element -- admin preview of an uploaded photo
            <img src={p.file_path} alt={p.alt_text ?? ""} className="absolute inset-0 size-full object-cover" />
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 border-2 border-dashed border-line-strong p-3 text-center text-ink-muted">
              <Camera className="size-6" aria-hidden />
              <span className="text-xs font-medium">Photo à ajouter</span>
              {p.hint && <span className="text-xs">« {p.hint} »</span>}
            </div>
          )}
          {p.is_cover && coverBadge}
          {uploading && spinner}
        </div>
        <div className="space-y-2 p-3">
          {uploadButton(p.file_path ? "Remplacer" : "Ajouter", p)}
          <Input
            key={`alt-${p.id}-${p.alt_text}`}
            defaultValue={p.alt_text ?? ""}
            placeholder="Description de la photo (Google)"
            className="h-8 text-[13px]"
            onBlur={(e) => e.target.value.trim() !== (p.alt_text ?? "") && patch(p, { alt_text: e.target.value.trim() || null }, "Description enregistrée")}
          />
          {!p.file_path && (
            <Input
              key={`hint-${p.id}-${p.hint}`}
              defaultValue={p.hint ?? ""}
              placeholder="Ce que la photo doit montrer"
              className="h-8 text-[13px]"
              onBlur={(e) => e.target.value.trim() !== (p.hint ?? "") && patch(p, { hint: e.target.value.trim() || null }, "Indication enregistrée")}
            />
          )}
          <div className="flex flex-wrap items-center gap-1">
            {index !== null && (
              <>
                <Button size="sm" variant="ghost" className="px-2" disabled={index === 0 || Boolean(busy)} onClick={() => move(index, -1)} aria-label="Déplacer à gauche">
                  <ArrowLeft className="size-4" aria-hidden />
                </Button>
                <Button size="sm" variant="ghost" className="px-2" disabled={index === gallery.length - 1 || Boolean(busy)} onClick={() => move(index, 1)} aria-label="Déplacer à droite">
                  <ArrowRight className="size-4" aria-hidden />
                </Button>
              </>
            )}
            {!p.is_cover && p.file_path && (
              <Button size="sm" variant="ghost" className="px-2" disabled={Boolean(busy)} onClick={() => patch(p, { is_cover: true }, "Photo de couverture changée")} title="Utiliser comme couverture">
                <Star className="size-4" aria-hidden />
              </Button>
            )}
            <span className="flex-1" />
            {p.file_path && (
              <Button
                size="sm"
                variant="ghost"
                className="px-2"
                disabled={Boolean(busy)}
                title="Retirer la photo (garde l’emplacement)"
                onClick={() => window.confirm("Retirer cette photo ?") && run(`del-${p.id}`, () => adminFetch(`/photos/${p.id}?keep_slot=true`, { method: "DELETE" }), "Photo retirée")}
              >
                <X className="size-4" aria-hidden />
              </Button>
            )}
            {!p.is_cover && (
              <Button
                size="sm"
                variant="ghost"
                className="px-2 text-danger"
                disabled={Boolean(busy)}
                title="Supprimer l’emplacement"
                onClick={() => window.confirm("Supprimer cet emplacement photo ?") && run(`del-${p.id}`, () => adminFetch(`/photos/${p.id}?keep_slot=false`, { method: "DELETE" }), "Emplacement supprimé")}
              >
                <Trash2 className="size-4" aria-hidden />
              </Button>
            )}
          </div>
        </div>
      </li>
    );
  };

  return (
    <Card
      title={`Photos (${own + (siteCover ? 1 : 0) + siteGallery.length})`}
      action={
        <>
          <Button size="sm" onClick={() => addInput.current?.click()} loading={busy === "upload-new"}>
            <ImagePlus className="size-4" aria-hidden /> Ajouter une photo
          </Button>
          <input
            ref={addInput}
            type="file"
            accept={ACCEPT}
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              e.target.value = "";
              if (f) upload(f, null);
            }}
          />
        </>
      }
    >
      <div className="p-5">
        <p className="mb-4 text-sm text-ink-muted">
          JPG, PNG ou WebP, {MAX_MB} Mo max. Les photos sont recadrées et compressées automatiquement. Format paysage conseillé.
          {(siteCover || siteGallery.length > 0) && " Les « photos du site » restent en ligne tant que vous n’ajoutez pas les vôtres."}
        </p>
        <ul className={cn("grid gap-4 sm:grid-cols-2 lg:grid-cols-3")}>
          {siteCover ? siteTile(siteCover, true) : cover && tile(cover, null)}
          {siteGallery.map((p) => siteTile(p, false))}
          {gallery.map((p, i) => tile(p, i))}
        </ul>
      </div>
    </Card>
  );
}
