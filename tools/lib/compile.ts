/**
 * Compiles the content tree (CLAUDE.md layout) and the data/ YAML files into the app data, validating each against the schema.
 * Pure and browser-safe: it reads through a `Files` view, which is the file system at build time (load.ts)
 * or the daro-db tree the app fetches at runtime.
 */
import { parse } from "yaml";
import type { z } from "zod";
import type { CData, CDeadline, CGmatEntry, CMilestone, CPage, CScores, CSection, CTask, CTrackInfo, CWindow, CFigures, SectionId } from "../../engine/src/types.ts";
import * as S from "../schema/content.ts";
import { render } from "./md.ts";

export interface Issue { level: "error" | "warn"; file: string; message: string }

export const SECTIONS: { id: SectionId; title: string }[] = [
  { id: "profile", title: "Profile" },
  { id: "scholarships", title: "Scholarships" },
  { id: "gmat", title: "GMAT" },
  { id: "mba", title: "MBA" },
  { id: "strategy", title: "Strategy" },
];

/** Files and folders starting with "_" or "." are private or work in progress (data/_inbox, _ORIGINAL files) and are skipped. */
const skipped = (name: string) => name.startsWith("_") || name.startsWith(".");

/** A read-only view of a content tree. Paths are relative and use "/". */
export interface Files { paths: string[]; read(path: string): string | undefined }

/** The Markdown pages under `dir`, sorted, skipping any path part that starts with "_" or ".". */
function walk(files: Files, dir: string): string[] {
  return files.paths
    .filter((p) => p.startsWith(dir + "/") && p.toLowerCase().endsWith(".md") && !p.split("/").some(skipped))
    .sort();
}

const basename = (p: string) => p.slice(p.lastIndexOf("/") + 1);

const FM = /^\uFEFF?---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/;

export interface Front { meta: Record<string, unknown> | null; body: string; error?: string }

export function splitFrontMatter(src: string): Front {
  const m = src.match(FM);
  if (!m) return { meta: null, body: src.replace(/^\uFEFF/, "") };
  const body = src.slice(m[0].length);
  try {
    const meta = parse(m[1]);
    if (meta == null) return { meta: {}, body };
    if (typeof meta !== "object" || Array.isArray(meta)) return { meta: null, body, error: "front matter is not a YAML mapping" };
    return { meta: meta as Record<string, unknown>, body };
  } catch (e) {
    return { meta: null, body, error: `front matter YAML does not parse: ${(e as Error).message.split("\n")[0]}` };
  }
}

const fmtIssues = (e: z.ZodError, prefix = "") => e.issues.slice(0, 8).map((i) => `${prefix}${i.path.join(".") || "(root)"}: ${i.message}`);

/** "interview-wiki" → "Interview wiki". */
export const humanize = (s: string) => {
  const t = s.replace(/^\d+[-_ ]+/, "").replace(/[-_]+/g, " ").trim();
  return t ? t[0].toUpperCase() + t.slice(1) : s;
};

