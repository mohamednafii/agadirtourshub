/**
 * Builds every optimised image in /public/images and the app icons from the
 * source assets in /assets-src.
 *
 *   npm run images
 *
 * Photos are exported at their native resolution and never upscaled; next/image
 * generates the responsive sizes. Originals live in /assets-src/<section>/.
 * Replaced sources are kept in /assets-src/_retired/ and are not published.
 */
import sharp from "sharp";
import fs from "node:fs/promises";
import path from "node:path";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1")), "..");
const SRC = path.join(ROOT, "assets-src");
const OUT = path.join(ROOT, "public", "images");
const APP = path.join(ROOT, "app");

const src = (...p) => path.join(SRC, ...p);
const out = (...p) => path.join(OUT, ...p);

async function ensureDir(file) {
  await fs.mkdir(path.dirname(file), { recursive: true });
}

/* ------------------------------------------------------------------ */
/* Logo                                                                */
/* ------------------------------------------------------------------ */

const LOGO = src("brand", "logo-original.png");
// Regions measured from the official 1536×1024 artwork.
const EMBLEM = { left: 281, top: 106, width: 909, height: 610 };
const WORDMARK = { left: 120, top: 716, width: 1296, height: 199 }; // wordmark + tagline

/** Convert a white-background RGB buffer to RGBA by "un-blending" white. */
function unblendWhite(rgb, width, height, { keepOpaque } = {}) {
  const outBuf = Buffer.alloc(width * height * 4);
  for (let i = 0, p = 0; i < rgb.length; i += 3, p++) {
    const r = rgb[i], g = rgb[i + 1], b = rgb[i + 2];
    const o = p * 4;
    if (keepOpaque && keepOpaque[p]) {
      outBuf[o] = r; outBuf[o + 1] = g; outBuf[o + 2] = b; outBuf[o + 3] = 255;
      continue;
    }
    const a = (255 - Math.min(r, g, b)) / 255;
    if (a < 0.02) { outBuf[o + 3] = 0; continue; }
    outBuf[o] = Math.round((r - 255 * (1 - a)) / a);
    outBuf[o + 1] = Math.round((g - 255 * (1 - a)) / a);
    outBuf[o + 2] = Math.round((b - 255 * (1 - a)) / a);
    outBuf[o + 3] = Math.round(a * 255);
  }
  return outBuf;
}

/** Pixels NOT connected to the image border through near-white pixels. */
function interiorMask(rgb, width, height, threshold = 225) {
  const isLight = (p) => Math.min(rgb[p * 3], rgb[p * 3 + 1], rgb[p * 3 + 2]) > threshold;
  const exterior = new Uint8Array(width * height);
  const stack = [];
  for (let x = 0; x < width; x++) stack.push(x, (height - 1) * width + x);
  for (let y = 0; y < height; y++) stack.push(y * width, y * width + width - 1);
  while (stack.length) {
    const p = stack.pop();
    if (exterior[p] || !isLight(p)) continue;
    exterior[p] = 1;
    const x = p % width, y = (p / width) | 0;
    if (x > 0) stack.push(p - 1);
    if (x < width - 1) stack.push(p + 1);
    if (y > 0) stack.push(p - width);
    if (y < height - 1) stack.push(p + width);
  }
  // Grow the exterior by 2px so antialiased edges get un-blended too.
  const grown = new Uint8Array(exterior);
  for (let pass = 0; pass < 2; pass++) {
    const prev = new Uint8Array(grown);
    for (let p = 0; p < prev.length; p++) {
      if (prev[p]) continue;
      const x = p % width;
      if ((x > 0 && prev[p - 1]) || (x < width - 1 && prev[p + 1]) || prev[p - width] || prev[p + width]) grown[p] = 1;
    }
  }
  const interior = new Uint8Array(width * height);
  for (let p = 0; p < interior.length; p++) interior[p] = grown[p] ? 0 : 1;
  return interior;
}

async function rawRegion(region) {
  const { data, info } = await sharp(LOGO).removeAlpha().extract(region).raw().toBuffer({ resolveWithObject: true });
  return { data, width: info.width, height: info.height };
}

