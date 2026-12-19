/** Compiled data: what the build embeds in the study page. Text fields are sanitised HTML. */

export type CBlock =
  | { t: "html"; html: string }
  | { t: "box"; kind: "key" | "pitfall" | "example" | "question" | "answer" | "cards"; title?: string; html: string }
  | { t: "img"; src: string; caption: string; w?: number }
  | { t: "figure"; id: string; caption?: string }
  | { t: "see"; ref: string; text?: string }
  | { t: "practice"; id: string };

export interface CSection { id: string; title: string; source?: string; concepts: string[]; blocks: CBlock[]; text: string }

export interface CConcept {
  id: string; title: string; kind?: string; core: boolean;
  def: string; body?: string; example?: string; tip?: string; visual?: string; text: string;
}

export type SourceType = "gen" | "final" | "midterm" | "short-test" | "class" | "deliverable" | "kahoot" | "exam";
export interface CSource { type: SourceType; year?: string; label?: string; note?: string }

export type Fmt = "mc" | "ds" | "two-part" | "grid" | "dropdown";
export interface COption { h: string; why?: string; trap?: string }

export interface CQuestion {
  id: string; concepts: string[];
  kind: "direct" | "false" | "case" | "calc" | "code";
  level: "easy" | "medium" | "hard";
  src: CSource;
  /** Absent means multiple choice. */
  fmt?: Exclude<Fmt, "mc">;
  /** Stem. For Data Sufficiency, the stem without the statements. For drop-down, holds [[1]], [[2]]… */
  q: string;
  /** Data Sufficiency statements (1) and (2). */
  ds?: [string, string];
  /** Shared stimulus id. */
  stim?: string;
  /** Options: multiple choice, Data Sufficiency, two-part (shared by both columns). */
  o: COption[];
  /** Correct option (multiple choice, Data Sufficiency). */
  a: number;
  /** Multi-part answer key: per column (two-part), per row with 0 = first label (grid), per blank (drop-down). */
  ac?: number[];
  cols?: [string, string];
  labels?: [string, string];
  rows?: { h: string; why?: string }[];
  blanks?: { o: COption[] }[];
  why?: string;
  key?: boolean;
}

export interface CExercise {
  id: string; type: "solved" | "open"; level: "basic" | "exam"; src: CSource; title: string;
  statement: string; hints?: string[]; steps?: string[]; result?: string; alts?: string;
  questions?: { q: string; a: string }[]; text: string;
}

export interface CMeta {
  hours?: number; objectives: string[]; types: string[]; traps: string[];
  lessons: { series?: string; title: string; duration?: string; url: string }[];
}

export interface CTopic {
  id: string; title: string; short: string; goal?: string;
  /** Section (subject part) id, e.g. quant. */
  part?: string;
  state: "written" | "planned";
  meta?: CMeta;
  sections: CSection[]; concepts: CConcept[]; questions: CQuestion[]; exercises: CExercise[];
  faq: { q: string; a: string }[];
}

export interface CTableCell { h: string; v: number | null }
export interface CStimTab { label: string; html?: string; table?: { cols: string[]; rows: CTableCell[][]; sortable: boolean; note?: string } }
export interface CStimulus { id: string; kind: "passage" | "table" | "chart" | "tabs"; title?: string; tabs: CStimTab[] }

export interface CAssessment {
  id: string; type: "exam" | "short-test" | "coursework" | "participation";
  title?: string; topics?: string[]; emphasis?: Record<string, number>;
  format?: { questions?: number; options?: number; penalty?: number; problems?: number; minutes?: number };
}

export interface CPart { id: string; title: string; short: string; topics: string[] }

export interface CSubject {
  id: string; slug: string; title: string; lang: "es" | "en"; year?: string;
  parts: CPart[];
  assessments: CAssessment[];
}

export interface CData {
  v: 1; built: string; subject: CSubject; topics: CTopic[];
  stimuli: Record<string, CStimulus>;
  /** Trap labels by tag `<concept>#<trap>`. */
  traps: Record<string, { text: string; concept: string }>;
}
