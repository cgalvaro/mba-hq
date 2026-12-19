/** App state: the embedded data, today's date, theme and the local task overrides. localStorage is optional (sandboxed iframes). */
import { useEffect, useState } from "preact/hooks";
import { todayIso } from "../core/dates.ts";
import { prune, type Overrides } from "../core/tasks.ts";
import type { CData, CPage, TaskStatus } from "../types.ts";

export let data: CData;
const pageIndex = new Map<string, CPage>();
export const page = (id: string) => pageIndex.get(id);
export const today = todayIso();

const NS = "mba-hq:";
function lsGet(key: string): string | null {
  try { return globalThis.localStorage?.getItem(NS + key) ?? null; } catch { return null; }
}
function lsSet(key: string, v: string | null) {
  try {
    if (v == null) globalThis.localStorage?.removeItem(NS + key);
    else globalThis.localStorage?.setItem(NS + key, v);
  } catch { /* storage blocked or full: keep working in memory */ }
}

let overrides: Overrides = {};
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((f) => f());

export function setData(d: CData) {
  data = { ...d, tracks: d.tracks || [], roadmap: d.roadmap || [], windows: d.windows || [], figures: d.figures || [], tasks: d.tasks || [], deadlines: d.deadlines || [], pages: d.pages || [], sections: d.sections || [], gmat: d.gmat || { entries: [] } };
  pageIndex.clear();
  for (const p of data.pages) pageIndex.set(p.id, p);
  try { overrides = prune(data.tasks, JSON.parse(lsGet("task-overrides") || "{}") as Overrides); } catch { overrides = {}; }
  saveOverrides();
}

function saveOverrides() { lsSet("task-overrides", Object.keys(overrides).length ? JSON.stringify(overrides) : null); }
export const getOverrides = () => overrides;
export function setTaskStatus(id: string, status: TaskStatus) {
  const t = data.tasks.find((x) => x.id === id);
  if (!t) return;
  const next = { ...overrides };
  if (t.status === status) delete next[id];
  else next[id] = { status, at: new Date().toISOString() };
  overrides = next;
  saveOverrides();
  emit();
}
export function clearOverrides() { overrides = {}; saveOverrides(); emit(); }

/** Re-renders the caller when overrides change. */
export function useStore() {
  const [, set] = useState(0);
  useEffect(() => {
    const f = () => set((n) => n + 1);
    listeners.add(f);
    return () => { listeners.delete(f); };
  }, []);
  return overrides;
}

/** Set by the sign-in gate on the public build; absent when the content is embedded. */
let signOutFn: (() => void) | null = null;
export function setSignOut(fn: () => void) { signOutFn = fn; }
export const canSignOut = () => !!signOutFn;
export function signOut() { signOutFn?.(); }

export function isDark() { return document.documentElement.dataset.theme === "dark"; }
export function toggleTheme() {
  const next = isDark() ? "light" : "dark";
  document.documentElement.dataset.theme = next;
  lsSet("theme", next);
  emit();
}
