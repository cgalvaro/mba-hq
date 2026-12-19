/** The compiled data the build embeds in dist/index.html and the app reads. */

export type Track = "scholarships" | "gmat" | "mba" | "profile";
export type SectionId = "profile" | "scholarships" | "gmat" | "mba" | "strategy";
export type PageStatus = "draft" | "reviewed" | "pending-input";
export type TaskStatus = "todo" | "doing" | "done" | "blocked" | "waiting-alvaro";
export type Priority = "high" | "medium" | "low";

export interface CToc { id: string; text: string; level: number }

export interface CPage {
  /** Path without .md, e.g. "scholarships/programs/rafael-del-pino". Also the route. */
  id: string;
  section: SectionId;
  /** Folder path inside the section, e.g. ["programs"]; empty for top-level pages. */
  group: string[];
  title: string;
  summary?: string;
  /** Short name for tight places; derived from the title when the front matter has none. */
  short?: string;
  order: number;
  status?: PageStatus;
  updated?: string;
  html: string;
  toc: CToc[];
  /** Plain text and headings, for search. */
  text: string;
  headings: string[];
  pending: string[];
  /** Open "[ÁLVARO: ...]" placeholders in a draft. */
  asks?: number;
  /** False when the file had no front matter (title came from its first heading or file name). */
  meta: boolean;
}

export interface CSection { id: SectionId; title: string; pages: string[] }

export type Scope = "plan" | "trial" | "reference";
export type When = "now" | "soon" | "later";
export type RoadTrack = Track | "life";
export type MilestoneStatus = "done" | "now" | "next" | "later";

export interface CDeadline { id: string; title: string; date: string; track: Track; certainty: "confirmed" | "estimated"; source?: string; notes?: string; scope?: Scope }
export interface CTask { id: string; title: string; track: Track; status: TaskStatus; priority: Priority; due?: string; page?: string; notes?: string; why?: string; when?: When }
export interface CFact { label: string; value: string; note?: string }
export interface CTrackInfo { id: Track; name: string; tagline?: string; status?: string; facts: CFact[] }
/** `when` is "YYYY", "YYYY-MM" or "YYYY-MM-DD". */
export interface CMilestone { id: string; track: RoadTrack; title: string; when: string; status: MilestoneStatus; optional?: boolean; note?: string; station?: string }
export interface CScores { total?: number; quant?: number; verbal?: number; data_insights?: number }
export interface CGmatEntry extends CScores { date: string; kind?: string; source?: string; notes?: string }

/** Where the private content lives: a folder of a GitHub repository, read with the reader's own token. */
export interface CRemote { owner: string; repo: string; branch: string; dir: string }

export interface CData {
  v: 1;
  built: string;
  /** Set on the public build: the content is not embedded and is loaded from here after sign-in. */
  remote?: CRemote;
  sections: CSection[];
  pages: CPage[];
  deadlines: CDeadline[];
  tasks: CTask[];
  tracks: CTrackInfo[];
  roadmap: CMilestone[];
  windows: CWindow[];
  figures: CFigures[];
  /** Photos inlined as data URIs, by key (track ids, "plan", school keys). */
  photos?: Record<string, CPhoto>;
  gmat: { target?: CScores; entries: CGmatEntry[] };
  /** The GMAT study module (study/, built to dist/gmat/index.html): its topics and whether each is written. */
  study?: { href: string; parts: { id: string; title: string }[]; topics: { id: string; short: string; part: string; state: "written" | "planned"; questions: number }[] };
}

export interface CPhoto { src: string; alt: string; pos?: string; match?: string[]; credit?: { title: string; page: string; author: string; licence: string } }
export interface CWindow { id: string; track: RoadTrack; group: string; label: string; start: string; end: string; kind: string; certainty: "confirmed" | "estimated"; scope: Scope; source?: string }
export interface CFigures { page: string; gmat?: number; gmat_kind?: "median" | "average"; class_size?: number; cost?: number; tuition_only?: number; third_party?: boolean; note?: string }
