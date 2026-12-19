/** Turns a loaded subject into the compiled data the engine reads: Markdown to HTML, math to MathML, images inlined. */
import { existsSync, readFileSync } from "node:fs";
import { extname, join } from "node:path";
import sharp from "sharp";
import type * as C from "../../engine/src/types.ts";
import type { Issue, LoadedSubject, LoadedTopic } from "../lib/load.ts";
import { topicState } from "../lib/load.ts";
import { block, inline, MathError, plain } from "../lib/md.ts";
import { renderBlock } from "../lib/visuals.ts";
import { questionFormat, splitDsStem, type Question, type Stimulus } from "../schema/content.ts";

const MAX_W = 1400;
const cache = new Map<string, string>();

async function dataUri(file: string): Promise<string> {
  const hit = cache.get(file);
  if (hit) return hit;
  const buf = readFileSync(file);
  const ext = extname(file).toLowerCase();
  let uri: string;
  if (ext === ".svg") uri = `data:image/svg+xml;base64,${buf.toString("base64")}`;
  else {
    const out = await sharp(buf).resize({ width: MAX_W, withoutEnlargement: true }).webp({ quality: 80 }).toBuffer();
    uri = `data:image/webp;base64,${out.toString("base64")}`;
  }
  cache.set(file, uri);
  return uri;
}

const SHORT: Record<string, string> = { quant: "Quant", verbal: "Verbal", di: "Data Insights", strategy: "Strategy" };

/** Compiles one question. `I` renders inline Markdown; errors are reported by the caller. */
export function compileQuestion(q: Question, I: (s: string | undefined) => string | undefined): C.CQuestion {
  const fmt = questionFormat(q);
  const opt = (o: Question["options"][number]): C.COption => ({ h: I(o.text) || "", why: I(o.why), trap: o.misconception });
  const out: C.CQuestion = {
    id: q.id, concepts: q.concepts, kind: q.kind, level: q.level,
    src: { type: q.source.type, year: q.source.year != null ? String(q.source.year) : undefined, label: q.source.label },
    q: I(q.q) || "",
    o: q.options.map(opt),
    a: q.options.findIndex((o) => o.correct),
    why: I(q.why),
    key: q.key || undefined,
    stim: q.stimulus,
  };
  if (fmt !== "mc") out.fmt = fmt;
  if (fmt === "ds") {
    const split = q.statements ? { stem: q.q, statements: q.statements } : splitDsStem(q.q);
    if (split) { out.q = I(split.stem) || ""; out.ds = [I(split.statements[0]) || "", I(split.statements[1]) || ""]; }
  }
  if (fmt === "two-part") {
    out.cols = [I(q.columns?.[0]) || "", I(q.columns?.[1]) || ""];
    out.ac = [1, 2].map((c) => q.options.findIndex((o) => o.correct_for?.includes(c)));
    out.a = -1;
  }
  if (fmt === "grid") {
    const l = q.labels || ["Yes", "No"];
    out.labels = [I(l[0]) || "", I(l[1]) || ""];
    out.rows = (q.rows || []).map((r) => ({ h: I(r.text) || "", why: I(r.why) }));
    out.ac = (q.rows || []).map((r) => (r.answer ? 0 : 1));
    out.a = -1;
  }
  if (fmt === "dropdown") {
    out.blanks = (q.blanks || []).map((b) => ({ o: b.options.map(opt) }));
    out.ac = (q.blanks || []).map((b) => b.options.findIndex((o) => o.correct));
    out.a = -1;
  }
  return out;
}

function compileStimulus(s: Stimulus, B: (s: string | undefined) => string | undefined, locale: string, R: (fn: () => string) => string): C.CStimulus {
  const inline1 = (x: string) => R(() => inline(x));
  const panels = s.tabs || [{ label: s.title || "", text: s.text, table: s.table, chart: s.chart }];
  const tabs: C.CStimTab[] = panels.map((p) => {
    let html = B(p.text) || "";
    if (p.chart) html += R(() => renderBlock(p.chart!, locale));
    const tab: C.CStimTab = { label: p.label, html: html || undefined };
    if (p.table) {
      tab.table = {
        cols: p.table.columns.map((c) => inline1(c)),
        rows: p.table.rows.map((r) => r.map((cell) => {
          const raw = typeof cell === "number" ? String(cell) : cell;
          const n = typeof cell === "number" ? cell : Number(String(cell).replace(/[,%$\s]|\\\$/g, ""));
          return { h: inline1(raw), v: raw.trim() !== "" && Number.isFinite(n) ? n : null };
        })),
        sortable: p.table.sortable,
        note: p.table.note ? inline1(p.table.note) : undefined,
      };
    }
    return tab;
  });
  return { id: s.id, kind: s.kind, title: s.title ? inline1(s.title) : undefined, tabs };
}

