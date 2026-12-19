/**
 * Turns the original photos (kept out of the repo, in .work/photos/) into the small, toned WebP files the page inlines.
 * engine/assets/photos/manifest.json says, per photo: the original, the output size, an optional crop and the alt text.
 * Every photo gets the same treatment so they read as one set: slightly desaturated, a touch darker, WebP.
 * Usage: tsx tools/images/process.ts [--src .work/photos]
 */
import { existsSync, statSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";
import { manifest, PHOTO_DIR } from "../lib/photos.ts";

const args = process.argv.slice(2);
const src = args.includes("--src") ? args[args.indexOf("--src") + 1] : ".work/photos";

let total = 0;
for (const e of manifest()) {
  const from = join(src, e.source);
  const to = join(PHOTO_DIR, e.file);
  if (!existsSync(from)) { console.warn(`skip ${e.key}: no original at ${from}`); continue; }
  let img = sharp(from).rotate();
  const crop = e.crop; // left, top, width, height as fractions
  if (crop) {
    const m = await sharp(from).metadata();
    const W = m.width!, H = m.height!;
    img = img.extract({ left: Math.round(crop[0] * W), top: Math.round(crop[1] * H), width: Math.round(crop[2] * W), height: Math.round(crop[3] * H) });
  }
  img = img.resize(e.width, e.height, { fit: "cover", position: "centre" });
  // Banners sit behind a scrim and text: a slight softening keeps them calm and small.
  if (e.width > 1000) img = img.blur(0.6);
  await img
    .modulate({ saturation: 0.86, brightness: 0.98 })
    .webp({ quality: e.width > 1000 ? 46 : 50, effort: 6, smartSubsample: true })
    .toFile(to);
  const kb = statSync(to).size / 1024;
  total += kb;
  console.log(`${e.file}: ${e.width}x${e.height}, ${kb.toFixed(0)} KB`);
}
console.log(`total ${total.toFixed(0)} KB (about ${(total * 4 / 3).toFixed(0)} KB inlined)`);
