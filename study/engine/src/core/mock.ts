/**
 * The mock exam in GMAT shape (pure). Three separately timed sections in an order the candidate picks; inside a
 * section, no going back; at the end of the section a review screen where up to three answers can be changed.
 * There is no scaled score: the app reports raw accuracy only.
 */
import type { CQuestion } from "../types.ts";
import { complete, isRight, trapsOf, type Ans } from "./answer.ts";

export type SectionId = "quant" | "verbal" | "di";
export interface SectionSpec { id: SectionId; title: string; short: string; assessment: string; questions: number; minutes: number }

/** Exam facts from gmat/overview.md (mba.com, checked 2026-12-17). */
export const SECTIONS: SectionSpec[] = [
  { id: "quant", title: "Quantitative Reasoning", short: "Quant", assessment: "quant-section", questions: 21, minutes: 45 },
  { id: "verbal", title: "Verbal Reasoning", short: "Verbal", assessment: "verbal-section", questions: 23, minutes: 45 },
  { id: "di", title: "Data Insights", short: "Data Insights", assessment: "di-section", questions: 20, minutes: 45 },
];
export const spec = (id: SectionId) => SECTIONS.find((s) => s.id === id)!;
export const MAX_EDITS = 3;
export const BREAK_MS = 10 * 60000;

export type Length = "full" | "half";
export type Phase = "ready" | "answer" | "review" | "done";

export interface MockSection {
  id: SectionId;
  ids: string[];
  ans: Record<string, Ans>;
  /** Bookmarked question ids. */
  marks: string[];
  /** Time spent per question, in ms. */
  ms: Record<string, number>;
  pos: number;
  phase: Phase;
  /** Questions whose answer was changed on the review screen. */
  edits: string[];
  limitMs: number;
  startedAt?: number;
  usedMs?: number;
  timedOut?: boolean;
}

export interface Mock { id: string; length: Length; sections: MockSection[]; cur: number; createdAt: number; breakUntil?: number; breakUsed?: boolean; done?: boolean; logged?: boolean }

export function sectionSize(s: SectionSpec, length: Length): { questions: number; minutes: number } {
  if (length === "full") return { questions: s.questions, minutes: s.minutes };
  return { questions: Math.ceil(s.questions / 2), minutes: Math.round(s.minutes / 2) };
}

export function newMock(order: SectionId[], length: Length, draw: (s: SectionSpec, n: number) => string[], now: number): Mock {
  return {
    id: now.toString(36), length, cur: 0, createdAt: now,
    sections: order.map((id): MockSection => {
      const s = spec(id);
      const size = sectionSize(s, length);
      return { id, ids: draw(s, size.questions), ans: {}, marks: [], ms: {}, pos: 0, phase: "ready", edits: [], limitMs: size.minutes * 60000 };
    }).filter((s) => s.ids.length),
  };
}

export function start(sec: MockSection, now: number): MockSection { return { ...sec, phase: "answer", startedAt: now, pos: 0 }; }
export function timeLeft(sec: MockSection, now: number): number {
  if (sec.startedAt == null) return sec.limitMs;
  return Math.max(0, sec.startedAt + sec.limitMs - now);
}

export function addTime(sec: MockSection, qid: string, ms: number): MockSection {
  if (!(ms > 0)) return sec;
  return { ...sec, ms: { ...sec.ms, [qid]: (sec.ms[qid] || 0) + Math.round(ms) } };
}

export function toggleMark(sec: MockSection, qid: string): MockSection {
  return { ...sec, marks: sec.marks.includes(qid) ? sec.marks.filter((x) => x !== qid) : [...sec.marks, qid] };
}

/** While answering: set the current question's answer. No limits, nothing is final until Next. */
export function answer(sec: MockSection, qid: string, ans: Ans): MockSection {
  if (sec.phase !== "answer") return sec;
  return { ...sec, ans: { ...sec.ans, [qid]: ans } };
}

