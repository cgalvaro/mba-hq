import { describe, expect, it } from "vitest";
import { answerKey, isRight, trapsOf } from "../engine/src/core/answer.ts";
import { filterErrors, logRight, logWrong, trapCounts } from "../engine/src/core/errors.ts";
import * as M from "../engine/src/core/mock.ts";
import { buildExam, groupByStimulus } from "../engine/src/core/select.ts";
import type { CQuestion, CTopic } from "../engine/src/types.ts";
import { compileSubject } from "../tools/build/compile.ts";
import { dropBrokenParts, loadSubject, type Issue } from "../tools/lib/load.ts";
import { splitDsStem } from "../tools/schema/content.ts";
import { checkSubject } from "../tools/validate/checks.ts";

const ROOT = "study/tests/fixtures/content";

function lcg(seed = 1): () => number {
  let s = seed >>> 0;
  return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 2 ** 32; };
}
const q = (id: string, over: Partial<CQuestion> = {}): CQuestion => ({ id, concepts: [], kind: "calc", level: "easy", src: { type: "gen" }, q: id, o: [{ h: "a" }, { h: "b" }], a: 0, ...over });
const topic = (id: string, n: number, over: (i: number) => Partial<CQuestion> = () => ({})): CTopic =>
  ({ id, title: id, short: id, state: "written", sections: [], concepts: [], questions: Array.from({ length: n }, (_, i) => q(`${id}.q${i + 1}`, over(i))), exercises: [], faq: [] });

describe("loader", () => {
  it("reads every format, stimuli and meta from the fixture", async () => {
    const issues: Issue[] = [];
    const ls = loadSubject("demo", issues, ROOT)!;
    const t = ls.topics.find((x) => x.topic.id === "dd1")!;
    expect(t.questions).toHaveLength(5);
    expect(t.stimuli.map((s) => s.id)).toEqual(["dd1.s01", "dd1.s02", "dd1.s03"]);
    expect(t.meta?.gmat_ninja[0].title).toBe("Demo lesson");
    const errs = checkSubject(ls).filter((i) => i.level === "error" && i.file.includes("01-formats"));
    expect(errs).toEqual([]);
  });

  it("strict load reports the half-written topic; the tolerant build drops only its broken parts", async () => {
    const issues: Issue[] = [];
    const ls = loadSubject("demo", issues, ROOT)!;
    const all = [...issues, ...checkSubject(ls)];
    expect(all.some((i) => i.level === "error" && i.file.includes("02-broken"))).toBe(true);
    const left = dropBrokenParts(ls, all, checkSubject);
    expect(left.filter((i) => i.level === "error")).toEqual([]);
    expect(ls.topics.find((x) => x.topic.id === "dd2")!.questions).toEqual([]);
    expect(ls.topics.find((x) => x.topic.id === "dd1")!.questions).toHaveLength(5);
    const data = await compileSubject(ls, left, { tolerant: true });
    const dd1 = data.topics.find((x) => x.id === "dd1")!;
    expect(dd1.state).toBe("written");
    expect(data.topics.find((x) => x.id === "dd2")!.state).toBe("planned");
    const ds = dd1.questions.find((x) => x.fmt === "ds")!;
    expect(ds.ds).toHaveLength(2);
    expect(ds.o).toHaveLength(5);
    expect(dd1.questions.find((x) => x.fmt === "two-part")!.ac).toEqual([2, 1]);
    expect(dd1.questions.find((x) => x.fmt === "grid")!.ac).toEqual([0, 0, 1]);
    expect(data.stimuli["dd1.s02"].tabs[0].table!.rows[1][1].v).toBe(95);
    expect(data.traps["dd.read#one-tab"].text).toContain("one tab");
  });

  it("splits old-style Data Sufficiency stems", () => {
    expect(splitDsStem("Is $n$ even?<br>(1) $n+3$ is odd.<br>(2) $3n$ is even.")).toEqual({ stem: "Is $n$ even?", statements: ["$n+3$ is odd.", "$3n$ is even."] });
    expect(splitDsStem("No statements here")).toBeNull();
  });
});

