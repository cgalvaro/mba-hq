/**
 * One question in any GMAT format, used by the quiz, the mock and the error log: multiple choice, Data
 * Sufficiency (statements as a block, the five fixed choices), two-part (one choice per column), statement grid
 * (yes/no or true/false per row) and drop-down blanks; with its shared stimulus (passage, sortable table, chart or
 * tabs) beside it.
 */
import type { ComponentChildren } from "preact";
import { useEffect, useState } from "preact/hooks";
import { answerKey, LET, setPart, type Ans } from "../core/answer.ts";
import { Html, Icon } from "../ui/common.tsx";
import { data } from "../ui/state.ts";
import type { CQuestion, CStimTab, CStimulus } from "../types.ts";

/* ---------- stimulus ---------- */
function SortTable({ t }: { t: NonNullable<CStimTab["table"]> }) {
  const [sort, setSort] = useState<{ c: number; dir: 1 | -1 } | null>(null);
  const rows = t.rows.slice();
  if (sort) {
    rows.sort((a, b) => {
      const x = a[sort.c], y = b[sort.c];
      const r = x.v != null && y.v != null ? x.v - y.v : x.h.replace(/<[^>]+>/g, "").localeCompare(y.h.replace(/<[^>]+>/g, ""), "en", { numeric: true });
      return r * sort.dir;
    });
  }
  return (
    <div class="stable">
      {t.sortable && <p class="stable-hint">{Icon.sort}Sort by any column</p>}
      <div class="tablewrap">
        <table>
          <thead><tr>{t.cols.map((c, i) => (
            <th aria-sort={sort?.c === i ? (sort.dir === 1 ? "ascending" : "descending") : undefined}>
              {t.sortable ? (
                <button type="button" class={"sortbtn" + (sort?.c === i ? " on" : "")} onClick={() => setSort(sort?.c === i ? { c: i, dir: sort.dir === 1 ? -1 : 1 } : { c: i, dir: 1 })}>
                  <Html tag="span" html={c} /><i aria-hidden="true">{sort?.c === i ? (sort.dir === 1 ? "▲" : "▼") : "↕"}</i>
                </button>
              ) : <Html tag="span" html={c} />}
            </th>
          ))}</tr></thead>
          <tbody>{rows.map((r) => <tr>{r.map((cell) => <td class={cell.v != null ? "n" : ""}><Html tag="span" html={cell.h} /></td>)}</tr>)}</tbody>
        </table>
      </div>
      {t.note && <Html tag="p" class="vnote" html={t.note} />}
    </div>
  );
}

export function Stimulus({ s }: { s: CStimulus }) {
  const [tab, setTab] = useState(0);
  useEffect(() => setTab(0), [s.id]);
  const cur = s.tabs[Math.min(tab, s.tabs.length - 1)];
  const multi = s.tabs.length > 1;
  const kind = { passage: "Passage", table: "Table", chart: "Graph", tabs: "Sources" }[s.kind];
  return (
    <section class={"stim k-" + s.kind} aria-label={kind}>
      <header class="stimhead">
        <span class="stimkind">{kind}</span>
        {s.title && <Html tag="span" class="stimtitle" html={s.title} />}
      </header>
      {multi && (
        <div class="stimtabs" role="tablist">
          {s.tabs.map((t, i) => <button type="button" role="tab" aria-selected={i === tab} class={i === tab ? "on" : ""} onClick={() => setTab(i)}>{t.label}</button>)}
        </div>
      )}
      <div class="stimbody" role={multi ? "tabpanel" : undefined}>
        {cur.html && <Html class="prose" html={cur.html} />}
        {cur.table && <SortTable t={cur.table} />}
      </div>
    </section>
  );
}

/** Puts the stimulus beside the question (above it on a phone). */
export function WithStimulus({ q, children }: { q: CQuestion; children: ComponentChildren }) {
  const s = q.stim ? data.stimuli[q.stim] : undefined;
  if (!s) return <>{children}</>;
  return <div class="qsplit"><Stimulus s={s} /><div class="qside">{children}</div></div>;
}

