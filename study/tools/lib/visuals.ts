/** Declarative blocks (table, matrix, charts, diagram…) drawn to static HTML/SVG at build time. Ported from the prototype's chart code. */
import type { Block } from "../schema/content.ts";
import { esc, inline, tex } from "./md.ts";

const COL = ["var(--c1)", "var(--c2)", "var(--c3)", "var(--c4)", "var(--c5)"];

function niceMax(v: number): number {
  if (v <= 0) return 1;
  const p = Math.pow(10, Math.floor(Math.log10(v)));
  const n = v / p;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * p;
}
const r1 = (n: number) => Math.round(n * 10) / 10;

function wrap(t: string, w: number): string[] {
  const max = Math.max(6, Math.floor(w / 6.5));
  if (t.length <= max) return [t];
  let a = "", b = "";
  for (const wd of t.split(" ")) {
    if (!b && (a + " " + wd).trim().length <= max) a = (a + " " + wd).trim();
    else b = (b + " " + wd).trim();
  }
  if (!a) { a = t.slice(0, max); b = t.slice(max); }
  return [a, b.length > max ? b.slice(0, max - 1) + "…" : b].filter(Boolean);
}

export function renderBlock(b: Block, locale: string): string {
  const fmt = (v: number) => (Math.abs(v) >= 1000 ? v.toLocaleString(locale) : (Math.round(v * 100) / 100).toLocaleString(locale));
  const note = (n?: string) => (n ? `<div class="vnote">${inline(n)}</div>` : "");
  switch (b.type) {
    case "table":
    case "compare":
      return `<div class="tablewrap"><table><tr>${b.columns.map((x) => `<th>${inline(x)}</th>`).join("")}</tr>${b.rows
        .map((r) => `<tr>${r.map((x) => `<td>${inline(x)}</td>`).join("")}</tr>`).join("")}</table></div>`;
    case "steps":
      return `<ol class="steps">${b.items.map((s) => `<li>${inline(s)}</li>`).join("")}</ol>`;
    case "flow":
      return `<div class="flow">${b.nodes.map((x) => `<span class="node">${inline(x)}</span>`).join('<span class="arrow" aria-hidden="true">→</span>')}</div>`;
    case "formula":
      return `<div class="math">${b.tex.map((t) => tex(t, true)).join("")}</div>`;
    case "image":
      return `<figure><img loading="lazy" src="${esc(b.src)}" alt="${esc(b.caption || "")}">${b.caption ? `<figcaption>${inline(b.caption)}</figcaption>` : ""}</figure>`;
    case "matrix": {
      const R = b.y.length, C = b.x.length;
      let h = `<div class="matrix" style="grid-template-columns:auto repeat(${C},1fr)">`;
      b.cells.forEach((row, r) => {
        h += `<div class="mlab my">${inline(b.y[r])}</div>`;
        row.forEach((cell, k) => {
          const diag = b.diagonal && Math.round((r * (C - 1)) / Math.max(R - 1, 1)) === k;
          h += `<div class="mcell${diag ? " diag" : ""}">${inline(cell)}</div>`;
        });
      });
      h += `<div></div>${b.x.map((x) => `<div class="mlab mx">${inline(x)}</div>`).join("")}</div>`;
      return h + note(b.note);
    }
    case "bar": {
      const n = b.labels.length, W = 460, H = 230, pl = 44, pb = 46, pt = 22, pr = 10;
      const mn = Math.min(0, ...b.values), mx = niceMax(Math.max(...b.values) * 1.05);
      const y = (v: number) => r1(pt + (H - pt - pb) * (1 - (v - mn) / (mx - mn)));
      const bw = (W - pl - pr) / n;
      const hl = new Set(b.highlight || []);
      let s = `<svg class="viz" viewBox="0 0 ${W} ${H}" role="img">`;
      for (let k = 0; k <= 4; k++) {
        const v = mn + ((mx - mn) * k) / 4;
        s += `<line class="gridl" x1="${pl}" x2="${W - pr}" y1="${y(v)}" y2="${y(v)}"/><text class="mut" x="${pl - 6}" y="${y(v) + 4}" text-anchor="end">${fmt(v)}</text>`;
      }
      b.values.forEach((v, i) => {
        const x = r1(pl + i * bw + bw * 0.15), w = r1(bw * 0.7), y0 = y(Math.max(0, v)), h = Math.abs(y(v) - y(0));
        s += `<rect x="${x}" y="${y0}" width="${w}" height="${Math.max(r1(h), 1)}" rx="3" style="fill:${hl.has(i) ? "var(--c5)" : "var(--c1)"};opacity:${hl.size && !hl.has(i) ? 0.55 : 1}"/>`;
        s += `<text x="${r1(x + w / 2)}" y="${y0 - 5}" text-anchor="middle" class="val">${fmt(v)}${b.unit ? " " + esc(b.unit) : ""}</text>`;
        wrap(b.labels[i], bw).forEach((ln, k) => {
          s += `<text class="mut" x="${r1(x + w / 2)}" y="${H - pb + 16 + 14 * k}" text-anchor="middle">${esc(ln)}</text>`;
        });
      });
      s += `<line class="axis" x1="${pl}" x2="${W - pr}" y1="${y(0)}" y2="${y(0)}"/></svg>`;
      return s + note(b.note);
    }
    case "line": {
      const W = 480, H = 260, pl = 50, pb = 44, pt = 16, pr = 16;
      const xs = b.x;
      const all = b.series.flatMap((s) => s.y).concat((b.hlines || []).map((h) => h.y));
      let ymn = Math.min(...all), ymx = Math.max(...all);
      if (ymn > 0 && ymn < ymx * 0.5) ymn = 0;
      const pad = (ymx - ymn) * 0.08 || 1;
      ymn -= ymn === 0 ? 0 : pad;
      ymx += pad;
      const xmn = Math.min(...xs), xmx = Math.max(...xs);
      const X = (v: number) => r1(pl + ((W - pl - pr) * (v - xmn)) / (xmx - xmn || 1));
      const Y = (v: number) => r1(pt + (H - pt - pb) * (1 - (v - ymn) / (ymx - ymn || 1)));
      let s = `<svg class="viz" viewBox="0 0 ${W} ${H}" role="img">`;
      for (let k = 0; k <= 4; k++) {
        const v = ymn + ((ymx - ymn) * k) / 4;
        s += `<line class="gridl" x1="${pl}" x2="${W - pr}" y1="${Y(v)}" y2="${Y(v)}"/><text class="mut" x="${pl - 6}" y="${Y(v) + 4}" text-anchor="end">${fmt(v)}</text>`;
      }
      const step = Math.ceil(xs.length / 8);
      xs.forEach((v, i) => {
        if (i % step === 0 || i === xs.length - 1) s += `<text class="mut" x="${X(v)}" y="${H - pb + 16}" text-anchor="middle">${fmt(v)}</text>`;
      });
      s += `<line class="axis" x1="${pl}" x2="${pl}" y1="${pt}" y2="${H - pb}"/><line class="axis" x1="${pl}" x2="${W - pr}" y1="${H - pb}" y2="${H - pb}"/>`;
      (b.hlines || []).forEach((h) => {
        s += `<line x1="${pl}" x2="${W - pr}" y1="${Y(h.y)}" y2="${Y(h.y)}" class="hline"/><text x="${W - pr - 4}" y="${Y(h.y) - 5}" text-anchor="end" class="hlab">${esc(h.label || "")}</text>`;
      });
      (b.markers || []).forEach((m) => {
        s += `<line x1="${X(m.x)}" x2="${X(m.x)}" y1="${pt}" y2="${H - pb}" class="marker"/><text x="${X(m.x) + 4}" y="${pt + 12}" class="val">${esc(m.label || "")}</text>`;
      });
      b.series.forEach((se, k) => {
        const pts = se.y.map((v, i) => `${X(xs[i])},${Y(v)}`).join(" ");
        s += `<polyline points="${pts}" style="fill:none;stroke:${COL[k % 5]};stroke-width:2.5;stroke-linejoin:round"/>`;
        s += se.y.map((v, i) => `<circle cx="${X(xs[i])}" cy="${Y(v)}" r="3" style="fill:${COL[k % 5]}"/>`).join("");
      });
      if (b.xlabel) s += `<text class="mut" x="${(W + pl) / 2}" y="${H - 6}" text-anchor="middle">${esc(b.xlabel)}</text>`;
      if (b.ylabel) s += `<text class="mut" transform="translate(12 ${(H - pb + pt) / 2}) rotate(-90)" text-anchor="middle">${esc(b.ylabel)}</text>`;
      s += "</svg>";
      const leg = b.series.length > 1 || b.series[0].name
        ? `<div class="legend">${b.series.map((se, k) => `<span><i style="background:${COL[k % 5]}"></i>${esc(se.name || "")}</span>`).join("")}</div>`
        : "";
      return s + leg + note(b.note);
    }
    case "diagram": {
      const lr = b.layout !== "tb";
      const lvl: Record<string, number> = {};
      b.nodes.forEach((n) => (lvl[n.id] = 0));
      for (let it = 0; it < b.nodes.length; it++) b.edges.forEach(([a, c]) => { if (lvl[c] < lvl[a] + 1) lvl[c] = lvl[a] + 1; });
      const cols: Record<number, typeof b.nodes> = {};
      b.nodes.forEach((n) => (cols[lvl[n.id]] = cols[lvl[n.id]] || []).push(n));
      const nL = Object.keys(cols).length, maxIn = Math.max(...Object.values(cols).map((a) => a.length));
      const bw = 112, bh = 46, gx = lr ? 46 : 18, gy = lr ? 16 : 40;
      const W = lr ? nL * bw + (nL - 1) * gx + 8 : maxIn * bw + (maxIn - 1) * gx + 8;
      const H = lr ? maxIn * bh + (maxIn - 1) * gy + 8 : nL * bh + (nL - 1) * gy + 8;
      const pos: Record<string, { x: number; y: number }> = {};
      Object.entries(cols).forEach(([l, arr]) => arr.forEach((n, i) => {
        const off = (maxIn - arr.length) / 2;
        pos[n.id] = lr ? { x: 4 + +l * (bw + gx), y: 4 + (i + off) * (bh + gy) } : { x: 4 + (i + off) * (bw + gx), y: 4 + +l * (bh + gy) };
      }));
      const mid = "ah" + Math.abs(hash(JSON.stringify(b))).toString(36);
      let s = `<svg class="viz diagram" viewBox="0 0 ${W} ${H}" style="max-height:${Math.max(H, 120)}px" role="img"><defs><marker id="${mid}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="ahead"/></marker></defs>`;
      b.edges.forEach(([a, c]) => {
        const p = pos[a], q = pos[c];
        if (!p || !q) return;
        const [x1, y1, x2, y2] = lr ? [p.x + bw, p.y + bh / 2, q.x, q.y + bh / 2] : [p.x + bw / 2, p.y + bh, q.x + bw / 2, q.y];
        const d = lr ? `M${x1},${y1} C${x1 + gx / 1.5},${y1} ${x2 - gx / 1.5},${y2} ${x2 - 2},${y2}` : `M${x1},${y1} C${x1},${y1 + gy / 1.5} ${x2},${y2 - gy / 1.5} ${x2},${y2 - 2}`;
        s += `<path d="${d}" class="edge" marker-end="url(#${mid})"/>`;
      });
      b.nodes.forEach((n) => {
        const p = pos[n.id];
        const lab = String(n.label || n.id);
        const fs = lab.length > 16 ? 10.5 : 12;
        const cut = lab.length > 18 ? (lab.lastIndexOf(" ", 18) > 6 ? lab.lastIndexOf(" ", 18) : 18) : lab.length;
        const l1 = lab.slice(0, cut), l2 = lab.slice(cut).trim();
        const yy = n.sub ? (l2 ? 15 : 19) : l2 ? 20 : 27;
        s += `<g><rect x="${p.x}" y="${p.y}" width="${bw}" height="${bh}" rx="8" class="dnode"/>`;
        s += `<text x="${p.x + bw / 2}" y="${p.y + yy}" text-anchor="middle" class="dlab" style="font-size:${fs}px">${esc(l1)}</text>`;
        if (l2) s += `<text x="${p.x + bw / 2}" y="${p.y + yy + 12}" text-anchor="middle" class="dlab" style="font-size:${fs}px">${esc(l2.length > 20 ? l2.slice(0, 19) + "…" : l2)}</text>`;
        if (n.sub) s += `<text class="mut" x="${p.x + bw / 2}" y="${p.y + bh - 7}" text-anchor="middle" style="font-size:10.5px">${esc(n.sub)}</text>`;
        s += "</g>";
      });
      return s + "</svg>";
    }
  }
}

function hash(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return h;
}
