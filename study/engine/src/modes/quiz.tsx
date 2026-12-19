/** Quiz builder, the run (one question at a time, with feedback) and its result. */
import type { ComponentChildren } from "preact";
import { useEffect, useRef, useState } from "preact/hooks";
import { Back, Bar, go, Html, Icon, Seg, useKeys } from "../ui/common.tsx";
import { answerKey, complete, isRight, LET, nParts, type Ans } from "../core/answer.ts";
import { buildQuiz, shuffle, type QuizConfig } from "../core/select.ts";
import { answer, attempts, data, logSession, question, run, setRun, setSetting, setting, useStore, type Run } from "../ui/state.ts";
import type { CQuestion } from "../types.ts";
import { AnswerText, FMT_LABEL, QuestionBody, WithStimulus } from "./question.tsx";

type Item = NonNullable<ReturnType<typeof question>>;
const written = () => data.topics.filter((t) => t.questions.length);

function loadCfg(): QuizConfig {
  const all = written().map((t) => t.id);
  const c: QuizConfig = { topics: all, n: 10, level: "all", pool: "all", ...setting<Partial<QuizConfig>>("quiz-builder", {}) };
  c.topics = c.topics.filter((t) => all.includes(t));
  if (!c.topics.length) c.topics = all;
  return c;
}

export function PageHead({ title, lead, back = "#/", backLabel = "GMAT", children }: { title: string; lead?: string; back?: string; backLabel?: string; children?: ComponentChildren }) {
  return (
    <div class="band">
      <div class="wrap">
        <Back href={back}>{backLabel}</Back>
        <h1>{title}</h1>
        {lead && <p class="lead">{lead}</p>}
        {children}
      </div>
    </div>
  );
}

export function newRun(kind: Run["kind"], ids: string[], back: string, cfg?: unknown): Run {
  return { id: Date.now().toString(36), kind, ids, pos: 0, ans: {}, checked: [], startedAt: Date.now(), back, cfg, ms: {} };
}

