"use client";

import { ArrowLeft, ArrowRight, Camera, ImagePlus, Loader2, Star, Trash2, Upload, X } from "lucide-react";
import Image from "next/image";
import { useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { fill } from "@/lib/i18n";
import { adminFetch, adminUpload, type Experience, type Photo, type SitePhoto } from "./api";
import { useAdminI18n } from "./i18n";
import { Button, Card, Input } from "./ui";

const ACCEPT = "image/jpeg,image/png,image/webp";
const MAX_MB = 10;

/**
 * Photos of one experience. The first one is the cover (cards + top of the
 * page); the others form the gallery. The built-in photos that visitors see in
 * the meantime are shown too, marked as such. An empty slot is a photo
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
  onError: (error: unknown) => void;
}) {
  const { t } = useAdminI18n();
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
      onError(e);
    } finally {
      setBusy(null);
    }
  };

  const upload = (file: File, slot: Photo | null) => {
    if (file.size > MAX_MB * 1024 * 1024) {
      onError(fill(t.photos.tooLarge, { mb: MAX_MB }));
      return;
    }
    const form = new FormData();
    form.append("file", file);
    if (slot) form.append("slot_id", String(slot.id));
    return run(`upload-${slot?.id ?? "new"}`, () => adminUpload(`/experiences/${experience.id}/photos`, form), t.photos.added);
  };

  const patch = (p: Photo, body: Partial<Pick<Photo, "alt_text" | "hint" | "is_cover">>, message: string) =>
    run(`patch-${p.id}`, () => adminFetch(`/photos/${p.id}`, { method: "PATCH", json: body }), message);

  const move = (index: number, d: -1 | 1) => {
    const ids = gallery.map((p) => p.id);
    [ids[index], ids[index + d]] = [ids[index + d], ids[index]];
    return run("reorder", () => adminFetch(`/experiences/${experience.id}/photos/reorder`, { method: "POST", json: { photo_ids: ids } }), t.photos.orderSaved);
  };

  const coverBadge = (
    <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-sun-500 px-2 py-0.5 text-[11px] font-bold text-ocean-950">
      <Star className="size-3" aria-hidden /> {t.photos.cover}
    </span>
  );
  const spinner = (
    <div className="absolute inset-0 flex items-center justify-center bg-white/70">
      <Loader2 className="size-6 animate-spin text-ocean-700" aria-hidden />
    </div>
  );
  const uploadButton = (label: string, slot: Photo | null) => (
    <label className="inline-flex h-11 w-full cursor-pointer sm:h-8 items-center justify-center gap-1.5 rounded-lg bg-ocean-700 px-3 text-[13px] font-semibold text-white hover:bg-ocean-800">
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
    <li key={`site-${isCover}-${p.src}`} className={cn("self-start overflow-hidden rounded-xl border border-line bg-white", isCover && "max-sm:col-span-2")}>
      <div className="relative aspect-[4/3] bg-sand-100">
        <Image src={p.src} alt={p.alt} fill sizes={isCover ? "(max-width: 640px) 100vw, 400px" : "(max-width: 640px) 50vw, 400px"} className="object-cover" style={{ objectPosition: p.focus ?? undefined }} />
        {isCover && coverBadge}
        <span className="absolute bottom-2 left-2 rounded-full bg-white px-2 py-0.5 text-[11px] font-semibold text-ink">{t.photos.sitePhoto}</span>
        {isCover && busy === `upload-${cover?.id ?? "new"}` && spinner}
      </div>
      {isCover && <div className="p-3">{uploadButton(t.photos.replace, cover)}</div>}
    </li>
  );

  const tile = (p: Photo, index: number | null) => {
    const uploading = busy === `upload-${p.id}`;
    return (
      <li key={p.id} className="overflow-hidden rounded-xl border border-line bg-white max-sm:col-span-2">
        <div className={cn("relative aspect-[4/3] bg-sand-100", !p.file_path && "max-sm:aspect-[3/1]")}>
          {p.file_path ? (
            // eslint-disable-next-line @next/next/no-img-element -- admin preview of an uploaded photo
            <img src={p.file_path} alt={p.alt_text ?? ""} className="absolute inset-0 size-full object-cover" />
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 border-2 border-dashed border-line-strong p-3 text-center text-ink-muted">
              <Camera className="size-6" aria-hidden />
              <span className="text-xs font-medium">{t.photos.missing}</span>
              {p.hint && <span className="text-xs">{p.hint}</span>}
            </div>
          )}
          {p.is_cover && coverBadge}
          {uploading && spinner}
        </div>
        <div className="space-y-2 p-3">
          {uploadButton(p.file_path ? t.photos.replace : t.photos.upload, p)}
          <Input
            key={`alt-${p.id}-${p.alt_text}`}
            defaultValue={p.alt_text ?? ""}
            placeholder={t.photos.alt}
            aria-label={t.photos.alt}
            className="sm:h-8 sm:text-[13px]"
            onBlur={(e) => e.target.value.trim() !== (p.alt_text ?? "") && patch(p, { alt_text: e.target.value.trim() || null }, t.photos.altSaved)}
          />
          {!p.file_path && (
            <Input
              key={`hint-${p.id}-${p.hint}`}
              defaultValue={p.hint ?? ""}
              placeholder={t.photos.hint}
              aria-label={t.photos.hint}
              className="sm:h-8 sm:text-[13px]"
              onBlur={(e) => e.target.value.trim() !== (p.hint ?? "") && patch(p, { hint: e.target.value.trim() || null }, t.photos.hintSaved)}
            />
          )}
          <div className="flex flex-wrap items-center gap-1">
            {index !== null && (
              <>
                <Button size="sm" variant="ghost" className="max-sm:w-11 max-sm:px-0 sm:px-2" disabled={index === 0 || Boolean(busy)} onClick={() => move(index, -1)} aria-label={t.photos.moveLeft}>
                  <ArrowLeft className="size-4" aria-hidden />
                </Button>
                <Button size="sm" variant="ghost" className="max-sm:w-11 max-sm:px-0 sm:px-2" disabled={index === gallery.length - 1 || Boolean(busy)} onClick={() => move(index, 1)} aria-label={t.photos.moveRight}>
                  <ArrowRight className="size-4" aria-hidden />
                </Button>
              </>
            )}
            {!p.is_cover && p.file_path && (
              <Button size="sm" variant="ghost" className="max-sm:w-11 max-sm:px-0 sm:px-2" disabled={Boolean(busy)} onClick={() => patch(p, { is_cover: true }, t.photos.coverChanged)} title={t.photos.useAsCover}>
                <Star className="size-4" aria-hidden />
              </Button>
            )}
            <span className="flex-1" />
            {p.file_path && (
              <Button
                size="sm"
                variant="ghost"
                className="max-sm:w-11 max-sm:px-0 sm:px-2"
                disabled={Boolean(busy)}
                title={t.photos.remove}
                onClick={() => window.confirm(t.photos.confirmRemove) && run(`del-${p.id}`, () => adminFetch(`/photos/${p.id}?keep_slot=true`, { method: "DELETE" }), t.photos.removed)}
              >
                <X className="size-4" aria-hidden />
              </Button>
            )}
            {!p.is_cover && (
              <Button
                size="sm"
                variant="ghost"
                className="text-danger max-sm:w-11 max-sm:px-0 sm:px-2"
                disabled={Boolean(busy)}
                title={t.photos.deleteSlot}
                onClick={() => window.confirm(t.photos.confirmDeleteSlot) && run(`del-${p.id}`, () => adminFetch(`/photos/${p.id}?keep_slot=false`, { method: "DELETE" }), t.photos.slotDeleted)}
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
      title={`${t.photos.title} (${own + (siteCover ? 1 : 0) + siteGallery.length})`}
      action={
        <>
          <Button size="sm" onClick={() => addInput.current?.click()} loading={busy === "upload-new"}>
            <ImagePlus className="size-4" aria-hidden /> {t.photos.add}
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
      <div className="p-4 sm:p-5">
        <p className="mb-4 text-sm text-ink-muted">
          {fill(t.photos.rules, { mb: MAX_MB })} {(siteCover || siteGallery.length > 0) && t.photos.siteRule}
        </p>
        <ul className={"grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3"}>
          {siteCover ? siteTile(siteCover, true) : cover && tile(cover, null)}
          {siteGallery.map((p) => siteTile(p, false))}
          {gallery.map((p, i) => tile(p, i))}
        </ul>
      </div>
    </Card>
  );
}
