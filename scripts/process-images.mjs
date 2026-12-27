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

// Vector sources: logo.svg, logo-white.svg, logo-mark.svg. The website draws the
// logo itself (components/layout/logo-paths.ts); these files are for everything else.
const BRAND = "#111111";

async function buildLogos() {
  await ensureDir(out("brand", "logo.svg"));
  for (const name of ["logo.svg", "logo-white.svg", "logo-mark.svg"]) await fs.copyFile(src("brand", name), out("brand", name));

  const markSvg = await fs.readFile(src("brand", "logo-mark.svg"), "utf8");
  const mark = (size, color) => sharp(Buffer.from(markSvg.replaceAll(BRAND, color)), { density: (72 * size) / 64 }).resize(size, size).png().toBuffer();
  const tile = (size, background) => sharp({ create: { width: size, height: size, channels: 4, background } });
  const png = { compressionLevel: 9, palette: true, quality: 95, effort: 10 };

  // Square logo for search engines: the mark on white.
  await tile(768, "#ffffff").composite([{ input: await mark(600, BRAND) }]).png(png).toFile(out("brand", "logo.png"));

  // Browser tab: white hill and a thin white edge, so it also reads on dark tabs.
  const disc = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256"><circle cx="128" cy="128" r="128" fill="#fff"/></svg>');
  await tile(256, { r: 0, g: 0, b: 0, alpha: 0 }).composite([{ input: disc }, { input: await mark(236, BRAND) }]).png(png).toFile(path.join(APP, "icon.png"));
  // Phone home screen: white on blue.
  await tile(180, BRAND).composite([{ input: await mark(116, "#ffffff") }]).png(png).toFile(path.join(APP, "apple-icon.png"));
  console.log("✓ logo files, app/icon.png, app/apple-icon.png");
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
}

/**
 * Editorial photography (public domain / CC BY — sources and credits in
 * data/photos.ts). Capped at 2880 px; light tone adjustments only.
 */
async function buildEditorial(only = []) {
  const dir = src("editorial");
  if (!only.length) await fs.rm(out("editorial"), { recursive: true, force: true });
  const tone = {
    "paradise-valley-pool": { brightness: 1.22, saturation: 1.04 },
    dunes: { saturation: 0.86 },
    "dunes-shadows": { saturation: 0.86 },
    "taghazout-boats": { saturation: 0.92 },
    "taghazout-camel": { saturation: 0.92 },
    "moroccan-tagine": { saturation: 0.78 },
    "desert-tea": { saturation: 0.92 },
    "tamri-dunes": { saturation: 1.3, brightness: 1.08 },
    "taroudant-walls": { saturation: 0.88 },
    "taroudant-souk": { saturation: 0.86 },
    "taroudant-spices": { saturation: 0.86 },
  };
  for (const file of (await fs.readdir(dir)).sort()) {
    const name = path.parse(file).name;
    if (only.length && !only.includes(name)) continue;
    const target = out("editorial", `${name}.webp`);
    await ensureDir(target);
    const info = await sharp(path.join(dir, file))
      .rotate()
      .resize({ width: 2880, height: 2880, fit: "inside", withoutEnlargement: true })
      .modulate(tone[name] ?? {})
      .webp({ quality: 84, effort: 5, smartSubsample: true })
      .toFile(target);
    console.log("✓", path.relative(ROOT, target), `${info.width}x${info.height}`);
  }
}

/** The business's own photos (assets-src/sunshine), toned down to sit with the rest of the site. */
const CLIENT = {
  1: "timlaline-rider",
  2: "timlaline-crew",
  3: "timlaline-quad-red",
  4: "timlaline-quad-teal",
  5: "timlaline-quads-pair",
};

async function buildClient() {
  for (const [file, name] of Object.entries(CLIENT)) {
    await photo(src("sunshine", `${file}.jpg`), out("client", `${name}.webp`), { saturation: 0.88, quality: 86 });
  }
}

/**
 * The camel riders alone, cut out of the hero photo so the title can sit
 * behind them. The riders are far darker or more saturated than the pale
 * dust around them, so a soft threshold on both isolates them.
 */
async function buildHeroCutout() {
  const { data, info } = await sharp(out("editorial", "camel-riders-dust.webp")).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  const alpha = Buffer.alloc(w * h);
  const ramp = (v, a, b) => Math.max(0, Math.min(1, (v - a) / (b - a)));
  for (let i = 0, p = 0; p < w * h; i += 3, p++) {
    const y = p / w / h;
    if (y < 0.26 || y > 0.58) continue; // only the part the title can touch
    const r = data[i], g = data[i + 1], b = data[i + 2];
    const luma = 0.299 * r + 0.587 * g + 0.114 * b;
    const chroma = Math.max(r, g, b) - Math.min(r, g, b);
    alpha[p] = Math.round(255 * ramp(-y, -0.58, -0.52) * Math.max(ramp(luma, 176, 138), ramp(chroma, 62, 92)));
  }
  // Close pinholes inside the figures, keep the edge soft.
  const mask = await sharp(alpha, { raw: { width: w, height: h, channels: 1 } }).median(5).blur(0.8).toColourspace("b-w").raw().toBuffer();
  const target = out("editorial", "camel-riders-cutout.webp");
  await sharp(data, { raw: { width: w, height: h, channels: 3 } }).joinChannel(mask, { raw: { width: w, height: h, channels: 1 } }).webp({ quality: 84, alphaQuality: 90, effort: 5 }).toFile(target);
  console.log("✓", path.relative(ROOT, target));

  // Image shown when the site is shared.
  const logo = await sharp(src("brand", "logo.svg"), { density: 150 }).resize({ width: 380 }).png().toBuffer();
  await sharp(out("editorial", "camel-riders-dust.webp"))
    .extract({ left: 340, top: 330, width: 2540, height: 1333 })
    .resize(1200, 630)
    .composite([{ input: logo, left: 56, top: 48 }])
    .jpeg({ quality: 86 })
    .toFile(path.join(APP, "opengraph-image.jpg"));
  console.log("✓ app/opengraph-image.jpg");

  // Phones only see a slice of the shot. PHONE matches object-position 64% in Hero.tsx,
  // so the crop shows exactly what the full photo would, at a third of the weight.
  const cw = Math.round(h * 0.72);
  const PHONE = { left: Math.round((w - cw) * 0.64), top: 0, width: cw, height: h };
  for (const name of ["camel-riders-dust", "camel-riders-cutout"]) {
    await sharp(out("editorial", `${name}.webp`)).extract(PHONE).webp({ quality: 86, alphaQuality: 90, effort: 5 }).toFile(out("editorial", `${name}-phone.webp`));
    console.log("✓", `${name}-phone.webp`, `${cw}x${h}`);
  }
}

// `npm run images -- logo` rebuilds the logo files and icons.
// `npm run images -- client` rebuilds the business's own photos.
// `npm run images -- editorial [names]` rebuilds only the editorial set, or some photos of it.
const [only, ...names] = process.argv.slice(2);
if (!only || only === "logo") await buildLogos();
if (!only) await buildPhotos();
if (!only || only === "client") await buildClient();
if (!only || only === "editorial") await buildEditorial(names);
if (!only || only === "cutout" || (only === "editorial" && (!names.length || names.includes("camel-riders-dust")))) await buildHeroCutout();
