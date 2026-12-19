/** Structural checks on a loaded subject. Deterministic. Adapted from study-icai with the GMAT formats and trap tags. */
import { existsSync } from "node:fs";
import { join } from "node:path";
import type { Issue, LoadedSubject } from "../lib/load.ts";
import { disallowedTags } from "../lib/md.ts";
import { hasDsChoices, questionFormat, splitDsStem } from "../schema/content.ts";

export function checkSubject(ls: LoadedSubject): Issue[] {
  const issues: Issue[] = [];
  const err = (file: string, message: string) => issues.push({ level: "error", file, message });
  const warn = (file: string, message: string) => issues.push({ level: "warn", file, message });
  const topicIds = new Set(ls.topics.map((t) => t.topic.id));
  const sfile = join(ls.dir, "subject.yaml");

  const seen = new Map<string, string>();
  const unique = (id: string, file: string) => {
    if (seen.has(id)) err(file, `duplicate id '${id}' (also in ${seen.get(id)})`);
    seen.set(id, file);
  };
  const conceptIds = new Set(ls.topics.flatMap((t) => t.concepts.map((c) => c.id)));
  const trapIds = new Set(ls.topics.flatMap((t) => t.concepts.flatMap((c) => (c.misconceptions || []).map((m) => `${c.id}#${m.id}`))));
  const sectionIds = new Set(ls.topics.flatMap((t) => t.sections.map((s) => s.id)));
  const itemIds = new Set(ls.topics.flatMap((t) => [...t.questions.map((q) => q.id), ...t.exercises.map((x) => x.id)]));
  const stimulusIds = new Set(ls.topics.flatMap((t) => t.stimuli.map((s) => s.id)));
  const html = (s: string | undefined, file: string, what: string) => {
    if (!s) return;
    const bad = disallowedTags(s);
    if (bad.length) err(file, `${what}: HTML tag not allowed: ${bad.map((t) => `<${t}>`).join(", ")}`);
  };
  const trap = (ref: string | undefined, file: string, what: string) => {
    if (ref && !trapIds.has(ref)) err(file, `${what}: trap tag '${ref}' does not match a misconception in concepts.yaml`);
  };

  /* subject */
  for (const p of ls.subject.parts || []) for (const t of p.topics) if (!topicIds.has(t)) err(sfile, `part '${p.id}' lists unknown topic '${t}'`);
  for (const a of ls.subject.assessments) {
    if (Array.isArray(a.topics)) for (const t of a.topics) if (!topicIds.has(t)) err(sfile, `assessment '${a.id}' lists unknown topic '${t}'`);
    for (const t of Object.keys(a.emphasis || {})) if (!topicIds.has(t)) err(sfile, `assessment '${a.id}' emphasises unknown topic '${t}'`);
  }

  /* topics */
  for (const t of ls.topics) {
    const f = (n: string) => join(t.dir, n);
    unique(t.topic.id, f("topic.yaml"));
    if (t.meta?.id && t.meta.id !== t.topic.id) err(f("meta.yaml"), `id '${t.meta.id}' does not match the topic id '${t.topic.id}'`);
    if (!t.sections.length) warn(f("notes.md"), "topic has no notes");
    for (const s of t.sections) {
      unique(s.id, f("notes.md"));
      for (const c of s.concepts) if (!conceptIds.has(c)) err(`${f("notes.md")}:${s.line}`, `section '${s.id}' lists unknown concept '${c}'`);
      for (const b of s.blocks) {
        if (b.t === "md" || b.t === "box") html(b.text, f("notes.md"), `section '${s.id}'`);
        if (b.t === "img" && !existsSync(f(b.src))) err(`${f("notes.md")}:${s.line}`, `image not found: ${b.src}`);
        if (b.t === "see" && !sectionIds.has(b.ref) && !conceptIds.has(b.ref)) err(`${f("notes.md")}:${s.line}`, `'::see' points to unknown '${b.ref}'`);
        if (b.t === "practice" && !itemIds.has(b.id)) err(`${f("notes.md")}:${s.line}`, `'::practice' points to unknown '${b.id}'`);
      }
    }

    for (const c of t.concepts) {
      unique(c.id, f("concepts.yaml"));
      for (const [k, v] of Object.entries({ definition: c.definition, body: c.body, example: c.example, tip: c.tip })) html(v, f("concepts.yaml"), `${c.id}.${k}`);
      for (const rel of ["requires", "part_of", "confused_with"] as const) {
        for (const r of c.relations?.[rel] || []) if (!conceptIds.has(r)) err(f("concepts.yaml"), `${c.id}: ${rel} points to unknown concept '${r}'`);
      }
      for (const b of c.blocks || []) {
        if (b.type === "image" && !existsSync(f(b.src))) err(f("concepts.yaml"), `${c.id}: image not found: ${b.src}`);
        if ((b.type === "table" || b.type === "compare") && b.rows.some((r) => r.length !== b.columns.length)) err(f("concepts.yaml"), `${c.id}: a table row does not have ${b.columns.length} cells`);
        if (b.type === "bar" && b.labels.length !== b.values.length) err(f("concepts.yaml"), `${c.id}: bar chart has ${b.labels.length} labels and ${b.values.length} values`);
        if (b.type === "line" && b.series.some((s) => s.y.length !== b.x.length)) err(f("concepts.yaml"), `${c.id}: a line series does not match the x axis`);
      }
    }

    for (const s of t.stimuli) {
      const where = f("stimuli.yaml");
      unique(s.id, where);
      if (!s.id.startsWith(t.topic.id + ".")) err(where, `${s.id}: id must start with the topic id '${t.topic.id}.'`);
      const panels = s.tabs || [{ label: "", text: s.text, table: s.table, chart: s.chart }];
      if (!panels.some((p) => p.text || p.table || p.chart)) err(where, `${s.id}: empty stimulus`);
      if (s.kind === "tabs" && !s.tabs?.length) err(where, `${s.id}: kind 'tabs' needs tabs`);
      for (const p of panels) {
        html(p.text, where, s.id);
        if (p.table && p.table.rows.some((r) => r.length !== p.table!.columns.length)) err(where, `${s.id}: a table row does not have ${p.table.columns.length} cells`);
      }
    }

    for (const q of t.questions) {
      const where = f("questions.yaml");
      unique(q.id, where);
      if (!q.id.startsWith(t.topic.id + ".")) err(where, `${q.id}: id must start with the topic id '${t.topic.id}.'`);
      if (q.stimulus && !stimulusIds.has(q.stimulus)) err(where, `${q.id}: unknown stimulus '${q.stimulus}'`);
      for (const c of q.concepts) if (!conceptIds.has(c)) err(where, `${q.id}: unknown concept '${c}'`);
      html(q.q, where, q.id); html(q.why, where, q.id);
      for (const o of q.options) { html(o.text, where, q.id); html(o.why, where, q.id); trap(o.misconception, where, q.id); }
      const fmt = questionFormat(q);
      const texts = q.options.map((o) => o.text.trim().toLowerCase());
      if (texts.some((x) => !x)) err(where, `${q.id}: an option is empty`);
      if (new Set(texts).size !== texts.length) err(where, `${q.id}: two options have the same text`);
      if (fmt === "mc" || fmt === "ds") {
        const correct = q.options.filter((o) => o.correct).length;
        if (q.options.length < 2) err(where, `${q.id}: needs at least two options`);
        if (correct !== 1) err(where, `${q.id}: exactly one option must be marked correct (found ${correct})`);
        if (!q.why && q.options.every((o) => !o.why)) err(where, `${q.id}: no explanation at all`);
        for (const o of q.options) if (!o.correct && !o.why) warn(where, `${q.id}: a wrong option has no explanation`);
      }
      if (fmt === "ds") {
        if (!hasDsChoices(q)) err(where, `${q.id}: Data Sufficiency options must be the five standard choices in the standard order`);
        if (!q.statements && !splitDsStem(q.q)) err(where, `${q.id}: Data Sufficiency needs 'statements' (or the stem followed by <br>(1) ... <br>(2) ...)`);
        if (q.statements && /<br\s*\/?>\s*\(1\)/i.test(q.q)) err(where, `${q.id}: statements are given twice (in 'statements' and in the stem)`);
      }
      if (fmt === "two-part") {
        if (!q.columns) err(where, `${q.id}: two-part needs 'columns' (two headings)`);
        if (q.options.length < 3) err(where, `${q.id}: two-part needs at least three options`);
        for (const col of [1, 2]) {
          const n = q.options.filter((o) => o.correct_for?.includes(col)).length;
          if (n !== 1) err(where, `${q.id}: column ${col} must have exactly one option with correct_for including ${col} (found ${n})`);
        }
        if (q.options.some((o) => o.correct)) err(where, `${q.id}: two-part marks answers with correct_for, not correct`);
      }
      if (fmt === "grid") {
        if (!q.rows?.length) err(where, `${q.id}: a statement grid needs 'rows'`);
        if (q.options.length) err(where, `${q.id}: a statement grid has rows, not options`);
        for (const r of q.rows || []) { html(r.text, where, q.id); html(r.why, where, q.id); }
      }
      if (fmt === "dropdown") {
        const n = q.blanks?.length || 0;
        if (!n) err(where, `${q.id}: a drop-down question needs 'blanks'`);
        for (let i = 1; i <= n; i++) if (!q.q.includes(`[[${i}]]`)) err(where, `${q.id}: the stem has no [[${i}]] for blank ${i}`);
        for (const b of q.blanks || []) {
          const c = b.options.filter((o) => o.correct).length;
          if (c !== 1) err(where, `${q.id}: each blank needs exactly one correct option (found ${c})`);
          for (const o of b.options) { html(o.text, where, q.id); html(o.why, where, q.id); trap(o.misconception, where, q.id); }
        }
      }
      if (fmt !== "two-part" && q.options.some((o) => o.correct_for)) err(where, `${q.id}: correct_for is only for two-part questions`);
    }

    for (const x of t.exercises) {
      const where = f("exercises.yaml");
      unique(x.id, where);
      if (!x.id.startsWith(t.topic.id + ".")) err(where, `${x.id}: id must start with the topic id '${t.topic.id}.'`);
      if (x.type === "solved" && !x.steps?.length && !x.result) err(where, `${x.id}: a solved exercise needs steps or a result`);
      if (x.type === "open" && !x.questions?.length) err(where, `${x.id}: an open exercise needs questions`);
      for (const c of x.concepts) if (!conceptIds.has(c)) err(where, `${x.id}: unknown concept '${c}'`);
      for (const s of [x.statement, x.result, x.alternatives, ...(x.steps || []), ...(x.hints || []), ...(x.questions || []).flatMap((q) => [q.q, q.a])]) html(s, where, x.id);
    }
  }
  return issues;
}

/** Coverage figures for the report. */
export function coverage(ls: LoadedSubject): string[] {
  return ls.topics.map((t) => {
    const tagged = t.questions.filter((q) => q.concepts.length).length;
    return `${t.topic.id.padEnd(5)} sections ${String(t.sections.length).padStart(3)}  concepts ${String(t.concepts.length).padStart(3)}  questions ${String(t.questions.length).padStart(3)} (tagged ${tagged})  stimuli ${String(t.stimuli.length).padStart(2)}  exercises ${String(t.exercises.length).padStart(3)}  figures ${t.figures.length}${t.meta ? "  meta" : ""}`;
  });
}
