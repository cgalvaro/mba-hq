/** Which questions go into a quiz or a mock section. Pure: randomness comes in as a function. */
import type { CQuestion, CTopic } from "../types.ts";
import type { Ans } from "./answer.ts";

export interface Attempt { n: number; wrong: number; last: Ans | null; ok: boolean; lastAt: string; recent?: boolean[]; ms?: number }
export type Attempts = Record<string, Attempt | undefined>;

export type Pool = "all" | "key" | "new" | "wrong";
export interface QuizConfig { topics: string[]; n: number | "all"; level: "all" | CQuestion["level"]; pool: Pool }

export function shuffle<T>(a: T[], rnd: () => number = Math.random): T[] {
  const out = a.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function matches(q: CQuestion, cfg: Pick<QuizConfig, "level" | "pool">, attempts: Attempts): boolean {
  if (cfg.level !== "all" && q.level !== cfg.level) return false;
  const a = attempts[q.id];
  if (cfg.pool === "key") return !!q.key;
  if (cfg.pool === "new") return !a;
  if (cfg.pool === "wrong") return !!a && !a.ok;
  return true;
}

/**
 * Keeps questions that share a stimulus next to each other, in the order the first of them appears,
 * so a reading passage or a data set is read once.
 */
export function groupByStimulus(ids: string[], stimOf: (id: string) => string | undefined): string[] {
  const out: string[] = [];
  const done = new Set<string>();
  for (const id of ids) {
    if (done.has(id)) continue;
    const s = stimOf(id);
    const group = s ? ids.filter((x) => stimOf(x) === s) : [id];
    for (const g of group) { done.add(g); out.push(g); }
  }
  return out;
}

/** Questions are spread evenly across the chosen topics, taking one from each in turn. */
export function buildQuiz(topics: CTopic[], cfg: QuizConfig, attempts: Attempts, rnd: () => number = Math.random): { ids: string[]; available: number } {
  const pools = topics.filter((t) => cfg.topics.includes(t.id)).map((t) => shuffle(t.questions.filter((q) => matches(q, cfg, attempts)).map((q) => q.id), rnd));
  const available = pools.reduce((s, p) => s + p.length, 0);
  const want = cfg.n === "all" ? available : Math.min(cfg.n, available);
  const ids: string[] = [];
  for (let k = 0; ids.length < want && pools.length; k++) {
    const p = pools[k % pools.length];
    if (p.length) ids.push(p.shift()!);
    if (pools.every((x) => !x.length)) break;
  }
  const stim = new Map(topics.flatMap((t) => t.questions.map((q) => [q.id, q.stim] as const)));
  return { ids: groupByStimulus(shuffle(ids, rnd), (id) => stim.get(id)), available };
}

export interface ExamConfig { topics: string[]; questions: number; emphasis?: Record<string, number> }

/**
 * Draws a mock section: a share of questions per topic in proportion to its emphasis, among the topics that
 * have questions. Questions with a shared stimulus end up together.
 */
export function buildExam(topics: CTopic[], cfg: ExamConfig, rnd: () => number = Math.random): string[] {
  const ts = topics.filter((t) => cfg.topics.includes(t.id) && t.questions.length);
  if (!ts.length) return [];
  const w = ts.map((t) => cfg.emphasis?.[t.id] ?? 1);
  const totalW = w.reduce((s, x) => s + x, 0);
  const total = Math.min(cfg.questions, ts.reduce((s, t) => s + t.questions.length, 0));
  const quota = ts.map((t, i) => Math.min(t.questions.length, Math.floor((total * w[i]) / totalW)));
  let left = total - quota.reduce((s, x) => s + x, 0);
  const order = ts.map((_, i) => i).sort((a, b) => ((total * w[b]) / totalW - quota[b]) - ((total * w[a]) / totalW - quota[a]));
  for (let k = 0; left > 0 && k < 10 * ts.length; k++) {
    const i = order[k % ts.length];
    if (quota[i] < ts[i].questions.length) { quota[i]++; left--; }
  }
  const ids: string[] = [];
  ts.forEach((t, i) => ids.push(...shuffle(t.questions, rnd).slice(0, quota[i]).map((q) => q.id)));
  const stim = new Map(ts.flatMap((t) => t.questions.map((q) => [q.id, q.stim] as const)));
  return groupByStimulus(shuffle(ids, rnd), (id) => stim.get(id));
}

export function topicStats(t: CTopic, attempts: Attempts): { n: number; seen: number; ok: number; status: "new" | "prog" | "done" } {
  let seen = 0, ok = 0;
  for (const q of t.questions) {
    const a = attempts[q.id];
    if (a) { seen++; if (a.ok) ok++; }
  }
  const n = t.questions.length;
  return { n, seen, ok, status: !seen ? "new" : seen === n && ok / seen >= 0.8 ? "done" : "prog" };
}

export function recordAnswer(prev: Attempt | undefined, choice: Ans, correct: boolean, now: string, ms?: number): Attempt {
  const recent = [...(prev?.recent || []), correct].slice(-5);
  return { n: (prev?.n || 0) + 1, wrong: (prev?.wrong || 0) + (correct ? 0 : 1), last: choice, ok: correct, lastAt: now, recent, ms };
}
