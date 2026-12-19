/**
 * The figure kit (docs/SPEC.md §8.3). Interactive figures are content: they live with a subject and may only use what this file exports.
 * A figure never touches the network, storage or anything outside its own canvas.
 *
 * Sizes: every coordinate is in viewBox units. Make the narrow viewBox as wide as `ctx.width()` and it renders at scale 1,
 * so a label of size 11.5 (the minimum) is 11.5 CSS px on a phone.
 */

export type FigureKind = "illustration" | "animation" | "simulator" | "tool";
export type L10n = string | { es: string; en: string };

/* ---------- controls ---------- */

/** A slider. `type` may be left out: a control without one is a range. */
export interface RangeSpec {
  type?: "range"; id: string; label: L10n; min: number; max: number; step?: number; value: number; unit?: string; digits?: number;
  /** Greys the control out while it has no effect, for example while a toggle overrides it. */
  disabled?: (value: (id: string) => number) => boolean;
}
/** An on/off switch. `ctx.value(id)` is 1 or 0; `ctx.on(id)` is the boolean. */
export interface ToggleSpec {
  type: "toggle"; id: string; label: L10n; value?: boolean;
  disabled?: (value: (id: string) => number) => boolean;
}
/** A few labelled options, shown as a segmented control. `ctx.value(id)` is the option index; `ctx.choice(id)` is its id. */
export interface ChoiceSpec {
  type: "choice"; id: string; label: L10n; options: { id: string; label: L10n }[];
  /** Option id selected at first; the first option when left out. */
  value?: string;
  disabled?: (value: (id: string) => number) => boolean;
}
export type ControlSpec = RangeSpec | ToggleSpec | ChoiceSpec;

/** Numeric value a control starts with: the range value, 1 or 0 for a toggle, the option index for a choice. */
export function initialValue(c: ControlSpec): number {
  if (c.type === "toggle") return c.value ? 1 : 0;
  if (c.type === "choice") return Math.max(0, c.options.findIndex((o) => o.id === c.value));
  return c.value;
}
/** Option id of a choice for a numeric value (clamped to the options). */
export function choiceId(c: ChoiceSpec, v: number): string {
  return c.options[Math.min(c.options.length - 1, Math.max(0, Math.round(v)))]?.id ?? "";
}

export interface Datum { label: L10n; value: string; tone?: "good" | "bad" | "warn" }

export interface FigureCtx {
  /** Width available to the SVG in CSS pixels (the canvas without its padding). A narrow viewBox this wide renders at scale 1. */
  width(): number;
  /** Clears the canvas and returns a fresh SVG with the given viewBox. */
  svg(viewW: number, viewH: number): SVGSVGElement;
  /** Value of a control: the range value, 1 or 0 for a toggle, the option index for a choice. */
  value(id: string): number;
  /** Option id selected in a choice control. */
  choice(id: string): string;
  /** Whether a toggle control is on. */
  on(id: string): boolean;
  /** Line under the canvas that says what is happening. */
  say(text: L10n): void;
  /** Figures shown next to the canvas. */
  data(items: Datum[]): void;
  /** Named values other parts of the app may read (for example an Interact challenge). */
  expose(values: Record<string, number>): void;
  /** Picks the string for the interface language. */
  t(text: L10n): string;
  /** Number in the interface locale. */
  num(v: number, digits?: number): string;
  lang: "es" | "en";
}

export interface FigureDef {
  id: string;
  title: L10n;
  kind: FigureKind;
  /** One sentence for screen readers and for search. */
  description: L10n;
  /** Credit when the figure is adapted from someone else's work. */
  credit?: string;
  controls?: ControlSpec[];
  /** Number of steps of an animation. Omit for figures that only react to their controls. */
  steps?: number;
  /** Optional short name of each step, shown as the tooltip and screen-reader label of its dot in the step bar. */
  stepLabels?: L10n[];
  /** Draws the figure for the current control values and, for animations, the given step (0-based). */
  draw(ctx: FigureCtx, step: number): void;
}

export function defineFigure(def: FigureDef): FigureDef { return def; }

/* ---------- drawing helpers ---------- */
const NS = "http://www.w3.org/2000/svg";
export type Attrs = Record<string, string | number | null | undefined>;

