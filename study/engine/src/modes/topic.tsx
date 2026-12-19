/** A topic: its plan (meta.yaml), notes, explore (concept cards), the topic quiz and exercises. */
import { useEffect, useRef, useState } from "preact/hooks";
import { Figure } from "../figures/player.tsx";
import { Bar, go, Html, Icon, Seg } from "../ui/common.tsx";
import { shuffle, topicStats } from "../core/select.ts";
import { attempts, clearTopicAnswers, data, errors, isRead, markRead, setCurrentTopic, setRun, store, useStore } from "../ui/state.ts";
import type { CBlock, CSection, CTopic } from "../types.ts";
import { Exercises } from "./exercises.tsx";
import { newRun } from "./quiz.tsx";

const TAB_LABEL = { notes: "Notes", explore: "Explore", quiz: "Quiz", exercises: "Exercises" } as const;
const BOX_LABEL = { key: "Key idea", pitfall: "Pitfall", example: "Example", question: "Question", answer: "Answer", cards: "" } as const;

const TABS = ["notes", "explore", "quiz", "exercises"] as const;
type Tab = (typeof TABS)[number];

export function TopicView({ id, tab, rest }: { id: string; tab?: string; rest: string[] }) {
  useStore();
  const i = data.topics.findIndex((x) => x.id === id);
  const tp = data.topics[i];
  useEffect(() => { if (tp) { setCurrentTopic(tp.id); document.title = `${tp.short} · GMAT`; } }, [id]);
  if (!tp) return <main class="wrap"><p class="empty">Cannot find that topic. <a href="#/">Home</a></p></main>;
  const part = data.subject.parts.find((p) => p.id === tp.part);
  const cur: Tab = (TABS as readonly string[]).includes(tab || "") ? (tab as Tab) : "notes";
  const count: Record<Tab, number | undefined> = { notes: undefined, explore: tp.concepts.length, quiz: tp.questions.length, exercises: tp.exercises.length };
  return (
    <>
      <div class="band ph">
        <div class="wrap">
          <nav class="crumbs" aria-label="Breadcrumb"><a href="#/">GMAT</a><span class="sep">/</span><a href={`#/?part=${tp.part || ""}`}>{part?.short || "Topics"}</a><span class="sep">/</span><span>{tp.title.split(" ")[0]}</span></nav>
          <div class="phtitle">
            <h1><span class="tnum">{tp.title.split(" ")[0]}</span>{tp.short}</h1>
            {tp.state === "planned" && <span class="chip planned">Planned</span>}
          </div>
          <div class="phbar">
            <label class="tsel">
              <span>Topic</span>
              <select value={tp.id} onChange={(e) => go(`/t/${(e.target as HTMLSelectElement).value}/${cur}`)}>
                {data.subject.parts.map((p) => (
                  <optgroup label={p.short}>
                    {p.topics.map((tid) => { const x = data.topics.find((y) => y.id === tid); return x ? <option value={x.id}>{x.title.split(" ")[0]}. {x.short}{x.state === "planned" ? " (planned)" : ""}</option> : null; })}
                  </optgroup>
                ))}
              </select>
            </label>
            <nav class="tabs" aria-label={`Topic ${i + 1} of ${data.topics.length}`}>
              {TABS.filter((x) => (x !== "exercises" || tp.exercises.length) && (x !== "quiz" || tp.questions.length) && (x !== "explore" || tp.concepts.length)).map((x) => (
                <a aria-current={x === cur ? "page" : undefined} class={x === cur ? "on" : ""} href={`#/t/${tp.id}/${x}`}>{TAB_LABEL[x]}{count[x] != null && <small>{count[x]}</small>}</a>
              ))}
            </nav>
          </div>
        </div>
      </div>
      <main class="wrap">
        {cur === "notes" && <Notes tp={tp} i={i} target={rest[0]} />}
        {cur === "explore" && <Explore tp={tp} target={rest[0]} />}
        {cur === "quiz" && <TopicQuiz tp={tp} />}
        {cur === "exercises" && <Exercises tp={tp} target={rest[0]} />}
      </main>
    </>
  );
}


