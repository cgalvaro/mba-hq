/** Local persistence: one localStorage key per collection, guarded so the page still works when storage is blocked. */

const NS = "mba-hq-gmat";
const k = (name: string) => `${NS}:${name}`;

export interface Rec<T = Record<string, unknown>> { id: string; kind: string; data: T; updatedAt: string }
export interface KV { getItem(key: string): string | null; setItem(key: string, value: string): void; removeItem(key: string): void }

export function memoryKV(): KV {
  const m = new Map<string, string>();
  return { getItem: (key) => m.get(key) ?? null, setItem: (key, v) => void m.set(key, v), removeItem: (key) => void m.delete(key) };
}
function safeLocalStorage(): KV {
  try {
    const ls = globalThis.localStorage;
    ls.setItem(k("probe"), "1");
    ls.removeItem(k("probe"));
    return ls;
  } catch {
    return memoryKV();
  }
}

export class Store {
  private cache = new Map<string, Map<string, Rec>>();
  private listeners = new Set<() => void>();
  version = 0;

  constructor(private kv: KV = safeLocalStorage(), private now: () => string = () => new Date().toISOString()) {}

  private readJson<T>(key: string, fallback: T): T {
    try {
      const v = this.kv.getItem(key);
      return v ? (JSON.parse(v) as T) : fallback;
    } catch {
      return fallback;
    }
  }
  private writeJson(key: string, v: unknown) {
    try { this.kv.setItem(key, JSON.stringify(v)); } catch { /* storage full or blocked: keep working in memory */ }
  }
  private col(collection: string): Map<string, Rec> {
    let m = this.cache.get(collection);
    if (!m) {
      m = new Map(this.readJson<Rec[]>(k(`c:${collection}`), []).filter((r) => r && typeof r.id === "string").map((r) => [r.id, r]));
      this.cache.set(collection, m);
    }
    return m;
  }
  private persist(collection: string) { this.writeJson(k(`c:${collection}`), [...this.col(collection).values()]); }
  private emit() { this.version++; for (const fn of this.listeners) fn(); }

  subscribe(fn: () => void): () => void { this.listeners.add(fn); return () => void this.listeners.delete(fn); }
  get<T>(collection: string, id: string): T | undefined { return this.col(collection).get(id)?.data as T | undefined; }
  all(collection: string): Rec[] { return [...this.col(collection).values()]; }
  put(collection: string, id: string, kind: string, data: Record<string, unknown>) {
    this.col(collection).set(id, { id, kind, data, updatedAt: this.now() });
    this.persist(collection);
    this.emit();
  }
  remove(collection: string, id: string) { this.col(collection).delete(id); this.persist(collection); this.emit(); }
  replace(collection: string, records: Rec[]) { this.cache.set(collection, new Map(records.map((r) => [r.id, r]))); this.persist(collection); this.emit(); }

  /** Device preferences and the run in progress. `raw` keys are shared with the dashboard (the theme). */
  local<T>(name: string, fallback: T): T { return this.readJson(k(`l:${name}`), fallback); }
  setLocal(name: string, v: unknown) { if (v == null) { try { this.kv.removeItem(k(`l:${name}`)); } catch { /* ignore */ } } else this.writeJson(k(`l:${name}`), v); this.emit(); }
  raw(key: string): string | null { try { return this.kv.getItem(key); } catch { return null; } }
  setRaw(key: string, v: string) { try { this.kv.setItem(key, v); } catch { /* ignore */ } this.emit(); }
}
