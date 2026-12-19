import { useEffect, useState } from "preact/hooks";
import { go, Html, Icon, Seg } from "../ui/common.tsx";
import { exerciseMark, markExercise, useStore } from "../ui/state.ts";
import type { CExercise, CTopic } from "../types.ts";

const S = {
  ex: { of: (a: number, b: number) => `Exercise ${a} of ${b}`, exam: "Exam level", basic: "Basic", gotIt: "I got it", needed: "I needed the solution", hint: "Hint", modelAnswer: "Model answer",
    nextStep: "Next step", allSteps: "Show the whole solution", result: "Result", alts: "Fast method and checks", level: "Level", list: "List",
    doneOf: (a: number, b: number) => `${a} of ${b} done`, none: "No exercises match this filter." },
  srcType: { gen: "Original" } as Record<string, string>, source: "Source", showAnswer: "Show answer", prev: "Previous", next: "Next",
  level: { all: "All" },
};

function One({ x, tp, idx, total }: { x: CExercise; tp: CTopic; idx: number; total: number }) {
  const t = S;
  const [hints, setHints] = useState(0);
  const [steps, setSteps] = useState(0);
  const [open, setOpen] = useState<Record<number, boolean>>({});
  useEffect(() => { setHints(0); setSteps(0); setOpen({}); }, [x.id]);
  const nSteps = x.steps?.length || 0;
  const solved = steps >= nSteps;
  const mark = exerciseMark(x.id);
  return (
    <article class="ex">
      <header>
        <p class="small faint" style={{ margin: "0 0 6px" }}>{t.ex.of(idx + 1, total)}</p>
        <h2>{x.title}</h2>
        <div class="exmeta">
          <span class={"tag lv-" + x.level}>{x.level === "exam" ? t.ex.exam : t.ex.basic}</span>
          {mark && <span class={"tag " + (mark.ok ? "ok" : "ko")}>{mark.ok ? t.ex.gotIt : t.ex.needed}</span>}
        </div>
      </header>
      <Html class="prose stmt statement" html={x.statement} />
      {x.hints && x.hints.length > 0 && hints > 0 && (
        <div class="hints">
          {x.hints.slice(0, hints).map((h, i) => <p class="hint"><b>{t.ex.hint} {i + 1}.</b> <Html tag="span" html={h} /></p>)}
        </div>
      )}
      {x.questions?.map((q, i) => (
        <div class="xq">
          <Html tag="p" class="xqq" html={`${i + 1}. ${q.q}`} />
          {open[i]
            ? <aside class="nbox answer"><b class="blab">{Icon.check}{t.ex.modelAnswer}</b><Html class="prose" html={q.a} /></aside>
            : <button class="mini" onClick={() => setOpen({ ...open, [i]: true })}>{t.showAnswer}</button>}
        </div>
      ))}
      {nSteps > 0 && steps > 0 && (
        <div class="solution">
          <ol class="steplist">{x.steps!.slice(0, steps).map((s) => <li><Html class="prose" html={s} /></li>)}</ol>
        </div>
      )}
      {(nSteps > 0 && !solved) || (x.hints && hints < x.hints.length) ? (
        <div class="solbar">
          {x.hints && hints < x.hints.length && !solved && <button class="btn" onClick={() => setHints(hints + 1)}>{Icon.bulb}{t.ex.hint}{x.hints.length > 1 ? ` ${hints + 1}/${x.hints.length}` : ""}</button>}
          {nSteps > 0 && !solved && <button class="btn" onClick={() => setSteps(steps + 1)}>{t.ex.nextStep}</button>}
          {nSteps > 0 && !solved && <button class="btn primary" onClick={() => setSteps(nSteps)}>{t.ex.allSteps}</button>}
          {nSteps > 0 && steps > 0 && !solved && <span class="prog">{steps}/{nSteps}</span>}
        </div>
      ) : null}
      {solved && x.result && <aside class="nbox key"><b class="blab">{Icon.target}{t.ex.result}</b><Html class="prose" html={x.result} /></aside>}
      {solved && x.alts && <aside class="nbox pitfall"><b class="blab">{Icon.alert}{t.ex.alts}</b><Html class="prose" html={x.alts} /></aside>}
      <footer>
        <span class="selfmark">
          <button class={"btn" + (mark?.ok ? " on-ok" : "")} onClick={() => markExercise(x.id, true)}>{Icon.check}{t.ex.gotIt}</button>
          <button class={"btn" + (mark && !mark.ok ? " on-ko" : "")} onClick={() => markExercise(x.id, false)}>{t.ex.needed}</button>
        </span>
      </footer>
    </article>
  );
}

export function Exercises({ tp, target }: { tp: CTopic; target?: string }) {
  useStore();
  const t = S;
  const [level, setLevel] = useState<"all" | "basic" | "exam">("all");
  const list = tp.exercises.filter((x) => level === "all" || x.level === level);
  const idx = Math.max(0, list.findIndex((x) => x.id === target));
  const x = list[idx];
  const to = (i: number) => go(`/t/${tp.id}/exercises/${encodeURIComponent(list[i].id)}`);
  useEffect(() => { scrollTo(0, 0); }, [x?.id]);
  const cnt = (f: (e: CExercise) => boolean) => tp.exercises.filter(f).length;
  const done = tp.exercises.filter((e) => exerciseMark(e.id)?.ok).length;
  return (
    <div class="exwrap">
      <div class="exf">
        <div class="exr"><b>{t.ex.level}</b>
          <Seg label={t.ex.level} value={level} options={[["all", <>{t.level.all} <small>{tp.exercises.length}</small></>], ["basic", <>{t.ex.basic} <small>{cnt((e) => e.level === "basic")}</small></>], ["exam", <>{t.ex.exam} <small>{cnt((e) => e.level === "exam")}</small></>]]} onChange={setLevel} />
        </div>
        <div class="exfoot">
          {x ? (
            <select value={x.id} onChange={(e) => go(`/t/${tp.id}/exercises/${encodeURIComponent((e.target as HTMLSelectElement).value)}`)} aria-label={t.ex.list}>
              {list.map((e, i) => <option value={e.id}>{exerciseMark(e.id)?.ok ? "✓ " : ""}{i + 1}. {e.title}</option>)}
            </select>
          ) : <span />}
          <span class="count">{t.ex.doneOf(done, tp.exercises.length)}</span>
        </div>
      </div>
      {x ? (
        <>
          <One x={x} tp={tp} idx={idx} total={list.length} />
          <nav class="exnav">
            <button class="btn ghost" disabled={idx === 0} onClick={() => to(idx - 1)}>{Icon.back}{t.prev}</button>
            <button class="btn" disabled={idx >= list.length - 1} onClick={() => to(idx + 1)}>{t.next}{Icon.fwd}</button>
          </nav>
        </>
      ) : <p class="exempty">{t.ex.none}</p>}
    </div>
  );
}
