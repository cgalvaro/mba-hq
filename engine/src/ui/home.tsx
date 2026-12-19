import { countdown, daysBetween, fmtDate, fmtLong } from "../core/dates.ts";
import { fact, nextStep, num, schoolDates, stations, upcoming, waiting, weekTasks } from "../core/plan.ts";
import { effective } from "../core/tasks.ts";
import type { Track } from "../types.ts";
import { I, Icon, photo, SecH, TRACK_ICON, TRACKS, trackInfo, trackName } from "./common.tsx";
import { Journey } from "./journey.tsx";
import { data, today, useStore } from "./state.ts";
import { TaskLine } from "./tasks.tsx";

const yearOf = (iso: string) => iso.slice(0, 4);

function GmatPreview() {
  const e = data.gmat.entries.filter((x) => x.total != null);
  const last = e.at(-1)?.total;
  const target = data.gmat.target?.total ?? num(fact(data, "gmat", /target/i)?.value);
  const pct = (v: number) => `${Math.max(0, Math.min(100, ((v - 205) / 600) * 100))}%`;
  return (
    <div class="mini">
      <span class="mini-lab">{last != null ? "Latest score" : "Score"}</span>
      {last != null ? <b class="mini-big num">{last}</b> : <b class="mini-big quiet">No mock yet</b>}
      <div class="gauge" aria-hidden="true">
        <span class="g-track" />
        {last != null && <span class="g-fill" style={{ width: pct(last) }} />}
        {target != null && <span class="g-target" style={{ left: pct(target) }} />}
      </div>
      <div class="mini-row num"><span>205</span>{target != null && <span class="mini-target">Target {fact(data, "gmat", /target/i)?.value || target}</span>}<span>805</span></div>
    </div>
  );
}

function ScholarshipPreview() {
  const next = upcoming(data.deadlines, today, "scholarships").plan[0];
  const years = [0, 1, 2, 3].map((i) => String(+yearOf(today) + 1 + i));
  return (
    <div class="mini">
      <span class="mini-lab">Next real call</span>
      {next ? <b class="mini-big num">{yearOf(next.date)}</b> : <b class="mini-big quiet">None set</b>}
      {next && <span class="mini-sub">{next.title}</span>}
      <div class="years" aria-hidden="true">
        {years.map((y) => <span class={next && yearOf(next.date) === y ? "on" : ""}><i />{y}</span>)}
      </div>
    </div>
  );
}

function MbaPreview() {
  const rows = schoolDates(data, today);
  if (!rows.length) return <div class="mini"><span class="mini-lab">Schools</span><b class="mini-big quiet">No schools yet</b></div>;
  const dense = rows.length > 3;
  const shown = rows.length > 5 ? rows.slice(0, 4) : rows;
  return (
    <div class="mini">
      {!dense && <span class="mini-lab">Next real date</span>}
      <ul class={"schools" + (dense ? " dense" : "")}>
        {shown.map((s) => <li><span>{s.name}</span><span class="num faint">{s.next ? fmtDate(s.next.date) : "No date yet"}</span></li>)}
        {rows.length > shown.length && <li class="more-row"><span>{rows.length - shown.length} more schools</span></li>}
      </ul>
    </div>
  );
}

function ProfilePreview() {
  const o = useStore();
  const f = trackInfo("profile")?.facts || [];
  const named = [f.find((x) => /strength/i.test(x.label)), f.find((x) => /gap/i.test(x.label))].filter((x) => x && num(x.value) != null) as typeof f;
  const grades = f.filter((x) => num(x.value) != null && !/question|gap|strength/i.test(x.label)).slice(0, 3);
  const list = named.length === 2 ? named : grades.length >= 2 ? grades : [
    { label: "To do", value: String(data.tasks.filter((t) => t.track === "profile" && effective(t, o) !== "done").length) },
    { label: "Your answers", value: String(data.tasks.filter((t) => t.track === "profile" && effective(t, o) === "waiting-alvaro").length) },
  ];
  return (
    <div class="mini">
      <span class="mini-lab">{named.length === 2 ? "Where you stand" : grades.length >= 2 ? "Your grades" : "Open work"}</span>
      <div class={"figs n" + list.length}>
        {list.map((x) => <div><b class="num">{x.value}</b><span>{x.label}</span>{x.note && <small>{x.note}</small>}</div>)}
      </div>
    </div>
  );
}

