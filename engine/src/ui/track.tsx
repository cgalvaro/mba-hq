import { useEffect, useState } from "preact/hooks";
import { countdown, daysBetween, fmtDate, fmtWhen, monthShort } from "../core/dates.ts";
import { fact, grouped, nextStep, num, schoolDates, upcoming } from "../core/plan.ts";
import type { CDeadline, CMilestone, CTask, Track } from "../types.ts";
import { Banner, I, Icon, schoolPhoto, SecH, TRACK_ICON, trackInfo, trackName } from "./common.tsx";
import { Calendar } from "./calendar.tsx";
import { GmatScale, SchoolCompare } from "./charts.tsx";
import { Library } from "./library.tsx";
import { data, today, useStore } from "./state.ts";
import { TaskItem } from "./tasks.tsx";

const MS_LABEL = { done: "Done", now: "Now", next: "Next", later: "Later" } as const;

/** The track's milestones left to right (top to bottom on a phone, where only the last done, now and next show until expanded). */
export function Stepper({ ms }: { ms: CMilestone[] }) {
  const [all, setAll] = useState(false);
  if (!ms.length) return null;
  const lastDone = ms.map((m) => m.status).lastIndexOf("done");
  const firstNext = ms.findIndex((m) => m.status === "next" || m.status === "later");
  const near = (i: number) => i === lastDone || ms[i].status === "now" || i === firstNext;
  const hidden = ms.filter((_, i) => !near(i)).length;
  return (
    <div class={"stepbox" + (all ? " all" : "")}>
      <ol class="stepper" aria-label="Milestones">
        {ms.map((m, i) => (
          <li class={`step s-${m.status}` + (m.optional ? " opt" : "") + (near(i) ? "" : " far")} title={m.note}>
            <span class="st-node" aria-hidden="true">{m.status === "done" ? <I n="check" /> : null}</span>
            <span class="st-text">
              <span class="st-title">{m.title}</span>
              <span class="st-when num">{fmtWhen(m.when)}{m.optional && <em class="opttag">Optional</em>}{m.status === "now" && <b class="nowtag">Now</b>}</span>
              {m.note && (m.status === "now" || m.status === "next" || ms.length <= 5) && <span class="st-note">{m.note}</span>}
            </span>
            <span class="sr">{MS_LABEL[m.status]}{m.optional ? ", optional" : ""}</span>
          </li>
        ))}
      </ol>
      {hidden > 0 && <button type="button" class="st-more" aria-expanded={all} onClick={() => setAll(!all)}>{all ? "Show less" : `Show all ${ms.length} milestones`}<I n="chevron-down" /></button>}
    </div>
  );
}

export function Facts({ t }: { t: Track }) {
  const f = trackInfo(t)?.facts || [];
  if (!f.length) return null;
  return (
    <dl class="facts">
      {f.slice(0, 4).map((x) => (
        <div class="fact"><dt>{x.label}</dt><dd class="num">{x.value}</dd>{x.note && <span class="fnote">{x.note}</span>}</div>
      ))}
    </dl>
  );
}

function DateRow({ d, hit }: { d: CDeadline; hit?: boolean }) {
  const n = daysBetween(today, d.date);
  useEffect(() => { if (hit) document.getElementById(`date-${d.id}`)?.scrollIntoView({ block: "center" }); }, [hit]);
  return (
    <li id={`date-${d.id}`} class={"drow" + (hit ? " flash" : "")}>
      <span class="d-cal num" aria-hidden="true"><b>{+d.date.slice(8, 10)}</b><span>{monthShort(+d.date.slice(5, 7) - 1)}</span></span>
      <span class="d-text">
        <span class="d-title">{d.title}</span>
        <span class="d-sub num">{fmtDate(d.date)}{d.certainty === "estimated" && " · estimated"}</span>
      </span>
      <span class="d-left num">{countdown(n)}</span>
    </li>
  );
}

function Dates({ t, focus }: { t: Track; focus?: string }) {
  const u = upcoming(data.deadlines, today, t);
  if (!u.plan.length && !u.trial.length && !u.reference.length) return null;
  const has = (l: CDeadline[]) => !!focus && l.some((d) => d.id === focus);
  return (
    <section class="panel dates" aria-labelledby={`dates-${t}`}>
      <SecH icon="calendar-days" title="Dates" id={`dates-${t}`} />
      {u.plan.length ? <ul class="drows">{u.plan.slice(0, 6).map((d) => <DateRow d={d} hit={d.id === focus} />)}</ul> : <p class="empty">No dates on your path yet.</p>}
      {u.plan.length > 6 && (
        <details class="dmore" open={has(u.plan.slice(6))}><summary>{u.plan.length - 6} more{Icon.down}</summary><ul class="drows">{u.plan.slice(6).map((d) => <DateRow d={d} hit={d.id === focus} />)}</ul></details>
      )}
      {u.trial.length > 0 && (
        <div class="dgroup quiet">
          <h3 class="dg-h">Optional deferred trial <span>Spring 2027</span></h3>
          <ul class="drows">{u.trial.map((d) => <DateRow d={d} hit={d.id === focus} />)}</ul>
        </div>
      )}
      {u.reference.length > 0 && (
        <details class="dgroup quiet" open={has(u.reference)}>
          <summary><span class="dg-h">For reference</span><small class="num">{u.reference.length}</small>{Icon.down}</summary>
          <ul class="drows">{u.reference.map((d) => <DateRow d={d} hit={d.id === focus} />)}</ul>
        </details>
      )}
    </section>
  );
}

