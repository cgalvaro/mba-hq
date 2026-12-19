/** Rows and marks for the application calendar: windows from data/windows.yaml, point dates from data/deadlines.yaml. Pure. */
import type { CData, CDeadline, CWindow, RoadTrack, Scope } from "../types.ts";
import { daysBetween, monthStart } from "./dates.ts";
import { schoolDates } from "./plan.ts";

export type Zoom = "year" | "all";
export interface Mark { id: string; kind: "bar" | "point"; label: string; start: string; end: string; certainty: "confirmed" | "estimated"; scope: Scope; what: string }
export interface Row { group: string; track: RoadTrack; marks: Mark[] }
export interface Range { from: string; to: string; cols: { from: string; label: string; year?: string }[] }

const PROGRAMMES: [RegExp, string, RoadTrack?][] = [
  [/rafael del pino/i, "Rafael del Pino"], [/la caixa/i, "la Caixa"], [/knight[- ]hennessy/i, "Knight-Hennessy"], [/fulbright/i, "Fulbright"],
  [/booth/i, "Chicago Booth"], [/kellogg/i, "Kellogg"], [/toefl/i, "TOEFL", "gmat"], [/gmat/i, "GMAT"],
];

/** The programme or school a deadline belongs to, from its title. */
export function groupOf(d: CDeadline, schools: { name: string; tokens: string[] }[]): { group: string; track: RoadTrack } {
  for (const [re, name, tr] of PROGRAMMES) if (re.test(d.title)) return { group: name, track: tr || d.track };
  const words = ` ${d.title.toLowerCase().replace(/[^a-z0-9+]+/g, " ")} `;
  const s = schools.find((x) => x.tokens.some((t) => words.includes(` ${t} `)));
  if (s) return { group: s.name, track: "mba" };
  return { group: d.title.split(/[ ,]/)[0], track: d.track };
}

const pad = (n: number) => String(n).padStart(2, "0");
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function range(zoom: Zoom, today: string, lastDate = "2030-12-31"): Range {
  if (zoom === "year") {
    const from = monthStart(today);
    const cols = Array.from({ length: 12 }, (_, i) => {
      const m = monthStart(today, i);
      return { from: m, label: MON[+m.slice(5, 7) - 1], year: m.slice(5, 7) === "01" || i === 0 ? m.slice(0, 4) : undefined };
    });
    return { from, to: monthStart(today, 12), cols };
  }
  const y0 = +today.slice(0, 4);
  const q0 = Math.floor((+today.slice(5, 7) - 1) / 3);
  const yEnd = Math.max(+lastDate.slice(0, 4), y0 + 1);
  const cols: Range["cols"] = [];
  for (let y = y0, q = q0; y <= yEnd; q === 3 ? (y++, q = 0) : q++) {
    cols.push({ from: `${y}-${pad(q * 3 + 1)}-01`, label: `Q${q + 1}`, year: q === 0 || cols.length === 0 ? String(y) : undefined });
  }
  return { from: cols[0].from, to: `${yEnd + 1}-01-01`, cols };
}

/** Position of a date inside the range, 0 to 1 (clamped). */
export function at(r: Range, iso: string): number {
  const total = daysBetween(r.from, r.to);
  return Math.max(0, Math.min(1, daysBetween(r.from, iso) / total));
}

const TRACK_ORDER: RoadTrack[] = ["gmat", "scholarships", "mba", "profile", "life"];

export function rows(data: Pick<CData, "deadlines" | "windows" | "pages">, r: Range, today: string, tracks?: RoadTrack[]): Row[] {
  const schools = schoolDates({ pages: data.pages, deadlines: [] }, today).map((s) => ({ name: s.name, tokens: s.id.split("/").pop()!.split("-").concat(s.title.toLowerCase().split(/[^a-z0-9+]+/)).filter((t) => t.length >= 3 && !["school", "business", "graduate", "management", "the", "and"].includes(t)) }));
  const by = new Map<string, Row>();
  const add = (group: string, track: RoadTrack, m: Mark) => {
    const k = `${track}|${group}`;
    if (!by.has(k)) by.set(k, { group, track, marks: [] });
    by.get(k)!.marks.push(m);
  };
  for (const w of data.windows as CWindow[]) {
    if (w.end < r.from || w.start >= r.to) continue;
    add(w.group, w.track, { id: w.id, kind: "bar", label: w.label, start: w.start, end: w.end, certainty: w.certainty, scope: w.scope, what: w.kind });
  }
  for (const d of data.deadlines) {
    if (d.date < r.from || d.date >= r.to) continue;
    const g = groupOf(d, schools);
    add(g.group, g.track, { id: d.id, kind: "point", label: d.title, start: d.date, end: d.date, certainty: d.certainty, scope: d.scope || "plan", what: /decision|result/i.test(d.title) ? "decision" : /opens/i.test(d.title) ? "opens" : "deadline" });
  }
  const W = { plan: 0, trial: 1, reference: 2 } as const;
  return [...by.values()]
    .filter((x) => !tracks || tracks.includes(x.track))
    .map((x) => ({ ...x, marks: x.marks.sort((a, b) => a.start.localeCompare(b.start)) }))
    .sort((a, b) => TRACK_ORDER.indexOf(a.track) - TRACK_ORDER.indexOf(b.track)
      || Math.min(...a.marks.map((m) => W[m.scope])) - Math.min(...b.marks.map((m) => W[m.scope]))
      || a.marks[0].start.localeCompare(b.marks[0].start));
}
