import { describe, expect, it } from "vitest";
import { loadContent, splitFrontMatter, type Issue } from "../tools/lib/load.ts";
import { render, rewriteHref } from "../tools/lib/md.ts";

const GOOD = "tests/fixtures/good";
const BAD = "tests/fixtures/bad";

describe("loader on valid content", () => {
  const issues: Issue[] = [];
  const d = loadContent(GOOD, issues);
  it("finds pages in every section and skips _ folders", () => {
    expect(issues.filter((i) => i.level === "error")).toEqual([]);
    expect(d.sections.map((s) => s.id)).toEqual(["profile", "scholarships", "gmat", "mba", "strategy"]);
    expect(d.pages.map((p) => p.id)).toContain("scholarships/programs/rafael-del-pino");
    expect(d.pages.find((p) => p.id === "scholarships/programs/rafael-del-pino")!.group).toEqual(["programs"]);
  });
  it("orders pages by order then title", () => {
    expect(d.sections.find((s) => s.id === "scholarships")!.pages[0]).toBe("scholarships/overview");
  });
  it("warns, not fails, on a page without front matter and takes the first heading", () => {
    const p = d.pages.find((x) => x.id === "profile/sources/cv-old")!;
    expect(p.title).toBe("Old CV");
    expect(p.meta).toBe(false);
    expect(issues.some((i) => i.level === "warn" && i.file === "profile/sources/cv-old.md")).toBe(true);
  });
  it("collects Pending lines and builds a table of contents", () => {
    const p = d.pages.find((x) => x.id === "scholarships/programs/rafael-del-pino")!;
    expect(p.pending).toEqual(["confirm the GPA on the transcript."]);
    expect(p.html).toContain('class="callout pending"');
    const g = d.pages.find((x) => x.id === "gmat/plan")!;
    expect(g.toc.map((t) => t.id)).toEqual(["weekly-blocks", "week-1", "resources"]);
    expect(g.html).not.toContain("<script");
  });
  it("reads data files, sorts deadlines and resolves task pages", () => {
    expect(d.deadlines[0].date <= d.deadlines[1].date).toBe(true);
    expect(d.tasks.find((t) => t.id === "gmat-diagnostic")!.page).toBe("gmat/plan");
    expect(d.gmat.target?.total).toBe(700);
    expect(d.gmat.entries.at(-1)).toMatchObject({ total: 645, data_insights: 77 });
  });
});

describe("loader on broken content", () => {
  const issues: Issue[] = [];
  const d = loadContent(BAD, issues);
  const errs = issues.filter((i) => i.level === "error");
  it("reports bad front matter and unparseable YAML with the file name", () => {
    expect(errs.some((e) => e.file === "gmat/broken.md" && /status/.test(e.message))).toBe(true);
    expect(errs.some((e) => e.file === "gmat/broken.md" && /updated/.test(e.message))).toBe(true);
    expect(errs.some((e) => e.file === "mba/bad-yaml.md" && /does not parse/.test(e.message))).toBe(true);
    expect(errs.some((e) => e.file === "data/deadlines.yaml")).toBe(true);
  });
  it("keeps good rows and reports bad or duplicate ones", () => {
    expect(d.tasks.map((t) => t.id)).toEqual(["good-task"]);
    expect(errs.some((e) => /row 2 \(Bad_Id\)/.test(e.message) && /track/.test(e.message))).toBe(true);
    expect(errs.some((e) => /duplicate id "good-task"/.test(e.message))).toBe(true);
  });
  it("tolerates a missing tree", () => {
    const none = loadContent("tests/fixtures/does-not-exist", []);
    expect(none.pages).toEqual([]);
    expect(none.tasks).toEqual([]);
  });
});

describe("markdown", () => {
  it("splits front matter", () => {
    expect(splitFrontMatter("---\ntitle: A\n---\nBody").meta).toEqual({ title: "A" });
    expect(splitFrontMatter("# A\nBody").meta).toBeNull();
  });
  it("rewrites relative .md links to hash routes", () => {
    expect(rewriteHref("../gmat/plan.md#weekly-blocks", "profile/00-summary").href).toBe("#/gmat/plan/@weekly-blocks");
    expect(rewriteHref("https://x.org", "a/b").external).toBe(true);
  });
  it("drops a leading H1 equal to the title and dedupes anchors", () => {
    const r = render("# Plan\n\n## A\n\n## A\n", "gmat/plan", "Plan");
    expect(r.html).not.toContain("<h1");
    expect(r.toc.map((t) => t.id)).toEqual(["a", "a-2"]);
  });
});
