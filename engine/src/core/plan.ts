/** What the app shows first: the next step, this week's tasks, the journey stations, per-track summaries. Pure. */
import type { CData, CDeadline, CMilestone, CTask, Track, When } from "../types.ts";
import { daysBetween, whenIso } from "./dates.ts";
import { effective, type Overrides } from "./tasks.ts";

const PRI = { high: 0, medium: 1, low: 2 } as const;

/** The task's horizon. Uses `when`; older rows without it are placed by due date and priority. */
export function horizon(t: CTask, today: string): When {
  if (t.when) return t.when;
  const d = t.due ? daysBetween(today, t.due) : Infinity;
  if (d <= 14) return "now";
  if (d <= 90 || t.priority === "high") return "soon";
  return "later";
}

const open = (t: CTask, o: Overrides) => effective(t, o) !== "done";
const byDue = (a: CTask, b: CTask) => (a.due || "9999").localeCompare(b.due || "9999") || PRI[a.priority] - PRI[b.priority];

/**
 * The single next step: among open, unblocked tasks of the nearest horizon (now, then soon, then later), the one due
 * soonest; ties go to priority, then file order.
 */
export function nextStep(tasks: CTask[], o: Overrides, today: string, track?: Track): CTask | undefined {
  const pool = tasks.filter((t) => (!track || t.track === track) && open(t, o) && effective(t, o) !== "blocked");
  for (const w of ["now", "soon", "later"] as When[]) {
    const hit = pool.filter((t) => horizon(t, today) === w).sort(byDue)[0];
    if (hit) return hit;
  }
  return undefined;
}

/** This week: at most five `now` tasks. Ticked ones stay (struck through) so a tick does not make the list jump. */
export function weekTasks(tasks: CTask[], o: Overrides, today: string, max = 5): CTask[] {
  const now = tasks.filter((t) => horizon(t, today) === "now" && (t.status !== "done" || o[t.id]));
  return [...now].sort(byDue).slice(0, max);
}

/** Tasks that only Álvaro can move, most important first. `except` leaves out tasks already shown elsewhere. */
export function waiting(tasks: CTask[], o: Overrides, except: CTask[] = []): CTask[] {
  const skip = new Set(except.map((t) => t.id));
  return tasks.filter((t) => effective(t, o) === "waiting-alvaro" && !skip.has(t.id)).sort((a, b) => PRI[a.priority] - PRI[b.priority] || byDue(a, b));
}

/** Open tasks of a track grouped by horizon, plus done ones. */
export function grouped(tasks: CTask[], o: Overrides, today: string) {
  const g: Record<When | "done", CTask[]> = { now: [], soon: [], later: [], done: [] };
  for (const t of tasks) {
    if (effective(t, o) === "done" && !(o[t.id] && t.status !== "done")) g.done.push(t);
    else g[horizon(t, today)].push(t);
  }
  if (!tasks.some((t) => t.when)) for (const k of ["now", "soon", "later"] as const) g[k].sort(byDue);
  return g;
}

export interface Station { id: string; label: string; date: string; when: string; done: boolean; status: CMilestone["status"] }

const stationLabel = (m: CMilestone): string => {
  if (m.station) return m.station;
  if (m.track === "gmat") return "GMAT";
  if (m.track === "mba" && !/start|begin/i.test(m.title)) return "Apply";
  if (/\b(work|job)\b/i.test(m.title)) return "Work";
  if (/\bmba\b/i.test(m.title)) return "MBA";
  if (/gradu/i.test(m.title)) return "Graduate";
  return m.title;
};

/**
 * The big stations on the journey from now to the MBA. Milestones with a `station` label win; otherwise the GMAT exam,
 * the life milestones (graduate, start of work, MBA start) and the first real application round.
 */
