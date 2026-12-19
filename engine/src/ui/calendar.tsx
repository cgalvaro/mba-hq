/** The application calendar: one row per programme or school, bars for windows, diamonds for dates, a line for today. */
import { useState } from "preact/hooks";
import { at, range, rows, type Mark, type Zoom } from "../core/calendar.ts";
import { fmtDate } from "../core/dates.ts";
import type { RoadTrack } from "../types.ts";
import { I, SecH, TRACK_ICON, trackName } from "./common.tsx";
import { data, today } from "./state.ts";

const SCOPE = { plan: "Your path", trial: "Optional trial", reference: "For reference" } as const;
const laneName = (t: RoadTrack) => (t === "life" ? "Life" : trackName(t));

function describe(m: Mark) {
  const when = m.kind === "bar" ? `${fmtDate(m.start)} to ${fmtDate(m.end)}` : fmtDate(m.start);
  return `${when} · ${m.certainty === "confirmed" ? "confirmed" : "estimated"} · ${SCOPE[m.scope].toLowerCase()}`;
}

export function Calendar({ tracks, zoom: zoom0 = "year", title = "Application calendar", id = "cal" }: { tracks?: RoadTrack[]; zoom?: Zoom; title?: string; id?: string }) {
  const [zoom, setZoom] = useState<Zoom>(zoom0);
  const [active, setActive] = useState<Mark | null>(null);
  const r = range(zoom, today);
  const list = rows(data, r, today, tracks);
  const t = at(r, today);
  let lastTrack: RoadTrack | null = null;
  const multi = new Set(list.map((x) => x.track)).size > 1;
  return (
    <section class="cal" aria-labelledby={`${id}-h`}>
      <SecH icon="calendar-days" title={title} id={`${id}-h`}>
        <div class="seg" role="group" aria-label="Time span">
          <button type="button" class={zoom === "year" ? "on" : ""} aria-pressed={zoom === "year"} onClick={() => setZoom("year")}>Next 12 months</button>
          <button type="button" class={zoom === "all" ? "on" : ""} aria-pressed={zoom === "all"} onClick={() => setZoom("all")}>To 2030</button>
        </div>
      </SecH>
      <div class="cal-box">
        <p class="cal-read" aria-live="polite">
          {active ? <><b>{active.label}</b><span class="num">{describe(active)}</span></> : <span class="faint">Hover or tap a mark to read it.</span>}
        </p>
        <div class="cal-scroll">
          <div class="cal-grid" style={{ "--cols": r.cols.length } as Record<string, number>}>
            <div class="cal-row cal-axis">
              <div class="cal-lab" />
              <div class="cal-lane">
                {r.cols.map((c) => <span class={"cal-col" + (c.year ? " y" : "")}><b class="num">{c.year || ""}</b><span>{c.label}</span></span>)}
              </div>
            </div>
            {list.length === 0 && <p class="empty cal-empty">Nothing in this span.</p>}
            {list.map((row) => {
              const head = row.track !== lastTrack;
              lastTrack = row.track;
              return (
                <>
                  {head && multi ? (
                    <div class="cal-row cal-trk"><div class="cal-lab"><I n={TRACK_ICON[row.track]} />{laneName(row.track)}</div><div class="cal-lane"><i class="cal-today" style={{ left: `${t * 100}%` }} aria-hidden="true" /></div></div>
                  ) : null}
                  <div class={`cal-row t-${row.track}`}>
                    <div class="cal-lab" title={row.group}>{row.group}</div>
                    <div class="cal-lane">
                      <i class="cal-today" style={{ left: `${t * 100}%` }} aria-hidden="true" />
                      {row.marks.map((m) => {
                        const x = at(r, m.start) * 100;
                        const w = Math.max(0.6, (at(r, m.end) - at(r, m.start)) * 100);
                        const cls = `cal-m ${m.kind} s-${m.scope} c-${m.certainty} w-${m.what}` + (active?.id === m.id ? " on" : "");
                        const show = () => setActive(m);
                        return (
                          <button type="button" class={cls} style={m.kind === "bar" ? { left: `${x}%`, width: `${w}%` } : { left: `${x}%` }}
                            aria-label={`${row.group}: ${m.label}, ${describe(m)}`} onMouseEnter={show} onFocus={show} onClick={show}>
                            {m.kind === "bar" && zoom === "year" && w > 14 && <span class="cal-bl">{m.label}</span>}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </>
              );
            })}
            <div class="cal-row cal-foot"><div class="cal-lab" /><div class="cal-lane"><span class="cal-tlab" style={{ left: `${t * 100}%` }}>Today</span></div></div>
          </div>
        </div>
        <ul class="cal-key" aria-label="Key">
          <li><i class="k bar" />Window</li>
          <li><i class="k pt" />Date</li>
          <li><i class="k pt est" />Estimated</li>
          <li><i class="k pt trial" />Optional trial</li>
          <li><i class="k pt ref" />For reference</li>
        </ul>
      </div>
    </section>
  );
}
