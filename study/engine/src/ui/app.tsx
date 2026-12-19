/** The shell: top bar (brand, way back to the dashboard, sections, search, theme) and the hash router. */
import { useEffect, useState } from "preact/hooks";
import { search } from "../core/search.ts";
import { ErrorLog } from "../modes/errors.tsx";
import { Home } from "../modes/home.tsx";
import { MockView } from "../modes/mock.tsx";
import { Builder, PageHead, RunView, SingleQuestion } from "../modes/quiz.tsx";
import { TopicView } from "../modes/topic.tsx";
import { go, Icon, Mark, useRoute } from "./common.tsx";
import { DASHBOARD, data, errors, isDark, mock, toggleTheme, topic, useStore } from "./state.ts";

function Header({ q0, cur }: { q0: string; cur: string }) {
  useStore();
  const [q, setQ] = useState(q0);
  useEffect(() => setQ(q0), [q0]);
  const open = errors().filter((e) => !e.fixed).length;
  const mk = mock();
  const nav: [string, string, string][] = [["", "Topics", "#/"], ["quiz", "Quiz", "#/quiz"], ["mock", "Mock", "#/mock"], ["errors", "Error log", "#/errors"]];
  return (
    <header class="top">
      <div class="wrap">
        <a class="mark" href={DASHBOARD} aria-label="Back to mba-hq" title="Back to mba-hq"><Mark /><span class="nm">mba-hq</span></a>
        <span class="slash" aria-hidden="true">/</span>
        <a class="subj" href="#/">GMAT</a>
        <nav class="nav" aria-label="Study">
          {nav.map(([k, l, h]) => (
            <a href={h} class={cur === k ? "on" : ""} aria-current={cur === k ? "page" : undefined}>
              {l}{k === "mock" && mk && !mk.done && <i class="live" aria-label="in progress" />}{k === "errors" && open > 0 && <small class="num">{open}</small>}
            </a>
          ))}
        </nav>
        <form class="search" role="search" onSubmit={(e) => { e.preventDefault(); if (q.trim()) go(`/search/${encodeURIComponent(q.trim())}`); }}>
          {Icon.search}<input type="search" placeholder="Search the GMAT notes" aria-label="Search" value={q} onInput={(e) => setQ((e.target as HTMLInputElement).value)} />
        </form>
        <button class="icon" type="button" title="Light or dark" aria-label="Switch light or dark theme" onClick={toggleTheme}>{Icon.theme}<span class="sr">{isDark() ? "dark" : "light"}</span></button>
      </div>
    </header>
  );
}

const KIND = { notes: "Notes", concept: "Concept", faq: "FAQ", exercise: "Worked problem", question: "Question" } as const;

function SearchView({ q }: { q: string }) {
  const hits = search(data, q);
  return (
    <>
      <PageHead title={`Results for “${q}”`} lead={`${hits.length} results`} />
      <main class="wrap">
        {hits.length ? (
          <ul class="hits">
            {hits.map((h) => (
              <li><a href={h.href}>
                <span class="hh"><span class="tag">{KIND[h.kind]}</span><b>{h.title}</b><small>{topic(h.topic)?.short}</small></span>
                <p>{h.snippet}</p>
              </a></li>
            ))}
          </ul>
        ) : <p class="empty">No results. Try another word.</p>}
      </main>
    </>
  );
}

/** Resolves a '::see' reference to the section or concept it names. */
function See({ refId }: { refId: string }) {
  useEffect(() => {
    for (const tp of data.topics) {
      if (tp.sections.some((s) => s.id === refId)) return go(`/t/${tp.id}/notes/${encodeURIComponent(refId)}`);
      if (tp.concepts.some((c) => c.id === refId)) return go(`/t/${tp.id}/explore/${encodeURIComponent(refId)}`);
    }
    go("/");
  }, [refId]);
  return null;
}

export function App() {
  useStore();
  const raw = useRoute();
  const r = raw.map((x, i) => (i === raw.length - 1 ? x.split("?")[0] : x));
  if (r.length && r[r.length - 1] === "") r.pop();
  let view;
  let cur = "";
  if (!r.length) view = <Home />;
  else if (r[0] === "t" && r[1]) view = <TopicView id={r[1]} tab={r[2]} rest={r.slice(3)} />;
  else if (r[0] === "quiz") { view = <Builder />; cur = "quiz"; }
  else if (r[0] === "run") { view = <RunView />; cur = "quiz"; }
  else if (r[0] === "mock") { view = <MockView />; cur = "mock"; }
  else if (r[0] === "errors") { view = <ErrorLog key={location.hash} />; cur = "errors"; }
  else if (r[0] === "search") view = <SearchView q={r[1] || ""} />;
  else if (r[0] === "q" && r[1]) view = <SingleQuestion id={r[1]} />;
  else if (r[0] === "redo" && r[1]) view = <SingleQuestion id={r[1]} redo />;
  else if (r[0] === "see" && r[1]) view = <See refId={r[1]} />;
  else view = <main class="wrap"><p class="empty">Cannot find that page. <a href="#/">Home</a></p></main>;
  return <><Header q0={r[0] === "search" ? r[1] || "" : ""} cur={cur} />{view}</>;
}
