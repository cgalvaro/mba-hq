import { describe, expect, it } from "vitest";
import { Deadline, GmatEntry, PageMeta, Task } from "../tools/schema/content.ts";

describe("schema", () => {
  it("accepts the front matter from the contract", () => {
    const r = PageMeta.safeParse({ title: "Rafael del Pino", summary: "One line.", order: 10, status: "draft", updated: "2026-12-17" });
    expect(r.success).toBe(true);
  });
  it("normalises a YAML Date to an ISO string", () => {
    const r = PageMeta.parse({ title: "T", updated: new Date("2026-12-17T00:00:00Z") });
    expect(r.updated).toBe("2026-12-17");
  });
  it("rejects an unknown page status and a bad date", () => {
    expect(PageMeta.safeParse({ title: "T", status: "final" }).success).toBe(false);
    expect(PageMeta.safeParse({ title: "T", updated: "17/12/2026" }).success).toBe(false);
    expect(PageMeta.safeParse({ title: "T", updated: "2026-02-31" }).success).toBe(false);
  });
  it("validates deadlines", () => {
    const ok = { id: "rdp-2027-application", title: "RdP closes", date: "2027-01-15", track: "scholarships", certainty: "confirmed", source: "https://x" };
    expect(Deadline.safeParse(ok).success).toBe(true);
    expect(Deadline.safeParse({ ...ok, certainty: "likely" }).success).toBe(false);
    expect(Deadline.safeParse({ ...ok, id: "Not Kebab" }).success).toBe(false);
  });
  it("validates tasks, with optional due and page", () => {
    const ok = { id: "gmat-diagnostic", title: "Diagnostic", track: "gmat", status: "waiting-alvaro", priority: "high" };
    expect(Task.safeParse(ok).success).toBe(true);
    expect(Task.safeParse({ ...ok, due: "2027-01-10", page: "gmat/plan.md", notes: null }).success).toBe(true);
    expect(Task.safeParse({ ...ok, status: "started" }).success).toBe(false);
    expect(Task.safeParse({ ...ok, track: "strategy" }).success).toBe(false);
  });
  it("reads GMAT log aliases and checks the Focus scale", () => {
    const e = GmatEntry.parse({ date: "2026-12-01", type: "mock", total: 645, q: 83, v: 80, di: 77 });
    expect(e).toMatchObject({ kind: "mock", total: 645, quant: 83, verbal: 80, data_insights: 77 });
    expect(GmatEntry.safeParse({ date: "2026-12-01", total: 900 }).success).toBe(false);
  });
});
