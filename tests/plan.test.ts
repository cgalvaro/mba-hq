import { describe, expect, it } from "vitest";
import { countdown, fmtWhen, whenIso } from "../engine/src/core/dates.ts";
import { grouped, horizon, nextStep, schoolDates, shortName, stations, upcoming, waiting, weekTasks } from "../engine/src/core/plan.ts";
import type { CDeadline, CTask } from "../engine/src/types.ts";
import { loadContent, type Issue } from "../tools/lib/load.ts";
import { Milestone, Task, TrackInfo, Deadline } from "../tools/schema/content.ts";

const T = (id: string, extra: Partial<CTask> = {}): CTask => ({ id, title: id, track: "gmat", status: "todo", priority: "medium", ...extra });

describe("new schemas", () => {
  it("accepts tracks, milestones and the new task and deadline fields", () => {
    expect(TrackInfo.safeParse({ id: "gmat", name: "GMAT", facts: [{ label: "Target", value: 695 }] }).data?.facts[0].value).toBe("695");
    expect(Milestone.safeParse({ id: "a", track: "life", title: "Graduate", when: 2027, status: "later" }).data?.when).toBe("2027");
    expect(Milestone.safeParse({ id: "a", track: "life", title: "X", when: "2027-13", status: "later" }).success).toBe(false);
    expect(Task.safeParse({ id: "a", title: "A", track: "gmat", status: "todo", priority: "high", why: "Because.", when: "now" }).success).toBe(true);
    expect(Task.safeParse({ id: "a", title: "A", track: "gmat", status: "todo", priority: "high", when: "today" }).success).toBe(false);
    expect(Deadline.safeParse({ id: "a", title: "A", date: "2027-01-01", track: "mba", certainty: "estimated", scope: "maybe" }).success).toBe(false);
  });
  it("loads tracks and roadmap, and reports bad milestones", () => {
    const good = loadContent("tests/fixtures/good", []);
    expect(good.tracks.map((t) => t.id)).toEqual(["gmat", "profile"]);
    expect(good.roadmap[0].id).toBe("gmat-diag");
    expect(good.tasks.find((t) => t.id === "gmat-diagnostic")).toMatchObject({ when: "now", why: "It decides your study track." });
    const issues: Issue[] = [];
    const bad = loadContent("tests/fixtures/bad", issues);
    expect(bad.roadmap.map((m) => m.id)).toEqual(["ok-one"]);
    expect(issues.some((i) => i.file === "data/roadmap.yaml" && /bad-when/.test(i.message))).toBe(true);
  });
});

describe("plan logic", () => {
  const today = "2026-12-17";
  it("formats roadmap dates", () => {
    expect(fmtWhen("2029")).toBe("2029");
    expect(fmtWhen("2027-09")).toBe("Sep 2027");
    expect(whenIso("2027-09")).toBe("2027-09-15");
    expect(countdown(800)).toBe("in 2 years");
  });
  it("picks the next step by due date among now tasks", () => {
    const ts = [T("later", { when: "later", due: "2026-12-18" }), T("a", { when: "now", due: "2026-12-20" }), T("b", { when: "now", due: "2026-12-19" })];
    expect(nextStep(ts, {}, today)?.id).toBe("b");
    expect(nextStep(ts, { b: { status: "done", at: "" } }, today)?.id).toBe("a");
    expect(weekTasks(ts, { b: { status: "done", at: "" } }, today).map((t) => t.id)).toEqual(["b", "a"]);
  });
  it("falls back to due dates without when", () => {
    expect(horizon(T("x", { due: "2026-12-20" }), today)).toBe("now");
    expect(horizon(T("x", { due: "2027-06-01" }), today)).toBe("later");
    expect(nextStep([T("x", { due: "2027-01-10" }), T("y", { due: "2026-12-20" })], {}, today)?.id).toBe("y");
  });
  it("groups and lists questions", () => {
    const ts = [T("a", { when: "soon" }), T("b", { status: "done", when: "now" }), T("c", { status: "waiting-alvaro", priority: "high", when: "later" })];
    const g = grouped(ts, {}, today);
    expect(g.soon.map((t) => t.id)).toEqual(["a"]);
    expect(g.done.map((t) => t.id)).toEqual(["b"]);
    expect(waiting(ts, {}).map((t) => t.id)).toEqual(["c"]);
    expect(waiting(ts, {}, [ts[2]])).toEqual([]);
  });
  it("builds journey stations from the roadmap", () => {
    const d = loadContent("tests/fixtures/good", []);
    expect(stations(d.roadmap, today).map((s) => s.label)).toEqual(["GMAT", "Graduate", "Work", "Apply", "MBA"]);
  });
  it("splits deadlines by scope and matches schools from their pages", () => {
    const dl: CDeadline[] = [
      { id: "x", title: "Wharton Round 1", date: "2028-09-05", track: "mba", certainty: "estimated", scope: "plan" },
      { id: "y", title: "HBS Flex+2", date: "2027-04-28", track: "mba", certainty: "confirmed", scope: "trial" },
      { id: "z", title: "HBS Round 1", date: "2028-09-09", track: "mba", certainty: "estimated" },
    ];
    expect(upcoming(dl, today, "mba").trial.map((d) => d.id)).toEqual(["y"]);
    const pages = [
      { id: "mba/schools/harvard-hbs", title: "Harvard Business School (HBS)", section: "mba", group: ["schools"], order: 1 },
      { id: "mba/schools/wharton", title: "The Wharton School", section: "mba", group: ["schools"], order: 2 },
      { id: "mba/schools/columbia", title: "Columbia Business School", section: "mba", group: ["schools"], order: 3 },
    ] as never;
    const rows = schoolDates({ pages, deadlines: dl }, today);
    expect(rows.map((r) => [r.name, r.next?.id])).toEqual([["Harvard", "z"], ["Wharton", "x"], ["Columbia", undefined]]);
    expect(shortName("MIT Sloan School of Management")).toBe("MIT Sloan");
  });
});
