/** Answers in every question format, as arrays of choice indexes. Pure. */
import type { CQuestion } from "../types.ts";

/** One index per part: [option] for multiple choice and Data Sufficiency, one per column, row or blank otherwise. */
export type Ans = number[];

export const answerKey = (q: CQuestion): Ans => (q.fmt === "two-part" || q.fmt === "grid" || q.fmt === "dropdown" ? q.ac || [] : [q.a]);
export const nParts = (q: CQuestion): number => answerKey(q).length;

/** Every part has a choice. */
export function complete(q: CQuestion, ans: Ans | undefined): boolean {
  if (!ans) return false;
  const n = nParts(q);
  return ans.length === n && ans.every((x) => typeof x === "number" && x >= 0);
}

/** All or nothing, as on the exam. */
export function isRight(q: CQuestion, ans: Ans | undefined): boolean {
  if (!complete(q, ans)) return false;
  const k = answerKey(q);
  return k.every((x, i) => ans![i] === x);
}

/** Sets one part of an answer, keeping the others. */
export function setPart(q: CQuestion, ans: Ans | undefined, part: number, choice: number): Ans {
  const out = Array.from({ length: nParts(q) }, (_, i) => ans?.[i] ?? -1);
  out[part] = choice;
  return out;
}

/** Trap tags of the wrong choices in an answer. */
export function trapsOf(q: CQuestion, ans: Ans | undefined): string[] {
  if (!ans) return [];
  const k = answerKey(q);
  const out: string[] = [];
  ans.forEach((c, i) => {
    if (c < 0 || c === k[i]) return;
    const opt = q.fmt === "dropdown" ? q.blanks?.[i]?.o[c] : q.fmt === "grid" ? undefined : q.o[c];
    if (opt?.trap) out.push(opt.trap);
  });
  return [...new Set(out)];
}

export const LET = ["A", "B", "C", "D", "E", "F", "G", "H"];

/** Short text of an answer for lists: "B", "A / D", "Yes No Yes". */
export function answerLabel(q: CQuestion, ans: Ans | undefined): string {
  if (!ans || !ans.length) return "–";
  if (q.fmt === "grid") return ans.map((c) => (c < 0 ? "–" : (q.labels?.[c] || "").replace(/<[^>]+>/g, ""))).join(" · ");
  return ans.map((c) => (c < 0 ? "–" : LET[c])).join(" / ");
}
