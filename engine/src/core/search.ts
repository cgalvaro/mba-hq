/** Full-text search over pages, tasks and deadlines. Pure. */
import type { CData } from "../types.ts";

export interface Hit { kind: "page" | "heading" | "task" | "deadline"; title: string; where: string; snippet: string; href: string; score: number }

const GROUPS: Record<string, string> = { "interview-wiki": "Interview wiki" };
export const groupLabel = (n: string) => GROUPS[n] || n.replace(/^\d+[-_ ]+/, "").replace(/[-_]+/g, " ").replace(/^./, (c) => c.toUpperCase());

export const norm = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export function snippet(text: string, terms: string[], width = 190): string {
  const n = norm(text);
  let at = -1;
  for (const t of terms) { at = n.indexOf(t); if (at >= 0) break; }
  const start = Math.max(0, at - 60);
  return (start > 0 ? "…" : "") + text.slice(start, start + width).trim() + (start + width < text.length ? "…" : "");
}

export const terms = (q: string) => norm(q).split(/\s+/).filter((t) => t.length > 1);

export function search(data: Pick<CData, "pages" | "tasks" | "deadlines" | "sections">, query: string, limit = 50): Hit[] {
  const ts = terms(query);
  if (!ts.length) return [];
  const hits: Hit[] = [];
  const sectionTitle = new Map(data.sections.map((s) => [s.id, s.title]));
  /** Every term must appear somewhere; title matches weigh most. */
  const score = (title: string, mid: string, body: string): number => {
    const a = norm(title), b = norm(mid), c = norm(body);
    let s = 0;
    for (const t of ts) {
      const inA = a.includes(t), inB = b.includes(t), inC = c.includes(t);
      if (!inA && !inB && !inC) return 0;
      s += (inA ? 10 : 0) + (inB ? 4 : 0) + Math.min(4, c.split(t).length - 1);
    }
    return s;
  };
  for (const p of data.pages) {
    const where = [p.section === "strategy" ? "Plan" : sectionTitle.get(p.section), ...p.group.map(groupLabel)].join(" · ");
    const sc = score(p.title, `${p.summary || ""} ${p.headings.join(" ")}`, p.text);
    if (sc) hits.push({ kind: "page", title: p.title, where, snippet: snippet(p.text || p.summary || "", ts), href: `#/${p.id}`, score: sc + 3 });
    p.toc.forEach((h) => {
      if (ts.every((t) => norm(h.text).includes(t))) hits.push({ kind: "heading", title: h.text, where: `${where} · ${p.title}`, snippet: "", href: `#/${p.id}/@${h.id}`, score: 6 * ts.length });
    });
  }
  for (const t of data.tasks) {
    const sc = score(t.title, t.id, t.notes || "");
    if (sc) hits.push({ kind: "task", title: t.title, where: sectionTitle.get(t.track) || t.track, snippet: t.notes || "", href: `#/task/${encodeURIComponent(t.id)}`, score: sc });
  }
  for (const d of data.deadlines) {
    const sc = score(d.title, d.id, d.notes || "");
    if (sc) hits.push({ kind: "deadline", title: d.title, where: `${sectionTitle.get(d.track) || d.track} · ${d.date}`, snippet: d.notes || "", href: `#/date/${encodeURIComponent(d.id)}`, score: sc });
  }
  return hits.sort((a, b) => b.score - a.score).slice(0, limit);
}