export function el<K extends keyof SVGElementTagNameMap>(tag: K, attrs: Attrs, parent?: Element, text?: string): SVGElementTagNameMap[K] {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) if (v != null) e.setAttribute(k, String(v));
  if (text != null) e.textContent = text;
  parent?.appendChild(e);
  return e;
}

/** Theme colours: figures follow light and dark mode because they only use these variables. */
export const COLOR = {
  ink: "var(--ink)", muted: "var(--muted)", line: "var(--line)", panel: "var(--panel2)", bg: "var(--panel)",
  c1: "var(--c1)", c2: "var(--c2)", c3: "var(--c3)", c4: "var(--c4)", c5: "var(--c5)",
  good: "var(--good)", bad: "var(--bad)", warn: "var(--warn)", accent: "var(--accent)", soft: "var(--accent-soft)",
};

/** Smallest font size a figure may use, in viewBox units (equal to CSS px at scale 1). */
export const MIN_TEXT = 11.5;

export interface TextOpts {
  anchor?: "start" | "middle" | "end"; size?: number; weight?: number; fill?: string;
  /** Monospaced digits and letters, for numbers in tables. */
  mono?: boolean;
  /** A ring of the background colour behind the letters, so a label stays readable over lines and curves. */
  halo?: boolean | string;
  /** Degrees around (x, y), for example -90 for a vertical axis title. */
  rotate?: number;
}
/** Text at (x, y), y being the baseline. Sizes under MIN_TEXT are raised to it. */
export function label(parent: Element, x: number, y: number, text: string, o: TextOpts = {}): SVGTextElement {
  const t = el("text", {
    x: o.rotate ? 0 : x, y: o.rotate ? 0 : y, transform: o.rotate ? `translate(${x} ${y}) rotate(${o.rotate})` : null,
    "text-anchor": o.anchor || "start", "font-size": Math.max(o.size || 13, MIN_TEXT), "font-weight": o.weight || null,
    fill: o.fill || COLOR.ink, class: o.mono ? "mono" : null,
  }, parent, text);
  if (o.halo) halo(t, typeof o.halo === "string" ? o.halo : undefined);
  return t;
}
/** Adds a halo (a stroke of the background colour painted under the fill) to a text element. */
export function halo<T extends SVGElement>(t: T, color: string = COLOR.bg, width = 4): T {
  t.setAttribute("stroke", color); t.setAttribute("stroke-width", String(width));
  t.setAttribute("paint-order", "stroke"); t.setAttribute("stroke-linejoin", "round");
  return t;
}

/** Advance widths of Inter for ASCII 32..126, per 100 px, regular and bold. Measured once in Chromium. */
const W400 = [28, 29, 47, 63, 64, 98, 64, 30, 36, 36, 50, 66, 29, 46, 29, 36, 63, 41, 61, 62, 65, 61, 62, 57, 62, 62, 29, 30, 66, 66, 66, 51, 97, 69, 65, 73, 72, 60, 59, 75, 74, 27, 57, 67, 57, 90, 75, 76, 64, 76, 64, 64, 65, 74, 69, 99, 68, 68, 63, 36, 36, 36, 47, 46, 32, 56, 61, 57, 61, 58, 37, 61, 59, 24, 24, 55, 24, 88, 59, 60, 61, 61, 38, 53, 33, 59, 56, 82, 55, 56, 55, 43, 33, 43, 66];
const W700 = [24, 34, 55, 65, 65, 102, 67, 34, 38, 38, 56, 68, 33, 47, 33, 39, 67, 43, 63, 65, 68, 64, 65, 58, 65, 65, 33, 34, 68, 68, 68, 56, 102, 75, 66, 74, 72, 61, 59, 75, 75, 28, 58, 72, 57, 93, 76, 77, 65, 78, 66, 65, 67, 73, 75, 104, 74, 73, 66, 38, 39, 38, 49, 48, 37, 58, 63, 59, 63, 60, 40, 63, 62, 27, 27, 58, 27, 91, 62, 61, 63, 63, 41, 56, 37, 62, 60, 85, 58, 60, 57, 47, 37, 47, 68];
const WIDE: Record<string, number> = { "−": 66, "·": 29, "×": 66, "€": 67, "→": 95, "←": 95, "≥": 66, "≤": 66, "Σ": 66, "≈": 66, "%": 98, "–": 60, "—": 100 };
/**
 * Estimated width of a single-line text in viewBox units, from the metrics of the app's sans font (Inter).
 * Deterministic and DOM-free, so a figure can lay out before drawing. Other sans fonts are within about 10 %.
 */