async function buildLogos() {
  const emblem = await rawRegion(EMBLEM);
  const word = await rawRegion(WORDMARK);

  // Transparent emblem (interior whites such as the buildings stay opaque).
  const emblemRGBA = unblendWhite(emblem.data, emblem.width, emblem.height, {
    keepOpaque: interiorMask(emblem.data, emblem.width, emblem.height),
  });
  const emblemPng = await sharp(emblemRGBA, { raw: { width: emblem.width, height: emblem.height, channels: 4 } }).png().toBuffer();

  // Transparent wordmark, original colours.
  const wordRGBA = unblendWhite(word.data, word.width, word.height);
  // Reversed wordmark for dark backgrounds: navy ink → white, orange kept.
  const wordLight = Buffer.from(wordRGBA);
  for (let o = 0; o < wordLight.length; o += 4) {
    if (wordLight[o + 3] === 0) continue;
    const r = wordLight[o], b = wordLight[o + 2];
    const isOrange = r > 180 && r > b + 60;
    if (!isOrange) { wordLight[o] = 255; wordLight[o + 1] = 255; wordLight[o + 2] = 255; }
  }

  const toPng = (buf) => sharp(buf, { raw: { width: word.width, height: word.height, channels: 4 } }).png().toBuffer();
  const wordPng = await toPng(wordRGBA);
  const wordLightPng = await toPng(wordLight);

  // Horizontal lockup: emblem left, original wordmark + tagline right.
  const blockH = word.height;
  const emblemH = Math.round(blockH * 1.22);
  const emblemW = Math.round((emblem.width / emblem.height) * emblemH);
  const gap = 36;
  const W = emblemW + gap + word.width;
  const H = emblemH;
  const emblemResized = await sharp(emblemPng).resize(emblemW, emblemH, { kernel: "lanczos3" }).png().toBuffer();

  for (const [name, wordmark] of [["logo-lockup.png", wordPng], ["logo-lockup-light.png", wordLightPng]]) {
    const file = out("brand", name);
    await ensureDir(file);
    const composed = await sharp({ create: { width: W, height: H, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
      .composite([
        { input: emblemResized, left: 0, top: 0 },
        { input: wordmark, left: emblemW + gap, top: Math.round((H - blockH) / 2) + 4 },
      ])
      .png()
      .toBuffer();
    await sharp(composed)
      .resize(Math.round(W / 2), null, { kernel: "lanczos3" }) // ~2x the max display width
      .png({ compressionLevel: 9, palette: false })
      .toFile(file);
    console.log("✓", path.relative(ROOT, file));
  }

  // Full stacked logo (used for structured data / OG fallbacks).
  await sharp(LOGO).resize(768).png({ compressionLevel: 9 }).toFile(out("brand", "logo.png"));

  // App icons from the emblem.
  const square = async (size, bg) => {
    const pad = Math.round(size * 0.06);
    const inner = await sharp(emblemPng).resize(size - pad * 2, size - pad * 2, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer();
    return sharp({ create: { width: size, height: size, channels: 4, background: bg } }).composite([{ input: inner, left: pad, top: pad }]).png();
  };
  // Palette PNGs keep the favicon light (~20 KB instead of ~200 KB).
  const iconPng = { compressionLevel: 9, palette: true, quality: 90, effort: 10 };
  await sharp(await (await square(256, { r: 0, g: 0, b: 0, alpha: 0 })).toBuffer()).png(iconPng).toFile(path.join(APP, "icon.png"));
  await sharp(await (await square(180, { r: 255, g: 255, b: 255, alpha: 1 })).toBuffer()).png(iconPng).toFile(path.join(APP, "apple-icon.png"));
  console.log("✓ app/icon.png, app/apple-icon.png");
}

/* ------------------------------------------------------------------ */
/* Photography                                                         */
/* ------------------------------------------------------------------ */

/**
 * Exports a photo at its native resolution (never enlarged) as high-quality
 * WebP. next/image then serves responsive AVIF/WebP derivatives from it.
 * A light, uniform saturation trim keeps the set consistent — the supplied
 * renders run hot, and the art direction asks for natural colour.
 */
async function photo(input, output, { extract, saturation = 0.94, quality = 88 } = {}) {
  await ensureDir(output);
  let img = sharp(input).rotate();
  if (extract) img = img.extract(extract);
  const info = await img
    .modulate({ saturation })
    .webp({ quality, effort: 6, smartSubsample: true })
    .toFile(output);
  console.log("✓", path.relative(ROOT, output), `${info.width}x${info.height}`);
  return info;
}

/** Interim images from the original asset pack: native size, no upscaling. */
async function legacy(input, output) {
  await ensureDir(output);
  const info = await sharp(input).webp({ quality: 90, effort: 6 }).toFile(output);
  console.log("• (interim, low-res)", path.relative(ROOT, output), `${info.width}x${info.height}`);
}

const HERO = src("hero", "agadir-promenade-kasbah-sunset.png"); // 1672×941

async function buildPhotos() {
  // Start clean so retired images never linger in /public.
  for (const dir of ["hero", "destinations", "activities", "fleet", "excursions", "transfers"]) {
    await fs.rm(out(dir), { recursive: true, force: true });
  }

  // Hero — Agadir's seafront promenade at sunset, kasbah hill above the bay.
  await photo(HERO, out("hero", "agadir-promenade-kasbah-sunset.webp"), { saturation: 0.9 });
  // Final CTA — Agadir bay at sunset.
  await photo(src("hero", "agadir-bay-sunset-panorama.png"), out("hero", "agadir-bay-sunset-panorama.webp"), { saturation: 0.9 });

  // Destinations. The Agadir seafront shot is cropped at x=1150 so the
  // third-party vehicle on the right is excluded entirely, and below most
  // of the empty sky so the tile shows the hills, town and beach.
  await photo(src("destinations", "agadir-seafront-beach.png"), out("destinations", "agadir-seafront-beach.webp"), {
    extract: { left: 0, top: 190, width: 1150, height: 658 },
  });
  await photo(src("destinations", "taghazout-surf-village.png"), out("destinations", "taghazout-surf-village.webp"), { saturation: 0.92 });
  await photo(src("destinations", "paradise-valley-rock-pools.png"), out("destinations", "paradise-valley-rock-pools.webp"), { saturation: 0.86 });
  for (const name of ["essaouira", "marrakech"]) {
    await legacy(src("destinations", `${name}.webp`), out("destinations", `${name}.webp`));
  }

  // Excursions & transfers.
  await photo(src("excursions", "peugeot-traveller-agadir-kasbah.png"), out("excursions", "private-driver-peugeot-traveller-agadir.webp"));
  await photo(src("transfers", "peugeot-traveller-sunset-riad.png"), out("transfers", "peugeot-traveller-sunset-transfer.webp"));

  // Fleet — the company's two vehicles, same 1448×1086 framing.
  await photo(src("fleet", "ford-tourneo-custom-agadir-coast.png"), out("fleet", "ford-tourneo-custom-agadir-coast.webp"));
  await photo(src("fleet", "peugeot-traveller-moroccan-riad.png"), out("fleet", "peugeot-traveller-moroccan-riad.webp"));

  // Activities — still the low-resolution asset-pack crops (see LAUNCH-CHECKLIST).
  for (const name of ["quad-biking", "camel-riding", "horse-riding", "surfing", "sandboarding"]) {
    await legacy(src("activities", `${name}.webp`), out("activities", `${name}.webp`));
  }

  // Open Graph image 1200×630 (downscaled from the hero, never enlarged).
  const og = await sharp(HERO).extract({ left: 0, top: 30, width: 1672, height: 878 }).resize(1200, 630, { kernel: "lanczos3" }).modulate({ saturation: 0.95 }).toBuffer();
  await sharp(og).jpeg({ quality: 84, mozjpeg: true }).toFile(path.join(APP, "opengraph-image.jpg"));
  console.log("✓ app/opengraph-image.jpg");
}

await buildLogos();
await buildPhotos();
