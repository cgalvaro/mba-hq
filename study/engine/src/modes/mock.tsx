/** The mock exam in GMAT shape: setup, the timed sections, the review screen and the results. */
import { useEffect, useRef, useState } from "preact/hooks";
import { Bar, go, Html, Icon, Seg } from "../ui/common.tsx";
import { complete, isRight, type Ans } from "../core/answer.ts";
import * as M from "../core/mock.ts";
import { buildExam } from "../core/select.ts";
import { answer, data, logSession, mock, question, setMock, store, useStore } from "../ui/state.ts";
import { PageHead, Review, Ring, Rows, Tags } from "./quiz.tsx";
import { QuestionBody, WithStimulus } from "./question.tsx";

type Item = NonNullable<ReturnType<typeof question>>;
const ORDERS: M.SectionId[][] = [["quant", "verbal", "di"], ["quant", "di", "verbal"], ["verbal", "quant", "di"], ["verbal", "di", "quant"], ["di", "quant", "verbal"], ["di", "verbal", "quant"]];

function sectionTopics(s: M.SectionSpec) {
  const a = data.subject.assessments.find((x) => x.id === s.assessment);
  const ids = a?.topics || [];
  return { a, topics: data.topics.filter((t) => ids.includes(t.id) && t.questions.length) };
}
const available = (s: M.SectionSpec) => sectionTopics(s).topics.reduce((n, t) => n + t.questions.length, 0);

function draw(s: M.SectionSpec, n: number): string[] {
  const { a, topics } = sectionTopics(s);
  return buildExam(data.topics, { topics: topics.map((t) => t.id), questions: n, emphasis: a?.emphasis });
}

const look: M.Lookup = (id) => { const it = question(id); return it ? { q: it.q, topic: it.t.id, topicShort: it.t.short } : undefined; };

export function MockView() {
  useStore();
  const m = mock();
  if (!m || (m.done && m.logged && store.local<string>("mock-view", "") === "setup")) return <MockSetup />;
  if (m.done) return <MockResults m={m} />;
  return <MockRun m={m} />;
}

