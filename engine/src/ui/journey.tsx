/** The home graphic: one calm path from today to the MBA, the big milestones as stations, a marker for today. */
import { daysBetween, fmtDate, fmtWhen } from "../core/dates.ts";
import type { Station } from "../core/plan.ts";

interface P { x: number; y: number }

/** Point on the cubic segment between a and b with horizontal tangents (a soft S). */
const seg = (a: P, b: P, t: number): P => {
  const c1 = { x: a.x + (b.x - a.x) * 0.5, y: a.y }, c2 = { x: a.x + (b.x - a.x) * 0.5, y: b.y };
  const u = 1 - t;
  return {
    x: u * u * u * a.x + 3 * u * u * t * c1.x + 3 * u * t * t * c2.x + t * t * t * b.x,
    y: u * u * u * a.y + 3 * u * u * t * c1.y + 3 * u * t * t * c2.y + t * t * t * b.y,
  };
};
const d = (pts: P[]) => pts.map((p, i) => `${i ? "L" : "M"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join("");

function Graphic({ st, today, w, h, compact }: { st: Station[]; today: string; w: number; h: number; compact?: boolean }) {
  const padL = compact ? 22 : 34, padR = compact ? 30 : 46;
  const yLow = h * (compact ? 0.64 : 0.7), yHigh = h * (compact ? 0.3 : 0.27);
  const past = st.filter((s) => s.done).length;
  // The first point is where the path starts: today when nothing is behind you yet.
  const n = st.length;
  const pts: P[] = [];
  for (let i = 0; i <= n; i++) {
    const f = i / n;
    const ease = f * f * (3 - 2 * f) * 0.75 + f * 0.25;
    pts.push({ x: padL + (w - padL - padR) * f, y: yLow - (yLow - yHigh) * ease });
  }
  const STEPS = 28;
  const samples: P[] = [pts[0]];
  for (let i = 0; i < n; i++) for (let k = 1; k <= STEPS; k++) samples.push(seg(pts[i], pts[i + 1], k / STEPS));

  // Today sits between the last station behind you and the next one, by time.
  let todayAt: P = pts[0], cut = 0;
  if (past > 0) {
    const a = st[past - 1], b = st[past];
    const t = b ? Math.min(1, Math.max(0, daysBetween(a.date, today) / Math.max(1, daysBetween(a.date, b.date)))) : 0;
    const i = past; // station a is pts[past]
    todayAt = b ? seg(pts[i], pts[i + 1], t) : pts[i];
    cut = Math.round((i - 1) * STEPS + STEPS + t * STEPS);
  }
  const nextIdx = st.findIndex((s) => !s.done);
  const fs = compact ? 11.5 : 13, fd = compact ? 10.5 : 11.5;
  return (
    <svg class={"journey-svg" + (compact ? " compact" : "")} viewBox={`0 0 ${w} ${h}`} role="img"
      aria-label={`Your path: ${st.map((s) => `${s.label}, ${fmtWhen(s.when)}`).join("; ")}.`}>
      <path class="j-path" d={d(samples)} />
      {cut > 0 && <path class="j-path done" d={d(samples.slice(0, cut + 1))} />}
      {st.map((s, i) => {
        const p = pts[i + 1];
        const last = i === n - 1;
        const cls = s.done ? "done" : i === nextIdx ? "next" : "";
        // With many stations, every other label goes above the path so neighbours never touch. The last one stays below its flag.
        const up = n >= 6 && (n - 1 - i) % 2 === 1;
        return (
          <g class={`j-st ${cls}`}>
            {last && <g class="j-flag"><path d={`M${p.x} ${p.y - 8}V${p.y - (compact ? 34 : 44)}`} /><path class="cloth" d={`M${p.x} ${p.y - (compact ? 34 : 44)}h${compact ? 14 : 18}l-${compact ? 4 : 5} ${compact ? 5 : 6} ${compact ? 4 : 5} ${compact ? 5 : 6}h-${compact ? 14 : 18}z`} /></g>}
            <circle cx={p.x} cy={p.y} r={last ? (compact ? 7 : 8.5) : compact ? 5.5 : 6.5} />
            {s.done && <path class="tick" d={`M${p.x - 3} ${p.y}l2 2 4-4.5`} />}
            <text x={p.x} y={up ? p.y - (compact ? 28 : 34) : p.y + (compact ? 24 : 30)} class="j-name" style={{ fontSize: fs + "px" }}>{s.label}</text>
            <text x={p.x} y={up ? p.y - (compact ? 15 : 18) : p.y + (compact ? 38 : 47)} class="j-date num" style={{ fontSize: fd + "px" }}>{fmtWhen(s.when)}</text>
          </g>
        );
      })}
      <g class="j-today">
        <circle class="halo" cx={todayAt.x} cy={todayAt.y} r={compact ? 10 : 12} />
        <circle class="core" cx={todayAt.x} cy={todayAt.y} r={compact ? 4.5 : 5} />
        <text x={todayAt.x} y={todayAt.y - (compact ? 18 : 22)} class="j-tlabel" style={{ fontSize: fd + "px" }}>Today · {fmtDate(today, true)}</text>
      </g>
    </svg>
  );
}

export function Journey({ st, today }: { st: Station[]; today: string }) {
  if (st.length < 2) return null;
  return (
    <div class="journey">
      <Graphic st={st} today={today} w={560} h={300} />
      <Graphic st={st} today={today} w={350} h={168} compact />
    </div>
  );
}