export function stations(roadmap: CMilestone[], today: string): Station[] {
  let picked = roadmap.filter((m) => m.station);
  if (!picked.length) {
    const real = roadmap.filter((m) => !m.optional);
    const gmat = real.find((m) => m.track === "gmat" && /exam|test|gmat/i.test(m.title) && !/diagnos|mock|practice/i.test(m.title));
    const apply = real.find((m) => m.track === "mba" && /appl|round|submit/i.test(m.title));
    const life = (re: RegExp) => real.find((m) => m.track === "life" && re.test(m.title));
    picked = [gmat, life(/gradu/i), life(/\b(work|job)\b/i), apply, life(/\bmba\b/i)].filter((m): m is CMilestone => !!m);
  }
  return picked
    .map((m) => ({ id: m.id, label: stationLabel(m), date: whenIso(m.when), when: m.when, status: m.status, done: m.status === "done" || whenIso(m.when) < today }))
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 6);
}

/** Upcoming deadlines of a track, the real path first. Past ones are dropped. */
export function upcoming(deadlines: CDeadline[], today: string, track?: Track) {
  const fut = deadlines.filter((d) => (!track || d.track === track) && d.date >= today);
  return {
    plan: fut.filter((d) => !d.scope || d.scope === "plan"),
    trial: fut.filter((d) => d.scope === "trial"),
    reference: fut.filter((d) => d.scope === "reference"),
  };
}

const GENERIC = new Set(["school", "business", "mba", "the", "of", "and", "graduate", "management", "university", "college"]);
const ALIASES: Record<string, string[]> = { harvard: ["hbs"], hbs: ["harvard"], stanford: ["gsb"], gsb: ["stanford"], mit: ["sloan"], sloan: ["mit"], wharton: ["penn", "upenn"], columbia: ["cbs"] };

/** Distinctive words of a school page ("mba/schools/harvard-hbs", "Harvard Business School") used to match its deadlines. */
export function schoolTokens(id: string, title: string): string[] {
  const words = `${id.split("/").pop()} ${title}`.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").split(/[^a-z0-9+]+/);
  const out = new Set<string>();
  for (const w of words) if (w.length >= 3 && !GENERIC.has(w) && !/^\d+$/.test(w)) { out.add(w); for (const a of ALIASES[w] || []) out.add(a); }
  return [...out];
}

/** "MIT Sloan School of Management" → "MIT Sloan"; "Harvard Business School (HBS)" → "Harvard". */
export function shortName(title: string): string {
  const t = title.replace(/^the\s+/i, "").replace(/\s*\([^)]*\)\s*/g, " ").replace(/\s+(Graduate\s+)?(Business\s+)?School\b.*$/i, "").trim();
  return t || title;
}

/** One row per school page in mba/schools/, with its next real (scope plan) MBA date when a deadline names it. */
export function schoolDates(data: Pick<CData, "pages" | "deadlines">, today: string) {
  const u = upcoming(data.deadlines, today, "mba");
  const fut = u.plan;
  return data.pages
    .filter((p) => p.section === "mba" && p.group[0] === "schools")
    .sort((a, b) => a.order - b.order || a.title.localeCompare(b.title))
    .map((p) => {
      const ts = schoolTokens(p.id, p.title);
      const hay = (d: CDeadline) => ` ${`${d.title} ${d.id}`.toLowerCase().replace(/[^a-z0-9+]+/g, " ")} `;
      const hit = (d: CDeadline) => ts.some((t) => hay(d).includes(` ${t} `));
      return { id: p.id, name: p.short || shortName(p.title), title: p.title, next: fut.find(hit), trial: u.trial.find(hit) };
    });
}

/** The first number in a fact value ("695+" → 695). */
export const num = (v?: string) => { const m = v?.match(/\d+(\.\d+)?/); return m ? +m[0] : undefined; };

/** A fact by label, case and accent insensitive. */
export function fact(data: Pick<CData, "tracks">, track: Track, re: RegExp) {
  return data.tracks.find((k) => k.id === track)?.facts.find((f) => re.test(f.label));
}
