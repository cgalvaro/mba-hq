/** The error log: every wrong answer with its trap tags, filters by topic, trap and cause, and a redo mode. */
import { useState } from "preact/hooks";
import { go, Html, Icon } from "../ui/common.tsx";
import { CAUSES, filterErrors, trapCounts, type Cause, type ErrorFilter } from "../core/errors.ts";
import { shuffle } from "../core/select.ts";
import { data, errors, question, removeError, reopenError, setCause, setRun, useStore } from "../ui/state.ts";
import { newRun, PageHead } from "./quiz.tsx";
import { AnswerText } from "./question.tsx";

export function query(): URLSearchParams {
  return new URLSearchParams(location.hash.split("?")[1] || "");
}
const day = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short" });

export function ErrorLog() {
  useStore();
  const qs = query();
  const [f, setF] = useState<ErrorFilter>({ status: (qs.get("status") as ErrorFilter["status"]) || "open", topic: qs.get("topic") || undefined, trap: qs.get("trap") || undefined, cause: undefined });
  const all = errors();
  const open = all.filter((e) => !e.fixed);
  const list = filterErrors(all, f);
  const traps = trapCounts(filterErrors(all, { ...f, trap: undefined }));
  const topics = data.topics.filter((t) => all.some((e) => e.topic === t.id));
  const upd = (p: Partial<ErrorFilter>) => setF({ ...f, ...p });
  const redo = (ids: string[]) => { if (!ids.length) return; setRun(newRun("redo", shuffle(ids), "/errors")); go("/run"); };
  const redoable = list.filter((e) => !e.fixed).map((e) => e.qid);
  const maxTrap = traps[0]?.n || 1;
  return (
    <>
      <PageHead title="Error log" lead="Every question you got wrong, in quizzes and mocks, stays here with the trap it fell into until you redo it right.">
        <div class="ehero">
          <div class="estat"><b class="num">{open.length}</b><span>open</span></div>
          <div class="estat"><b class="num">{all.length - open.length}</b><span>fixed on redo</span></div>
          <div class="estat"><b class="num">{trapCounts(open).length}</b><span>distinct traps open</span></div>
          <button class="btn primary lg" disabled={!redoable.length} onClick={() => redo(redoable)}>{Icon.restart}Redo {redoable.length || ""} {f.topic || f.trap || f.cause ? "filtered" : "open"}{Icon.fwd}</button>
        </div>
      </PageHead>
      <main class="wrap">
        {!all.length ? (
          <div class="empty elog-empty">
            <p><b>Nothing here yet.</b></p>
            <p>Wrong answers from quizzes and mocks land here with their trap tags. Redo them until they stick: that is where most of the points are.</p>
            <p style={{ marginTop: "16px" }}><a class="btn primary" href="#/quiz">Take a quiz{Icon.fwd}</a></p>
          </div>
        ) : (
          <div class="elog">
            <aside class="efilters" aria-label="Filters">
              <div class="ef">
                <p class="subh">Status</p>
                <div class="seg">
                  {(["open", "fixed", "all"] as const).map((s) => <button type="button" class={f.status === s ? "on" : ""} aria-pressed={f.status === s} onClick={() => upd({ status: s })}>{s === "open" ? "Open" : s === "fixed" ? "Fixed" : "All"}</button>)}
                </div>
              </div>
              <div class="ef">
                <p class="subh">Topic</p>
                <select aria-label="Topic" value={f.topic || ""} onChange={(e) => upd({ topic: (e.target as HTMLSelectElement).value || undefined })}>
                  <option value="">All topics</option>
                  {topics.map((t) => <option value={t.id}>{t.title.split(" ")[0]}. {t.short}</option>)}
                </select>
              </div>
              <div class="ef">
                <p class="subh">Cause</p>
                <select aria-label="Cause" value={f.cause || ""} onChange={(e) => upd({ cause: (e.target as HTMLSelectElement).value || undefined })}>
                  <option value="">Any cause</option>
                  {CAUSES.map(([k, l]) => <option value={k}>{l}</option>)}
                  <option value="none">Not tagged yet</option>
                </select>
              </div>
              <div class="ef">
                <p class="subh">Traps {f.trap && <button type="button" class="link" onClick={() => upd({ trap: undefined })}>Clear</button>}</p>
                {traps.length ? (
                  <ul class="etraps">
                    {traps.slice(0, 14).map((x) => (
                      <li><button type="button" class={f.trap === x.tag ? "on" : ""} aria-pressed={f.trap === x.tag} onClick={() => upd({ trap: f.trap === x.tag ? undefined : x.tag })}>
                        <span class="etl"><Html tag="span" html={data.traps[x.tag]?.text || x.tag} /></span>
                        <span class="etb"><i style={{ width: `${(100 * x.n) / maxTrap}%` }} /></span>
                        <b class="num">{x.n}</b>
                      </button></li>
                    ))}
                  </ul>
                ) : <p class="small muted">No trap tags in this view.</p>}
              </div>
            </aside>
            <section class="elist" aria-label="Errors">
              <p class="small muted" style={{ margin: "0 0 12px" }}>{list.length} {list.length === 1 ? "question" : "questions"}</p>
              {list.map((e) => {
                const it = question(e.qid);
                if (!it) return null;
                return (
                  <article class={"eitem" + (e.fixed ? " fixed" : "")}>
                    <header>
                      <span class="small faint">{it.t.title.split(" ")[0]} · {it.t.short} · wrong {e.n}× · last {day(e.lastAt)}{e.src === "mock" ? " · mock" : ""}</span>
                      {e.fixed ? <span class="tag ok">{Icon.check}Fixed {e.fixedAt ? day(e.fixedAt) : ""}</span> : null}
                    </header>
                    <Html tag="div" class="estem" html={it.q.q.replace(/\[\[\d+\]\]/g, "…")} />
                    <p class="small muted emine">Your answer: <AnswerText q={it.q} ans={e.last} /></p>
                    <div class="etags">
                      {e.traps.map((tg) => <button type="button" class="trapchip" onClick={() => upd({ trap: tg })}>{Icon.alert}<Html tag="span" html={data.traps[tg]?.text || tg} /></button>)}
                      {!e.traps.length && <span class="small faint">No trap tag</span>}
                    </div>
                    <footer>
                      <select class="cause" aria-label="Cause of the error" value={e.cause || ""} onChange={(ev) => setCause(e.qid, ((ev.target as HTMLSelectElement).value || undefined) as Cause | undefined)}>
                        <option value="">Why did it go wrong?</option>
                        {CAUSES.map(([k, l]) => <option value={k}>{l}</option>)}
                      </select>
                      <span class="row" style={{ gap: "6px" }}>
                        {e.fixed ? <button class="mini ghost" onClick={() => reopenError(e.qid)}>Reopen</button> : <button class="mini ghost" onClick={() => removeError(e.qid)} title="Remove from the log">Dismiss</button>}
                        <a class="mini" href={`#/redo/${encodeURIComponent(e.qid)}`}>{Icon.restart}Redo</a>
                      </span>
                    </footer>
                  </article>
                );
              })}
              {!list.length && <p class="empty">Nothing matches these filters.</p>}
            </section>
          </div>
        )}
      </main>
    </>
  );
}