describe("answers", () => {
  it("scores multi-part answers all or nothing and finds traps", () => {
    const tp = q("x", { fmt: "two-part", o: [{ h: "1" }, { h: "2", trap: "c#t" }, { h: "3" }], ac: [0, 2], a: -1 });
    expect(answerKey(tp)).toEqual([0, 2]);
    expect(isRight(tp, [0, 2])).toBe(true);
    expect(isRight(tp, [0, 1])).toBe(false);
    expect(isRight(tp, [0, -1])).toBe(false);
    expect(trapsOf(tp, [1, 2])).toEqual(["c#t"]);
  });
});

describe("mock exam draw", () => {
  const topics = [topic("a", 30), topic("b", 30), topic("c", 4)];
  it("draws the requested number, proportional to emphasis, without repeats", () => {
    const ids = buildExam(topics, { topics: ["a", "b", "c"], questions: 21, emphasis: { a: 2, b: 1, c: 1 } }, lcg(3));
    expect(ids).toHaveLength(21);
    expect(new Set(ids).size).toBe(21);
    const n = (p: string) => ids.filter((id) => id.startsWith(p + ".")).length;
    expect(n("a")).toBeGreaterThan(n("b"));
    expect(n("c")).toBeLessThanOrEqual(4);
  });
  it("never draws more than the bank holds and skips empty topics", () => {
    const ids = buildExam([topic("a", 3), topic("z", 0)], { topics: ["a", "z"], questions: 21 }, lcg(1));
    expect(ids).toHaveLength(3);
  });
  it("keeps questions of one stimulus together", () => {
    const stim: Record<string, string> = { q2: "s", q5: "s", q7: "s" };
    const out = groupByStimulus(["q1", "q5", "q3", "q2", "q7", "q4"], (id) => stim[id]);
    expect(out).toEqual(["q1", "q5", "q2", "q7", "q3", "q4"]);
  });
  it("runs a section: answer to move on, review, at most three edits", () => {
    const qs = Array.from({ length: 5 }, (_, i) => q(`m${i}`, { level: i < 2 ? "easy" : "hard", o: [{ h: "a" }, { h: "b", trap: "c#t" }] }));
    const m = M.newMock(["quant"], "half", () => qs.map((x) => x.id), 0);
    expect(m.sections[0].limitMs).toBe(M.sectionSize(M.spec("quant"), "half").minutes * 60000);
    let s = M.start(m.sections[0], 0);
    expect(M.next(s, qs[0])).toBeNull();
    for (const x of qs) { s = M.answer(s, x.id, [1]); s = M.addTime(s, x.id, x.id === "m4" ? 9000 : 1000); s = M.next(s, x)!; }
    expect(s.phase).toBe("review");
    for (const x of qs.slice(0, 3)) s = M.edit(s, x.id, [0])!;
    expect(M.editsLeft(s)).toBe(0);
    expect(M.edit(s, "m3", [0])).toBeNull();
    expect(M.edit(s, "m0", [1])).not.toBeNull();
    s = M.finish(s, 60000);
    const look: M.Lookup = (id) => { const x = qs.find((y) => y.id === id); return x && { q: x, topic: "t", topicShort: "T" }; };
    const r = M.sectionResult(s, look);
    expect(r.ok).toBe(3);
    expect(r.byTrap).toEqual([{ tag: "c#t", n: 2 }]);
    expect(r.byLevel.map((x) => x.key)).toEqual(["easy", "hard"]);
    expect(r.slow).toEqual(["m4"]);
  });
});

describe("error log", () => {
  it("keeps wrong answers open until redone right", () => {
    const e1 = logWrong(undefined, "q1", "gq1", [2], ["c#t"], "quiz", "2026-01-01");
    const e2 = logWrong(e1, "q1", "gq1", [3], ["c#u"], "mock", "2026-01-02");
    expect(e2.n).toBe(2);
    expect(e2.traps).toEqual(["c#t", "c#u"]);
    expect(logRight(e2, false, "x")).toBeUndefined();
    const fixed = logRight(e2, true, "2026-01-03")!;
    expect(fixed.fixed).toBe(true);
    const list = [fixed, logWrong(undefined, "q2", "gq2", [1], ["c#t"], "quiz", "2026-01-04")];
    expect(filterErrors(list, { status: "open" }).map((e) => e.qid)).toEqual(["q2"]);
    expect(filterErrors(list, { status: "all", trap: "c#t" })).toHaveLength(2);
    expect(trapCounts(list)[0]).toEqual({ tag: "c#t", n: 2 });
  });
});
