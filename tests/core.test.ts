import { describe, expect, it } from "vitest";
import { countdown, daysBetween, monthStart } from "../engine/src/core/dates.ts";
import { search } from "../engine/src/core/search.ts";
import { changesText, prune, toggled } from "../engine/src/core/tasks.ts";
import { loadContent } from "../tools/lib/load.ts";
import type { CTask } from "../engine/src/types.ts";

describe("dates", () => {
  it("counts calendar days", () => {
    expect(daysBetween("2026-12-17", "2027-01-15")).toBe(29);
    expect(countdown(0)).toBe("Today");
    expect(countdown(-3)).toBe("3 days ago");
    expect(monthStart("2026-12-17", 2)).toBe("2027-02-01");
  });
});

describe("task overrides", () => {
  const t: CTask = { id: "a", title: "A", track: "gmat", status: "todo", priority: "high" };
  it("toggles and prunes merged overrides", () => {
    expect(toggled(t, {})).toBe("done");
    expect(toggled(t, { a: { status: "done", at: "" } })).toBe("todo");
    expect(prune([t], { a: { status: "todo", at: "" }, gone: { status: "done", at: "" } })).toEqual({});
    expect(changesText([t], { a: { status: "done", at: "" } }, "2026-12-17")).toContain("- a: status todo -> done");
  });
});

describe("search", () => {
  it("finds pages, headings and tasks", () => {
    const d = loadContent("tests/fixtures/good", []);
    const hits = search(d, "gmat plan");
    expect(hits[0].href).toBe("#/gmat/plan");
    expect(search(d, "week").some((h) => h.kind === "heading" && h.href === "#/gmat/plan/@week-1")).toBe(true);
  });
});