function Group({ label, list, focus, collapsed }: { label: string; list: CTask[]; focus?: string; collapsed?: boolean }) {
  if (!list.length) return null;
  const items = <ul class="titems">{list.map((t) => <TaskItem t={t} open={t.id === focus} />)}</ul>;
  if (collapsed) {
    return (
      <details class="tgroup" open={!!focus && list.some((t) => t.id === focus)}>
        <summary><span class="tg-h">{label}</span><small class="num">{list.length}</small>{Icon.down}</summary>
        {items}
      </details>
    );
  }
  return <div class="tgroup"><h3 class="tg-h">{label}<small class="num">{list.length}</small></h3>{items}</div>;
}

export function Todo({ tasks, focus, title = "To do" }: { tasks: CTask[]; focus?: string; title?: string }) {
  const o = useStore();
  const g = grouped(tasks, o, today);
  const empty = !g.now.length && !g.soon.length && !g.later.length;
  return (
    <section class="todo" aria-label={title}>
      <SecH icon="list-checks" title={title} />
      {empty && <p class="empty">Nothing open here. Good place to be.</p>}
      <Group label="Now" list={g.now} focus={focus} />
      <Group label="Soon" list={g.soon} focus={focus} />
      <Group label="Later" list={g.later} focus={focus} collapsed />
      <Group label="Done" list={g.done} focus={focus} collapsed />
    </section>
  );
}

/** GMAT score log: a small line chart with the target, or an empty state. */
function Scores() {
  const e = data.gmat.entries.filter((x) => x.total != null);
  const tv = data.gmat.target?.total ?? num(fact(data, "gmat", /target/i)?.value);
  if (!e.length) {
    return (
      <section class="panel scores" aria-labelledby="scores-h">
        <SecH icon="chart-line" title="Scores" id="scores-h" />
        <div class="scores-empty">
          <svg viewBox="0 0 120 48" aria-hidden="true"><path d="M4 40 C 30 38, 44 30, 60 26 S 96 12, 116 8" class="ghost" /><path d="M4 12H116" class="tline-dash" /></svg>
          <p><b>No scores yet.</b> Take the diagnostic. Your score will show here against the target{tv ? ` of ${tv}` : ""}.</p>
        </div>
      </section>
    );
  }
  const W = 360, H = 170, L = 34, R = 12, T = 14, B = 26;
  const vals = e.map((x) => x.total!).concat(tv ? [tv] : []);
  const lo = Math.max(205, Math.floor((Math.min(...vals) - 30) / 50) * 50), hi = Math.min(805, Math.ceil((Math.max(...vals) + 20) / 50) * 50);
  const y = (v: number) => T + (H - T - B) * (1 - (v - lo) / (hi - lo));
  const x = (i: number) => (e.length === 1 ? (L + W - R) / 2 : L + ((W - L - R) * i) / (e.length - 1));
  const ticks = [];
  for (let v = lo; v <= hi; v += hi - lo > 200 ? 100 : 50) ticks.push(v);
  const last = e.at(-1)!;
  return (
    <section class="panel scores" aria-labelledby="scores-h">
      <SecH icon="chart-line" title="Scores" id="scores-h"><span class="num muted">Latest {last.total}{tv ? ` · target ${tv}` : ""}</span></SecH>
      <svg class="chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Scores: ${e.map((v) => `${fmtDate(v.date)} ${v.total}`).join(", ")}`}>
        {ticks.map((v) => <g><line class="grid" x1={L} x2={W - R} y1={y(v)} y2={y(v)} /><text class="ax yax num" x={L - 8} y={y(v) + 3.5}>{v}</text></g>)}
        {tv && <g><line class="target" x1={L} x2={W - R} y1={y(tv)} y2={y(tv)} /><text class="tlab" x={W - R} y={y(tv) - 6}>Target {tv}</text></g>}
        <path class="line" d={e.map((v, i) => `${i ? "L" : "M"}${x(i)} ${y(v.total!)}`).join("")} />
        {e.map((v, i) => <circle class="pt" cx={x(i)} cy={y(v.total!)} r={i === e.length - 1 ? 4.5 : 3.5}><title>{`${fmtDate(v.date)}: ${v.total}${v.source ? `, ${v.source}` : ""}`}</title></circle>)}
        {e.map((v, i) => (e.length <= 6 || i === 0 || i === e.length - 1) && (
          <text class="ax num" x={x(i)} y={H - 6} text-anchor={e.length > 1 && i === 0 ? "start" : e.length > 1 && i === e.length - 1 ? "end" : "middle"}>{`${+v.date.slice(8, 10)} ${monthShort(+v.date.slice(5, 7) - 1)}`}</text>
        ))}
      </svg>
    </section>
  );
}