export function textWidth(text: string, size = 13, o: { weight?: number; mono?: boolean } = {}): number {
  const s = Math.max(size, MIN_TEXT);
  if (o.mono) return (Array.from(text).length * 60 * s) / 100;
  const table = (o.weight || 400) >= 550 ? W700 : W400;
  let w = 0;
  for (const ch of text) {
    const code = ch.charCodeAt(0);
    if (code >= 32 && code < 127) w += table[code - 32];
    else if (WIDE[ch] != null) w += WIDE[ch];
    else {
      const base = ch.normalize("NFD").charCodeAt(0);   // á → a
      w += base >= 32 && base < 127 ? table[base - 32] : 60;
    }
  }
  return (w * s) / 100;
}

export function line(parent: Element, x1: number, y1: number, x2: number, y2: number, stroke: string = COLOR.line, o: { w?: number; dash?: string } = {}): SVGLineElement {
  return el("line", { x1, y1, x2, y2, stroke, "stroke-width": o.w || 1.5, "stroke-dasharray": o.dash || null, "stroke-linecap": "round" }, parent);
}
export interface RectOpts { rx?: number; stroke?: string; opacity?: number; /** stroke width */ w?: number; dash?: string }
export function rect(parent: Element, x: number, y: number, w: number, h: number, fill: string, o: RectOpts = {}): SVGRectElement {
  return el("rect", {
    x, y, width: Math.max(0, w), height: Math.max(0, h), rx: o.rx ?? 4, fill, stroke: o.stroke || null, opacity: o.opacity ?? null,
    "stroke-width": o.stroke && o.w ? o.w : null, "stroke-dasharray": o.stroke && o.dash ? o.dash : null,
  }, parent);
}
/** A dot or ring. Pass `fill: "none"` and a stroke for a ring. */
export function circle(parent: Element, cx: number, cy: number, r: number, fill: string, o: { stroke?: string; w?: number; opacity?: number } = {}): SVGCircleElement {
  return el("circle", { cx, cy, r, fill, stroke: o.stroke || null, "stroke-width": o.stroke ? o.w ?? 1.5 : null, opacity: o.opacity ?? null }, parent);
}
/** A free path (SVG `d` syntax), unfilled unless `fill` is given. */
export function path(parent: Element, d: string, stroke: string, o: { w?: number; dash?: string; fill?: string } = {}): SVGPathElement {
  return el("path", { d, fill: o.fill || "none", stroke, "stroke-width": o.w || 1.8, "stroke-dasharray": o.dash || null, "stroke-linejoin": "round" }, parent);
}
export function arrow(parent: Element, x1: number, y1: number, x2: number, y2: number, stroke: string = COLOR.muted, w = 1.6): SVGGElement {
  const g = el("g", {}, parent);
  const a = Math.atan2(y2 - y1, x2 - x1), L = 8, W = 4.5;
  const bx = x2 - L * Math.cos(a), by = y2 - L * Math.sin(a);
  line(g, x1, y1, bx, by, stroke, { w });
  el("polygon", { points: `${x2},${y2} ${bx + W * Math.sin(a)},${by - W * Math.cos(a)} ${bx - W * Math.sin(a)},${by + W * Math.cos(a)}`, fill: stroke }, g);
  return g;
}
export function polyline(parent: Element, pts: [number, number][], stroke: string, o: { w?: number; dash?: string } = {}): SVGPolylineElement {
  return el("polyline", { points: pts.map((p) => p.join(",")).join(" "), fill: "none", stroke, "stroke-width": o.w || 2.5, "stroke-linejoin": "round", "stroke-linecap": "round", "stroke-dasharray": o.dash || null }, parent);
}

