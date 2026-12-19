/**
 * Content schema for the study module (study/README in docs/GMAT-STUDY.md). Adapted from study-icai's
 * tools/schema/content.ts, with the GMAT additions: question formats (Data Sufficiency, two-part, statement
 * grid, drop-down), shared stimuli (stimuli.yaml) and topic metadata (meta.yaml).
 */
import { z } from "zod";

const id = z.string().regex(/^[a-z0-9][a-z0-9._#/-]*$/i, "ids use letters, digits, dot, dash");
const text = z.string();
const status = z.enum(["draft", "published"]).default("published");

export const SourceType = z.enum(["gen", "final", "midterm", "short-test", "class", "deliverable", "kahoot", "exam"]);
export const Source = z.object({
  type: SourceType,
  year: z.union([z.string(), z.number()]).optional(),
  label: z.string().optional(),
  note: z.string().optional(),
}).strict();

/* ---------- visual blocks ---------- */
const Table = z.object({ type: z.literal("table"), columns: z.array(text), rows: z.array(z.array(text)) }).strict();
const Compare = z.object({ type: z.literal("compare"), columns: z.array(text), rows: z.array(z.array(text)) }).strict();
const Steps = z.object({ type: z.literal("steps"), items: z.array(text).min(1) }).strict();
const Flow = z.object({ type: z.literal("flow"), nodes: z.array(text).min(2) }).strict();
const Matrix = z.object({
  type: z.literal("matrix"), x: z.array(text), y: z.array(text), cells: z.array(z.array(text)),
  diagonal: z.boolean().optional(), note: text.optional(),
}).strict();
const Bar = z.object({
  type: z.literal("bar"), labels: z.array(text), values: z.array(z.number()), unit: text.optional(),
  highlight: z.array(z.number()).optional(), note: text.optional(),
}).strict();
const Line = z.object({
  type: z.literal("line"), x: z.array(z.number()),
  series: z.array(z.object({ name: text.optional(), y: z.array(z.number()) }).strict()).min(1),
  xlabel: text.optional(), ylabel: text.optional(),
  hlines: z.array(z.object({ y: z.number(), label: text.optional() }).strict()).optional(),
  markers: z.array(z.object({ x: z.number(), label: text.optional() }).strict()).optional(),
  note: text.optional(),
}).strict();
const Diagram = z.object({
  type: z.literal("diagram"), layout: z.enum(["lr", "tb"]).default("lr"),
  nodes: z.array(z.object({ id: z.string(), label: text.optional(), sub: text.optional() }).strict()),
  edges: z.array(z.tuple([z.string(), z.string()])),
}).strict();
const Formula = z.object({ type: z.literal("formula"), tex: z.array(text).min(1), plain: text.optional() }).strict();
const Image = z.object({ type: z.literal("image"), src: text, caption: text.optional() }).strict();
export const Block = z.discriminatedUnion("type", [Table, Compare, Steps, Flow, Matrix, Bar, Line, Diagram, Formula, Image]);
export type Block = z.infer<typeof Block>;

/* ---------- concept ---------- */
export const Concept = z.object({
  id,
  title: text,
  kind: z.enum(["concept", "formula", "steps", "compare", "flow", "chart", "diagram"]).optional(),
  core: z.boolean().default(false),
  definition: text,
  intuition: text.optional(),
  why: text.optional(),
  body: text.optional(),
  key_points: z.array(text).optional(),
  misconceptions: z.array(z.object({ id: z.string(), text, fix: text.optional() }).strict()).optional(),
  relations: z.object({
    requires: z.array(id).optional(), part_of: z.array(id).optional(), confused_with: z.array(id).optional(),
  }).strict().optional(),
  example: text.optional(),
  tip: text.optional(),
  blocks: z.array(Block).optional(),
  sources: z.array(z.object({ file: z.string(), pages: z.array(z.number()).optional() }).strict()).optional(),
  status,
}).strict();
export type Concept = z.infer<typeof Concept>;

/* ---------- question ---------- */
const Option = z.object({
  text,
  why: text.optional(),
  correct: z.literal(true).optional(),
  /** Two-part analysis: the columns (1 or 2) this option is the answer for. */
  correct_for: z.array(z.number().int().min(1).max(2)).min(1).optional(),
  /** Trap tag: `<concept-id>#<misconception-id>`. */
  misconception: z.string().optional(),
}).strict();

export const QuestionFormat = z.enum(["mc", "ds", "two-part", "grid", "dropdown"]);
export type QuestionFormat = z.infer<typeof QuestionFormat>;

export const Question = z.object({
  id,
  concepts: z.array(id).default([]),
  kind: z.enum(["direct", "false", "case", "calc", "code"]),
  level: z.enum(["easy", "medium", "hard"]),
  source: Source,
  /** Default `mc`. Data Sufficiency written the old way (statements after `<br>(1)` and `<br>(2)`) is detected. */
  format: QuestionFormat.optional(),
  /** Id of a shared passage, table, chart or tab set in some topic's stimuli.yaml. */
  stimulus: id.optional(),
  q: text,
  /** Data Sufficiency: the two statements, without the "(1)" and "(2)". */
  statements: z.array(text).length(2).optional(),
  options: z.array(Option).default([]),
  /** Two-part analysis: the two column headings. */
  columns: z.array(text).length(2).optional(),
  /** Statement grid: the two answer labels, for example [Yes, No] or [True, False]. */
  labels: z.array(text).length(2).optional(),
  /** Statement grid: each row and whether the first label (true) or the second (false) is right. */
  rows: z.array(z.object({ text, answer: z.boolean(), why: text.optional() }).strict()).optional(),
  /** Drop-down: the stem holds `[[1]]`, `[[2]]`…; one option list per blank, one correct each. */
  blanks: z.array(z.object({ options: z.array(Option).min(2) }).strict()).optional(),
  why: text.optional(),
  key: z.boolean().optional(),
  legacy: z.object({ topic: z.string(), index: z.number() }).strict().optional(),
  status,
  retired: z.boolean().optional(),
  verified: z.object({ by: z.string(), hash: z.string() }).strict().optional(),
}).strict();
export type Question = z.infer<typeof Question>;

/* ---------- shared stimulus (stimuli.yaml) ---------- */
const DataTable = z.object({
  columns: z.array(text).min(1),
  rows: z.array(z.array(z.union([text, z.number()]))).min(1),
  sortable: z.boolean().default(true),
  note: text.optional(),
}).strict();
const StimulusTab = z.object({
  label: text,
  text: text.optional(),
  table: DataTable.optional(),
  chart: Block.optional(),
}).strict();
export const Stimulus = z.object({
  id,
  kind: z.enum(["passage", "table", "chart", "tabs"]),
  title: text.optional(),
  /** Single-panel stimulus: a passage, a table or a chart (or a mix, shown in that order). */
  text: text.optional(),
  table: DataTable.optional(),
  chart: Block.optional(),
  /** Multi-Source Reasoning: two or three tabs. */
  tabs: z.array(StimulusTab).min(1).optional(),
  status,
}).strict();
export type Stimulus = z.infer<typeof Stimulus>;

/* ---------- exercise ---------- */
export const Exercise = z.object({
  id,
  concepts: z.array(id).default([]),
  type: z.enum(["solved", "open"]),
  level: z.enum(["basic", "exam"]),
  source: Source,
  title: text,
  statement: text,
  hints: z.array(text).optional(),
  steps: z.array(text).optional(),
  result: text.optional(),
  alternatives: text.optional(),
  questions: z.array(z.object({ q: text, a: text }).strict()).optional(),
  legacy: z.object({ topic: z.string(), index: z.number() }).strict().optional(),
  status,
  retired: z.boolean().optional(),
}).strict();
export type Exercise = z.infer<typeof Exercise>;

export const Faq = z.object({ q: text, a: text }).strict();
export type Faq = z.infer<typeof Faq>;

export const Topic = z.object({ id, title: text, short: text.optional(), goal: text.optional(), order: z.number() }).strict();
export type Topic = z.infer<typeof Topic>;

/* ---------- topic metadata (meta.yaml) ---------- */
export const Meta = z.object({
  id: z.string().optional(),
  section: z.string().optional(),
  status: z.string().optional(),
  study_hours: z.number().optional(),
  objectives: z.array(text).default([]),
  question_types: z.array(text).default([]),
  traps: z.array(text).default([]),
  gmat_ninja: z.array(z.object({
    series: text.optional(), title: text, duration: z.string().optional(), url: z.string().regex(/^https:\/\//, "lesson links must be https"),
  }).passthrough()).default([]),
}).passthrough();
export type Meta = z.infer<typeof Meta>;

/* ---------- subject ---------- */
const ExamFormat = z.object({
  questions: z.number().optional(), options: z.number().optional(), penalty: z.number().optional(),
  problems: z.number().optional(), minutes: z.number().optional(),
}).strict();
export const Assessment = z.object({
  id,
  type: z.enum(["exam", "short-test", "coursework", "participation"]),
  sitting: z.enum(["midterm", "final", "resit"]).optional(),
  title: text.optional(),
  weight: z.number().optional(),
  group: z.string().optional(),
  individual_share: z.number().optional(),
  topics: z.union([z.literal("all"), z.literal("before"), z.array(id)]).optional(),
  emphasis: z.record(z.string(), z.number()).optional(),
  week: z.number().optional(),
  date: z.string().nullable().optional(),
  recurring: z.boolean().optional(),
  format: ExamFormat.optional(),
}).strict();
export type Assessment = z.infer<typeof Assessment>;

export const Subject = z.object({
  id,
  slug: z.string().regex(/^[a-z0-9-]+$/),
  title: text,
  code: z.string().optional(),
  lang: z.enum(["es", "en"]),
  year: z.string().optional(),
  ects: z.number().optional(),
  order: z.number().default(0),
  term_start: z.string().nullable().optional(),
  parts: z.array(z.object({ id: z.string(), title: text, topics: z.array(id) }).strict()).optional(),
  schedule: z.array(z.object({
    week: z.number().optional(), weeks: z.tuple([z.number(), z.number()]).optional(),
    topics: z.array(id).optional(), assessment: z.string().optional(),
  }).strict()).optional(),
  groups: z.array(z.object({ id: z.string(), title: text, weight: z.number() }).strict()).optional(),
  assessments: z.array(Assessment).default([]),
  rules: z.array(z.object({
    type: z.enum(["minimum", "pass"]), assessment: z.string().optional(), min: z.number(), otherwise: z.string().optional(),
  }).strict()).optional(),
  resit: z.object({ replaces: z.array(z.string()) }).strict().optional(),
  ai_policy: text.optional(),
  bibliography: z.array(text).optional(),
  attachments: z.array(z.object({ title: text, file: z.string() }).strict()).optional(),
}).strict();
export type Subject = z.infer<typeof Subject>;

/* ---------- Data Sufficiency ---------- */
/** The five fixed answer choices, in the exam's order and wording. */
export const DS_CHOICES = [
  "Statement (1) ALONE is sufficient, but statement (2) alone is not sufficient.",
  "Statement (2) ALONE is sufficient, but statement (1) alone is not sufficient.",
  "BOTH statements TOGETHER are sufficient, but NEITHER statement ALONE is sufficient.",
  "EACH statement ALONE is sufficient.",
  "Statements (1) and (2) TOGETHER are NOT sufficient.",
] as const;

const normDs = (s: string) => s.replace(/\s+/g, " ").trim().toLowerCase();
/** True when the options are the five standard Data Sufficiency choices in the standard order. */
export function hasDsChoices(q: Pick<Question, "options">): boolean {
  return q.options.length === 5 && q.options.every((o, i) => normDs(o.text) === normDs(DS_CHOICES[i]));
}
/** True when the options are the five standard choices in any order. */
export function hasDsChoicesAnyOrder(q: Pick<Question, "options">): boolean {
  const want = new Set(DS_CHOICES.map(normDs));
  return q.options.length === 5 && q.options.every((o) => want.has(normDs(o.text)));
}

/** Splits an old-style DS stem "Stem<br>(1) ...<br>(2) ..." into the stem and the two statements. */
export function splitDsStem(q: string): { stem: string; statements: [string, string] } | null {
  const m = /^([\s\S]*?)\s*<br\s*\/?>\s*\(1\)\s*([\s\S]*?)\s*<br\s*\/?>\s*\(2\)\s*([\s\S]*)$/i.exec(q.trim());
  if (!m) return null;
  return { stem: m[1].trim(), statements: [m[2].trim(), m[3].trim()] };
}

/** The format a question really has: explicit, or Data Sufficiency detected from its choices and stem. */
export function questionFormat(q: Pick<Question, "format" | "options" | "q">): QuestionFormat {
  if (q.format) return q.format;
  if (hasDsChoicesAnyOrder(q) && splitDsStem(q.q)) return "ds";
  return "mc";
}
