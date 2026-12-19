import { useEffect } from "preact/hooks";
import { fmtWhen, monthShort, whenIso, yearFraction } from "../core/dates.ts";
import { waiting } from "../core/plan.ts";
import type { CMilestone, RoadTrack } from "../types.ts";
import { Calendar } from "./calendar.tsx";
import { Banner, I, SecH, TRACK_ICON, TRACKS, trackName } from "./common.tsx";
import { Library } from "./library.tsx";
import { data, today, useStore } from "./state.ts";
import { TaskItem } from "./tasks.tsx";

const LANES: RoadTrack[] = [...TRACKS, "life"];
const laneName = (l: RoadTrack) => (l === "life" ? "Life" : trackName(l));

/** Month label of a milestone inside its year column: "Mar", "20 Dec", or nothing for a bare year. */
const short = (m: CMilestone) => (/^\d{4}$/.test(m.when) ? "" : m.when.length === 7 ? monthShort(+m.when.slice(5, 7) - 1) : `${+m.when.slice(8, 10)} ${monthShort(+m.when.slice(5, 7) - 1)}`);

function Chip({ m }: { m: CMilestone }) {
  return (
    <li class={`ms s-${m.status}` + (m.optional ? " opt" : "")} title={`${m.title}, ${fmtWhen(m.when)}${m.optional ? ", optional" : ""}${m.note ? `. ${m.note}` : ""}`}>
      <i aria-hidden="true" />
      <span class="ms-t">{m.title}</span>
      {short(m) && <span class="ms-w num">{short(m)}</span>}
    </li>
  );
}

function Roadmap() {
  const ms = data.roadmap;
  if (!ms.length) return <p class="empty">No milestones yet. Ask Claude to draft the roadmap.</p>;
  const y0 = Math.min(+today.slice(0, 4), ...ms.map((m) => +m.when.slice(0, 4)));
  const y1 = Math.max(...ms.map((m) => +m.when.slice(0, 4)));
  const years = Array.from({ length: y1 - y0 + 1 }, (_, i) => y0 + i);
  const lanes = LANES.filter((l) => ms.some((m) => m.track === l));
  const at = (l: RoadTrack, y: number) => ms.filter((m) => m.track === l && +m.when.slice(0, 4) === y).sort((a, b) => whenIso(a.when).localeCompare(whenIso(b.when)));
  const ty = +today.slice(0, 4);
  const pos = (years.indexOf(ty) + yearFraction(today)) / years.length;
  return (
    <>
      <div class="lanes" style={{ "--years": years.length, "--today": pos } as Record<string, number>}>
        <div class="ln-head"><span />{years.map((y) => <span class={"num" + (y === ty ? " cur" : "")}>{y}{y === ty && <b class="today-tag">Today</b>}</span>)}</div>
        {lanes.map((l) => (
          <div class="ln-row">
            <span class="ln-name"><I n={TRACK_ICON[l]} />{laneName(l)}</span>
            {years.map((y) => <ul class="ln-cell">{at(l, y).map((m) => <Chip m={m} />)}</ul>)}
          </div>
        ))}
        <div class="ln-today" aria-hidden="true" />
      </div>
      <div class="years-stack">
        {years.map((y) => {
          const rows = lanes.map((l) => [l, at(l, y)] as const).filter(([, list]) => list.length);
          if (!rows.length) return null;
          return (
            <section class={"ys" + (y === ty ? " cur" : "")}>
              <h3 class="num">{y}{y === ty && <span>Today</span>}</h3>
              {rows.map(([l, list]) => (
                <div class="ys-lane"><span class="ln-name"><I n={TRACK_ICON[l]} />{laneName(l)}</span><ul>{list.map((m) => <Chip m={m} />)}</ul></div>
              ))}
            </section>
          );
        })}
      </div>
    </>
  );
}

export function PlanView({ anchor }: { anchor?: string }) {
  const o = useStore();
  const asks = waiting(data.tasks, o);
  useEffect(() => { document.title = "Plan · mba-hq"; }, []);
  useEffect(() => { if (anchor) document.getElementById(anchor)?.scrollIntoView({ block: "start" }); }, [anchor]);
  return (
    <main>
      <Banner photoKey="plan" crumbs={[{ label: "Plan" }]} kicker="From today to the MBA" kickerIcon="map" title="The plan" lead="Every track, year by year, until the MBA starts."
        action={asks.length > 0 && <a class="btn primary on-photo th-btn" href="#/plan/decisions"><span class="btn-txt">Answer open questions</span><I n="arrow-right" /></a>} />
      <div class="wrap plan-body">
        <Calendar zoom="all" id="plan-cal" />
        <section aria-labelledby="road-h" class="roadmap"><SecH icon="flag" title="Milestones" id="road-h" /><Roadmap /></section>
        <section id="decisions" class="decisions" aria-labelledby="dec-h">
          <SecH icon="message-circle-question" title="Needs your answer" id="dec-h" />
          {asks.length ? <ul class="titems">{asks.map((t) => <TaskItem t={t} />)}</ul> : <p class="empty">No open questions right now.</p>}
        </section>
        <Library section="strategy" title="Strategy" />
      </div>
    </main>
  );
}