/* ---------- setup ---------- */
function MockSetup() {
  const prev = mock();
  const [order, setOrder] = useState<number>(store.local("mock-order", 0));
  const [length, setLength] = useState<M.Length>(store.local("mock-length", "full"));
  const [only, setOnly] = useState<M.SectionId | "all">("all");
  const seq = only === "all" ? ORDERS[order] : [only];
  const start = () => {
    store.setLocal("mock-order", order); store.setLocal("mock-length", length); store.setLocal("mock-view", "");
    const m = M.newMock(seq.filter((id) => available(M.spec(id)) > 0), length, draw, Date.now());
    if (!m.sections.length) return;
    setMock(m);
    scrollTo(0, 0);
  };
  return (
    <>
      <PageHead title="Mock exam" lead="Three sections of 45 minutes, in the order you choose. No going back inside a section; at the end of each one you can review and change up to three answers." />
      <main class="wrap">
        <div class="xsetup">
          {prev?.done && (
            <section class="keybox">
              <div><h2>{Icon.target}Your last mock</h2><p>{prev.sections.map((s) => { const r = M.sectionResult(s, look); return `${M.spec(s.id).short} ${r.ok}/${r.n}`; }).join(" · ")}</p></div>
              <button class="btn" onClick={() => store.setLocal("mock-view", "results")}>See results{Icon.fwd}</button>
            </section>
          )}
          <section class="panel">
            <div class="panelhead"><h2>Sections</h2><span class="small muted">Drawn from the written topics</span></div>
            <div class="xsecs">
              {M.SECTIONS.map((s) => {
                const n = available(s);
                const size = M.sectionSize(s, length);
                return (
                  <div class={"xsec" + (n ? "" : " off")}>
                    <span class={"xsdot s-" + s.id} />
                    <b>{s.title}</b>
                    <span class="num">{Math.min(size.questions, n)} questions · {size.minutes} min</span>
                    <small>{n ? `${n} in the bank${n < size.questions ? `, fewer than the real ${size.questions}` : ""}` : "No questions written yet"}</small>
                  </div>
                );
              })}
            </div>
          </section>
          <section class="panel">
            <div class="panelhead"><h2>Format</h2></div>
            <div class="xform">
              <div><p class="subh">Length</p><Seg label="Length" value={length} options={[["full", "Full (45 min each)"], ["half", "Half (about 22 min each)"]]} onChange={setLength} /></div>
              <div><p class="subh">Sections</p><Seg label="Sections" value={only} options={[["all", "All three"], ["quant", "Quant only"], ["verbal", "Verbal only"], ["di", "DI only"]]} onChange={setOnly} /></div>
            </div>
            {only === "all" && (
              <>
                <p class="subh" style={{ marginTop: "18px" }}>Section order</p>
                <div class="orders" role="radiogroup" aria-label="Section order">
                  {ORDERS.map((o, i) => (
                    <button type="button" role="radio" aria-checked={i === order} class={"order" + (i === order ? " on" : "")} onClick={() => setOrder(i)}>
                      {o.map((id, k) => <><span class={"osec s-" + id}>{M.spec(id).short}</span>{k < 2 && <i aria-hidden="true">›</i>}</>)}
                    </button>
                  ))}
                </div>
              </>
            )}
          </section>
          <ul class="xrules">
            <li>{Icon.clock}<span>Each section has its own clock. An optional 10-minute break is offered after the first and the second section.</span></li>
            <li>{Icon.bookmark}<span>Bookmark questions as you go. You must answer to move on, and you cannot go back.</span></li>
            <li>{Icon.list}<span>At the end of a section: review, change up to three answers, then see accuracy by topic, difficulty and trap.</span></li>
          </ul>
          <p class="xnote">{Icon.alert}<span>This mock reports raw accuracy on this app's questions. It does not estimate a GMAT score: only the official practice exams predict your score.</span></p>
          <div class="gobar">
            <span class="sum">{seq.map((id) => M.spec(id).short).join(" › ")} · <b>{seq.reduce((n, id) => n + Math.min(M.sectionSize(M.spec(id), length).questions, available(M.spec(id))), 0)}</b> questions</span>
            <button class="btn primary lg" disabled={!seq.some((id) => available(M.spec(id)))} onClick={start}>Start mock{Icon.fwd}</button>
          </div>
        </div>
      </main>
    </>
  );
}

/* ---------- the run ---------- */
function useNow(active: boolean) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    if (!active) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [active]);
  return now;
}

function put(m: M.Mock, sec: M.MockSection): M.Mock {
  return { ...m, sections: m.sections.map((s, i) => (i === m.cur ? sec : s)) };
}
/** Ends the current section and moves on (or ends the mock). */
function endSection(m: M.Mock, sec: M.MockSection, now: number, timedOut = false): M.Mock {
  const next = put(m, M.finish(sec, now, timedOut));
  if (m.cur >= m.sections.length - 1) return { ...next, done: true };
  return { ...next, cur: m.cur + 1 };
}

