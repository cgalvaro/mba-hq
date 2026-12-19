/** The frame every interactive figure gets: title, controls, canvas, narration, data and, for animations, step controls. */
import { useEffect, useRef, useState } from "preact/hooks";
import { choiceId, initialValue, type ControlSpec, type Datum, type FigureCtx, type FigureDef, type L10n } from "./kit.ts";
import { Html, Icon, Seg } from "../ui/common.tsx";

const lang = () => "en" as const;
const S = {
  locale: "en-GB", figureComing: "Interactive figure coming", prev: "Previous", next: "Next",
  fig: { kinds: { illustration: "Illustration", animation: "Animation", simulator: "Simulator", tool: "Tool" } as Record<string, string>, play: "Play", pause: "Pause", again: "Again", steps: "Steps", step: "Step" },
};
const T = () => S;

const registry = new Map<string, FigureDef>();
export function registerFigures(defs: FigureDef[]) { for (const d of defs) registry.set(d.id, d); }
export const hasFigure = (id: string) => registry.has(id);
/** Values the figures on screen expose, by figure id. */
export const exposed = new Map<string, Record<string, number>>();

/** Keyed by id, so moving to another topic never carries one figure's control values or step into the next. */
export function Figure({ id, caption }: { id: string; caption?: string }) {
  return <FigureFrame key={id} id={id} caption={caption} />;
}

function FigureFrame({ id, caption }: { id: string; caption?: string }) {
  const def = registry.get(id);
  const canvas = useRef<HTMLDivElement>(null);
  const [vals, setVals] = useState<Record<string, number>>(() => Object.fromEntries((def?.controls || []).map((c) => [c.id, initialValue(c)])));
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [say, setSay] = useState("");
  const [items, setItems] = useState<Datum[]>([]);
  const [width, setWidth] = useState(0);
  const [failed, setFailed] = useState("");
  const l = lang();
  const t = T();
  const tr = (s: L10n) => (typeof s === "string" ? s : s[l]);

  useEffect(() => {
    const node = canvas.current;
    if (!node || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => setWidth(contentWidth(node)));
    ro.observe(node);
    setWidth(contentWidth(node));
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const node = canvas.current;
    if (!def || !node) return;
    let nextSay = "";
    let nextItems: Datum[] = [];
    const ctx: FigureCtx = {
      width: () => contentWidth(node) || 640,
      svg: (w, h) => {
        node.textContent = "";
        const s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        s.setAttribute("viewBox", `0 0 ${w} ${h}`);
        s.setAttribute("role", "img");
        s.setAttribute("aria-label", tr(def.description));
        node.appendChild(s);
        return s;
      },
      value: (cid) => vals[cid] ?? 0,
      choice: (cid) => { const c = def.controls?.find((x) => x.id === cid); return c?.type === "choice" ? choiceId(c, vals[cid] ?? 0) : ""; },
      on: (cid) => (vals[cid] ?? 0) !== 0,
      say: (text) => { nextSay = tr(text); },
      data: (d) => { nextItems = d; },
      expose: (v) => { exposed.set(def.id, v); },
      t: tr,
      num: (v, digits = 2) => v.toLocaleString(t.locale, { maximumFractionDigits: digits, minimumFractionDigits: 0 }),
      lang: l,
    };
    try {
      def.draw(ctx, Math.min(step, Math.max(0, (def.steps || 1) - 1)));
      setFailed("");
    } catch (e) {
      setFailed((e as Error).message);
    }
    setSay(nextSay);
    setItems(nextItems);
  }, [def, vals, step, width, l]);

  useEffect(() => {
    if (!playing || !def?.steps) return;
    if (step >= def.steps - 1) { setPlaying(false); return; }
    const id2 = setTimeout(() => setStep((s) => s + 1), 1600);
    return () => clearTimeout(id2);
  }, [playing, step, def]);

  if (!def) {
    return <figure class="fig pending"><div class="figph">{t.figureComing}</div>{caption && <figcaption><Html tag="span" html={caption} /></figcaption>}</figure>;
  }
  const n = def.steps || 0;
  const last = Math.max(0, n - 1);
  const to = (s: number) => { setPlaying(false); setStep(Math.min(last, Math.max(0, s))); };
  return (
    <figure class={"fig " + def.kind} data-figure={def.id}>
      <header class="fighead">
        <div class="figtitle">
          <span class="figkind"><i />{t.fig.kinds[def.kind] || t.fig.kinds.tool}</span>
          <h4>{tr(def.title)}</h4>
        </div>
        {n ? (
          <div class="figctl">
            <button type="button" class="figplay" onClick={() => { if (step >= last) setStep(0); setPlaying(!playing); }} aria-pressed={playing}>
              {playing ? Icon.pause : step >= last ? Icon.restart : Icon.play}{playing ? t.fig.pause : step >= last ? t.fig.again : t.fig.play}
            </button>
            <button type="button" class="mini sq" disabled={step === 0} aria-label={t.prev} onClick={() => to(step - 1)}>{Icon.left}</button>
            <span class="figstep" aria-live="polite">{step + 1} / {n}</span>
            <button type="button" class="mini sq" disabled={step >= last} aria-label={t.next} onClick={() => to(step + 1)}>{Icon.right}</button>
          </div>
        ) : null}
      </header>
      {n > 1 && (
        <div class="figsteps" role="group" aria-label={t.fig.steps}>
          {Array.from({ length: n }, (_, k) => (
            <button type="button" class={k === step ? "on" : k < step ? "done" : ""} aria-label={`${t.fig.step} ${k + 1}${def.stepLabels?.[k] ? ": " + tr(def.stepLabels[k]) : ""}`} title={def.stepLabels?.[k] ? tr(def.stepLabels[k]) : undefined} aria-current={k === step ? "step" : undefined} onClick={() => to(k)} />
          ))}
        </div>
      )}
      {def.controls?.length ? (
        <div class="figcontrols">
          {def.controls.map((c) => <Control c={c} vals={vals} set={(x) => setVals((v) => ({ ...v, [c.id]: x }))} tr={tr} locale={t.locale} />)}
        </div>
      ) : null}
      <div class="figcanvas" ref={canvas} />
      {failed && <p class="figerr">{failed}</p>}
      {say && <p class="figsay" aria-live="polite">{say}</p>}
      {(caption || def.credit) && <figcaption>{caption && <Html tag="span" html={caption} />}{def.credit && <small class="credit"> {def.credit}</small>}</figcaption>}
    </figure>
  );
}

