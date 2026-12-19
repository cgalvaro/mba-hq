/** Reads engine/assets/photos: the manifest (with each credit) and the processed WebP files, for inlining into the page. */
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { CPhoto } from "../../engine/src/types.ts";

export const PHOTO_DIR = "engine/assets/photos";

export interface PhotoEntry { credit?: { title: string; page: string; author: string; licence: string }; key: string; file: string; alt: string; pos?: string; match?: string[]; width: number; height: number; source: string; crop?: [number, number, number, number] }

export function manifest(dir = PHOTO_DIR): PhotoEntry[] {
  const f = join(dir, "manifest.json");
  return existsSync(f) ? (JSON.parse(readFileSync(f, "utf8")) as PhotoEntry[]) : [];
}

export function loadPhotos(dir = PHOTO_DIR): { photos: Record<string, CPhoto> } {
  const photos: Record<string, CPhoto> = {};
  for (const e of manifest(dir)) {
    const f = join(dir, e.file);
    if (!existsSync(f)) continue;
    photos[e.key] = { src: `data:image/webp;base64,${readFileSync(f).toString("base64")}`, alt: e.alt, ...(e.pos ? { pos: e.pos } : {}), ...(e.match ? { match: e.match } : {}), ...(e.credit ? { credit: e.credit } : {}) };
  }
  return { photos };
}
