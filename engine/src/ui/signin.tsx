/** The gate in front of the app on the public build: sign in with a GitHub token, then load the content from daro-db. */
import { useEffect, useState } from "preact/hooks";
import { clearCache, clearToken, getToken, loadRemote, RemoteError, setToken, verify } from "../remote/github.ts";
import type { CData, CRemote } from "../types.ts";
import { App } from "./app.tsx";
import { I, Mark } from "./common.tsx";
import { setData, setSignOut } from "./state.ts";

const NEW_TOKEN = "https://github.com/settings/personal-access-tokens/new";

type Phase = { k: "signin"; error?: string } | { k: "loading"; done: number; total: number } | { k: "ready"; offline: boolean } | { k: "failed"; error: string };

export function Gate({ shell }: { shell: CData & { remote: CRemote } }) {
  const r = shell.remote;
  const [phase, setPhase] = useState<Phase>(() => (getToken() ? { k: "loading", done: 0, total: 0 } : { k: "signin" }));

  const signOut = async () => { clearToken(); await clearCache(); setPhase({ k: "signin" }); };
  useEffect(() => { setSignOut(signOut); }, []);

  const load = async (token: string) => {
    setPhase({ k: "loading", done: 0, total: 0 });
    try {
      const res = await loadRemote(token, r, (done, total) => setPhase({ k: "loading", done, total }));
      setData({ ...shell, ...res.content });
      setPhase({ k: "ready", offline: res.offline });
    } catch (e) {
      const err = e instanceof RemoteError ? e : new RemoteError(String((e as Error)?.message || e), "other");
      if (err.kind === "auth" || err.kind === "access") { clearToken(); setPhase({ k: "signin", error: err.message }); }
      else setPhase({ k: "failed", error: err.message });
    }
  };
  useEffect(() => { const t = getToken(); if (t) load(t); }, []);

  if (phase.k === "ready") return <><App />{phase.offline && <div class="offline" role="status">Offline: showing the copy saved on this device.</div>}</>;
  if (phase.k === "signin") return <SignIn r={r} error={phase.error} onToken={load} />;
  return (
    <main class="gate">
      <div class="gate-card" aria-live="polite">
        <Mark size={40} />
        {phase.k === "loading" ? (
          <>
            <h1>Opening your data</h1>
            <p class="gate-lead">{phase.total ? `${phase.done} of ${phase.total} files` : "Reading the content list"}</p>
            <div class="gate-bar" aria-hidden="true"><span style={{ width: `${phase.total ? (100 * phase.done) / phase.total : 6}%` }} /></div>
          </>
        ) : (
          <>
            <h1>Could not open your data</h1>
            <p class="gate-lead">{phase.error}</p>
            <div class="gate-actions">
              <button type="button" class="btn primary" onClick={() => { const t = getToken(); if (t) load(t); }}><I n="refresh-cw" />Try again</button>
              <button type="button" class="btn" onClick={signOut}><I n="log-out" />Sign out</button>
            </div>
          </>
        )}
      </div>
    </main>
  );
}

function SignIn({ r, error, onToken }: { r: CRemote; error?: string; onToken: (t: string) => void }) {
  const [token, setTok] = useState("");
  const [remember, setRemember] = useState(true);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(error);
  useEffect(() => { document.title = "Sign in · mba-hq"; }, []);

  const submit = async (e: Event) => {
    e.preventDefault();
    const t = token.trim();
    if (!t) return;
    setBusy(true);
    setErr(undefined);
    try {
      await verify(t, r);
      setToken(t, remember);
      onToken(t);
    } catch (x) {
      setErr(x instanceof RemoteError ? x.message : String(x));
      setBusy(false);
    }
  };

  return (
    <main class="gate">
      <form class="gate-card" onSubmit={submit}>
        <Mark size={40} />
        <h1>mba-hq</h1>
        <p class="gate-lead">Sign in with your GitHub token to open your data.</p>
        <label class="gate-field">
          <span>Fine-grained token</span>
          <input type="password" autocomplete="current-password" spellcheck={false} placeholder="github_pat_…" value={token}
            onInput={(e) => setTok((e.target as HTMLInputElement).value)} autoFocus required />
        </label>
        <label class="gate-check">
          <input type="checkbox" checked={remember} onChange={(e) => setRemember((e.target as HTMLInputElement).checked)} />
          <span>Remember on this device</span>
        </label>
        {err && <p class="gate-error" role="alert">{err}</p>}
        <button type="submit" class="btn primary" disabled={busy}><I n="key-round" />{busy ? "Checking" : "Sign in"}</button>
        <details class="gate-help">
          <summary>Which token?</summary>
          <p>A <a href={NEW_TOKEN} target="_blank" rel="noopener noreferrer">fine-grained token</a> with access to <b>{r.owner}/{r.repo}</b> only and <b>Contents: Read</b> (Read and write also works). It stays in this browser and is only sent to api.github.com.</p>
        </details>
      </form>
    </main>
  );
}
