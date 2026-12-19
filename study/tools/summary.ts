/** What the dashboard shows about the study module: the topics of a subject and whether each one is written. */
import { join } from "node:path";
import { loadSubject, topicState, type Issue } from "./lib/load.ts";

export interface StudyTopicSummary { id: string; short: string; part: string; state: "written" | "planned"; questions: number }
export interface StudySummary { href: string; parts: { id: string; title: string }[]; topics: StudyTopicSummary[] }

const SHORT: Record<string, string> = { quant: "Quant", verbal: "Verbal", di: "Data Insights", strategy: "Strategy" };

export function studySummary(root = ".", slug = "gmat"): StudySummary | undefined {
  const issues: Issue[] = [];
  const ls = loadSubject(slug, issues, join(root, "content"));
  if (!ls) return undefined;
  const partOf = new Map<string, string>();
  for (const p of ls.subject.parts || []) for (const t of p.topics) partOf.set(t, p.id);
  return {
    href: `./${slug}/index.html`,
    parts: (ls.subject.parts || []).map((p) => ({ id: p.id, title: SHORT[p.id] || p.title.replace(/\s*\(.*$/, "") })),
    topics: ls.topics.map((t) => ({
      id: t.topic.id, short: t.topic.short || t.topic.title, part: partOf.get(t.topic.id) || "",
      state: topicState(t), questions: t.questions.filter((q) => !q.retired).length,
    })),
  };
}