function MockRun({ m }: { m: M.Mock }) {
  const sec = m.sections[m.cur];
  const sp = M.spec(sec.id);
  const now = useNow(true);
  const [editing, setEditing] = useState<string | null>(null);
  const shownAt = useRef(Date.now());
  const qid = sec.phase === "answer" ? sec.ids[sec.pos] : editing;
  useEffect(() => { shownAt.current = Date.now(); scrollTo(0, 0); }, [qid, sec.phase, m.cur]);
  const left = M.timeLeft(sec, now);
  useEffect(() => {
    if ((sec.phase === "answer" || sec.phase === "review") && left <= 0) {
      const cur = mock();
      if (cur && cur.id === m.id && cur.cur === m.cur) { setEditing(null); setMock(endSection(cur, cur.sections[cur.cur], Date.now(), true)); }
    }
  }, [left <= 0, sec.phase]);

  /* break between sections */
  if (sec.phase === "ready" && m.breakUntil && now < m.breakUntil) {
    return (
      <main class="wrap qwrap">
        <article class="qcard mstage">
          <p class="eyebrow">Optional break</p>
          <p class="bigclock num">{M.clock(m.breakUntil - now)}</p>
          <p class="muted">Stand up, drink water, look away from the screen. The next section starts when you are ready.</p>
          <div class="ractions"><button class="btn primary lg" onClick={() => setMock({ ...m, breakUntil: undefined })}>End break{Icon.fwd}</button></div>
        </article>
      </main>
    );
  }

  /* section intro */
  if (sec.phase === "ready") {
    const canBreak = m.cur > 0 && !m.breakUsed;
    return (
      <main class="wrap qwrap">
        <article class="qcard mstage">
          <p class="eyebrow">Section {m.cur + 1} of {m.sections.length}</p>
          <h1 class="mtitle"><span class={"xsdot s-" + sec.id} />{sp.title}</h1>
          <p class="mfacts num"><b>{sec.ids.length}</b> questions · <b>{Math.round(sec.limitMs / 60000)}</b> minutes · about {M.clock(sec.limitMs / sec.ids.length)} per question</p>
          <div class="mseq">{m.sections.map((s, i) => <span class={"mseqi" + (i < m.cur ? " done" : i === m.cur ? " cur" : "")}>{M.spec(s.id).short}</span>)}</div>
          <div class="ractions">
            <button class="btn primary lg" onClick={() => setMock(put({ ...m, breakUntil: undefined }, M.start(sec, Date.now())))}>Start section{Icon.fwd}</button>
            {canBreak && <button class="btn lg" onClick={() => setMock({ ...m, breakUsed: true, breakUntil: Date.now() + M.BREAK_MS })}>{Icon.pause}Take the 10-minute break</button>}
          </div>
          <p class="small faint" style={{ marginTop: "18px" }}><button type="button" class="link" onClick={() => { if (confirm("Abandon this mock? Answers so far are discarded.")) setMock(null); }}>Abandon mock</button></p>
        </article>
      </main>
    );
  }

  const timer = (
    <div class={"timer" + (left < 5 * 60000 ? " low" : "")} role="timer" aria-live="off">
      <span>{sp.short} · time left</span>
      <b class="num">{M.clock(left)}</b>
      <Bar value={left} total={sec.limitMs} />
    </div>
  );

  /* review screen */
  if (sec.phase === "review" && !editing) {
    const nMarked = sec.marks.length;
    return (
      <main class="wrap">
        <div class="examgrid">
          <div>
            <article class="qcard">
              <div class="qhead"><span>Review · {sp.title}</span><span class="tag">{M.editsLeft(sec)} of {M.MAX_EDITS} edits left</span></div>
              <h2 class="rvh">Check your bookmarks, then end the section</h2>
              <p class="muted small" style={{ margin: "0 0 16px" }}>Open a question to change its answer. Each question you change uses one edit; you have three. Time keeps running.</p>
              <ol class="rvlist">
                {sec.ids.map((id, i) => {
                  const it = question(id);
                  const marked = sec.marks.includes(id);
                  const edited = sec.edits.includes(id);
                  const done = it && complete(it.q, sec.ans[id]);
                  return (
                    <li><button type="button" class={"rvq" + (marked ? " marked" : "")} onClick={() => setEditing(id)}>
                      <span class="rvn num">{i + 1}</span>
                      <Html tag="span" class="rvs" html={it ? (it.q.q.split(/<br\s*\/?>/i)[0] || "").replace(/\[\[\d+\]\]/g, "…") : id} />
                      <span class="rvf">{edited && <span class="tag key">Edited</span>}{!done && <span class="tag ko">Unanswered</span>}{marked && <span class="bm">{Icon.bookmarkOn}</span>}</span>
                    </button></li>
                  );
                })}
              </ol>
            </article>
          </div>
          <aside class="examside">
            {timer}
            <div class="qmap">
              <div class="qmh"><span>Bookmarked</span><span class="num">{nMarked}</span></div>
              <p class="small muted" style={{ margin: "0 0 12px" }}>{nMarked ? "Start with the bookmarked ones." : "No bookmarks in this section."}</p>
              <button class="btn primary" style={{ width: "100%" }} onClick={() => { setMock(endSection(m, sec, Date.now())); }}>{Icon.check}End section</button>
            </div>
          </aside>
        </div>
      </main>
    );
  }

  /* one question: answering, or editing from the review screen */
  const id = qid!;
  const it = question(id);
  if (!it) return <main class="wrap"><p class="empty">Cannot find that question.</p></main>;
  const reviewing = sec.phase === "review";
  const cur = sec.ans[id];
  const marked = sec.marks.includes(id);
  const locked = reviewing && !M.canEdit(sec, id);
  const spend = (s: M.MockSection) => M.addTime(s, id, Date.now() - shownAt.current);
  const onAns = (a: Ans) => {
    if (reviewing) { const e = M.edit(sec, id, a); if (e) setMock(put(m, e)); }
    else setMock(put(m, M.answer(sec, id, a)));
  };
  const next = () => { const n = M.next(spend(sec), it.q); if (n) setMock(put(m, n)); };
  const backToReview = () => { setMock(put(m, spend(sec))); setEditing(null); };
  return (
    <main class="wrap">
      <div class={"examgrid" + (it.q.stim ? " wide" : "")}>
        <div>
          <WithStimulus q={it.q}>
            <article class="qcard">
              <div class="qhead">
                <span class="num">{reviewing ? "Review · " : ""}Question {sec.ids.indexOf(id) + 1} of {sec.ids.length}</span>
                <span class="qtags">
                  <Tags q={it.q} />
                  <button type="button" class={"bmbtn" + (marked ? " on" : "")} aria-pressed={marked} onClick={() => setMock(put(m, M.toggleMark(sec, id)))}>{marked ? Icon.bookmarkOn : Icon.bookmark}{marked ? "Bookmarked" : "Bookmark"}</button>
                </span>
              </div>
              <div class="qbar"><i style={{ width: (100 * (sec.ids.indexOf(id) + (reviewing ? 1 : 0))) / sec.ids.length + "%" }} /></div>
              <QuestionBody q={it.q} ans={cur} onAns={onAns} reveal={false} locked={locked} />
              {locked && <p class="small" style={{ color: "var(--warn)", margin: "14px 0 0" }}>You have used your three edits. This answer stays as it is.</p>}
            </article>
          </WithStimulus>
          <div class="qnav">
            {reviewing
              ? <button class="btn" onClick={backToReview}>{Icon.back}Back to review</button>
              : <span class="small muted">{complete(it.q, cur) ? "Answer saved. Next is final." : "Answer to move on."}</span>}
            {!reviewing && <button class="btn primary" disabled={!complete(it.q, cur)} onClick={next}>{sec.pos >= sec.ids.length - 1 ? "Finish and review" : "Next"}{Icon.fwd}</button>}
          </div>
        </div>
        <aside class="examside">
          {timer}
          <div class="qmap">
            <div class="qmh"><span>Progress</span><span class="num">{Object.keys(sec.ans).length}/{sec.ids.length}</span></div>
            <div class="dots">{sec.ids.map((x, i) => <span class={"dot" + (x === id ? " cur" : "") + (sec.ans[x] ? " ans" : "") + (sec.marks.includes(x) ? " mk" : "")} aria-hidden="true">{i + 1}</span>)}</div>
            <div class="lgd"><span><i class="a" />Answered</span><span><i class="m" />Bookmarked</span></div>
          </div>
        </aside>
      </div>
    </main>
  );
}

