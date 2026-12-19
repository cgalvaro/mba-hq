/**
 * Loads the private content tree from the daro-db repository through the GitHub REST API, with the reader's own
 * fine-grained token. Nothing personal ships with the public page: it is fetched here, after sign-in, and compiled
 * in the browser with the same code the build uses (tools/lib/compile.ts).
 *
 * File contents are cached in IndexedDB by blob sha, so a reload only downloads what changed, and the last tree
 * is kept so the page still opens offline.
 */
import { compileContent, SECTIONS, type Issue, type Loaded } from "../../../tools/lib/compile.ts";
import type { CRemote } from "../types.ts";

const API = "https://api.github.com";
const TOKEN_KEY = "mba-hq:token";
/** Only these files feed the app: pages in the sections and the data files. CLAUDE.md, docs/ and the rest are skipped. */
const TOP = new Set<string>([...SECTIONS.map((s) => s.id), "data"]);
const wanted = (p: string) => /\.(md|ya?ml)$/i.test(p) && TOP.has(p.split("/")[0]);

export class RemoteError extends Error {
  constructor(message: string, readonly kind: "auth" | "access" | "network" | "other") { super(message); }
}

// Token. Kept in this browser only, never sent anywhere but api.github.com.

export function getToken(): string | null {
  try { return localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY); } catch { return null; }
}
export function setToken(token: string, remember: boolean) {
  try {
    clearToken();
    (remember ? localStorage : sessionStorage).setItem(TOKEN_KEY, token);
  } catch { /* storage blocked: the token lives in memory for this visit */ }
}
export function clearToken() {
  try { localStorage.removeItem(TOKEN_KEY); sessionStorage.removeItem(TOKEN_KEY); } catch { /* ignore */ }
}

async function api(token: string, path: string, raw = false): Promise<Response> {
  let res: Response;
  try {
    res = await fetch(API + path, {
      headers: { Authorization: `Bearer ${token}`, Accept: raw ? "application/vnd.github.raw" : "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28" },
      cache: "no-store",
    });
  } catch {
    throw new RemoteError("Could not reach GitHub. Check your connection.", "network");
  }
  if (res.status === 401) throw new RemoteError("GitHub did not accept this token. It may be mistyped, expired or revoked.", "auth");
  if (res.status === 403 || res.status === 404) throw new RemoteError("This token cannot read the content. It needs access to the daro-db repository with Contents: Read.", "access");
  if (!res.ok) throw new RemoteError(`GitHub answered ${res.status}.`, "other");
  return res;
}

// IndexedDB cache: "blobs" (sha -> text) and "meta" ("tree" -> last tree). Optional: without it, every load downloads.

const DB = "mba-hq";
let dbp: Promise<IDBDatabase | null> | null = null;
function db(): Promise<IDBDatabase | null> {
  if (!dbp) dbp = new Promise((resolve) => {
    try {
      const req = indexedDB.open(DB, 1);
      req.onupgradeneeded = () => { req.result.createObjectStore("blobs"); req.result.createObjectStore("meta"); };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch { resolve(null); }
  });
  return dbp;
}
async function idb<T>(store: string, mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest | void): Promise<T | undefined> {
  const d = await db();
  if (!d) return undefined;
  return new Promise((resolve) => {
    try {
      const tx = d.transaction(store, mode);
      const r = fn(tx.objectStore(store));
      tx.oncomplete = () => resolve(r ? (r.result as T) : undefined);
      tx.onerror = tx.onabort = () => resolve(undefined);
    } catch { resolve(undefined); }
  });
}
const cacheGet = <T>(store: string, key: string) => idb<T>(store, "readonly", (s) => s.get(key));
const cachePut = (store: string, key: string, v: unknown) => idb(store, "readwrite", (s) => { s.put(v, key); });

/** Forgets every cached file. Called on sign-out. */
export async function clearCache() {
  await idb("blobs", "readwrite", (s) => { s.clear(); });
  await idb("meta", "readwrite", (s) => { s.clear(); });
}

interface TreeEntry { path: string; type: string; sha: string }
type Tree = { path: string; sha: string }[];

/** The files under `remote.dir`, with their blob shas. Two calls: the branch's root tree, then the folder's tree. */
async function fetchTree(token: string, r: CRemote): Promise<Tree> {
  const base = `/repos/${r.owner}/${r.repo}/git/trees`;
  let sha = encodeURIComponent(r.branch);
  for (const part of r.dir.split("/").filter(Boolean)) {
    const res = await (await api(token, `${base}/${sha}`)).json() as { tree: TreeEntry[] };
    const hit = res.tree.find((e) => e.path === part && e.type === "tree");
    if (!hit) throw new RemoteError(`The folder "${r.dir}" is not in ${r.owner}/${r.repo}.`, "other");
    sha = hit.sha;
  }
  const res = await (await api(token, `${base}/${sha}?recursive=1`)).json() as { tree: TreeEntry[]; truncated?: boolean };
  return res.tree.filter((e) => e.type === "blob" && wanted(e.path)).map((e) => ({ path: e.path, sha: e.sha }));
}

async function pool<T>(items: T[], n: number, fn: (x: T) => Promise<void>) {
  let i = 0;
  await Promise.all(Array.from({ length: Math.min(n, items.length) }, async () => { while (i < items.length) await fn(items[i++]); }));
}

export interface LoadResult { content: Loaded; issues: Issue[]; offline: boolean }

/** Checks a token before keeping it: it must read the content folder. */
export async function verify(token: string, r: CRemote) {
  await fetchTree(token, r);
}

/**
 * Fetches the content tree and compiles it. `onProgress` gets (done, total) while files download.
 * Falls back to the cached tree when GitHub cannot be reached.
 */
export async function loadRemote(token: string, r: CRemote, onProgress?: (done: number, total: number) => void): Promise<LoadResult> {
  let tree: Tree;
  let offline = false;
  try {
    tree = await fetchTree(token, r);
    await cachePut("meta", "tree", tree);
  } catch (e) {
    const cached = e instanceof RemoteError && e.kind === "network" ? await cacheGet<Tree>("meta", "tree") : undefined;
    if (!cached) throw e;
    tree = cached;
    offline = true;
  }

  const text = new Map<string, string>();
  const missing: Tree = [];
  await Promise.all(tree.map(async (f) => {
    const t = await cacheGet<string>("blobs", f.sha);
    if (t !== undefined) text.set(f.path, t); else missing.push(f);
  }));
  if (missing.length && offline) throw new RemoteError("Could not reach GitHub, and this device has no saved copy yet.", "network");

  let done = tree.length - missing.length;
  onProgress?.(done, tree.length);
  await pool(missing, 8, async (f) => {
    const t = await (await api(token, `/repos/${r.owner}/${r.repo}/git/blobs/${f.sha}`, true)).text();
    text.set(f.path, t);
    await cachePut("blobs", f.sha, t);
    onProgress?.(++done, tree.length);
  });

  const issues: Issue[] = [];
  const content = compileContent({ paths: tree.map((f) => f.path), read: (p) => text.get(p) }, issues);
  if (issues.some((i) => i.level === "error")) console.warn("mba-hq: content errors (rows left out)", issues.filter((i) => i.level === "error"));
  return { content, issues, offline };
}