/* ---------- the stem ---------- */
function Stem({ q, ans, onAns, reveal, locked }: { q: CQuestion; ans?: Ans; onAns: (a: Ans) => void; reveal: boolean; locked: boolean }) {
  if (q.fmt === "dropdown") {
    const parts = q.q.split(/\[\[(\d+)\]\]/);
    const k = answerKey(q);
    return (
      <p class="qtext dd">
        {parts.map((p, i) => {
          if (i % 2 === 0) return <Html tag="span" html={p} />;
          const b = +p - 1;
          const blank = q.blanks?.[b];
          if (!blank) return null;
          const v = ans?.[b] ?? -1;
          const cls = reveal ? (v === k[b] ? " right" : " wrong") : v >= 0 ? " picked" : "";
          return (
            <select class={"blank" + cls} aria-label={`Blank ${b + 1}`} value={String(v)} disabled={locked}
              onChange={(e) => onAns(setPart(q, ans, b, +(e.target as HTMLSelectElement).value))}>
              <option value="-1" disabled>Select…</option>
              {blank.o.map((o, j) => <option value={String(j)}>{o.h.replace(/<[^>]+>/g, "")}</option>)}
            </select>
          );
        })}
      </p>
    );
  }
  return (
    <>
      <Html tag="div" class="qtext" html={q.q} />
      {q.fmt === "ds" && q.ds && (
        <ol class="dsst" aria-label="Statements">
          {q.ds.map((s, i) => <li><span class="dsn">({i + 1})</span><Html tag="span" html={s} /></li>)}
        </ol>
      )}
    </>
  );
}

