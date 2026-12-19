import { useEffect, useRef, useState } from "preact/hooks";
import { norm, search, terms, type Hit } from "../core/search.ts";
import type { SectionId } from "../types.ts";
import { Banner, go, I, Icon, isTrack, Mark, TRACK_ICON, TRACKS, trackName, useRoute } from "./common.tsx";
import type { IconName } from "./lucide.ts";
import { DocView } from "./doc.tsx";
import { Home } from "./home.tsx";
import { PlanView } from "./plan.tsx";
import { canSignOut, data, isDark, signOut, toggleTheme, useStore } from "./state.ts";
import { Changes } from "./tasks.tsx";
import { TrackView } from "./track.tsx";

/** Wraps each search term in <mark>, without HTML injection. */
function Marked({ text, q }: { text: string; q: string }) {
  const ts = terms(q);
  if (!ts.length || !text) return <>{text}</>;
  const n = norm(text);
  const out: (string | preact.JSX.Element)[] = [];
  let i = 0;
  while (i < text.length) {
    let best = -1, len = 0;
    for (const t of ts) { const at = n.indexOf(t, i); if (at >= 0 && (best < 0 || at < best)) { best = at; len = t.length; } }
    if (best < 0) { out.push(text.slice(i)); break; }
    out.push(text.slice(i, best), <mark>{text.slice(best, best + len)}</mark>);
    i = best + len;
  }
  return <>{out}</>;
}

const KIND = { page: "Page", heading: "Section", task: "To do", deadline: "Date" } as const;

function SearchDialog({ onClose }: { onClose: () => void }) {
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLUListElement>(null);
  useEffect(() => { input.current?.focus(); }, []);
  const hits: Hit[] = q.trim() ? search(data, q, 30) : [];
  useEffect(() => setSel(0), [q]);
  useEffect(() => { list.current?.querySelector<HTMLElement>(".on")?.scrollIntoView({ block: "nearest" }); }, [sel]);
  const open = (h?: Hit) => { if (!h) return; onClose(); location.hash = h.href; };
  return (
    <div class="scrim" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div class="sdialog" role="dialog" aria-modal="true" aria-label="Search">
        <div class="sd-input">
          {Icon.search}
          <input ref={input} type="search" placeholder="Search pages, tasks and dates" aria-label="Search" value={q}
            aria-controls="sd-results" aria-activedescendant={hits[sel] ? `sd-${sel}` : undefined}
            onInput={(e) => setQ((e.target as HTMLInputElement).value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") { e.preventDefault(); onClose(); }
              else if (e.key === "ArrowDown") { e.preventDefault(); setSel((s) => Math.min(hits.length - 1, s + 1)); }
              else if (e.key === "ArrowUp") { e.preventDefault(); setSel((s) => Math.max(0, s - 1)); }
              else if (e.key === "Enter") { e.preventDefault(); open(hits[sel]); }
            }} />
          <kbd>Esc</kbd>
        </div>
        {q.trim() && (
          hits.length ? (
            <ul class="sd-results" id="sd-results" role="listbox" ref={list}>
              {hits.map((h, i) => (
                <li id={`sd-${i}`} role="option" aria-selected={i === sel} class={i === sel ? "on" : ""} onMouseMove={() => setSel(i)}>
                  <a href={h.href} onClick={(e) => { e.preventDefault(); open(h); }}>
                    <span class="sr-top"><span class="sr-kind">{KIND[h.kind]}</span><span class="sr-where">{h.where}</span></span>
                    <b><Marked text={h.title} q={q} /></b>
                    {h.snippet && h.kind === "page" && <span class="sr-snip"><Marked text={h.snippet} q={q} /></span>}
                  </a>
                </li>
              ))}
            </ul>
          ) : <p class="sd-empty">Nothing found. Try fewer or shorter words.</p>
        )}
        {!q.trim() && <p class="sd-empty">Type to search every page, task and date.</p>}
      </div>
    </div>
  );
}