export function Builder() {
  useStore();
  const [cfg, setCfg] = useState<QuizConfig>(loadCfg);
  const at = attempts();
  const topics = written();
  const { ids, available } = cfg.topics.length ? buildQuiz(data.topics, cfg, at) : { ids: [], available: 0 };
  const upd = (p: Partial<QuizConfig>) => setCfg({ ...cfg, ...p });
  const start = (c: QuizConfig) => {
    const built = buildQuiz(data.topics, c, at);
    if (!built.ids.length) return;
    setSetting("quiz-builder", c);
    setRun(newRun("quiz", built.ids, "/quiz", c));
    go("/run");
  };
  const parts = data.subject.parts.filter((p) => p.topics.some((id) => topics.some((t) => t.id === id)));
  return (
    <>
      <PageHead title="Build a quiz" lead="Pick topics and how many questions. They are spread evenly across the topics, with an explanation for every option." />
      <main class="wrap">
        <div class="tb">
          <section class="tbs">
            <div class="tbh"><h3>Topics</h3>
              <span class="row" style={{ gap: "6px" }}><button type="button" class="link" onClick={() => upd({ topics: topics.map((t) => t.id) })}>All</button><span class="faint">·</span><button type="button" class="link" onClick={() => upd({ topics: [] })}>None</button></span>
            </div>
            {parts.map((p) => (
              <div class="tbgroup">
                <p class="subh">{p.short}</p>
                <div class="tbtopics">
                  {topics.filter((t) => p.topics.includes(t.id)).map((tp) => (
                    <label class="tbt">
                      <input type="checkbox" checked={cfg.topics.includes(tp.id)} onChange={(e) => upd({ topics: topics.map((t) => t.id).filter((id) => (id === tp.id ? (e.target as HTMLInputElement).checked : cfg.topics.includes(id))) })} />
                      <span class="tn">{tp.title.split(" ")[0]}</span><span class="tt">{tp.short}</span><span class="tc">{tp.questions.length}</span>
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </section>
          <section class="tbrow">
            <div class="tbs"><h3>Questions</h3><Seg class="lg" label="Questions" value={cfg.n} options={[[10, "10"], [20, "20"], [30, "30"], ["all", "All"]]} onChange={(n) => upd({ n })} /></div>
            <div class="tbs"><h3>Difficulty</h3><Seg class="lg" label="Difficulty" value={cfg.level} options={[["all", "All"], ["easy", "Easy"], ["medium", "Medium"], ["hard", "Hard"]]} onChange={(level) => upd({ level })} /></div>
            <div class="tbs"><h3>Which ones</h3><Seg class="lg" label="Which ones" value={cfg.pool} options={[["all", "All"], ["new", "Not answered"], ["wrong", "Got wrong"]]} onChange={(pool) => upd({ pool })} /></div>
          </section>
          <div class="gobar">
            <span class="sum">{ids.length ? <><b>{ids.length}</b> questions from {cfg.topics.length} {cfg.topics.length === 1 ? "topic" : "topics"} · {available} available</> : "No questions match these options."}</span>
            <button class="btn primary lg" disabled={!ids.length} onClick={() => start(cfg)}>Start{Icon.fwd}</button>
          </div>
        </div>
      </main>
    </>
  );
}

export function Tags({ q }: { q: CQuestion }) {
  return (
    <span class="qtags">
      {q.fmt && <span class="tag fmt">{FMT_LABEL[q.fmt]}</span>}
      <span class={"tag lv-" + q.level}>{q.level[0].toUpperCase() + q.level.slice(1)}</span>
    </span>
  );
}

export function RunView() {
  useStore();
  const r = run();
  if (!r) return <main class="wrap"><div class="empty">No quiz in progress.<p style={{ marginTop: "14px" }}><a class="btn" href="#/quiz">Build a quiz</a></p></div></main>;
  if (r.done || r.pos >= r.ids.length) return <Results r={r} />;
  return <QuizRun r={r} />;
}

function QuizRun({ r }: { r: Run }) {
  const item = question(r.ids[r.pos]);
  const q = item?.q;
  const cur = q ? r.ans[q.id] : undefined;
  const reveal = !!q && r.checked.includes(q.id);
  const last = r.pos === r.ids.length - 1;
  const shownAt = useRef(Date.now());
  useEffect(() => { shownAt.current = Date.now(); scrollTo(0, 0); }, [r.pos, r.id]);
  const check = (a: Ans) => {
    if (!q || reveal || !complete(q, a)) return;
    const ms = Date.now() - shownAt.current;
    answer(q, a, r.kind === "redo" ? "redo" : "quiz", ms);
    setRun({ ...r, ans: { ...r.ans, [q.id]: a }, checked: [...r.checked, q.id], ms: { ...(r.ms || {}), [q.id]: ms } });
  };
  const onAns = (a: Ans) => {
    if (!q || reveal) return;
    if (nParts(q) === 1) check(a);
    else setRun({ ...r, ans: { ...r.ans, [q.id]: a } });
  };
  const move = (d: number) => {
    const pos = r.pos + d;
    if (pos < 0) return;
    if (pos >= r.ids.length) setRun({ ...r, done: true });
    else setRun({ ...r, pos });
  };
  useKeys((k) => {
    if (!q) return;
    const i = "abcde".indexOf(k.toLowerCase());
    if (i >= 0 && nParts(q) === 1 && i < q.o.length) onAns([i]);
    else if ((k === "ArrowRight" || k === "Enter") && reveal) move(1);
    else if (k === "ArrowLeft") move(-1);
  }, [r.pos, reveal, r.id, q?.id]);
  if (!item || !q) return <main class="wrap"><p class="empty">Cannot find that question. <a href="#/">Home</a></p></main>;
  const ok = reveal && isRight(q, cur);
  const nDone = r.checked.length;
  const nOk = r.checked.filter((id) => { const it = question(id); return it && isRight(it.q, r.ans[id]); }).length;
  const wide = !!q.stim;
  return (
    <main class={"wrap" + (wide ? " qwide" : " qwrap")}>
      <div class="runbar">
        <Back href={"#" + (r.back || "/")}>{r.kind === "redo" ? "Error log" : r.kind === "quiz" ? "Change quiz" : item.t.short}</Back>
        <span class="small muted num">{r.kind === "redo" && <span class="tag ko" style={{ marginRight: "8px" }}>Redo</span>}{nOk} of {nDone} correct</span>
      </div>
      <WithStimulus q={q}>
        <article class="qcard">
          <div class="qhead"><span class="num">Question {r.pos + 1} of {r.ids.length} · {item.t.short}</span><Tags q={q} /></div>
          <div class="qbar"><i style={{ width: (100 * (r.pos + (reveal ? 1 : 0))) / r.ids.length + "%" }} /></div>
          <QuestionBody q={q} ans={cur} onAns={onAns} reveal={reveal} />
          {!reveal && nParts(q) > 1 && (
            <div class="checkbar"><span class="small muted">{complete(q, cur) ? "All parts answered." : `Answer all ${nParts(q)} parts.`}</span><button class="btn primary" disabled={!complete(q, cur)} onClick={() => cur && check(cur)}>Check{Icon.check}</button></div>
          )}
          {reveal && (
            <div class={"why " + (ok ? "ok" : "ko")} aria-live="polite">
              <span class="wh">{ok ? Icon.check : Icon.x}{ok ? "Correct." : nParts(q) === 1 ? `Not that one. The answer is ${LET[answerKey(q)[0]]}.` : "Not all parts are right."}</span>
              {q.why && <Html tag="span" html={q.why} />}
              {!ok && <a class="whylog" href="#/errors">{Icon.log}Added to your error log</a>}
            </div>
          )}
        </article>
      </WithStimulus>
      <div class={"qnav" + (wide ? " wide" : "")}>
        <button class="btn ghost" disabled={r.pos === 0} onClick={() => move(-1)}>{Icon.back}Previous</button>
        <button class="btn primary" disabled={!reveal} onClick={() => move(1)}>{last ? "See result" : "Next"}{Icon.fwd}</button>
      </div>
      <p class="keys">Answer with <kbd>A</kbd> <kbd>B</kbd> <kbd>C</kbd> <kbd>D</kbd> <kbd>E</kbd> · move on with <kbd>→</kbd></p>
    </main>
  );
}

export function Ring({ frac, tone, children }: { frac: number; tone: string; children: ComponentChildren }) {
  const R = 74, C = 2 * Math.PI * R;
  return (
    <div class={"ring " + tone}>
      <svg viewBox="0 0 168 168" aria-hidden="true"><circle class="rt" cx="84" cy="84" r={R} /><circle class="rv" cx="84" cy="84" r={R} style={{ strokeDasharray: `${Math.max(0.001, frac) * C} ${C}` }} /></svg>
      <div class="rc">{children}</div>
    </div>
  );
}

export function Rows({ title, rows }: { title: string; rows: { label: string; n: number; ok: number }[] }) {
  if (!rows.length) return null;
  return (
    <div class="bytopic">
      <h2>{title}</h2>
      {rows.map((row) => (
        <div class="btrow"><span>{row.label}</span><Bar value={row.n} total={row.n} ok={row.ok} class={row.ok / row.n >= 0.7 ? "good" : ""} /><b class="num">{row.ok}/{row.n}</b></div>
      ))}
    </div>
  );
}

function Results({ r }: { r: Run }) {
  const items = r.ids.map(question).filter(Boolean) as Item[];
  const ok = items.filter((it) => r.checked.includes(it.q.id) && isRight(it.q, r.ans[it.q.id])).length;
  const wrong = items.filter((it) => r.checked.includes(it.q.id) && !isRight(it.q, r.ans[it.q.id]));
  const blank = items.length - ok - wrong.length;
  useEffect(() => {
    scrollTo(0, 0);
    if (r.logged) return;
    logSession({ mode: r.kind, topics: [...new Set(items.map((i) => i.t.id))], total: items.length, ok, minutes: Math.round((Date.now() - r.startedAt) / 60000) });
    setRun({ ...r, logged: true, done: true });
  }, [r.id]);
  const again = () => {
    if (r.kind === "quiz" && r.cfg) {
      const b = buildQuiz(data.topics, r.cfg as QuizConfig, attempts());
      if (b.ids.length) return setRun(newRun("quiz", b.ids, r.back || "/quiz", r.cfg));
    }
    setRun(newRun(r.kind, shuffle(r.ids), r.back || "/", r.cfg));
  };
  const byTopic = new Map<string, { label: string; n: number; ok: number }>();
  for (const it of items) {
    const row = byTopic.get(it.t.id) || { label: it.t.short, n: 0, ok: 0 };
    row.n++; if (r.checked.includes(it.q.id) && isRight(it.q, r.ans[it.q.id])) row.ok++;
    byTopic.set(it.t.id, row);
  }
  const frac = items.length ? ok / items.length : 0;
  return (
    <main class="wrap qwrap">
      <article class="qcard result">
        <h1>{r.kind === "redo" ? "Redo result" : "Result"}</h1>
        <Ring frac={frac} tone={frac >= 0.8 ? "good" : frac >= 0.5 ? "" : "bad"}>
          <p class="score">{ok}<small>/{items.length}</small></p><span>{Math.round(frac * 100)}%</span>
        </Ring>
        <div class="rstats">
          <span><i style={{ background: "var(--good)" }} />{ok} right</span>
          <span><i style={{ background: "var(--bad)" }} />{wrong.length} wrong</span>
          {blank > 0 && <span><i style={{ background: "var(--line-2)" }} />{blank} skipped</span>}
        </div>
        {byTopic.size > 1 && <Rows title="By topic" rows={[...byTopic.values()]} />}
        <div class="ractions">
          {wrong.length > 0 && <button class="btn primary" onClick={() => setRun(newRun(r.kind === "redo" ? "redo" : r.kind, wrong.map((w) => w.q.id), r.back || "/", r.cfg))}>{Icon.restart}Retry the {wrong.length} wrong</button>}
          <button class="btn" onClick={again}>Another like this</button>
          {wrong.length > 0 && <a class="btn ghost" href="#/errors">{Icon.log}Error log</a>}
          <a class="btn ghost" href={"#" + (r.back || "/")}>Back</a>
        </div>
      </article>
      {wrong.length > 0 && <Review items={wrong} ans={r.ans} />}
    </main>
  );
}

export function Review({ items, ans, title = "Review" }: { items: Item[]; ans: Record<string, Ans>; title?: string }) {
  if (!items.length) return null;
  return (
    <section class="review">
      <h2>{title} <span class="faint" style={{ fontWeight: 500 }}>· {items.length}</span></h2>
      {items.map((it) => (
        <article class="rv">
          <p class="rvt">{it.t.short} · <a href={`#/q/${encodeURIComponent(it.q.id)}`}>Open</a></p>
          <WithStimulusNote q={it.q} />
          <QuestionBody q={it.q} ans={ans[it.q.id]} onAns={() => {}} reveal />
          <p class="rvmine small muted">Your answer: <AnswerText q={it.q} ans={ans[it.q.id]} /></p>
          {it.q.why && <Html tag="p" class="rwhy" html={it.q.why} />}
        </article>
      ))}
    </section>
  );
}

function WithStimulusNote({ q }: { q: CQuestion }) {
  if (!q.stim) return null;
  const s = data.stimuli[q.stim];
  return <p class="small faint" style={{ margin: "0 0 8px" }}>Based on a shared {s?.kind === "passage" ? "passage" : "data set"}{s?.title ? `: ${s.title.replace(/<[^>]+>/g, "")}` : ""}. Open it to see the source.</p>;
}

/** A single question opened from search, a link in the notes or the error log. */
export function SingleQuestion({ id, redo }: { id: string; redo?: boolean }) {
  const it = question(id);
  useEffect(() => {
    if (!it) return;
    setRun(newRun(redo ? "redo" : "topic", [it.q.id], redo ? "/errors" : `/t/${it.t.id}/quiz`));
    go("/run");
  }, [id]);
  return <main class="wrap"><p class="muted">{it ? "" : "Cannot find that question."}</p></main>;
}
