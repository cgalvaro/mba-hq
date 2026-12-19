/** Reads a subject folder (content/<slug>/) and validates each file against the schema. */
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { parse } from "yaml";
import { z } from "zod";
import * as S from "../schema/content.ts";
import { parseNotes, type RawSection } from "./notes.ts";

export interface Issue { level: "error" | "warn"; file: string; message: string }

export interface LoadedTopic {
  dir: string;
  topic: S.Topic;
  meta?: S.Meta;
  sections: RawSection[];
  concepts: S.Concept[];
  questions: S.Question[];
  exercises: S.Exercise[];
  stimuli: S.Stimulus[];
  faq: S.Faq[];
  figures: string[];
}
export interface LoadedSubject { dir: string; subject: S.Subject; topics: LoadedTopic[] }

export const CONTENT = "content";

export function listSubjects(root = CONTENT): string[] {
  if (!existsSync(root)) return [];
  return readdirSync(root).filter((d) => existsSync(join(root, d, "subject.yaml"))).sort();
}

function readYaml<T>(file: string, schema: z.ZodType<T>, issues: Issue[], fallback: T): T {
  if (!existsSync(file)) return fallback;
  let data: unknown;
  try {
    data = parse(readFileSync(file, "utf8"));
  } catch (e) {
    issues.push({ level: "error", file, message: `YAML does not parse: ${(e as Error).message.split("\n")[0]}` });
    return fallback;
  }
  const r = schema.safeParse(data ?? fallback);
  if (!r.success) {
    for (const i of r.error.issues.slice(0, 20)) {
      issues.push({ level: "error", file, message: `${i.path.join(".") || "(root)"}: ${i.message}` });
    }
    return fallback;
  }
  return r.data;
}

export function loadSubject(slug: string, issues: Issue[], root = CONTENT): LoadedSubject | null {
  const dir = join(root, slug);
  const subjectFile = join(dir, "subject.yaml");
  const subject = readYaml<S.Subject | null>(subjectFile, S.Subject as z.ZodType<S.Subject | null>, issues, null);
  if (!subject) {
    issues.push({ level: "error", file: subjectFile, message: "subject.yaml is missing or invalid" });
    return null;
  }
  const topicsDir = join(dir, "topics");
  const topics: LoadedTopic[] = [];
  const names = existsSync(topicsDir) ? readdirSync(topicsDir).filter((d) => statSync(join(topicsDir, d)).isDirectory()).sort() : [];
  for (const name of names) {
    const tdir = join(topicsDir, name);
    const topic = readYaml<S.Topic | null>(join(tdir, "topic.yaml"), S.Topic as z.ZodType<S.Topic | null>, issues, null);
    if (!topic) {
      issues.push({ level: "error", file: join(tdir, "topic.yaml"), message: "topic.yaml is missing or invalid" });
      continue;
    }
    const notesFile = join(tdir, "notes.md");
    let sections: RawSection[] = [];
    if (existsSync(notesFile)) {
      const p = parseNotes(readFileSync(notesFile, "utf8"), topic.id);
      sections = p.sections;
      for (const i of p.issues) issues.push({ level: "error", file: `${notesFile}:${i.line}`, message: i.message });
    }
    const figDir = join(tdir, "figures");
    const metaFile = join(tdir, "meta.yaml");
    topics.push({
      dir: tdir,
      topic,
      meta: existsSync(metaFile) ? readYaml<S.Meta | undefined>(metaFile, S.Meta as z.ZodType<S.Meta | undefined>, issues, undefined) : undefined,
      sections,
      concepts: readYaml(join(tdir, "concepts.yaml"), z.array(S.Concept), issues, []),
      questions: readYaml(join(tdir, "questions.yaml"), z.array(S.Question), issues, []),
      exercises: readYaml(join(tdir, "exercises.yaml"), z.array(S.Exercise), issues, []),
      stimuli: readYaml(join(tdir, "stimuli.yaml"), z.array(S.Stimulus), issues, []),
      faq: readYaml(join(tdir, "faq.yaml"), z.array(S.Faq), issues, []),
      figures: existsSync(figDir) ? readdirSync(figDir).filter((f) => f.endsWith(".ts")).sort().map((f) => join(figDir, f)) : [],
    });
  }
  topics.sort((a, b) => a.topic.order - b.topic.order);
  return { dir, subject, topics };
}

/** Which part of a topic a file belongs to, so a tolerant build can drop just that part. */
const PART: Record<string, keyof LoadedTopic> = {
  "notes.md": "sections", "concepts.yaml": "concepts", "questions.yaml": "questions", "exercises.yaml": "exercises",
  "stimuli.yaml": "stimuli", "faq.yaml": "faq", "meta.yaml": "meta",
};

/**
 * For the build: other sessions write topics while the site is built, so a topic part with errors is left out
 * (with a warning) instead of failing the build. Repeats until the checks pass, because dropping concepts can
 * break the questions that tag them. Subject-level errors are kept as errors.
 */
export function dropBrokenParts(ls: LoadedSubject, issues: Issue[], check: (ls: LoadedSubject) => Issue[]): Issue[] {
  const out: Issue[] = issues.filter((i) => i.level !== "error");
  const hard: Issue[] = [];
  const same = (a: Issue, b: Issue) => a.file === b.file && a.message === b.message;
  let errs = issues.filter((i) => i.level === "error");
  for (let round = 0; round < 8 && errs.length; round++) {
    for (const e of errs) {
      const file = e.file.replace(/:\d+$/, "");
      const t = ls.topics.find((x) => file.startsWith(x.dir + "/"));
      const part = t ? PART[file.slice(t.dir.length + 1)] : undefined;
      if (!t || !part) { if (!hard.some((h) => same(h, e))) hard.push(e); continue; }
      if (part === "meta") t.meta = undefined;
      else (t[part] as unknown[]).length = 0;
      out.push({ level: "warn", file: e.file, message: `left out of the build: ${e.message}` });
    }
    errs = check(ls).filter((i) => i.level === "error" && !hard.some((h) => same(h, i)));
  }
  return [...out, ...hard, ...errs];
}

/** Whether a topic is written (has questions) or still only planned. */
export const topicState = (t: LoadedTopic): "written" | "planned" => (t.questions.some((q) => !q.retired) ? "written" : "planned");
