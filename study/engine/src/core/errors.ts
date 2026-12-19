/** The error log (pure): every wrong answer, with its trap tags, until it is redone correctly. */
import type { Ans } from "./answer.ts";

export type Cause = "content" | "careless" | "timing" | "misread" | "strategy";
export const CAUSES: [Cause, string][] = [["content", "Content gap"], ["careless", "Careless"], ["timing", "Timing"], ["misread", "Misread"], ["strategy", "Strategy"]];
export type ErrSource = "quiz" | "mock" | "redo";

export interface ErrorEntry {
  qid: string; topic: string; traps: string[];
  /** Times answered wrong. */
  n: number; firstAt: string; lastAt: string; last: Ans; src: ErrSource;
  fixed: boolean; fixedAt?: string; cause?: Cause;
}

export function logWrong(prev: ErrorEntry | undefined, qid: string, topic: string, ans: Ans, traps: string[], src: ErrSource, now: string): ErrorEntry {
  return {
    qid, topic, traps: [...new Set([...(prev?.traps || []), ...traps])],
    n: (prev?.n || 0) + 1, firstAt: prev?.firstAt || now, lastAt: now, last: ans, src,
    fixed: false, cause: prev?.cause,
  };
}

/** A right answer closes the entry only in redo mode: that is the deliberate second attempt. */
export function logRight(prev: ErrorEntry | undefined, redo: boolean, now: string): ErrorEntry | undefined {
  if (!prev || !redo || prev.fixed) return undefined;
  return { ...prev, fixed: true, fixedAt: now };
}

export interface ErrorFilter { topic?: string; trap?: string; cause?: string; status: "open" | "fixed" | "all" }

export function filterErrors(list: ErrorEntry[], f: ErrorFilter): ErrorEntry[] {
  return list
    .filter((e) => (f.status === "all" ? true : f.status === "open" ? !e.fixed : e.fixed))
    .filter((e) => !f.topic || e.topic === f.topic)
    .filter((e) => !f.trap || (f.trap === "none" ? !e.traps.length : e.traps.includes(f.trap)))
    .filter((e) => !f.cause || (f.cause === "none" ? !e.cause : e.cause === f.cause))
    .sort((a, b) => b.lastAt.localeCompare(a.lastAt));
}

/** How often each trap appears in a list of errors, most frequent first. */
export function trapCounts(list: ErrorEntry[]): { tag: string; n: number }[] {
  const m = new Map<string, number>();
  for (const e of list) for (const t of e.traps) m.set(t, (m.get(t) || 0) + 1);
  return [...m.entries()].map(([tag, n]) => ({ tag, n })).sort((a, b) => b.n - a.n || a.tag.localeCompare(b.tag));
}