export interface CompileOptions { tolerant?: boolean }

export async function compileSubject(ls: LoadedSubject, issues: Issue[], opts: CompileOptions = {}): Promise<C.CData> {
  const locale = "en-GB";
  const allTopicIds = ls.topics.map((t) => t.topic.id);
  const partOf = new Map<string, string>();
  for (const p of ls.subject.parts || []) for (const t of p.topics) partOf.set(t, p.id);
  const stimuli: Record<string, C.CStimulus> = {};
  const traps: C.CData["traps"] = {};

  const topics: C.CTopic[] = [];
  for (const lt of ls.topics) topics.push(await compileTopic(lt));

  async function compileTopic(lt: LoadedTopic): Promise<C.CTopic> {
    const where = (f: string) => join(lt.dir, f);
    const safe = (fn: () => string, file: string): string => {
      try { return fn(); } catch (e) {
        if (e instanceof MathError) { issues.push({ level: opts.tolerant ? "warn" : "error", file, message: e.message }); return ""; }
        throw e;
      }
    };
    const withImages = async (html: string, file: string): Promise<string> => {
      const srcs = [...html.matchAll(/<img\b[^>]*?\ssrc="([^"]+)"/g)].map((m) => m[1]).filter((s) => !s.startsWith("data:"));
      for (const s of new Set(srcs)) {
        const f = where(s);
        if (!existsSync(f)) { issues.push({ level: "error", file, message: `image not found: ${s}` }); continue; }
        html = html.split(`src="${s}"`).join(`src="${await dataUri(f)}"`);
      }
      return html;
    };
    const B = async (s: string | undefined, file: string) => (s ? withImages(safe(() => block(s), file), file) : undefined);
    const I = (s: string | undefined, file: string) => (s ? safe(() => inline(s), file) : undefined);

    const nf = where("notes.md");
    const sections: C.CSection[] = [];
    for (const s of lt.sections) {
      const blocks: C.CBlock[] = [];
      for (const b of s.blocks) {
        if (b.t === "md") blocks.push({ t: "html", html: (await B(b.text, nf)) || "" });
        else if (b.t === "box") blocks.push({ t: "box", kind: b.kind, title: b.title, html: (await B(b.text, nf)) || "" });
        else if (b.t === "img") {
          const f = where(b.src);
          if (!existsSync(f)) issues.push({ level: "error", file: nf, message: `image not found: ${b.src}` });
          else blocks.push({ t: "img", src: await dataUri(f), caption: I(b.caption, nf) || "", w: b.width });
        } else blocks.push(b);
      }
      const text = blocks.map((b) => ("html" in b ? plain(b.html) : "caption" in b && b.caption ? plain(b.caption) : "")).join(" ");
      sections.push({ id: s.id, title: s.title, source: s.source, concepts: s.concepts, blocks, text });
    }

    const cf = where("concepts.yaml");
    const concepts: C.CConcept[] = [];
    for (const c of lt.concepts) {
      for (const m of c.misconceptions || []) traps[`${c.id}#${m.id}`] = { text: I(m.text, cf) || m.id, concept: c.title };
      let visual = "";
      for (const vb of c.blocks || []) {
        const b = vb.type === "image" ? { ...vb, src: existsSync(where(vb.src)) ? await dataUri(where(vb.src)) : vb.src } : vb;
        visual += safe(() => renderBlock(b, locale), cf);
      }
      const def = I(c.definition, cf) || "";
      const body = await B(c.body, cf);
      const example = I(c.example, cf);
      const tip = I(c.tip, cf);
      concepts.push({
        id: c.id, title: c.title, kind: c.kind, core: c.core, def, body, example, tip, visual: visual || undefined,
        text: plain([c.title, def, body, example, tip].filter(Boolean).join(" ")),
      });
    }

    const sf = where("stimuli.yaml");
    for (const s of lt.stimuli) stimuli[s.id] = compileStimulus(s, (x) => (x ? safe(() => block(x), sf) : undefined), locale, (fn) => safe(fn, sf));

    const qf = where("questions.yaml");
    const questions = lt.questions.filter((q) => !q.retired).map((q) => compileQuestion(q, (s) => I(s, qf)));

    const xf = where("exercises.yaml");
    const exercises: C.CExercise[] = [];
    for (const x of lt.exercises.filter((e) => !e.retired)) {
      const statement = (await B(x.statement, xf)) || "";
      const steps = x.steps ? await Promise.all(x.steps.map(async (s) => (await B(s, xf)) || "")) : undefined;
      exercises.push({
        id: x.id, type: x.type, level: x.level, title: x.title, statement,
        src: { type: x.source.type, year: x.source.year != null ? String(x.source.year) : undefined, label: x.source.label, note: x.source.note },
        hints: x.hints?.map((h) => I(h, xf) || ""),
        steps,
        result: await B(x.result, xf),
        alts: await B(x.alternatives, xf),
        questions: x.questions ? await Promise.all(x.questions.map(async (qq) => ({ q: I(qq.q, xf) || "", a: (await B(qq.a, xf)) || "" }))) : undefined,
        text: plain(`${x.title} ${statement}`).slice(0, 1200),
      });
    }

    const m = lt.meta;
    const mf = where("meta.yaml");
    return {
      id: lt.topic.id, title: lt.topic.title, short: lt.topic.short || lt.topic.title, goal: I(lt.topic.goal, where("topic.yaml")),
      part: partOf.get(lt.topic.id), state: topicState(lt),
      meta: m ? {
        hours: m.study_hours, objectives: m.objectives.map((x) => I(x, mf) || ""), types: m.question_types.map((x) => I(x, mf) || ""),
        traps: m.traps.map((x) => I(x, mf) || ""),
        lessons: m.gmat_ninja.map((l) => ({ series: l.series, title: l.title, duration: l.duration, url: l.url })),
      } : undefined,
      sections, concepts, questions, exercises,
      faq: lt.faq.map((f) => ({ q: I(f.q, where("faq.yaml")) || "", a: I(f.a, where("faq.yaml")) || "" })),
    };
  }

  const s = ls.subject;
  const subject: C.CSubject = {
    id: s.id, slug: s.slug, title: s.title, lang: s.lang, year: s.year,
    parts: (s.parts?.length ? s.parts : [{ id: "all", title: "Topics", topics: allTopicIds }]).map((p) => ({
      id: p.id, title: p.title, short: SHORT[p.id] || p.title.replace(/\s*\(.*$/, ""), topics: p.topics.filter((t) => allTopicIds.includes(t)),
    })),
    assessments: s.assessments.map((a) => ({
      id: a.id, type: a.type, title: a.title, emphasis: a.emphasis, format: a.format,
      topics: a.topics === "all" || a.topics === "before" ? allTopicIds : a.topics,
    })),
  };
  return { v: 1, built: new Date().toISOString().slice(0, 10), subject, topics, stimuli, traps };
}

/** Renders every text field once, so the validator reports LaTeX that does not compile. */
export function renderCheck(ls: LoadedSubject): Issue[] {
  const issues: Issue[] = [];
  const tryR = (s: string | undefined, file: string, fn: (x: string) => string) => {
    if (!s) return;
    try { fn(s); } catch (e) { if (e instanceof MathError) issues.push({ level: "error", file, message: e.message }); else throw e; }
  };
  for (const t of ls.topics) {
    const f = (n: string) => join(t.dir, n);
    for (const s of t.sections) for (const b of s.blocks) if (b.t === "md" || b.t === "box") tryR(b.text, f("notes.md"), block);
    for (const c of t.concepts) for (const v of [c.definition, c.example, c.tip]) tryR(v, f("concepts.yaml"), inline);
    for (const c of t.concepts) tryR(c.body, f("concepts.yaml"), block);
    for (const q of t.questions) {
      for (const v of [q.q, q.why, ...(q.statements || []), ...q.options.flatMap((o) => [o.text, o.why]), ...(q.rows || []).flatMap((r) => [r.text, r.why]), ...(q.blanks || []).flatMap((b) => b.options.flatMap((o) => [o.text, o.why]))]) tryR(v, f("questions.yaml"), inline);
    }
    for (const s of t.stimuli) for (const p of s.tabs || [s]) tryR(p.text, f("stimuli.yaml"), block);
    for (const x of t.exercises) {
      for (const v of [x.statement, x.result, x.alternatives, ...(x.steps || [])]) tryR(v, f("exercises.yaml"), block);
      for (const v of x.hints || []) tryR(v, f("exercises.yaml"), inline);
    }
  }
  return issues;
}