/** UI strings for this view (English only). */
const S = {
  practice: "Practise with a question", showAnswer: "Show answer", box: BOX_LABEL, read: "Read", source: "Source",
  notesView: { label: "Notes view", full: "Full", review: "Review", note: "Key ideas, pitfalls, formulas and figures.", showFull: "Show full section", showReview: "Back to review", nothing: "No key ideas, formulas or figures" },
  noNotes: "This topic has no notes yet.", inThisTopic: "In this topic", minRead: (n: number) => `${n} min read`, faq: "Frequently asked questions",
  topicQuiz: { title: "Topic quiz", lead: (n: number) => ` Check what you read with the ${n} questions of this topic.`, keyNote: "The essentials of the topic", mix: "Mix with other topics", all: "All questions",
    wrongOnes: (n: number) => `Review the ${n} wrong ones`, reset: "Clear my answers for this topic", confirm: "Click again to clear" },
  modes: { exercises: ["Exercises"] }, endOfNotes: "End of the notes", prev: "Previous", next: "Next",
  full: "Everything", compact: "Essentials", concepts: "concepts", example: "Example.", tip: "Watch out.",
  kinds: { concept: "Concept", formula: "Formula", steps: "How to do it", compare: "Comparison", flow: "Outline", chart: "Chart", diagram: "Diagram" } as Record<string, string>,
  run: { hits: (a: number, b: number) => `${a} of ${b} correct`, key: "Key" }, status: { new: "Not started", prog: "In progress", done: "Completed" },
  level: { easy: "Easy", medium: "Medium", hard: "Hard" } as Record<string, string>, questions: "questions",
};

/* ---------- notes ---------- */
const BOX_ICON = { key: Icon.bulb, pitfall: Icon.alert, example: Icon.flask, question: Icon.hand, answer: Icon.check, cards: Icon.cards } as const;

/** Review view: key ideas, pitfalls, formulas, images and figures only. Prose is cut down to its formulas. */
function reviewBlocks(blocks: CBlock[]): [CBlock, number][] {
  const out: [CBlock, number][] = [];
  blocks.forEach((b, k) => {
    if (b.t === "html") {
      const f = b.html.match(/<div class="math">[\s\S]*?<\/div>/g);
      if (f) out.push([{ t: "html", html: f.join("") }, k]);
    } else if (b.t === "img" || b.t === "figure" || (b.t === "box" && (b.kind === "key" || b.kind === "pitfall"))) out.push([b, k]);
  });
  return out;
}

function Blocks({ blocks, review }: { blocks: CBlock[]; review?: boolean }) {
  const t = S;
  const [shown, setShown] = useState<Record<number, boolean>>({});
  const list: [CBlock, number][] = review ? reviewBlocks(blocks) : blocks.map((b, k) => [b, k]);
  return (
    <>
      {list.map(([b, k]) => {
        if (b.t === "html") return <Html class="prose" html={b.html} />;
        if (b.t === "img") return <figure class="nfig"><img loading="lazy" src={b.src} alt="" style={b.w ? { width: `min(100%, ${b.w}px)` } : undefined} />{b.caption && <figcaption><Html tag="span" html={b.caption} /></figcaption>}</figure>;
        if (b.t === "figure") return <Figure id={b.id} caption={b.caption} />;
        if (b.t === "see") return <p class="see"><a href={`#/see/${encodeURIComponent(b.ref)}`}>{Icon.link}{b.text || b.ref}</a></p>;
        if (b.t === "practice") return <p class="see"><a href={`#/q/${encodeURIComponent(b.id)}`}>{Icon.quiz}{t.practice}</a></p>;
        if (b.kind === "answer" && !shown[k]) {
          return <div class="revealq"><button type="button" class="mini" onClick={() => setShown({ ...shown, [k]: true })}>{t.showAnswer}</button></div>;
        }
        const label = b.title || t.box[b.kind];
        return (
          <aside class={"nbox " + b.kind}>
            <b class="blab">{BOX_ICON[b.kind as keyof typeof BOX_ICON]}{label}</b>
            <Html class="prose" html={b.html} />
          </aside>
        );
      })}
    </>
  );
}

function Section({ s, tp, review, expanded, onToggle }: { s: CSection; tp: CTopic; review: boolean; expanded: boolean; onToggle: () => void }) {
  const t = S;
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = end.current;
    if (review || !node || isRead(s.id) || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { markRead(s.id); io.disconnect(); } }, { threshold: 1 });
    io.observe(node);
    return () => io.disconnect();
  }, [s.id, review]);
  const read = isRead(s.id);
  if (review) {
    const empty = reviewBlocks(s.blocks).length === 0;
    return (
      <section class={"nsec rvw" + (empty ? " rvnone" : "")} id={"s-" + s.id} data-sec={s.id}>
        <h2>{s.title}</h2>
        {empty && <span class="muted small">{t.notesView.nothing}</span>}
        {!empty && <Blocks blocks={s.blocks} review />}
        <button type="button" class="mini ghost" onClick={onToggle}>{t.notesView.showFull}</button>
      </section>
    );
  }
  return (
    <section class="nsec" id={"s-" + s.id} data-sec={s.id}>
      <h2>{s.title}{read && <span class="readmark" title={t.read}>{Icon.check}</span>}</h2>
      {s.source && <p class="src">{t.source}: {s.source}</p>}
      <Blocks blocks={s.blocks} />
      <div class="secfoot" ref={end}>
        {expanded && <button type="button" class="mini ghost" onClick={onToggle}>{t.notesView.showReview}</button>}
      </div>
    </section>
  );
}