/* ---------- node boxes ---------- */
export type NodeState = "normal" | "active" | "muted" | "critical";
export interface NodeOpts {
  /** Second, smaller line under the label. */
  sub?: string;
  /** normal: plain box. active: accent border and an outer ring (the item being worked on). muted: greyed text. critical: tinted fill and red border. */
  state?: NodeState;
  /** Label size (default 13) and sublabel size (default 11.5). */
  size?: number; subSize?: number;
  /** Put the text at the top of the box instead of centring it, leaving room below for a drawing. */
  top?: boolean;
  /** Overrides of the state's colours. */
  fill?: string; stroke?: string; color?: string; dash?: string; w?: number;
  /** Outer ring in the border colour; on by default for `active`. */
  ring?: boolean;
  rx?: number;
}
/** A rounded box with a centred label and an optional sublabel. Returns its group. */
export function node(parent: Element, x: number, y: number, w: number, h: number, text: string, o: NodeOpts = {}): SVGGElement {
  const st = o.state || "normal";
  const g = el("g", {}, parent);
  const fill = o.fill ?? (st === "critical" ? COLOR.soft : COLOR.bg);
  const stroke = o.stroke ?? (st === "active" ? COLOR.accent : st === "critical" ? COLOR.bad : COLOR.line);
  const rx = o.rx ?? 8;
  rect(g, x, y, w, h, fill, { rx, stroke, w: o.w ?? (st === "active" ? 2 : undefined), dash: o.dash });
  if (o.ring ?? st === "active") rect(g, x - 3, y - 3, w + 6, h + 6, "none", { rx: rx + 2, stroke });
  if (!text && !o.sub) return g;
  const size = Math.max(o.size ?? 13, MIN_TEXT), sub = Math.max(o.subSize ?? MIN_TEXT, MIN_TEXT);
  const color = o.color ?? (st === "muted" ? COLOR.muted : COLOR.ink);
  const block = o.sub ? size + 4 + sub : size;
  const top = o.top ? y + 6 : y + (h - block) / 2;
  if (text) label(g, x + w / 2, top + size * 0.82, text, { anchor: "middle", size, weight: 700, fill: color });
  if (o.sub) label(g, x + w / 2, top + size + 4 + sub * 0.82, o.sub, { anchor: "middle", size: sub, fill: COLOR.muted });
  return g;
}