const PREVIEW: Record<Track, () => preact.JSX.Element> = { gmat: GmatPreview, scholarships: ScholarshipPreview, mba: MbaPreview, profile: ProfilePreview };

function TrackCard({ t }: { t: Track }) {
  const o = useStore();
  const k = trackInfo(t);
  const Prev = PREVIEW[t];
  const ph = photo(t);
  const openN = data.tasks.filter((x) => x.track === t && effective(x, o) !== "done").length;
  return (
    <a class="tcard" href={`#/${t}`}>
      <div class="tc-photo">
        {ph && <img src={ph.src} alt="" style={ph.pos ? { objectPosition: ph.pos } : undefined} />}
        <span class="tc-badge"><I n={TRACK_ICON[t]} /></span>
      </div>
      <div class="tc-prev"><Prev /></div>
      <div class="tc-body">
        <h3>{trackName(t)}</h3>
        <p>{k?.status || k?.tagline || "Open it to see where this track stands."}</p>
      </div>
      <div class="tc-foot"><span class="num"><I n="list-checks" />{openN ? `${openN} to do` : "Nothing to do"}</span><I n="arrow-right" /></div>
    </a>
  );
}

export function Home() {
  const o = useStore();
  const next = nextStep(data.tasks, o, today);
  const week = weekTasks(data.tasks, o, today);
  const asks = waiting(data.tasks, o, week);
  const st = stations(data.roadmap, today);
  const dd = next?.due ? daysBetween(today, next.due) : undefined;
  return (
    <main>
      <section class="hero">
        <div class="wrap hero-grid">
          <div class="hero-text">
            <p class="pill num">{fmtLong(today)}<span class="sep" />{today.slice(0, 4)}</p>
            {next ? (
              <>
                <p class="kicker"><I n="target" />Your next step</p>
                <h1>{next.title}</h1>
                <p class="lead">
                  {next.due && <>{dd === 0 ? "Today" : dd! < 0 ? `${fmtLong(next.due)}, overdue` : `${fmtLong(next.due)}, ${countdown(dd!).toLowerCase()}`}. </>}
                  {next.why}
                </p>
                <div class="acts">
                  <a class="btn primary" href={`#/task/${encodeURIComponent(next.id)}`}>Open next step{Icon.fwd}</a>
                  <a class="link" href="#/plan">See the whole plan</a>
                </div>
              </>
            ) : (
              <>
                <p class="kicker">You are up to date</p>
                <h1>Nothing urgent</h1>
                <p class="lead">Every task for now is done. Look ahead at the plan.</p>
                <div class="acts"><a class="btn primary" href="#/plan">See the whole plan{Icon.fwd}</a></div>
              </>
            )}
          </div>
          <Journey st={st} today={today} />
        </div>
      </section>

      <div class="wrap home-body">
        <section aria-labelledby="tracks-h">
          <SecH icon="compass" title="Your four tracks" id="tracks-h" />
          <div class="cards">{TRACKS.map((t) => <TrackCard t={t} />)}</div>
        </section>

        <div class="split">
          <section class="panel">
            <SecH icon="calendar-check" title="This week" />
            {week.length ? <ul class="tlines">{week.map((t) => <TaskLine t={t} />)}</ul>
              : <p class="empty">Nothing due this week. Pick something from a track.</p>}
          </section>
          <section class="panel">
            <SecH icon="message-circle-question" title="Needs your answer">
              {asks.length > 3 && <a class="more" href="#/plan/decisions">All {asks.length}{Icon.right}</a>}
            </SecH>
            {asks.length ? <ul class="tlines">{asks.slice(0, 3).map((t) => <TaskLine t={t} ask />)}</ul>
              : <p class="empty">No open questions. You are not blocking anything.</p>}
          </section>
        </div>
      </div>
    </main>
  );
}