/* ---------- results ---------- */
function MockResults({ m }: { m: M.Mock }) {
  useEffect(() => {
    scrollTo(0, 0);
    if (m.logged) return;
    for (const s of m.sections) for (const id of s.ids) { const it = question(id); if (it) answer(it.q, s.ans[id] || [], "mock", s.ms[id]); }
    const res = m.sections.map((s) => ({ id: s.id, r: M.sectionResult(s, look) }));
    logSession({
      mode: "mock", topics: [...new Set(m.sections.flatMap((s) => s.ids.map((id) => question(id)?.t.id || "")))].filter(Boolean),
      total: res.reduce((n, x) => n + x.r.n, 0), ok: res.reduce((n, x) => n + x.r.ok, 0),
      minutes: Math.round(m.sections.reduce((n, s) => n + (s.usedMs || 0), 0) / 60000),
      sections: res.map((x) => ({ id: x.id, n: x.r.n, ok: x.r.ok })),
    });
    setMock({ ...m, logged: true });
  }, [m.id]);
  const res = m.sections.map((s) => ({ s, r: M.sectionResult(s, look) }));
  const n = res.reduce((a, x) => a + x.r.n, 0), ok = res.reduce((a, x) => a + x.r.ok, 0);
  return (
    <>
      <PageHead title="Mock results" lead={`${ok} of ${n} right across ${m.sections.length} ${m.sections.length === 1 ? "section" : "sections"}${m.length === "half" ? " (half length)" : ""}.`}>
        <p class="xnote" style={{ marginTop: "16px" }}>{Icon.alert}<span>Raw accuracy on this app's questions, not a GMAT score. Only the official practice exams predict your score.</span></p>
      </PageHead>
      <main class="wrap">
        <div class="mres">
          {res.map(({ s, r }) => <SectionCard s={s} r={r} />)}
        </div>
        <div class="ractions" style={{ marginTop: "32px" }}>
          <button class="btn primary" onClick={() => { store.setLocal("mock-view", "setup"); setMock({ ...m }); go("/mock"); }}>New mock{Icon.fwd}</button>
          <a class="btn" href="#/errors">{Icon.log}Error log</a>
          <a class="btn ghost" href="#/">Home</a>
        </div>
      </main>
    </>
  );
}

