/** App state shared by all views: compiled data, the store, progress, the error log, the run and the mock. */
import { useEffect, useState } from "preact/hooks";
import { isRight, trapsOf, type Ans } from "../core/answer.ts";
import { logRight, logWrong, type Cause, type ErrorEntry, type ErrSource } from "../core/errors.ts";
import type { Mock } from "../core/mock.ts";
import { recordAnswer, type Attempt, type Attempts } from "../core/select.ts";
import { Store } from "../store/store.ts";
import type { CData, CQuestion, CTopic } from "../types.ts";

export const store = new Store();
export let data: CData;
const qIndex = new Map<string, { q: CQuestion; t: CTopic }>();

export function setData(d: CData) {
  data = d;
  qIndex.clear();
  for (const t of d.topics) for (const q of t.questions) qIndex.set(q.id, { q, t });
}
export const question = (id: string) => qIndex.get(id);
export const topic = (id: string) => data.topics.find((t) => t.id === id);
export const DASHBOARD = "../index.html#/gmat";

export function useStore(): number {
  const [v, setV] = useState(store.version);
  useEffect(() => store.subscribe(() => setV(store.version)), []);
  return v;
}

/* ---------- theme: same key as the dashboard ---------- */
const THEME = "mba-hq:theme";
export function applyTheme() {
  const t = store.raw(THEME);
  const dark = t ? t === "dark" : !!globalThis.matchMedia?.("(prefers-color-scheme: dark)").matches;
  document.documentElement.dataset.theme = dark ? "dark" : "light";
}
export function toggleTheme() {
  store.setRaw(THEME, document.documentElement.dataset.theme === "dark" ? "light" : "dark");
  applyTheme();
}
export const isDark = () => document.documentElement.dataset.theme === "dark";

/* ---------- collections ---------- */
const col = { attempts: "attempts", reading: "reading", sessions: "sessions", errors: "errors" };

export function attempts(): Attempts {
  const out: Attempts = {};
  for (const r of store.all(col.attempts)) if (r.id.startsWith("question:")) out[r.id.slice(9)] = r.data as unknown as Attempt;
  return out;
}

/** Records an answer everywhere it counts: attempts and the error log. Returns whether it was right. */
export function answer(q: CQuestion, choice: Ans, src: ErrSource, ms?: number): boolean {
  const ok = isRight(q, choice);
  const now = new Date().toISOString();
  const prev = store.get<Attempt>(col.attempts, `question:${q.id}`);
  store.put(col.attempts, `question:${q.id}`, "question", { ...recordAnswer(prev, choice, ok, now, ms) });
  const t = question(q.id)?.t.id || "";
  const e = errorEntry(q.id);
  if (!ok) store.put(col.errors, q.id, "error", { ...logWrong(e, q.id, t, choice, trapsOf(q, choice), src, now) });
  else { const fixed = logRight(e, src === "redo", now); if (fixed) store.put(col.errors, q.id, "error", { ...fixed }); }
  return ok;
}

export const errorEntry = (qid: string) => store.get<ErrorEntry>(col.errors, qid);
export const errors = (): ErrorEntry[] => store.all(col.errors).map((r) => r.data as unknown as ErrorEntry).filter((e) => qIndex.has(e.qid));
export function setCause(qid: string, cause: Cause | undefined) {
  const e = errorEntry(qid);
  if (e) store.put(col.errors, qid, "error", { ...e, cause });
}
export function reopenError(qid: string) {
  const e = errorEntry(qid);
  if (e) store.put(col.errors, qid, "error", { ...e, fixed: false, fixedAt: undefined });
}
export const removeError = (qid: string) => store.remove(col.errors, qid);

export interface ExerciseMark { n: number; ok: boolean; lastAt: string }
export const exerciseMark = (id: string) => store.get<ExerciseMark>(col.attempts, `exercise:${id}`);
export function markExercise(id: string, ok: boolean) {
  const prev = exerciseMark(id);
  store.put(col.attempts, `exercise:${id}`, "exercise", { n: (prev?.n || 0) + 1, ok, lastAt: new Date().toISOString() });
}
export function clearTopicAnswers(t: CTopic) {
  const ids = new Set(t.questions.map((q) => `question:${q.id}`));
  store.replace(col.attempts, store.all(col.attempts).filter((r) => !ids.has(r.id)));
}
export const isRead = (sectionId: string) => !!store.get(col.reading, `section:${sectionId}`);
export function markRead(sectionId: string) {
  if (isRead(sectionId)) return;
  store.put(col.reading, `section:${sectionId}`, "section", { readAt: new Date().toISOString() });
}

export interface Session { mode: string; topics: string[]; total: number; ok: number; minutes?: number; sections?: { id: string; n: number; ok: number }[]; endedAt: string }
export function logSession(s: Omit<Session, "endedAt">) {
  store.put(col.sessions, Date.now().toString(36), "session", { ...s, endedAt: new Date().toISOString() });
}
export const sessions = (): Session[] => store.all(col.sessions).map((r) => r.data as unknown as Session).sort((a, b) => (a.endedAt || "").localeCompare(b.endedAt || ""));

/* ---------- device settings ---------- */
export const setting = <V,>(id: string, fallback: V): V => store.local<V>(`set:${id}`, fallback);
export const setSetting = (id: string, value: unknown) => store.setLocal(`set:${id}`, value);
export const currentTopic = () => store.local<string>("current", "");
export const setCurrentTopic = (id: string) => { if (currentTopic() !== id) store.setLocal("current", id); };

/* ---------- the quiz run in progress ---------- */
export interface Run {
  id: string; kind: "quiz" | "topic" | "redo"; ids: string[]; pos: number; ans: Record<string, Ans>;
  /** Answers checked so far (the answer is final once checked). */
  checked: string[];
  cfg?: unknown; startedAt: number; done?: boolean; logged?: boolean; back?: string; ms?: Record<string, number>;
}
export const run = () => store.local<Run | null>("run", null);
export const setRun = (r: Run | null) => store.setLocal("run", r);

/* ---------- the mock in progress ---------- */
export const mock = () => store.local<Mock | null>("mock", null);
export const setMock = (m: Mock | null) => store.setLocal("mock", m);
