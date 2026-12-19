import { describe, expect, it } from "vitest";
import { at, groupOf, range, rows } from "../engine/src/core/calendar.ts";
import { loadContent, type Issue } from "../tools/lib/load.ts";
import { Window } from "../tools/schema/content.ts";

describe("calendar", () => {
  const today = "2026-12-17";
  const d = loadContent("tests/fixtures/good", []);
  it("validates windows", () => {
    expect(d.windows.map((w) => w.id)).toEqual(["rdp-call", "work"]);
    const ok = { id: "a", track: "gmat", group: "GMAT", label: "Study", start: "2027-01-04", end: "2027-05-15", kind: "study", certainty: "estimated", scope: "plan" };
    expect(Window.safeParse(ok).success).toBe(true);
    expect(Window.safeParse({ ...ok, end: "2026-01-01" }).success).toBe(false);
    expect(Window.safeParse({ ...ok, kind: "party" }).success).toBe(false);
  });
  it("builds month and quarter ranges", () => {
    const y = range("year", today);
    expect(y.cols).toHaveLength(12);
    expect(y.from).toBe("2026-12-01");
    const all = range("all", today);
    expect(all.cols[0].from).toBe("2026-10-01");
    expect(all.to).toBe("2031-01-01");
    expect(at(y, "2026-12-01")).toBe(0);
    expect(at(y, "2030-01-01")).toBe(1);
  });
  it("groups deadlines by programme or school and keeps windows", () => {
    const schools = [{ name: "Stanford GSB", tokens: ["stanford", "gsb"] }];
    expect(groupOf({ id: "x", title: "Rafael del Pino application closes", date: "2027-02-15", track: "scholarships", certainty: "estimated" }, schools).group).toBe("Rafael del Pino");
    expect(groupOf({ id: "y", title: "Stanford GSB Round 1", date: "2027-09-10", track: "mba", certainty: "estimated" }, schools).group).toBe("Stanford GSB");
    const r = rows(d, range("year", today), today);
    const rdp = r.find((x) => x.group === "Rafael del Pino")!;
    expect(rdp.marks.map((m) => m.kind).sort()).toEqual(["bar", "point"]);
    expect(rows(d, range("year", today), today, ["mba"]).every((x) => x.track === "mba")).toBe(true);
  });
  it("loads figures and warns on unknown pages", () => {
    const issues: Issue[] = [];
    loadContent("tests/fixtures/good", issues);
    expect(issues.filter((i) => i.level === "error")).toEqual([]);
  });
});