export function loadPage(files: Files, rel: string, section: SectionId, issues: Issue[]): CPage | null {
  const id = rel.replace(/\.md$/i, "");
  const parts = id.split("/");
  const group = parts.slice(1, -1);
  const src = files.read(rel) ?? "";
  const fm = splitFrontMatter(src);
  if (fm.error) { issues.push({ level: "error", file: rel, message: fm.error }); return null; }

  let meta: S.PageMeta;
  let hasMeta = true;
  if (fm.meta) {
    const r = S.PageMeta.safeParse(fm.meta);
    if (!r.success) {
      for (const m of fmtIssues(r.error, "front matter ")) issues.push({ level: "error", file: rel, message: m });
      return null;
    }
    meta = r.data;
  } else {
    hasMeta = false;
    const h = fm.body.match(/^\s{0,3}#{1,6}\s+(.+?)\s*#*\s*$/m);
    const title = h ? h[1].replace(/[*_`]/g, "").trim() : humanize(basename(id));
    meta = { title };
    issues.push({ level: "warn", file: rel, message: `no front matter; title taken from ${h ? "the first heading" : "the file name"}: "${title}"` });
  }

  const r = render(fm.body, id, meta.title);
  const asks = (fm.body.match(/\[\s*[ÁA]LVARO\s*:/g) || []).length;
  if (meta.status === "pending-input" && !r.pending.length) {
    issues.push({ level: "warn", file: rel, message: 'status is pending-input but there is no "> Pending:" line saying what is missing' });
  }
  return {
    id, section, group, title: meta.title, summary: meta.summary, short: meta.short, order: meta.order ?? 1000, status: meta.status, updated: meta.updated,
    html: r.html, toc: r.toc, text: r.text, headings: r.headings, pending: r.pending, meta: hasMeta,
    ...(asks ? { asks } : {}),
  };
}

function readYaml(files: Files, rel: string, issues: Issue[]): unknown {
  const src = files.read(rel);
  if (src === undefined) return undefined;
  try {
    return parse(src);
  } catch (e) {
    issues.push({ level: "error", file: rel, message: `YAML does not parse: ${(e as Error).message.split("\n")[0]}` });
    return undefined;
  }
}

/** Accepts a bare list, or a mapping that holds the list under `key`. Empty files give []. */
function asList(v: unknown, key: string, rel: string, issues: Issue[]): unknown[] {
  if (v == null) return [];
  if (Array.isArray(v)) return v;
  if (typeof v === "object" && Array.isArray((v as Record<string, unknown>)[key])) return (v as Record<string, unknown[]>)[key];
  if (typeof v === "object" && (v as Record<string, unknown>)[key] == null) return [];
  issues.push({ level: "error", file: rel, message: `expected a list of rows (or a mapping with a "${key}" list)` });
  return [];
}

/** Validates rows one by one, so one bad row does not hide the rest. Also rejects duplicate ids. */
function rows<T extends { id?: string }>(list: unknown[], schema: z.ZodType<T>, rel: string, issues: Issue[]): T[] {
  const out: T[] = [];
  const seen = new Set<string>();
  list.forEach((row, i) => {
    const name = row && typeof row === "object" && "id" in row ? `row ${i + 1} (${String((row as { id: unknown }).id)})` : `row ${i + 1}`;
    const r = schema.safeParse(row);
    if (!r.success) { for (const m of fmtIssues(r.error)) issues.push({ level: "error", file: rel, message: `${name}: ${m}` }); return; }
    const id = r.data.id;
    if (id) {
      if (seen.has(id)) { issues.push({ level: "error", file: rel, message: `${name}: duplicate id "${id}"` }); return; }
      seen.add(id);
    }
    out.push(r.data);
  });
  return out;
}

const pick = <T extends object>(o: T, keys: (keyof T)[]) => {
  const out: Partial<T> = {};
  for (const k of keys) if (o[k] !== undefined && o[k] !== null) out[k] = o[k];
  return out;
};

/** The private part of the app data: everything that comes from the content tree. */
export type Loaded = Omit<CData, "built" | "photos" | "study">;

export function compileContent(files: Files, issues: Issue[] = []): Loaded {
  const pages: CPage[] = [];
  const sections: CSection[] = [];
  for (const s of SECTIONS) {
    const list: CPage[] = [];
    for (const f of walk(files, s.id)) {
      const p = loadPage(files, f, s.id, issues);
      if (p) list.push(p);
    }
    list.sort((a, b) => a.group.join("/").localeCompare(b.group.join("/")) || a.order - b.order || a.title.localeCompare(b.title));
    pages.push(...list);
    sections.push({ id: s.id, title: s.title, pages: list.map((p) => p.id) });
  }
  const ids = new Set(pages.map((p) => p.id));

  const dl = asList(readYaml(files, "data/deadlines.yaml", issues), "deadlines", "data/deadlines.yaml", issues);
  const deadlines: CDeadline[] = rows(dl, S.Deadline, "data/deadlines.yaml", issues)
    .map((d) => pick(d, ["id", "title", "date", "track", "certainty", "source", "notes", "scope"]) as CDeadline)
    .sort((a, b) => a.date.localeCompare(b.date));

  const tl = asList(readYaml(files, "data/tasks.yaml", issues), "tasks", "data/tasks.yaml", issues);
  const tasks: CTask[] = rows(tl, S.Task, "data/tasks.yaml", issues).map((t) => {
    const out = pick(t, ["id", "title", "track", "status", "priority", "due", "page", "notes", "why", "when"]) as CTask;
    if (out.page) {
      const pid = out.page.split("#")[0].replace(/^\.?\//, "").replace(/\.md$/i, "");
      if (!ids.has(pid)) issues.push({ level: "warn", file: "data/tasks.yaml", message: `${t.id}: page "${out.page}" does not exist (yet)` });
      out.page = pid;
    }
    return out;
  });

  const nowOpen = tasks.filter((t) => t.when === "now" && t.status !== "done").length;
  if (nowOpen > 5) issues.push({ level: "warn", file: "data/tasks.yaml", message: `${nowOpen} open tasks are marked when: now; the home page shows five` });

  const gRaw = readYaml(files, "data/gmat-log.yaml", issues);
  let target: CScores | undefined;
  if (gRaw && typeof gRaw === "object" && !Array.isArray(gRaw) && (gRaw as Record<string, unknown>).target != null) {
    const raw = (gRaw as Record<string, unknown>).target;
    const r = S.GmatTarget.safeParse(typeof raw === "number" ? { total: raw } : raw);
    if (r.success) target = pick(r.data, ["total", "quant", "verbal", "data_insights"]);
    else for (const m of fmtIssues(r.error, "target.")) issues.push({ level: "error", file: "data/gmat-log.yaml", message: m });
  }
  const gl = asList(gRaw, "entries", "data/gmat-log.yaml", issues);
  const entries: CGmatEntry[] = rows(gl as unknown[], S.GmatEntry as z.ZodType<S.GmatEntry & { id?: string }>, "data/gmat-log.yaml", issues)
    .map((e) => pick(e, ["date", "kind", "source", "notes", "total", "quant", "verbal", "data_insights"]) as CGmatEntry)
    .sort((a, b) => a.date.localeCompare(b.date));

  const kl = asList(readYaml(files, "data/tracks.yaml", issues), "tracks", "data/tracks.yaml", issues);
  const tracks: CTrackInfo[] = rows(kl, S.TrackInfo as z.ZodType<S.TrackInfo & { id?: string }>, "data/tracks.yaml", issues)
    .map((k) => ({ ...pick(k, ["id", "name", "tagline", "status"]), facts: k.facts.map((f) => pick(f, ["label", "value", "note"])) }) as CTrackInfo);

  const rl = asList(readYaml(files, "data/roadmap.yaml", issues), "milestones", "data/roadmap.yaml", issues);
  const roadmap: CMilestone[] = rows(rl, S.Milestone, "data/roadmap.yaml", issues)
    .map((m) => pick(m, ["id", "track", "title", "when", "status", "optional", "note", "station"]) as CMilestone)
    .sort((a, b) => a.when.localeCompare(b.when));

  const wl = asList(readYaml(files, "data/windows.yaml", issues), "windows", "data/windows.yaml", issues);
  const windows: CWindow[] = rows(wl, S.Window as z.ZodType<S.Window>, "data/windows.yaml", issues)
    .map((w) => pick(w, ["id", "track", "group", "label", "start", "end", "kind", "certainty", "scope", "source"]) as CWindow)
    .sort((a, b) => a.start.localeCompare(b.start));

  const fl = asList(readYaml(files, "data/figures.yaml", issues), "figures", "data/figures.yaml", issues);
  const figures: CFigures[] = rows(fl, S.SchoolFigures as z.ZodType<S.SchoolFigures & { id?: string }>, "data/figures.yaml", issues)
    .map((f) => pick(f, ["page", "gmat", "gmat_kind", "class_size", "cost", "tuition_only", "third_party", "note"]) as CFigures);
  for (const f of figures) if (!ids.has(f.page)) issues.push({ level: "warn", file: "data/figures.yaml", message: `page "${f.page}" does not exist` });

  return { v: 1, sections, pages, deadlines, tasks, tracks, roadmap, windows, figures, gmat: { target, entries } };
}