/* ---------- tables ---------- */
export type Tone = "ink" | "muted" | "accent" | "good" | "bad" | "warn";
const toneColor = (t?: Tone | string) => (!t ? COLOR.ink : t in COLOR ? COLOR[t as keyof typeof COLOR] : t);
export interface TableCell { text: string; tone?: Tone | string; weight?: number; mono?: boolean }
export interface TableOpts {
  x: number; y: number;
  /** Width of the row-header column, of each data column, and height of each row. */
  headW: number; colW: number; rowH: number;
  /** Number of data columns. */
  cols: number;
  /** Column headers, drawn in a band of height `headH` (default rowH) above the rows, with a rule under it. */
  head?: string[]; headH?: number;
  /** Row headers; their count is the number of rows. */
  rows?: (string | TableCell)[];
  /** Text of a data cell (row r, column c); null or "" leaves it empty. */
  cell?: (r: number, c: number) => string | TableCell | null | undefined;
  /** Tinted backgrounds: whole rows, whole columns, single cells [r, c]. */
  highlight?: { rows?: number[]; cols?: number[]; cells?: [number, number][]; fill?: string };
  /** Cell text size (default 12.5) and whether data cells are monospaced (default true). */
  size?: number; mono?: boolean;
  /** Rules under rows reach this x on the left and right (default the table's own edges). */
  ruleFrom?: number; ruleTo?: number;
}
export interface Table { g: SVGGElement; /** centre x of data column c */ cx(c: number): number; /** top y of row r */ ry(r: number): number; width: number; height: number }
/** A grid with optional column and row headers, per-cell text and tone, and highlighted rows, columns or cells. */
export function table(parent: Element, o: TableOpts): Table {
  const g = el("g", {}, parent);
  const size = o.size ?? 12.5;
  const headH = o.head ? o.headH ?? o.rowH : 0;
  const nRows = o.rows?.length ?? 0;
  const x0 = o.x + o.headW, y0 = o.y + headH;
  const width = o.headW + o.cols * o.colW, height = headH + nRows * o.rowH;
  const cx = (c: number) => x0 + o.colW * c + o.colW / 2;
  const ry = (r: number) => y0 + o.rowH * r;
  const L = o.ruleFrom ?? o.x, R = o.ruleTo ?? o.x + width;
  const base = (top: number, h: number) => top + h / 2 + size * 0.36;
  if (o.head) {
    o.head.forEach((h, c) => label(g, cx(c), base(o.y, headH) - 1, h, { anchor: "middle", size: 12, weight: 700, fill: COLOR.muted }));
    line(g, L, y0, R, y0, COLOR.line, { w: 1 });
  }
  if (!nRows) return { g, cx, ry, width, height };
  const hl = o.highlight, soft = hl?.fill ?? COLOR.soft;
  for (const c of hl?.cols ?? []) rect(g, x0 + o.colW * c + 1, y0, o.colW - 2, nRows * o.rowH, soft, { rx: 4 });
  for (const r of hl?.rows ?? []) rect(g, x0 + 1, ry(r), o.colW * o.cols - 2, o.rowH, soft, { rx: 4 });
  for (const [r, c] of hl?.cells ?? []) rect(g, x0 + o.colW * c + 1, ry(r) + 1, o.colW - 2, o.rowH - 2, soft, { rx: 4 });
  line(g, x0 - 2, y0, x0 - 2, y0 + nRows * o.rowH, COLOR.line, { w: 1 });
  const as = (v: string | TableCell): TableCell => (typeof v === "string" ? { text: v } : v);
  o.rows!.forEach((rh, r) => {
    const y = ry(r);
    line(g, L, y + o.rowH, R, y + o.rowH, COLOR.line, { w: 0.8 });
    const h = as(rh);
    label(g, o.x + 2, base(y, o.rowH), h.text, { size: h.mono ? size : 12, weight: h.weight, fill: toneColor(h.tone), mono: h.mono });
    for (let c = 0; c < o.cols; c++) {
      const v = o.cell?.(r, c);
      if (v == null || v === "") continue;
      const d = as(v);
      if (!d.text) continue;
      label(g, cx(c), base(y, o.rowH), d.text, { anchor: "middle", size, weight: d.weight ?? 500, fill: toneColor(d.tone), mono: d.mono ?? o.mono ?? true });
    }
  });
  return { g, cx, ry, width, height };
}

/* ---------- legends ---------- */
export interface LegendItem {
  label: string; color: string;
  /** box: filled swatch. line: a short stroke (dash for a forecast). outline: dashed box. Default box. */
  mark?: "box" | "line" | "outline";
  dash?: string; opacity?: number;
}
/**
 * A row (or grid) of swatches with labels; y is the text baseline of the first row.
 * With `cols`, items go in a grid of `colW` by `rowH`; without, they flow left to right with a 16-unit gap.
 * Returns the height used below the first baseline.
 */
export function legend(parent: Element, x: number, y: number, items: LegendItem[], o: { cols?: number; colW?: number; rowH?: number; size?: number; fill?: string } = {}): number {
  const g = el("g", {}, parent);
  const size = o.size ?? MIN_TEXT, rowH = o.rowH ?? 20;
  let fx = x;
  items.forEach((it, i) => {
    const ix = o.cols ? x + (i % o.cols) * (o.colW ?? 120) : fx;
    const iy = o.cols ? y + Math.floor(i / o.cols) * rowH : y;
    const m = it.mark || "box";
    if (m === "line") line(g, ix, iy - 4, ix + 18, iy - 4, it.color, { w: 3, dash: it.dash });
    else if (m === "outline") rect(g, ix, iy - 9, 18, 10, "none", { rx: 2, stroke: it.color, dash: it.dash ?? "3 3" });
    else rect(g, ix, iy - 9, 18, 10, it.color, { rx: 2, opacity: it.opacity });
    label(g, ix + 24, iy, it.label, { size, fill: o.fill ?? COLOR.muted });
    fx += 24 + textWidth(it.label, size) + 16;
  });
  return o.cols ? Math.floor((items.length - 1) / o.cols) * rowH : 0;
}

