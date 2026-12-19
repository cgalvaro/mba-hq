import { clamp, COLOR, defineFigure, label, rect } from "@study/figure-kit";

/**
 * Two remainder conditions on one grid: the integers 1 to 84 in rows, those that leave r1 on division by d1 in
 * one colour, those that leave r2 on d2 in another, and the ones that satisfy both filled. The common solutions
 * repeat every lcm(d1, d2); when the two conditions clash (the GCD does not divide r1 - r2) there are none.
 */
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
const MAX = 84;

export default defineFigure({
  id: "gq1.remainders",
  title: "Two remainder conditions: where they meet",
  kind: "tool",
  description: "The integers 1 to 84 on a grid, marking those with a chosen remainder on one divisor, those with a chosen remainder on a second divisor, and the numbers that satisfy both, which repeat every LCM of the two divisors.",
  controls: [
    { id: "d1", label: "First divisor", min: 2, max: 12, step: 1, value: 5 },
    { id: "r1", label: "Remainder on the first", min: 0, max: 11, step: 1, value: 3 },
    { id: "d2", label: "Second divisor", min: 2, max: 12, step: 1, value: 7 },
    { id: "r2", label: "Remainder on the second", min: 0, max: 11, step: 1, value: 4 },
  ],
  draw(ctx) {
    const d1 = ctx.value("d1"), d2 = ctx.value("d2");
    const r1 = Math.min(ctx.value("r1"), d1 - 1), r2 = Math.min(ctx.value("r2"), d2 - 1);
    const narrow = ctx.width() < 520;
    const cols = narrow ? 7 : 14;
    const W = narrow ? clamp(ctx.width(), 300, 504) : 680;
    const gap = 4, top = 8;
    const cell = (W - gap * (cols - 1)) / cols;
    const rows = Math.ceil(MAX / cols);
    const H = top + rows * (cell + gap) + 30;
    const svg = ctx.svg(W, H);
    const both: number[] = [];
    for (let n = 1; n <= MAX; n++) {
      const a = n % d1 === r1, b = n % d2 === r2;
      if (a && b) both.push(n);
      const i = n - 1, x = (i % cols) * (cell + gap), y = top + Math.floor(i / cols) * (cell + gap);
      const fill = a && b ? COLOR.accent : a ? "color-mix(in srgb, var(--c3) 22%, transparent)" : b ? "color-mix(in srgb, var(--c2) 24%, transparent)" : COLOR.panel;
      rect(svg, x, y, cell, cell, fill, { rx: 6, stroke: a && b ? COLOR.accent : a ? COLOR.c3 : b ? COLOR.c2 : COLOR.line, w: 1 });
      label(svg, x + cell / 2, y + cell / 2 + 4.5, String(n), { anchor: "middle", size: narrow ? 12 : 13, weight: a || b ? 700 : 400, mono: true, fill: a && b ? "var(--on-accent)" : a || b ? COLOR.ink : COLOR.muted });
    }
    const lcm = (d1 * d2) / gcd(d1, d2);
    const y = H - 8;
    rect(svg, 0, y - 10, 12, 12, "color-mix(in srgb, var(--c3) 22%, transparent)", { rx: 3, stroke: COLOR.c3 });
    label(svg, 18, y, `r ${r1} on ${d1}`, { size: 12, fill: COLOR.muted });
    const x2 = narrow ? 104 : 120;
    rect(svg, x2, y - 10, 12, 12, "color-mix(in srgb, var(--c2) 24%, transparent)", { rx: 3, stroke: COLOR.c2 });
    label(svg, x2 + 18, y, `r ${r2} on ${d2}`, { size: 12, fill: COLOR.muted });
    const x3 = x2 * 2;
    rect(svg, x3, y - 10, 12, 12, COLOR.accent, { rx: 3 });
    label(svg, x3 + 18, y, "both", { size: 12, fill: COLOR.muted });
    const clash = (r1 - r2) % gcd(d1, d2) !== 0;
    ctx.say(clash
      ? `No number works: ${d1} and ${d2} share the factor ${gcd(d1, d2)}, and the two remainders disagree on it.`
      : both.length
        ? `Both conditions: ${both.slice(0, 4).join(", ")}${both.length > 4 ? ", ..." : ""}. They repeat every lcm(${d1}, ${d2}) = ${lcm}, so the answer is ${both[0]} + ${lcm}k.`
        : `The first number that works is above ${MAX}; the solutions still repeat every ${lcm}.`);
  },
});