function SectionCard({ s, r }: { s: M.MockSection; r: M.SectionResult }) {
  const [open, setOpen] = useState(false);
  const sp = M.spec(s.id);
  const frac = r.n ? r.ok / r.n : 0;
  const wrongItems = r.wrong.map(question).filter(Boolean) as Item[];
  return (
    <section class="panel mcard">
      <div class="mchead">
        <div>
          <p class="eyebrow"><span class={"xsdot s-" + s.id} />{sp.title}</p>
          <p class="mstat num"><b>{Math.round(frac * 100)}%</b> right · {r.ok}/{r.n}</p>
        </div>
        <Ring frac={frac} tone={frac >= 0.8 ? "good" : frac >= 0.55 ? "" : "bad"}><p class="score">{r.ok}<small>/{r.n}</small></p></Ring>
      </div>
      <div class="kpis">
        <div><b class="num">{M.clock(r.usedMs)}</b><span>time used of {Math.round(s.limitMs / 60000)} min{s.timedOut ? " (ran out)" : ""}</span></div>
        <div><b class="num">{M.clock(r.avgMs)}</b><span>average per question</span></div>
        <div><b class="num">{r.n - r.answered}</b><span>unanswered</span></div>
        <div><b class="num">{s.edits.length}/{M.MAX_EDITS}</b><span>edits used</span></div>
      </div>
      <div class="mgrid">
        <Rows title="By topic" rows={r.byTopic} />
        <Rows title="By difficulty" rows={r.byLevel} />
      </div>
      <div class="bytopic">
        <h2>Traps you fell for</h2>
        {r.byTrap.length ? (
          <ul class="traplist">{r.byTrap.map((x) => <li><a href={`#/errors?trap=${encodeURIComponent(x.tag)}`}><Html tag="span" html={data.traps[x.tag]?.text || x.tag} /><small>{data.traps[x.tag]?.concept}</small></a><b class="num">{x.n}</b></li>)}</ul>
        ) : <p class="small muted">{r.wrong.length ? "Your wrong answers had no tagged trap." : "None."}</p>}
      </div>
      {r.slow.length > 0 && (
        <div class="bytopic">
          <h2>Slow questions (over twice your average)</h2>
          <ul class="slow">{r.slow.map((id) => { const it = question(id); return <li><span class="num">Q{s.ids.indexOf(id) + 1}</span><span>{it?.t.short}</span><b class="num">{M.clock(s.ms[id] || 0)}</b>{it && !isRight(it.q, s.ans[id]) && <span class="tag ko">wrong</span>}</li>; })}</ul>
        </div>
      )}
      {wrongItems.length > 0 && (
        <div class="mcfoot">
          <button class="btn" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? "Hide" : "Review"} the {wrongItems.length} wrong {wrongItems.length === 1 ? "answer" : "answers"}</button>
        </div>
      )}
      {open && <Review items={wrongItems} ans={s.ans} title="Wrong answers" />}
    </section>
  );
}