function useActiveSection(ids: string[]) {
  const [active, setActive] = useState(ids[0] || "");
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver((es) => {
      const vis = es.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
      if (vis[0]) setActive((vis[0].target as HTMLElement).dataset.sec || "");
    }, { rootMargin: "-80px 0px -65% 0px" });
    for (const id of ids) { const n = document.getElementById("s-" + id); if (n) io.observe(n); }
    return () => io.disconnect();
  }, [ids.join("|")]);
  return active;
}

function Notes({ tp, i, target }: { tp: CTopic; i: number; target?: string }) {
  const t = S;
  useEffect(() => {
    if (!target) { scrollTo(0, 0); return; }
    document.getElementById("s-" + target)?.scrollIntoView({ block: "start" });
  }, [tp.id, target]);
  const active = useActiveSection(tp.sections.map((s) => s.id));
  const viewKey = "notesview";
  const [view, setView] = useState<"full" | "review">(store.local(viewKey, "full"));
  const [open, setOpen] = useState<Record<string, boolean>>({});
  useEffect(() => { setOpen({}); }, [tp.id]);
  const review = view === "review";
  if (!tp.sections.length) return <div class="notes"><TopicPlan tp={tp} /><p class="empty">{t.noNotes}</p></div>;
  const nRead = tp.sections.filter((s) => isRead(s.id)).length;
  const words = tp.sections.reduce((n, s) => n + s.text.split(/\s+/).length, 0);
  const mins = Math.max(1, Math.round(words / 200));
  const prev = data.topics[i - 1], next = data.topics[i + 1];
  const link = (s: CSection) => `#/t/${tp.id}/notes/${encodeURIComponent(s.id)}`;
  return (
    <div class="reader">
      <aside class="rtoc">
        <div class="rtoc-in">
          <span class="lab">{t.inThisTopic}</span>
          <span class="rmeta">{t.minRead(mins)} · <Bar value={nRead} total={tp.sections.length} ok={nRead} class="good" /> {nRead}/{tp.sections.length}</span>
          <nav aria-label={t.inThisTopic}>
            {tp.sections.map((s) => (
              <a href={link(s)} class={(s.id === active ? "on" : "") + (isRead(s.id) ? " read" : "")} aria-current={s.id === active ? "location" : undefined}>
                <span class="ck">{isRead(s.id) && Icon.check}</span><span>{s.title}</span>
              </a>
            ))}
            {tp.faq.length > 0 && <a href={`#/t/${tp.id}/notes/faq`}><span class="ck" /><span>{t.faq}</span></a>}
          </nav>
          <div class="rtools">
            {tp.questions.length > 0 && <a class="link" href={`#/t/${tp.id}/quiz`}>{Icon.quiz}{t.topicQuiz.title}</a>}
            {tp.exercises.length > 0 && <a class="link" href={`#/t/${tp.id}/exercises`}>{Icon.pencil}{t.modes.exercises[0]}</a>}
          </div>
        </div>
      </aside>
      <article class="notes">
        <details class="mtoc">
          <summary>{t.inThisTopic}<span>{nRead}/{tp.sections.length} · {t.minRead(mins)}</span></summary>
          <nav>{tp.sections.map((s) => <a href={link(s)} class={isRead(s.id) ? "read" : ""}>{s.title}</a>)}</nav>
        </details>
        <TopicPlan tp={tp} />
        <div class="toolbar">
          <Seg label={t.notesView.label} value={view} options={[["full", t.notesView.full], ["review", t.notesView.review]]} onChange={(v) => { setView(v); setOpen({}); store.setLocal(viewKey, v); }} />
          {review && <span class="count">{t.notesView.note}</span>}
        </div>
        {tp.sections.map((s) => <Section s={s} tp={tp} review={review && !open[s.id]} expanded={review && !!open[s.id]} onToggle={() => setOpen({ ...open, [s.id]: !open[s.id] })} />)}
        {tp.faq.length > 0 && (
          <section class="nsec faq" id="s-faq" data-sec="faq">
            <h2>{t.faq}</h2>
            {tp.faq.map((f) => <details><summary><Html tag="span" html={f.q} /></summary><Html class="prose" html={f.a} /></details>)}
          </section>
        )}
        {tp.questions.length > 0 ? (
          <div class="notesend">
            <p><b>{t.endOfNotes}</b>{t.topicQuiz.lead(tp.questions.length)}</p>
            <a class="btn primary" href={`#/t/${tp.id}/quiz`}>{t.topicQuiz.title}{Icon.fwd}</a>
          </div>
        ) : (
          <div class="notesend planned">
            <p><b>Planned topic</b> The plan above is ready; notes, concepts and questions are still being written.</p>
          </div>
        )}
        <nav class="pager" aria-label={t.prev + " / " + t.next}>
          {prev && <a class="pg" href={`#/t/${prev.id}/notes`}><span>{Icon.back}{t.prev}</span><b>{prev.short}</b></a>}
          {next && <a class="pg nx" href={`#/t/${next.id}/notes`}><span>{t.next}{Icon.fwd}</span><b>{next.short}</b></a>}
        </nav>
      </article>
    </div>
  );
}