/* ---------- axes ---------- */
export interface TickSpec {
  /** Explicit tick values; [] for none. */
  values?: number[];
  /** Distance between ticks, starting at the domain minimum. */
  step?: number;
  /** Number of intervals when neither values nor step is given (default 4). */
  count?: number;
  fmt?: (v: number) => string;
  /** Grid lines across the plot at each tick (default: yes for y, no for x). */
  grid?: boolean;
  /** Small marks on the axis every `minor` units, without labels. */
  minor?: number;
}
/** Tick values for a domain: explicit values, a step from the minimum, or `count` equal intervals. Pure. */
export function ticks(dom: [number, number], s: TickSpec = {}): number[] {
  const [a, b] = dom;
  if (s.values) return s.values.filter((v) => v >= Math.min(a, b) - 1e-9 && v <= Math.max(a, b) + 1e-9);
  if (s.step && s.step > 0) {
    const out: number[] = [];
    for (let k = 0; a + k * s.step <= b + 1e-9 && k < 1000; k++) out.push(+(a + k * s.step).toFixed(10));
    return out;
  }
  const n = Math.max(1, s.count ?? 4);
  return Array.from({ length: n + 1 }, (_, k) => +(a + ((b - a) * k) / n).toFixed(10));
}
export interface Axes { x(v: number): number; y(v: number): number; g: SVGGElement }
export interface AxesOpts {
  xlabel?: string; ylabel?: string;
  /** Tick settings per axis. */
  x?: TickSpec; y?: TickSpec;
  /** Older shorthand for both axes: number of intervals and the formatter. */
  ticks?: number; fmt?: (v: number) => string;
}
/** Draws a pair of axes with a light grid and returns the scale functions. */
export function axes(parent: Element, box: { x: number; y: number; w: number; h: number }, dom: { x: [number, number]; y: [number, number] }, o: AxesOpts = {}): Axes {
  const g = el("g", {}, parent);
  const X = (v: number) => box.x + (box.w * (v - dom.x[0])) / (dom.x[1] - dom.x[0] || 1);
  const Y = (v: number) => box.y + box.h * (1 - (v - dom.y[0]) / (dom.y[1] - dom.y[0] || 1));
  const dflt = (v: number) => String(Math.round(v * 100) / 100);
  const xs: TickSpec = { count: o.ticks, fmt: o.fmt, ...o.x }, ys: TickSpec = { count: o.ticks, fmt: o.fmt, ...o.y };
  const bottom = box.y + box.h;
  for (const v of ticks(dom.y, ys)) {
    if (ys.grid ?? true) line(g, box.x, Y(v), box.x + box.w, Y(v), COLOR.line, { w: 1 });
    const s = (ys.fmt ?? dflt)(v);
    if (s) label(g, box.x - 6, Y(v) + 4, s, { anchor: "end", size: MIN_TEXT, fill: COLOR.muted });
  }
  for (const v of ticks(dom.x, xs)) {
    if (xs.grid) line(g, X(v), box.y, X(v), bottom, COLOR.line, { w: 1 });
    const s = (xs.fmt ?? dflt)(v);
    if (s) label(g, X(v), bottom + 16, s, { anchor: "middle", size: MIN_TEXT, fill: COLOR.muted });
  }
  if (xs.minor) for (const v of ticks(dom.x, { step: xs.minor })) line(g, X(v), bottom, X(v), bottom + 4, COLOR.muted, { w: 1 });
  if (ys.minor) for (const v of ticks(dom.y, { step: ys.minor })) line(g, box.x - 4, Y(v), box.x, Y(v), COLOR.muted, { w: 1 });
  line(g, box.x, box.y, box.x, bottom, COLOR.muted);
  line(g, box.x, bottom, box.x + box.w, bottom, COLOR.muted);
  if (o.xlabel) label(g, box.x + box.w / 2, bottom + 34, o.xlabel, { anchor: "middle", size: 12, fill: COLOR.muted });
  if (o.ylabel) label(g, box.x - 40, box.y + box.h / 2, o.ylabel, { anchor: "middle", size: 12, fill: COLOR.muted, rotate: -90 });
  return { x: X, y: Y, g };
}

/** Seeded random numbers, so a figure looks the same every time. */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
