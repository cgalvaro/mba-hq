/** The content contract (CLAUDE.md, "Content contract") as zod schemas. Source of truth for validate and build. */
import * as z from "zod";

export const TRACKS = ["scholarships", "gmat", "mba", "profile"] as const;
export const PAGE_STATUS = ["draft", "reviewed", "pending-input"] as const;
export const TASK_STATUS = ["todo", "doing", "done", "blocked", "waiting-alvaro"] as const;
export const PRIORITY = ["high", "medium", "low"] as const;
export const CERTAINTY = ["confirmed", "estimated"] as const;
export const SCOPE = ["plan", "trial", "reference"] as const;
export const WHEN = ["now", "soon", "later"] as const;
export const ROADMAP_TRACKS = ["gmat", "scholarships", "mba", "profile", "life"] as const;
export const MILESTONE_STATUS = ["done", "now", "next", "later"] as const;

/** YAML may hand back a Date for an unquoted timestamp (YAML 1.1 schema) or a string (YAML 1.2 core). Normalise to "YYYY-MM-DD". */
export const IsoDate = z.preprocess(
  (v) => (v instanceof Date && !isNaN(v.getTime()) ? v.toISOString().slice(0, 10) : v),
  z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "expected an ISO date like 2027-01-15").refine((s) => { const d = new Date(s + "T00:00:00Z"); return !isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s; }, "not a real calendar date"),
);

const kebab = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "expected a kebab-case id like gmat-diagnostic");
const text = z.string().trim().min(1);
/** Optional free text: YAML null and empty strings count as absent. */
const optText = z.preprocess((v) => (v == null || v === "" ? undefined : typeof v === "number" ? String(v) : v), z.string().optional());

export const PageMeta = z.looseObject({
  title: text,
  summary: optText,
  order: z.number().optional(),
  status: z.enum(PAGE_STATUS).optional(),
  updated: IsoDate.optional(),
  /** Optional short name for tight places (e.g. "Wharton" for a school page). */
  short: optText,
});
export type PageMeta = z.infer<typeof PageMeta>;

export const Deadline = z.looseObject({
  id: kebab,
  title: text,
  date: IsoDate,
  track: z.enum(TRACKS),
  certainty: z.enum(CERTAINTY),
  source: optText,
  notes: optText,
  /** plan = on the real path; trial = the optional spring 2027 deferred applications; reference = for information only. */
  scope: z.enum(SCOPE).optional(),
});
export type Deadline = z.infer<typeof Deadline>;

export const Task = z.looseObject({
  id: kebab,
  title: text,
  track: z.enum(TRACKS),
  status: z.enum(TASK_STATUS),
  priority: z.enum(PRIORITY),
  due: IsoDate.optional(),
  page: optText,
  notes: optText,
  /** One sentence on why it matters, shown under the title. */
  why: optText,
  /** Horizon: now (this week, at most five), soon, later. */
  when: z.enum(WHEN).optional(),
});
export type Task = z.infer<typeof Task>;

/**
 * data/gmat-log.yaml. The contract names the file but not its rows, so this is lenient:
 * either a list of entries, or { target: {...}, entries: [...] }. Section scores accept a few spellings.
 * GMAT Focus scale: total 205-805, each section 60-90.
 */
const score = (min: number, max: number) => z.number().min(min).max(max).optional();
export const GmatScores = z.object({
  total: score(205, 805),
  quant: score(60, 90),
  verbal: score(60, 90),
  data_insights: score(60, 90),
});
const sectionAliases = (v: unknown) => {
  if (!v || typeof v !== "object" || Array.isArray(v)) return v;
  const o: Record<string, unknown> = { ...(v as Record<string, unknown>) };
  const alias = (to: string, ...from: string[]) => { for (const f of from) if (o[to] == null && o[f] != null) o[to] = o[f]; };
  alias("total", "score");
  alias("quant", "q", "quantitative", "qr");
  alias("verbal", "v", "vr");
  alias("data_insights", "di", "data-insights", "dataInsights");
  alias("kind", "type");
  alias("source", "provider", "test");
  return o;
};
export const GmatEntry = z.preprocess(sectionAliases, z.looseObject({
  date: IsoDate,
  kind: optText,
  source: optText,
  notes: optText,
}).and(GmatScores));
export type GmatEntry = z.infer<typeof GmatEntry>;
export const GmatTarget = z.preprocess(sectionAliases, GmatScores);
export type GmatTarget = z.infer<typeof GmatTarget>;

/** "YYYY", "YYYY-MM" or "YYYY-MM-DD". YAML may hand back a number (2029) or a Date. */
export const When = z.preprocess(
  (v) => (v instanceof Date && !isNaN(v.getTime()) ? v.toISOString().slice(0, 10) : typeof v === "number" ? String(v) : v),
  z.string().regex(/^\d{4}(-(0[1-9]|1[0-2])(-(0[1-9]|[12]\d|3[01]))?)?$/, 'expected "YYYY", "YYYY-MM" or "YYYY-MM-DD"'),
);

/** data/tracks.yaml: one row per track, the state in a sentence plus a few small facts. */
export const Fact = z.looseObject({
  label: text,
  value: z.preprocess((v) => (typeof v === "number" ? String(v) : v), text),
  note: optText,
});
export const TrackInfo = z.looseObject({
  id: z.enum(TRACKS),
  name: text,
  tagline: optText,
  status: optText,
  facts: z.preprocess((v) => (v == null ? [] : v), z.array(Fact)),
});
export type TrackInfo = z.infer<typeof TrackInfo>;

/** data/roadmap.yaml: the big milestones per track, late 2026 to 2030. */
export const Milestone = z.looseObject({
  id: kebab,
  track: z.enum(ROADMAP_TRACKS),
  title: text,
  when: When,
  status: z.enum(MILESTONE_STATUS),
  optional: z.boolean().optional(),
  note: optText,
  /** Optional short label that puts the milestone on the home journey (e.g. "GMAT", "Apply"). */
  station: optText,
});
export type Milestone = z.infer<typeof Milestone>;

/** data/windows.yaml: spans for the application calendar. Point dates stay in deadlines.yaml. */
export const WINDOW_KIND = ["application", "study", "interview", "decision", "work", "programme"] as const;
export const Window = z.looseObject({
  id: kebab,
  track: z.enum(ROADMAP_TRACKS),
  group: text,
  label: text,
  start: IsoDate,
  end: IsoDate,
  kind: z.enum(WINDOW_KIND),
  certainty: z.enum(CERTAINTY),
  scope: z.enum(SCOPE),
  source: optText,
}).refine((w) => w.start <= w.end, { message: "start must not be after end" });
export type Window = z.infer<typeof Window>;

/** data/figures.yaml: a few comparable figures per school page, for the small comparison charts. */
export const SchoolFigures = z.looseObject({
  page: text,
  gmat: z.number().min(205).max(805).optional(),
  gmat_kind: z.enum(["median", "average"]).optional(),
  class_size: z.number().int().positive().optional(),
  cost: z.number().positive().optional(),
  tuition_only: z.number().positive().optional(),
  third_party: z.boolean().optional(),
  note: optText,
});
export type SchoolFigures = z.infer<typeof SchoolFigures>;