/* ---------- explore: the concept cards ---------- */
function Explore({ tp, target }: { tp: CTopic; target?: string }) {
  const t = S;
  const [mode, setMode] = useState<"compact" | "full">(store.local("explore", "full"));
  useEffect(() => { if (target) document.getElementById("c-" + target)?.scrollIntoView({ block: "start" }); else scrollTo(0, 0); }, [tp.id, target]);
  const list = tp.concepts.filter((c) => mode === "full" || c.core || c.id === target);
  return (
    <div class="explore">
      <div class="toolbar">
        <Seg label={t.full} value={mode} options={[["compact", t.compact], ["full", t.full]]} onChange={(m) => { setMode(m); store.setLocal("explore", m); }} />
        <span class="count">{list.length} {t.concepts}</span>
      </div>
      <div class="stack">
        {list.map((c) => (
          <article class={"card" + (c.id === target ? " hit" : "")} id={"c-" + c.id}>
            <header class="chead">
              <div class="ct">
                <span class={"tag k-" + (c.kind || "concept")}>{t.kinds[c.kind || "concept"] || ""}</span>
                <h3>{c.title}</h3>
              </div>
            </header>
            <div class={"cbody" + (c.visual && !/class="(tablewrap|matrix|flow|viz diagram)/.test(c.visual) ? " two" : "")}>
              <div class="ctext">
                <Html tag="p" class="short" html={c.def} />
                {mode === "full" && c.body && <Html class="prose" html={c.body} />}
                {mode === "full" && c.example && <p class="example"><b>{t.example}</b> <Html tag="span" html={c.example} /></p>}
                {mode === "full" && c.tip && <p class="tip"><b>{t.tip}</b> <Html tag="span" html={c.tip} /></p>}
              </div>
              {c.visual && <Html class="cvis" html={c.visual} />}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

/* ---------- the topic quiz ---------- */
function TopicQuiz({ tp }: { tp: CTopic }) {
  const t = S;
  const at = attempts();
  const st = topicStats(tp, at);
  const [arm, setArm] = useState(false);
  useEffect(() => { scrollTo(0, 0); }, [tp.id]);
  const wrong = tp.questions.filter((q) => at[q.id] && !at[q.id]!.ok);
  const open = errors().filter((e) => e.topic === tp.id && !e.fixed).length;
  const start = (ids: string[]) => {
    if (!ids.length) return;
    setRun(newRun("topic", ids, `/t/${tp.id}/quiz`, { topics: [tp.id] }));
    go("/run");
  };
  const by = (lv: string) => tp.questions.filter((q) => lv === "all" || q.level === lv);
  const keys = tp.questions.filter((q) => q.key);
  const dot: Record<string, string> = { easy: "var(--good)", medium: "var(--warn)", hard: "var(--bad)" };
  return (
    <div class="tquiz narrow" style={{ maxWidth: "1000px", marginLeft: 0 }}>
      <div class="tqhead">
        <h2 style={{ margin: 0 }}>{t.topicQuiz.title}</h2>
        <span class="tqp"><Bar value={st.seen} total={st.n} ok={st.ok} /><span>{t.run.hits(st.ok, st.n)}</span><span class={"chip " + st.status}>{t.status[st.status]}</span></span>
      </div>
      <div class="qtiles">
        {keys.length > 0 && (
          <button type="button" class="qtile key" onClick={() => start(keys.map((q) => q.id))}>
            <span class="qn">{keys.length}</span><b>{Icon.star}{t.run.key}</b><span>{t.topicQuiz.keyNote}</span>
          </button>
        )}
        {(["all", "easy", "medium", "hard"] as const).map((lv) => (
          <button type="button" class="qtile" disabled={!by(lv).length} onClick={() => start(shuffle(by(lv).map((q) => q.id)))}>
            <span class="qn">{by(lv).length}</span>
            <b>{lv !== "all" && <i class="dotl" style={{ background: dot[lv] }} />}{lv === "all" ? t.topicQuiz.all : t.level[lv]}</b>
            <span>{t.questions}</span>
          </button>
        ))}
      </div>
      <div class="tqmore">
        {wrong.length > 0 && <button class="btn" onClick={() => start(shuffle(wrong.map((q) => q.id)))}>{Icon.restart}{t.topicQuiz.wrongOnes(wrong.length)}</button>}
        {open > 0 && <a class="btn" href={`#/errors?topic=${tp.id}`}>{Icon.log}Error log: {open} open</a>}
        <a class="btn ghost" href="#/quiz">{t.topicQuiz.mix}</a>
        {st.seen > 0 && <button class="btn ghost" style={{ marginLeft: "auto" }} onClick={() => { if (arm) { clearTopicAnswers(tp); setArm(false); } else setArm(true); }}>{arm ? t.topicQuiz.confirm : t.topicQuiz.reset}</button>}
      </div>
    </div>
  );
}

/* ---------- the topic plan (meta.yaml) ---------- */
function TopicPlan({ tp }: { tp: CTopic }) {
  const m = tp.meta;
  const pref = store.local<boolean | null>("plan-open", null);
  const [open, setOpen] = useState(pref ?? tp.state === "planned");
  useEffect(() => setOpen(store.local<boolean | null>("plan-open", null) ?? tp.state === "planned"), [tp.id]);
  if (!m) return null;
  const mins = m.lessons.reduce((s, l) => s + (l.duration ? l.duration.split(":").map(Number).reduce((a, x) => a * 60 + x, 0) : 0), 0);
  const toggle = () => { setOpen(!open); store.setLocal("plan-open", !open); };
  return (
    <section class={"tplan" + (open ? " open" : "")} aria-labelledby="plan-h">
      <header class="tplanhead">
        <h2 id="plan-h">What this topic asks of you</h2>
        <span class="tplanfacts">
          {m.hours != null && <span>{Icon.clock}{m.hours} h of study</span>}
          {m.lessons.length > 0 && <span>{Icon.play}{m.lessons.length} {m.lessons.length === 1 ? "lesson" : "lessons"}{mins ? ` · ${Math.round(mins / 60)} min` : ""}</span>}
        </span>
        <button type="button" class="mini ghost" aria-expanded={open} onClick={toggle}>{open ? "Hide" : "Show"}</button>
      </header>
      {open && (
        <div class="tplanbody">
          <div class="tpcol">
            {m.objectives.length > 0 && <><p class="subh">You must be able to</p><ul class="ticks">{m.objectives.map((o) => <li><Html tag="span" html={o} /></li>)}</ul></>}
            {m.types.length > 0 && <><p class="subh">Question types</p><div class="chips">{m.types.map((x) => <Html tag="span" class="qchip" html={x} />)}</div></>}
          </div>
          <div class="tpcol">
            {m.lessons.length > 0 && (
              <>
                <p class="subh">GMAT Ninja lessons</p>
                <ol class="lessons">
                  {m.lessons.map((l) => (
                    <li><a href={l.url} target="_blank" rel="noopener noreferrer">
                      <span class="lplay">{Icon.play}</span>
                      <span class="ltext"><b>{l.title}</b><small>{[l.series, l.duration].filter(Boolean).join(" · ")}</small></span>
                      <span class="lext">{Icon.ext}</span>
                    </a></li>
                  ))}
                </ol>
              </>
            )}
            {m.traps.length > 0 && <><p class="subh">Typical traps</p><ul class="traps">{m.traps.map((x) => <li>{Icon.alert}<Html tag="span" html={x} /></li>)}</ul></>}
          </div>
        </div>
      )}
    </section>
  );
}