/** Next question, or the review screen after the last one. Needs a complete answer, as on the exam. */
export function next(sec: MockSection, q: CQuestion): MockSection | null {
  if (sec.phase !== "answer" || !complete(q, sec.ans[q.id])) return null;
  if (sec.pos >= sec.ids.length - 1) return { ...sec, phase: "review" };
  return { ...sec, pos: sec.pos + 1 };
}

export const editsLeft = (sec: MockSection) => MAX_EDITS - sec.edits.length;
/** Whether the answer to this question may still be changed on the review screen. */
export const canEdit = (sec: MockSection, qid: string) => sec.phase === "review" && (sec.edits.includes(qid) || sec.edits.length < MAX_EDITS);

/** On the review screen: change an answer. Counts as an edit the first time a question's answer changes. */
export function edit(sec: MockSection, qid: string, ans: Ans): MockSection | null {
  if (!canEdit(sec, qid)) return null;
  const prev = sec.ans[qid];
  const same = prev && prev.length === ans.length && prev.every((x, i) => x === ans[i]);
  if (same) return sec;
  return { ...sec, ans: { ...sec.ans, [qid]: ans }, edits: sec.edits.includes(qid) ? sec.edits : [...sec.edits, qid] };
}

export function finish(sec: MockSection, now: number, timedOut = false): MockSection {
  if (sec.phase === "done") return sec;
  return { ...sec, phase: "done", usedMs: Math.min(sec.limitMs, now - (sec.startedAt ?? now)), timedOut };
}

export interface Row { key: string; label: string; n: number; ok: number }
export interface SectionResult {
  n: number; ok: number; answered: number; usedMs: number; avgMs: number;
  byTopic: Row[]; byLevel: Row[]; byTrap: { tag: string; n: number }[];
  /** Questions above twice the section's average time. */
  slow: string[];
  wrong: string[];
}

export interface Lookup { (id: string): { q: CQuestion; topic: string; topicShort: string } | undefined }

export function sectionResult(sec: MockSection, look: Lookup): SectionResult {
  const items = sec.ids.map((id) => look(id)).filter(Boolean) as NonNullable<ReturnType<Lookup>>[];
  const topic = new Map<string, Row>();
  const level = new Map<string, Row>();
  const traps = new Map<string, number>();
  let ok = 0, answered = 0;
  const wrong: string[] = [];
  for (const it of items) {
    const a = sec.ans[it.q.id];
    const right = isRight(it.q, a);
    if (complete(it.q, a)) answered++;
    if (right) ok++; else wrong.push(it.q.id);
    const t = topic.get(it.topic) || { key: it.topic, label: it.topicShort, n: 0, ok: 0 };
    t.n++; if (right) t.ok++; topic.set(it.topic, t);
    const l = level.get(it.q.level) || { key: it.q.level, label: it.q.level[0].toUpperCase() + it.q.level.slice(1), n: 0, ok: 0 };
    l.n++; if (right) l.ok++; level.set(it.q.level, l);
    if (!right) for (const tag of trapsOf(it.q, a)) traps.set(tag, (traps.get(tag) || 0) + 1);
  }
  const times = items.map((it) => sec.ms[it.q.id] || 0);
  const spent = times.reduce((s, x) => s + x, 0);
  const avgMs = items.length ? spent / items.length : 0;
  const order = ["easy", "medium", "hard"];
  return {
    n: items.length, ok, answered, usedMs: sec.usedMs ?? spent, avgMs,
    byTopic: [...topic.values()],
    byLevel: [...level.values()].sort((a, b) => order.indexOf(a.key) - order.indexOf(b.key)),
    byTrap: [...traps.entries()].map(([tag, n]) => ({ tag, n })).sort((a, b) => b.n - a.n),
    slow: items.filter((it) => avgMs > 0 && (sec.ms[it.q.id] || 0) > 2 * avgMs).map((it) => it.q.id),
    wrong,
  };
}

export const clock = (ms: number) => { const s = Math.max(0, Math.floor(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };
