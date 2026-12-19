/** The GMAT home: where you stand, one primary action, the ways to study and the topics by section. */
import type { ComponentChildren } from "preact";
import { useEffect } from "preact/hooks";
import { Back, Bar, Html, Icon } from "../ui/common.tsx";
import { topicStats } from "../core/select.ts";
import { SECTIONS } from "../core/mock.ts";
import { attempts, currentTopic, DASHBOARD, data, errors, isRead, mock, sessions, useStore } from "../ui/state.ts";
import type { CTopic } from "../types.ts";
import { query } from "./errors.tsx";

const strip = (h = "") => h.replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/\s+/g, " ").trim();
const cut = (s: string, n: number) => (s.length > n ? s.slice(0, n).replace(/\s+\S*$/, "") + "…" : s);

function Mode({ href, title, desc, count, icon, children }: { href: string; title: string; desc: string; count: string; icon: ComponentChildren; children: ComponentChildren }) {
  return (
    <a class="mode" href={href}>
      <span class="cover" aria-hidden="true">{children}</span>
      <span class="mbody">
        <span class="mt">{icon}{title}</span>
        <span class="md">{desc}</span>
        <span class="mc"><span>{count}</span>{Icon.fwd}</span>
      </span>
    </a>
  );
}

function PvNotes({ tp }: { tp: CTopic }) {
  const sec = tp.sections.find((s) => s.text.length > 80) || tp.sections[0];
  return <span class="pv pv-notes"><b>{sec?.title}</b><p>{cut(sec?.text || "", 240)}</p><i /><i class="s" /></span>;
}
function PvQuiz({ tp }: { tp: CTopic }) {
  const q = tp.questions.find((x) => !x.fmt && x.o.every((o) => strip(o.h).length < 60)) || tp.questions[0];
  if (!q) return <span class="pv" />;
  return (
    <span class="pv pv-quiz">
      <b>{cut(strip(q.q), 90)}</b>
      {q.o.slice(0, 4).map((o, i) => <span class={i === q.a ? "ok" : ""}><em>{"ABCD"[i]}</em>{strip(o.h)}</span>)}
    </span>
  );
}
function PvDs() {
  const q = data.topics.flatMap((t) => t.questions).find((x) => x.fmt === "ds" && strip(x.q).length < 70);
  if (!q?.ds) return <span class="pv" />;
  return (
    <span class="pv pv-ds">
      <b>{strip(q.q)}</b>
      <span class="pvst"><em>(1)</em>{cut(strip(q.ds[0]), 40)}</span>
      <span class="pvst"><em>(2)</em>{cut(strip(q.ds[1]), 40)}</span>
      <span class="pvabc">{["A", "B", "C", "D", "E"].map((l, i) => <s class={i === q.a ? "ok" : ""}>{l}</s>)}</span>
    </span>
  );
}
function PvMock() {
  return (
    <span class="pv pv-exam">
      <span class="pvsecs">
        {SECTIONS.map((s) => <span class={"pvsec s-" + s.id}><b>{s.short}</b><small>{s.questions} q · {s.minutes}:00</small></span>)}
      </span>
      <span class="pvdots">{Array.from({ length: 20 }, (_, i) => <s class={(i < 9 && i % 4 !== 3 ? "a" : "") + (i === 9 ? " c" : "") + (i === 3 || i === 7 ? " m" : "")} />)}</span>
    </span>
  );
}
function PvErrors({ n, traps }: { n: number; traps: string[] }) {
  return (
    <span class="pv pv-err">
      <b>{n ? `${n} to redo` : "Your error log"}</b>
      {(traps.length ? traps : ["Answering the quotient instead of the remainder", "Choosing C when one statement is enough", "Too strong: 'all' where 'some' is needed"]).slice(0, 3).map((t, i) => (
        <span class="pvtrap"><i style={{ width: `${88 - i * 22}%` }} />{cut(t, 46)}</span>
      ))}
    </span>
  );
}

export function Home() {
  useStore();
  const at = attempts();
  useEffect(() => {
    document.title = "GMAT study · mba-hq";
    const p = query().get("part");
    if (p) document.getElementById("part-" + p)?.scrollIntoView({ block: "start" });
  }, []);
  const written = data.topics.filter((t) => t.state === "written");
  const nQ = data.topics.reduce((s, x) => s + x.questions.length, 0);
  const nX = data.topics.reduce((s, x) => s + x.exercises.length, 0);
  const nC = data.topics.reduce((s, x) => s + x.concepts.length, 0);
  const seen = Object.keys(at).filter((id) => at[id]).length;
  const ok = Object.values(at).filter((a) => a?.ok).length;
  const errs = errors();
  const open = errs.filter((e) => !e.fixed);
  const trapTexts = (() => {
    const m = new Map<string, number>();
    for (const e of open) for (const t of e.traps) m.set(t, (m.get(t) || 0) + 1);
    return [...m.entries()].sort((a, b) => b[1] - a[1]).map(([t]) => strip(data.traps[t]?.text || t));
  })();
  const cur = data.topics.find((x) => x.id === currentTopic());
  const first = cur || written[0] || data.topics[0];
  const tp = (cur && cur.state === "written" ? cur : written[0]) || data.topics[0];
  const mk = mock();
  const ses = sessions();
  const mocks = ses.filter((s) => s.mode === "mock");
  const pct = seen ? Math.round((100 * ok) / seen) : 0;
  return (
    <>
      <div class="band shero">
        <div class="wrap">
          <div class="stext">
            <nav class="crumbs" aria-label="Breadcrumb"><a href={DASHBOARD}>{Icon.back}mba-hq</a><span class="sep">/</span><span>GMAT</span></nav>
            <p class="kicker">Target 705 · three sections, 45 minutes each</p>
            <h1>Study the GMAT by topic</h1>
            <p class="sprog">{seen ? <>You have answered <b>{seen}</b> of {nQ} questions, <b>{pct}%</b> right{open.length ? <>, <a href="#/errors"><b>{open.length}</b> in the error log</a></> : null}.</> : <>{written.length} of {data.topics.length} topics written, {nQ} questions with an explanation for every option.</>}</p>
            <div class="hacts">
              <a class="btn primary lg" href={`#/t/${first.id}/notes`}>{cur ? <>Continue: {cur.short}</> : <>Start with {first.short}</>}{Icon.fwd}</a>
              {mk && !mk.done ? <a class="btn lg" href="#/mock">{Icon.clock}Resume mock</a> : <a class="btn lg ghost" href="#/mock">{Icon.clock}Mock exam</a>}
            </div>
          </div>
          <div class="smap" aria-hidden="true">
            {data.subject.parts.filter((p) => p.id !== "strategy").map((p) => {
              const ts = data.topics.filter((t) => p.topics.includes(t.id));
              return (
                <div class={"smrow s-" + p.id}>
                  <span class="smlab">{p.short}</span>
                  <span class="smcells">{ts.map((t) => {
                    const st = topicStats(t, at);
                    const lvl = t.state === "planned" ? "pl" : !st.seen ? "w0" : st.ok / Math.max(1, st.seen) >= 0.8 ? "w3" : st.ok / Math.max(1, st.seen) >= 0.6 ? "w2" : "w1";
                    return <i class={lvl} title={t.short} />;
                  })}</span>
                </div>
              );
            })}
            <div class="smlegend"><span><i class="w0" />Written</span><span><i class="w3" />Mastered</span><span><i class="pl" />Planned</span></div>
          </div>
        </div>
      </div>

      <main class="wrap">
        <section aria-label="Ways to study">
          <div class="modes">
            <Mode href={`#/t/${tp.id}/notes`} title="Notes" desc="Short sections: the method, the traps, a cheat sheet." count={`${written.length} topics`} icon={Icon.book}><PvNotes tp={tp} /></Mode>
            <Mode href="#/quiz" title="Quiz" desc="Every option explained, right or wrong." count={`${nQ} questions`} icon={Icon.quiz}><PvQuiz tp={tp} /></Mode>
            <Mode href={`#/t/${(data.topics.find((t) => t.questions.some((q) => q.fmt === "ds")) || tp).id}/quiz`} title="Data Sufficiency" desc="Statements as statements, the five fixed answers." count={`${data.topics.flatMap((t) => t.questions).filter((q) => q.fmt === "ds").length} questions`} icon={Icon.layers}><PvDs /></Mode>
            <Mode href={`#/t/${(tp.exercises.length ? tp : data.topics.find((x) => x.exercises.length) || tp).id}/exercises`} title="Worked problems" desc="Safe method step by step, then the fast one." count={`${nX} problems · ${nC} concepts`} icon={Icon.pencil}><span class="pv pv-ex"><b>{tp.exercises[0]?.title || "Worked problem"}</b><p>{cut(strip(tp.exercises[0]?.statement), 120)}</p><ol><li>Safe method, step 1…</li></ol></span></Mode>
            <Mode href="#/mock" title="Mock exam" desc="Three timed sections, bookmarks, review with three edits." count={mocks.length ? `${mocks.length} taken` : "GMAT shape"} icon={Icon.clock}><PvMock /></Mode>
            <Mode href="#/errors" title="Error log" desc="Wrong answers by trap. Redo until they stick." count={open.length ? `${open.length} open` : "Empty so far"} icon={Icon.log}><PvErrors n={open.length} traps={trapTexts} /></Mode>
          </div>
        </section>

        <section aria-labelledby="topics-h">
          <div class="sec-h"><h2 id="topics-h">Topics by section</h2><span>{written.length} written · {data.topics.length - written.length} planned</span></div>
          <div class="parts">
            {data.subject.parts.map((p) => {
              const ts = data.topics.filter((t) => p.topics.includes(t.id));
              const n = ts.reduce((s, t) => s + t.questions.length, 0);
              const st = ts.map((t) => topicStats(t, at));
              const pSeen = st.reduce((s, x) => s + x.seen, 0), pOk = st.reduce((s, x) => s + x.ok, 0);
              const secs = ts.flatMap((t) => t.sections);
              const nRead = secs.filter((s) => isRead(s.id)).length;
              const sp = SECTIONS.find((s) => s.id === p.id);
              return (
                <div class={"part s-" + p.id} id={"part-" + p.id}>
                  <header class="phead">
                    <div class="pht">
                      <h3><span class="pdot" />{p.short}</h3>
                      <span class="small muted">{sp ? `${sp.questions} questions · ${sp.minutes} min on the exam` : "Pacing, review and test day"}</span>
                    </div>
                    <div class="pprog">
                      <span class="num"><b>{pOk}</b>/{n} right{nRead ? ` · ${nRead}/${secs.length} sections read` : ""}</span>
                      <Bar value={pSeen} total={n || 1} ok={pOk} />
                    </div>
                  </header>
                  <div class="tlist">
                    {ts.map((x) => {
                      const s = topicStats(x, at);
                      return (
                        <a class={"trow" + (x.id === cur?.id ? " cur" : "") + (x.state === "planned" ? " planned" : "")} href={`#/t/${x.id}/notes`}>
                          <span class="n">{x.title.split(" ")[0]}</span>
                          <span class="t"><b>{x.short}</b>{x.goal && <Html tag="span" html={x.goal} />}</span>
                          {x.state === "written"
                            ? <span class="pr"><Bar value={s.seen} total={s.n} ok={s.ok} /><span class="num">{s.ok}/{s.n} right</span></span>
                            : <span class="pr"><span>{x.meta?.hours ? `${x.meta.hours} h planned` : ""}</span></span>}
                          {x.state === "planned" ? <span class="chip planned">Planned</span> : <span class={"chip " + s.status}>{{ new: "Not started", prog: "In progress", done: "Mastered" }[s.status]}</span>}
                        </a>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </main>
    </>
  );
}
