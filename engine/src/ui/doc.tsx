import { useEffect } from "preact/hooks";
import { fmtDate } from "../core/dates.ts";
import { groupLabel } from "../core/search.ts";
import type { CPage, SectionId } from "../types.ts";
import { Crumbs, home, Html, I, Icon, KIND, kindOf, schoolPhoto } from "./common.tsx";
import { data, page } from "./state.ts";
import { TaskItem } from "./tasks.tsx";

function Toc({ p, heading }: { p: CPage; heading?: string }) {
  const min = Math.min(...p.toc.map((h) => h.level));
  return (
    <nav class="toc" aria-label="On this page">
      <span class="toc-h">On this page</span>
      {p.toc.filter((h) => h.level <= min + 1).map((h) => <a href={`#/${p.id}/@${h.id}`} class={(h.level > min ? "sub" : "") + (heading === h.id ? " on" : "")}>{h.text}</a>)}
    </nav>
  );
}

/** Previous and next page in the same folder. */
function Siblings({ p }: { p: CPage }) {
  const s = data.sections.find((x) => x.id === p.section);
  const list = (s?.pages || []).map((id) => page(id)!).filter((x) => x && x.group.join("/") === p.group.join("/"));
  const i = list.findIndex((x) => x.id === p.id);
  const prev = list[i - 1], next = list[i + 1];
  if (!prev && !next) return null;
  return (
    <nav class="sibs" aria-label="More in this folder">
      {prev ? <a href={`#/${prev.id}`}><small>{Icon.left}Previous</small><span>{prev.title}</span></a> : <span />}
      {next ? <a class="nx" href={`#/${next.id}`}><small>Next{Icon.right}</small><span>{next.title}</span></a> : <span />}
    </nav>
  );
}

export function DocView({ section, rest }: { section: SectionId; rest: string[] }) {
  const heading = rest.length && rest[rest.length - 1].startsWith("@") ? rest[rest.length - 1].slice(1) : undefined;
  const path = (heading ? rest.slice(0, -1) : rest).join("/");
  const p = page(`${section}/${path}`);
  const h = home(section);
  useEffect(() => {
    if (!heading) return;
    const el = document.getElementById(heading);
    if (el) { el.scrollIntoView({ block: "start" }); el.classList.add("flash"); setTimeout(() => el.classList.remove("flash"), 1400); }
  }, [p?.id, heading]);
  useEffect(() => { document.title = p ? `${p.title} · mba-hq` : "mba-hq"; }, [p?.id]);

  if (!p) {
    return (
      <main class="wrap reader-wrap">
        <Crumbs items={[{ href: h.href, label: h.label }, { label: "Not found" }]} />
        <h1 class="doc-title">This page has moved</h1>
        <p class="lead">It is not in the library any more. Go back to {h.label} to find it.</p>
      </main>
    );
  }
  const tasks = data.tasks.filter((t) => t.page === p.id);
  const kind = kindOf(p);
  const ph = schoolPhoto(p.id);
  const wide = p.toc.length >= 3;
  return (
    <main class={"wrap reader-wrap" + (wide ? " has-toc" : "")}>
      <article class="doc" aria-labelledby="doc-title">
        <div class="doc-top">
          <Crumbs items={[{ href: h.href, label: h.label }, ...p.group.map((g) => ({ label: groupLabel(g) })), { label: p.title }]} />
        </div>
        {kind === "school" && ph && (
          <figure class="doc-photo">
            <img src={ph.src} alt={ph.alt} style={ph.pos ? { objectPosition: ph.pos } : undefined} />
            <a class="back on-img" href={h.href}><I n="arrow-left" />Back to {h.label}</a>
          </figure>
        )}
        {kind === "school" && !ph && <p class="backtop"><a class="back" href={h.href}><I n="arrow-left" />Back to {h.label}</a></p>}
        <p class={`doc-kind k-${kind}`}><I n={KIND[kind].icon} />{KIND[kind].label}{p.asks ? <span class="asks num">{p.asks} open {p.asks === 1 ? "question" : "questions"}</span> : null}</p>
        <h1 id="doc-title" class="doc-title">{p.title}</h1>
        {p.summary && <p class="lead">{p.summary}</p>}
        {(p.updated || (p.status === "pending-input" && !p.asks)) && (
          <p class="docmeta num">
            {p.status === "pending-input" && !p.asks && <span class="needs">Needs input</span>}
            {p.updated && <span>Updated {fmtDate(p.updated)}</span>}
          </p>
        )}
        <Html class="prose" html={p.html} />
        {tasks.length > 0 && (
          <aside class="doc-tasks" aria-labelledby="dt-h">
            <h2 id="dt-h">Tasks from this page</h2>
            <ul class="titems">{tasks.map((t) => <TaskItem t={t} />)}</ul>
          </aside>
        )}
        <Siblings p={p} />
        <p class="backline"><a class="btn" href={h.href}><I n="arrow-left" />Back to {h.label}</a></p>
      </article>
      {wide && <aside class="toc-col"><Toc p={p} heading={heading} /></aside>}
    </main>
  );
}