function Header({ cur, onSearch }: { cur: string; onSearch: () => void }) {
  const NAV: [string, string, IconName][] = [["", "Home", "house"], ...TRACKS.map((t) => [t, trackName(t), TRACK_ICON[t]] as [string, string, IconName])];
  return (
    <header class="top">
      <div class="wrap bar">
        <a class="mark" href="#/" aria-label="mba-hq home"><Mark /><span class="nm">mba-hq</span></a>
        <nav class="nav" aria-label="Main">
          {NAV.map(([k, l, ic]) => <a href={`#/${k}`} class={cur === k ? "on" : ""} aria-current={cur === k ? "page" : undefined}><I n={ic} />{l}</a>)}
        </nav>
        <button type="button" class="sbtn" onClick={onSearch} aria-label="Search">
          {Icon.search}<span>Search</span><kbd aria-hidden="true">/</kbd>
        </button>
        <button class="icon" type="button" title="Light or dark" aria-label="Switch light or dark theme" onClick={toggleTheme}><I n={isDark() ? "sun" : "moon"} /></button>
        {canSignOut() && <button class="icon" type="button" title="Sign out" aria-label="Sign out and forget the token on this device" onClick={signOut}><I n="log-out" /></button>}
      </div>
    </header>
  );
}

function Credits() {
  useEffect(() => { document.title = "Photo credits · mba-hq"; }, []);
  return (
    <main>
      <Banner crumbs={[{ label: "Photo credits" }]} kicker="Thank you" kickerIcon="camera" title="Photo credits" lead="Every photograph comes from Wikimedia Commons, under the licence shown." compact />
      <div class="wrap reader-wrap">
        <article class="doc">
          <p class="lead">Each photo was resized, cropped and toned so the set reads as one. Nothing else was changed.</p>
          <ul class="credits">
            {Object.values(data.photos || {}).filter((p) => p.credit).map((p) => (
              <li>
                <img src={p.src} alt="" />
                <div>
                  <b>{p.alt}</b>
                  <span>{p.credit!.author} · {p.credit!.licence}</span>
                  <a href={p.credit!.page} target="_blank" rel="noopener noreferrer">{p.credit!.title}<I n="external-link" /></a>
                </div>
              </li>
            ))}
          </ul>
        </article>
      </div>
    </main>
  );
}

const SECTION_IDS = new Set<string>(["profile", "scholarships", "gmat", "mba", "strategy"]);

export function App() {
  useStore();
  const r = useRoute();
  const [searching, setSearching] = useState(false);
  const key = r.join("/");
  useEffect(() => {
    if (!r.some((s) => s.startsWith("@")) && r[0] !== "task" && r[0] !== "date" && r[1] !== "decisions") window.scrollTo(0, 0);
  }, [key]);
  useEffect(() => {
    const fn = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (e.key === "/" && !e.metaKey && !e.ctrlKey && !(el && /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))) { e.preventDefault(); setSearching(true); }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setSearching(true); }
    };
    addEventListener("keydown", fn);
    return () => removeEventListener("keydown", fn);
  }, []);

  let view;
  let cur = "-";
  if (!r.length) { view = <Home />; cur = ""; }
  else if (r[0] === "credits") view = <Credits />;
  else if (r[0] === "plan" || (r[0] === "strategy" && r.length === 1)) view = <PlanView anchor={r[1]} />;
  else if (r[0] === "task") {
    const t = data.tasks.find((x) => x.id === r[1]);
    if (t) { view = <TrackView t={t.track} focus={t.id} />; cur = t.track; }
  } else if (r[0] === "date") {
    const d = data.deadlines.find((x) => x.id === r[1]);
    if (d) { view = <TrackView t={d.track} focusDate={d.id} />; cur = d.track; }
  } else if (isTrack(r[0]) && r.length === 1) { view = <TrackView t={r[0]} />; cur = r[0]; }
  else if (SECTION_IDS.has(r[0])) { view = <DocView section={r[0] as SectionId} rest={r.slice(1)} />; cur = r[0]; }
  if (!view) view = <main class="wrap reader-wrap"><h1 class="doc-title">Not here</h1><p class="lead">This link points nowhere. <a href="#/">Go home</a>.</p></main>;
  if (cur === "") document.title = "mba-hq";

  return (
    <>
      <a class="skip" href="#main" onClick={(e) => { e.preventDefault(); document.getElementById("main")?.focus(); }}>Skip to content</a>
      <Header cur={cur} onSearch={() => setSearching(true)} />
      <div id="main" tabIndex={-1}>{view}</div>
      <footer class="foot"><div class="wrap"><span class="foot-mark"><Mark size={18} />mba-hq</span><a href="#/credits"><I n="camera" />Photo credits</a></div></footer>
      <Changes />
      {searching && <SearchDialog onClose={() => setSearching(false)} />}
    </>
  );
}

export { go };
