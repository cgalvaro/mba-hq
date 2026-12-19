/** Full-text search over a subject's compiled data. Pure. */
import type { CData } from "../types.ts";

export interface Hit { kind: "notes" | "concept" | "faq" | "exercise" | "question"; topic: string; title: string; snippet: string; href: string; score: number }

export const norm = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const strip = (h: string) => h.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();

function snippet(text: string, terms: string[]): string {
  const n = norm(text);
  let at = -1;
  for (const t of terms) { at = n.indexOf(t); if (at >= 0) break; }
  const start = Math.max(0, at - 70);
  return (start > 0 ? "…" : "") + text.slice(start, start + 200).trim() + (start + 200 < text.length ? "…" : "");
}

export function search(data: CData, query: string, limit = 40): Hit[] {
  const terms = norm(query).split(/\s+/).filter((t) => t.length > 1);
  if (!terms.length) return [];
  const hits: Hit[] = [];
  const score = (title: string, body: string): number => {
    const nt = norm(title), nb = norm(body);
    let s = 0;
    for (const t of terms) {
      const inTitle = nt.includes(t);
      if (!inTitle && !nb.includes(t)) return 0;
      s += inTitle ? 5 : 0;
      s += Math.min(4, nb.split(t).length - 1);
    }
    return s;
  };
  for (const t of data.topics) {
    for (const s of t.sections) {
      const sc = score(s.title, s.text);
      if (sc) hits.push({ kind: "notes", topic: t.id, title: s.title, snippet: snippet(s.text, terms), href: `#/t/${t.id}/notes/${encodeURIComponent(s.id)}`, score: sc + 2 });
    }
    for (const c of t.concepts) {
      const sc = score(c.title, c.text);
      if (sc) hits.push({ kind: "concept", topic: t.id, title: c.title, snippet: snippet(c.text, terms), href: `#/t/${t.id}/explore/${encodeURIComponent(c.id)}`, score: sc + 1 });
    }
    t.faq.forEach((f) => {
      const q = strip(f.q), a = strip(f.a);
      const sc = score(q, a);
      if (sc) hits.push({ kind: "faq", topic: t.id, title: q, snippet: snippet(a, terms), href: `#/t/${t.id}/notes`, score: sc });
    });
    for (const x of t.exercises) {
      const sc = score(x.title, x.text);
      if (sc) hits.push({ kind: "exercise", topic: t.id, title: x.title, snippet: snippet(x.text, terms), href: `#/t/${t.id}/exercises/${encodeURIComponent(x.id)}`, score: sc });
    }
    for (const q of t.questions) {
      const text = strip(q.q);
      const sc = score(text, "");
      if (sc) hits.push({ kind: "question", topic: t.id, title: text, snippet: strip(q.why || ""), href: `#/q/${encodeURIComponent(q.id)}`, score: sc - 1 });
    }
  }
  return hits.sort((a, b) => b.score - a.score).slice(0, limit);
}