/** Width of an element's content box: what an SVG with width 100% gets. */
function contentWidth(node: HTMLElement): number {
  const cs = getComputedStyle(node);
  return Math.round(node.clientWidth - (parseFloat(cs.paddingLeft) || 0) - (parseFloat(cs.paddingRight) || 0));
}

/** One control of the figure: a range, a toggle (switch) or a choice (segmented buttons). */
function Control({ c, vals, set, tr, locale }: { c: ControlSpec; vals: Record<string, number>; set: (v: number) => void; tr: (s: L10n) => string; locale: string }) {
  const v = vals[c.id] ?? initialValue(c);
  const off = !!c.disabled?.((id) => vals[id] ?? 0);
  const name = tr(c.label);
  if (c.type === "toggle") {
    return (
      <div class={"figtoggle" + (off ? " off" : "")}>
        <button type="button" role="switch" aria-checked={v !== 0} aria-label={name} disabled={off} onClick={() => set(v ? 0 : 1)}>
          <span class="fl"><span>{name}</span></span>
          <span class="sw" aria-hidden="true"><i /></span>
        </button>
      </div>
    );
  }
  if (c.type === "choice") {
    return (
      <div class={"figchoice" + (off ? " off" : "")}>
        <span class="fl"><span>{name}</span></span>
        <Seg class="figseg" label={name} value={v} options={c.options.map((o, k) => [k, tr(o.label)])} onChange={(k) => { if (!off) set(k); }} />
      </div>
    );
  }
  const p = ((v - c.min) / (c.max - c.min || 1)) * 100;
  return (
    <label class={off ? "off" : ""}>
      <span class="fl"><span>{name}</span><b>{v.toLocaleString(locale, { maximumFractionDigits: c.digits ?? 2 })}{c.unit ? " " + c.unit : ""}</b></span>
      <input type="range" min={c.min} max={c.max} step={c.step ?? 1} value={v} disabled={off} aria-label={name} style={{ "--p": p + "%" }}
        onInput={(e) => set(+(e.target as HTMLInputElement).value)} />
    </label>
  );
}