/* ---------- answer areas ---------- */
function Choices({ q, ans, onAns, reveal, locked }: { q: CQuestion; ans?: Ans; onAns: (a: Ans) => void; reveal: boolean; locked: boolean }) {
  const chosen = ans?.[0];
  return (
    <ol class={"opts" + (q.fmt === "ds" ? " ds" : "")}>
      {q.o.map((o, i) => {
        const cls = reveal ? (i === q.a ? "right" : i === chosen ? "wrong" : "dim") : i === chosen ? "picked" : "";
        return (
          <li>
            <button type="button" class={"opt " + cls} disabled={locked} aria-pressed={!reveal ? i === chosen : undefined} onClick={() => onAns([i])}>
              <span class="l">{reveal && i === q.a ? Icon.check : reveal && i === chosen ? Icon.x : LET[i]}</span>
              <span class="otext">
                <Html tag="span" html={o.h} />
                {reveal && o.why && (i === q.a || i === chosen || q.o.length <= 5) && <span class="owr"><i>{i === q.a ? "Why:" : "Why not:"}</i><Html tag="span" html={o.why} /></span>}
              </span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}

function TwoPart({ q, ans, onAns, reveal, locked }: { q: CQuestion; ans?: Ans; onAns: (a: Ans) => void; reveal: boolean; locked: boolean }) {
  const k = answerKey(q);
  return (
    <div class="tpa">
      <div class="tablewrap">
        <table>
          <thead><tr>{(q.cols || ["", ""]).map((c) => <th class="tpc"><Html tag="span" html={c} /></th>)}<th>Options</th></tr></thead>
          <tbody>
            {q.o.map((o, i) => (
              <tr class={reveal && k.includes(i) ? "right" : ""}>
                {[0, 1].map((c) => {
                  const on = ans?.[c] === i;
                  const cls = reveal ? (k[c] === i ? " right" : on ? " wrong" : "") : on ? " picked" : "";
                  return (
                    <td class="tpc">
                      <button type="button" role="radio" aria-checked={on} class={"radio" + cls} disabled={locked} aria-label={`${(q.cols?.[c] || `Column ${c + 1}`).replace(/<[^>]+>/g, "")}: ${o.h.replace(/<[^>]+>/g, "")}`}
                        onClick={() => onAns(setPart(q, ans, c, i))}><i /></button>
                    </td>
                  );
                })}
                <td><Html tag="span" html={o.h} />{reveal && o.why && (k.includes(i) || ans?.includes(i)) && <span class="owr"><Html tag="span" html={o.why} /></span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Grid({ q, ans, onAns, reveal, locked }: { q: CQuestion; ans?: Ans; onAns: (a: Ans) => void; reveal: boolean; locked: boolean }) {
  const k = answerKey(q);
  return (
    <div class="tpa grid">
      <div class="tablewrap">
        <table>
          <thead><tr>{(q.labels || ["Yes", "No"]).map((l) => <th class="tpc"><Html tag="span" html={l} /></th>)}<th>Statement</th></tr></thead>
          <tbody>
            {(q.rows || []).map((r, i) => (
              <tr class={reveal ? (ans?.[i] === k[i] ? "right" : "wrong") : ""}>
                {[0, 1].map((c) => {
                  const on = ans?.[i] === c;
                  const cls = reveal ? (k[i] === c ? " right" : on ? " wrong" : "") : on ? " picked" : "";
                  return (
                    <td class="tpc">
                      <button type="button" role="radio" aria-checked={on} class={"radio" + cls} disabled={locked} aria-label={`${(q.labels?.[c] || "").replace(/<[^>]+>/g, "")}: statement ${i + 1}`}
                        onClick={() => onAns(setPart(q, ans, i, c))}><i /></button>
                    </td>
                  );
                })}
                <td><Html tag="span" html={r.h} />{reveal && r.why && <span class="owr"><Html tag="span" html={r.why} /></span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function BlankWhys({ q, ans }: { q: CQuestion; ans?: Ans }) {
  const k = answerKey(q);
  return (
    <ul class="bwhy">
      {(q.blanks || []).map((b, i) => {
        const c = ans?.[i] ?? -1;
        const right = b.o[k[i]];
        return (
          <li class={c === k[i] ? "ok" : "ko"}>
            <b>Blank {i + 1}:</b> <Html tag="span" html={right?.h} />
            {right?.why && <span class="owr"><Html tag="span" html={right.why} /></span>}
            {c >= 0 && c !== k[i] && b.o[c]?.why && <span class="owr"><i>Why not your choice:</i><Html tag="span" html={b.o[c].why} /></span>}
          </li>
        );
      })}
    </ul>
  );
}

export const FMT_LABEL: Record<string, string> = { ds: "Data Sufficiency", "two-part": "Two-Part Analysis", grid: "Yes / No", dropdown: "Drop-down" };

/** Stem plus the answer area for the question's format. `reveal` shows right and wrong with the explanations. */
export function QuestionBody({ q, ans, onAns, reveal, locked = false }: { q: CQuestion; ans?: Ans; onAns: (a: Ans) => void; reveal: boolean; locked?: boolean }) {
  const lock = locked || reveal;
  return (
    <>
      <Stem q={q} ans={ans} onAns={onAns} reveal={reveal} locked={lock} />
      {q.fmt === "two-part" ? <TwoPart q={q} ans={ans} onAns={onAns} reveal={reveal} locked={lock} />
        : q.fmt === "grid" ? <Grid q={q} ans={ans} onAns={onAns} reveal={reveal} locked={lock} />
        : q.fmt === "dropdown" ? (reveal ? <BlankWhys q={q} ans={ans} /> : null)
        : <Choices q={q} ans={ans} onAns={onAns} reveal={reveal} locked={lock} />}
    </>
  );
}

/** One-line view of an answer for review lists. */
export function AnswerText({ q, ans }: { q: CQuestion; ans?: Ans }) {
  if (!ans || !ans.length) return <span class="muted">Blank</span>;
  if (q.fmt === "grid") return <span>{ans.map((c, i) => <span class="achip">{i + 1}: {(q.labels?.[c] || "–").replace(/<[^>]+>/g, "")}</span>)}</span>;
  if (q.fmt === "dropdown") return <span>{ans.map((c, i) => <span class="achip">{i + 1}: {(q.blanks?.[i]?.o[c]?.h || "–").replace(/<[^>]+>/g, "")}</span>)}</span>;
  if (q.fmt === "two-part") return <span>{ans.map((c, i) => <span class="achip">{(q.cols?.[i] || "").replace(/<[^>]+>/g, "")}: <Html tag="span" html={q.o[c]?.h || "–"} /></span>)}</span>;
  return <span><b class="mono">{LET[ans[0]]}</b> <Html tag="span" html={q.o[ans[0]]?.h} /></span>;
}
