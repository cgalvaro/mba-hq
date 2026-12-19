/** Local task overrides: ticks made in the browser, kept until the YAML catches up. Pure. */
import type { CTask, TaskStatus } from "../types.ts";

export interface Override { status: TaskStatus; at: string }
export type Overrides = Record<string, Override>;

export const effective = (t: CTask, o: Overrides): TaskStatus => o[t.id]?.status ?? t.status;

/** Drops overrides that the YAML already reflects, or whose task is gone. */
export function prune(tasks: CTask[], o: Overrides): Overrides {
  const byId = new Map(tasks.map((t) => [t.id, t]));
  const out: Overrides = {};
  for (const [id, v] of Object.entries(o)) {
    const t = byId.get(id);
    if (t && t.status !== v.status) out[id] = v;
  }
  return out;
}

/** Toggling done: back to the YAML status if that was not done, else to todo. */
export function toggled(t: CTask, o: Overrides): TaskStatus {
  const cur = effective(t, o);
  if (cur !== "done") return "done";
  return t.status !== "done" ? t.status : "todo";
}

/** The text Álvaro pastes to Claude so it can update mba-hq/data/tasks.yaml in daro-db. */
export function changesText(tasks: CTask[], o: Overrides, today: string): string {
  const lines = tasks.filter((t) => o[t.id]).map((t) => `- ${t.id}: status ${t.status} -> ${o[t.id].status}  (${t.title})`);
  if (!lines.length) return "";
  return [`Task status changes from the mba-hq dashboard, ${today}. Please update mba-hq/data/tasks.yaml in daro-db:`, ...lines].join("\n");
}

const PRI = { high: 0, medium: 1, low: 2 } as const;
const STA: Record<TaskStatus, number> = { doing: 0, "waiting-alvaro": 1, todo: 2, blocked: 3, done: 4 };

/** Open tasks first: in progress, then by priority, then by due date. */
export function byUrgency(a: CTask, b: CTask, o: Overrides): number {
  return STA[effective(a, o)] - STA[effective(b, o)] || PRI[a.priority] - PRI[b.priority]
    || (a.due || "9999").localeCompare(b.due || "9999") || a.title.localeCompare(b.title);
}