function Schools() {
  const rows = schoolDates(data, today);
  if (!rows.length) return null;
  return (
    <section class="schools-sec" aria-labelledby="schools-h">
      <SecH icon="landmark" title="Schools" id="schools-h" />
      <ul class="scards">
        {rows.map((s) => {
          const ph = schoolPhoto(s.id);
          return (
            <li><a class="scard" href={`#/${s.id}`}>
              <span class="sc-ph">{ph ? <img src={ph.src} alt="" loading="lazy" style={ph.pos ? { objectPosition: ph.pos } : undefined} /> : <I n="landmark" />}</span>
              <span class="sc-body">
                <b>{s.name}</b>
                <span class="sc-row num"><I n="calendar-days" />{s.next ? <>{s.next.title.match(/round \d/i)?.[0].replace(/^r/, "R") || "Next"} · {fmtDate(s.next.date)}</> : "No date yet"}</span>
                {s.trial && <span class="sc-row trial num"><I n="circle-dashed" />Trial · {fmtDate(s.trial.date)}</span>}
              </span>
            </a></li>
          );
        })}
      </ul>
    </section>
  );
}

/** Entry to the GMAT study module: one primary link and the topics by section, written or planned. */
function StudyEntry() {
  const st = data.study;
  if (!st?.topics.length) return null;
  const written = st.topics.filter((x) => x.state === "written");
  const nQ = st.topics.reduce((n, x) => n + x.questions, 0);
  return (
    <section class="panel study" aria-labelledby="study-h">
      <div class="study-top">
        <div>
          <SecH icon="book-open" title="GMAT study" id="study-h" />
          <p class="muted study-lead">Notes, quizzes with every option explained, worked problems, a timed mock in GMAT shape and an error log. {written.length} of {st.topics.length} topics written, {nQ} questions.</p>
        </div>
        <a class="btn primary study-go" href={st.href}>Study by topic<I n="arrow-right" /></a>
      </div>
      <div class="study-parts">
        {st.parts.map((p) => (
          <div class="study-part">
            <h3>{p.title}</h3>
            <ul>{st.topics.filter((x) => x.part === p.id).map((x) => <li class={x.state}><i aria-hidden="true" />{x.short}<span class="sr">{x.state === "written" ? ", written" : ", planned"}</span></li>)}</ul>
          </div>
        ))}
      </div>
    </section>
  );
}

export function TrackView({ t, focus, focusDate }: { t: Track; focus?: string; focusDate?: string }) {
  const o = useStore();
  const k = trackInfo(t);
  const next = nextStep(data.tasks, o, today, t);
  const ms = data.roadmap.filter((m) => m.track === t);
  useEffect(() => { document.title = `${trackName(t)} · mba-hq`; }, [t]);
  const u = upcoming(data.deadlines, today, t);
  const hasDates = u.plan.length + u.trial.length + u.reference.length > 0;
  const hasSide = t === "gmat" || hasDates;
  return (
    <main>
      <Banner overlap photoKey={t} crumbs={[{ label: trackName(t) }]} kicker={k?.tagline} kickerIcon={TRACK_ICON[t]} title={trackName(t)} lead={k?.status}
        action={next && (
          <a class="btn primary on-photo th-btn" href={`#/task/${encodeURIComponent(next.id)}`}>
            <span class="btn-lab">Next</span><span class="btn-txt">{next.title}</span><I n="arrow-right" />
          </a>
        )} />
      <div class="wrap track-body">
        <Stepper ms={ms} />
        <Facts t={t} />
        {t === "mba" && <Schools />}
        {t === "mba" && <div class="chart-row"><SchoolCompare /><GmatScale compact /></div>}
        {t === "gmat" && <StudyEntry />}
        {t === "gmat" && <GmatScale />}
        {t !== "profile" && <Calendar tracks={t === "mba" ? ["mba", "life"] : t === "gmat" ? ["gmat"] : [t]} id={`cal-${t}`} title={t === "gmat" ? "Study and exam calendar" : "Application calendar"} />}
        <div class="cols">
          <div class="col-main">
            <Todo tasks={data.tasks.filter((x) => x.track === t)} focus={focus} />
            {hasSide && <Library section={t} skip={t === "mba" ? ["schools"] : undefined} />}
          </div>
          <aside class={"col-side" + (hasSide ? "" : " lib-side")}>
            {t === "gmat" && <Scores />}
            <Dates t={t} focus={focusDate} />
            {!hasSide && <Library section={t} skip={t === "mba" ? ["schools"] : undefined} />}
          </aside>
        </div>
      </div>
    </main>
  );
}
