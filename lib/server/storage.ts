import { createHash, randomBytes } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { env } from "./env";
import { HttpError } from "./http";

/**
 * Photo uploads: checked and converted to WebP (max 2000 px, metadata and
 * GPS removed), then saved in UPLOAD_DIR/experiences and served at
 * /uploads/experiences/<name>.webp, or sent to Cloudinary (STORAGE=cloudinary).
 */

const MAX_SIDE = 2000;
const WEBP_QUALITY = 82;
const ALLOWED_FORMATS = new Set(["jpeg", "png", "webp"]);
export const LOCAL_PREFIX = "/uploads/";

export interface StoredImage {
  path: string; // what goes in experience_photos.file_path
  width: number;
  height: number;
}

async function toWebp(data: Buffer): Promise<{ webp: Buffer; width: number; height: number }> {
  let format: string | undefined;
  try {
    format = (await sharp(data, { limitInputPixels: 60_000_000 }).metadata()).format;
  } catch {
    throw new HttpError(422, "This file is not a valid image");
  }
  if (!format || !ALLOWED_FORMATS.has(format)) throw new HttpError(422, "Use a JPG, PNG or WebP photo");
  try {
    const { data: webp, info } = await sharp(data, { limitInputPixels: 60_000_000 })
      .rotate() // apply the camera orientation, then drop all metadata
      .resize({ width: MAX_SIDE, height: MAX_SIDE, fit: "inside", withoutEnlargement: true })
      .webp({ quality: WEBP_QUALITY, effort: 5 })
      .toBuffer({ resolveWithObject: true });
    return { webp, width: info.width, height: info.height };
  } catch {
    throw new HttpError(422, "This file is not a valid image");
  }
}

function experiencesDir(): string {
  return path.join(env.uploadDir, "experiences");
}

async function cloudinaryUpload(webp: Buffer, publicId: string): Promise<string> {
  const c = env.cloudinary;
  const timestamp = String(Math.floor(Date.now() / 1000));
  const params: Record<string, string> = { folder: c.folder, public_id: publicId, timestamp };
  const toSign = Object.keys(params).sort().map((k) => `${k}=${params[k]}`).join("&") + c.apiSecret;
  const form = new FormData();
  for (const [k, v] of Object.entries(params)) form.set(k, v);
  form.set("api_key", c.apiKey);
  form.set("signature", createHash("sha1").update(toSign).digest("hex"));
  form.set("file", new Blob([new Uint8Array(webp)], { type: "image/webp" }), `${publicId}.webp`);
  const res = await fetch(`https://api.cloudinary.com/v1_1/${c.cloudName}/image/upload`, {
    method: "POST",
    body: form,
    signal: AbortSignal.timeout(60_000),
  }).catch(() => null);
  if (!res?.ok) {
    console.error("[photos] Cloudinary upload failed", res?.status, await res?.text().catch(() => ""));
    throw new HttpError(502, "Photo storage is unavailable, try again");
  }
  return ((await res.json()) as { secure_url: string }).secure_url;
}

export async function savePhoto(file: File): Promise<StoredImage> {
  const limit = env.maxUploadMb * 1024 * 1024;
  if (file.size > limit) throw new HttpError(422, `Photo is larger than ${env.maxUploadMb} MB`);
  if (file.size === 0) throw new HttpError(422, "Empty file");
  const { webp, width, height } = await toWebp(Buffer.from(await file.arrayBuffer()));
  const name = randomBytes(10).toString("hex");
  if (env.storage === "cloudinary") return { path: await cloudinaryUpload(webp, name), width, height };
  await mkdir(experiencesDir(), { recursive: true });
  await writeFile(path.join(experiencesDir(), `${name}.webp`), webp);
  return { path: `${LOCAL_PREFIX}experiences/${name}.webp`, width, height };
}

/** Removes a file stored on this server. Site images (/images/...) and Cloudinary files are left alone. */
export async function deletePhotoFile(filePath: string | null | undefined): Promise<void> {
  if (!filePath?.startsWith(`${LOCAL_PREFIX}experiences/`)) return;
  const file = path.join(experiencesDir(), path.basename(filePath));
  await unlink(file).catch((err: NodeJS.ErrnoException) => {
    if (err.code !== "ENOENT") console.warn("[photos] Could not delete", file);
  });
}

/** Absolute path of an uploaded file, or null if the URL path is not a safe upload path. */
export function resolveUpload(parts: string[]): string | null {
  if (parts.length !== 2 || parts[0] !== "experiences" || !/^[a-f0-9]{20}\.webp$/.test(parts[1])) return null;
  return path.join(experiencesDir(), parts[1]);
}
