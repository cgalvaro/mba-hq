/** Small charts that show state: the GMAT scale with your target and the schools' figures, and a school comparison. */
import { fact, num, schoolDates } from "../core/plan.ts";
import type { CFigures } from "../types.ts";
import { SecH } from "./common.tsx";
import { data, today } from "./state.ts";

function schoolRows() {
  const schools = schoolDates(data, today);
  return schools.map((s) => ({ ...s, f: data.figures.find((f) => f.page === s.id) as CFigures | undefined }));
}

/** A dot plot on one GMAT Focus scale: each school's median or average, your latest score, and the target as a line. */
export function GmatScale({ compact }: { compact?: boolean }) {
  const target = data.gmat.target?.total ?? num(fact(data, "gmat", /target/i)?.value);
  const last = data.gmat.entries.filter((e) => e.total != null).at(-1)?.total;
  const rows = schoolRows().filter((s) => s.f?.gmat).sort((a, b) => b.f!.gmat! - a.f!.gmat!);
  if (!target && !rows.length) return null;
  const vals = [...rows.map((r) => r.f!.gmat!), ...(target ? [target] : []), ...(last != null ? [last] : [])];
  const lo = Math.floor((Math.min(...vals) - 25) / 25) * 25, hi = Math.ceil((Math.max(...vals) + 15) / 25) * 25;
  const pct = (v: number) => `${((v - lo) / (hi - lo)) * 100}%`;
  const ticks: number[] = [];
  for (let v = lo; v <= hi; v += 25) ticks.push(v);
  const list = [...(last != null ? [{ name: "You", v: last, you: true, mark: "" }] : []), ...rows.map((r) => ({ name: r.name, v: r.f!.gmat!, you: false, mark: r.f!.third_party ? "*" : "" }))];
  return (
    <section class={"chart-card" + (compact ? " compact" : "")} aria-labelledby="gscale-h">
      <SecH icon="target" title={target ? `Where ${target} sits` : "GMAT by school"} id="gscale-h" />
      <div class="dots" role="img" aria-label={`GMAT Focus. ${target ? `Target ${target}. ` : ""}${list.map((r) => `${r.name} ${r.v}`).join(", ")}.`}>
        <div class="dots-plot">
          {target && <span class="d-target" style={{ "--f": (target - lo) / (hi - lo) } as Record<string, number>}><b class="num">Target {target}</b></span>}
          {list.map((r) => (
            <div class={"d-row" + (r.you ? " you" : "")}>
              <span class="d-name">{r.name}</span>
              <span class="d-lane"><i style={{ left: pct(r.v) }} /><em class="num" style={{ left: pct(r.v) }}>{r.v}{r.mark}</em></span>
            </div>
          ))}
          <div class="d-row d-axis"><span class="d-name" /><span class="d-lane">{ticks.map((v) => <small class="num" style={{ left: pct(v) }}>{v}</small>)}</span></div>
        </div>
      </div>
      <p class="chart-note">GMAT Focus. Medians or averages from each school's latest class profile{rows.some((s) => s.f!.third_party) ? "; * third-party figure" : ""}. No MIT figure published.</p>
    </section>
  );
}

function Bars({ title, rows, fmt, max }: { title: string; rows: { name: string; v?: number; alt?: string; est?: boolean }[]; fmt: (v: number) => string; max: number }) {
  return (
    <div class="bars">
      <h3 class="bars-h">{title}</h3>
      <ul>
        {rows.map((r) => (
          <li>
            <span class="b-name">{r.name}</span>
            <span class="b-track">
              {r.v != null ? <i class={r.est ? "est" : ""} style={{ width: `${(r.v / max) * 100}%` }} /> : null}
              <b class="num">{r.v != null ? fmt(r.v) + (r.est ? "*" : "") : r.alt || "Not published"}</b>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Class size and first-year cost side by side, one scale each. */
export function SchoolCompare() {
  const rows = schoolRows().filter((s) => s.f);
  if (!rows.length) return null;
  const sizes = rows.map((s) => s.f!.class_size || 0);
  const costs = rows.map((s) => s.f!.cost || 0);
  return (
    <section class="chart-card compare" aria-labelledby="cmp-h">
      <SecH icon="chart-line" title="The schools side by side" id="cmp-h" />
      <div class="bars-grid">
        <Bars title="Class size" max={Math.max(...sizes)} fmt={(v) => v.toLocaleString("en-US")}
          rows={rows.map((s) => ({ name: s.name, v: s.f!.class_size, est: s.f!.third_party }))} />
        <Bars title="First year, all costs" max={Math.max(...costs)} fmt={(v) => `$${Math.round(v / 1000)}k`}
          rows={rows.map((s) => ({ name: s.name, v: s.f!.cost, alt: s.f!.tuition_only ? `Tuition only $${Math.round(s.f!.tuition_only / 1000)}k` : undefined }))} />
      </div>
      <p class="chart-note">2026-27 figures from the school pages, single student, nine months. * third-party figure.</p>
    </section>
  );
}
