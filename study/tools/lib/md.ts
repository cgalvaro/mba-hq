/** Markdown and LaTeX to sanitised HTML, at build time. Math becomes MathML, so the page ships no math library. */
import MarkdownIt from "markdown-it";
import katex from "katex";

const md = new MarkdownIt({ html: true, linkify: false, typographer: false, breaks: false });

export const ALLOWED_TAGS = new Set([
  "p", "b", "strong", "i", "em", "u", "ul", "ol", "li", "br", "sub", "sup", "code", "pre", "span", "div",
  "table", "thead", "tbody", "tr", "th", "td", "h3", "h4", "h5", "blockquote", "a", "img", "details", "summary", "hr",
]);

export function esc(s: unknown): string {
  return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
}

export class MathError extends Error {}

export function tex(src: string, display: boolean): string {
  try {
    // The TeX annotation is dropped: it only repeats the source and makes up a quarter of the page.
    return katex.renderToString(src, { output: "mathml", displayMode: display, throwOnError: true, strict: false }).replace(/<annotation encoding="application\/x-tex">[\s\S]*?<\/annotation>/g, "");
  } catch (e) {
    throw new MathError(`LaTeX does not compile: ${src.slice(0, 80)} (${(e as Error).message.slice(0, 120)})`);
  }
}

/** Replaces $$..$$ and $..$ with placeholders. Inline math follows the pandoc rule so prices like "5 $" are left alone; \$ is a literal dollar. */
function extractMath(src: string): { text: string; parts: string[] } {
  const parts: string[] = [];
  const keep = (html: string) => `\u0001M${parts.push(html) - 1}\u0002`;
  let text = src.replace(/\\\$/g, "\u0003");
  text = text.replace(/\$\$([\s\S]+?)\$\$/g, (_m, t: string) => keep(`<div class="math">${tex(t.trim(), true)}</div>`));
  text = text.replace(/\$(?!\s)([^$\n]+?)(?<!\s)\$(?!\d)/g, (_m, t: string) => keep(tex(t, false)));
  return { text, parts };
}
function restoreMath(html: string, parts: string[]): string {
  return html.replace(/\u0001M(\d+)\u0002/g, (_m, i: string) => parts[+i]).replace(/\u0003/g, "$");
}

/** Removes anything that could run code. The validator reports disallowed tags; this is the last line of defence. */
export function sanitize(html: string): string {
  return html
    .replace(/<\s*(script|style|iframe|object|embed|link|meta)\b[\s\S]*?(<\s*\/\s*\1\s*>|$)/gi, "")
    .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/(href|src)\s*=\s*(["'])\s*javascript:[^"']*\2/gi, '$1="#"');
}

export function disallowedTags(src: string): string[] {
  const bad = new Set<string>();
  for (const m of src.replace(/\$\$[\s\S]+?\$\$/g, "").matchAll(/<\/?([a-zA-Z][a-zA-Z0-9]*)\b/g)) {
    const t = m[1].toLowerCase();
    if (!ALLOWED_TAGS.has(t)) bad.add(t);
  }
  return [...bad];
}

/** One line of text: bold, italics, code, math. No wrapping <p>. */
export function inline(src: string | undefined | null): string {
  if (!src) return "";
  const { text, parts } = extractMath(String(src));
  return sanitize(restoreMath(md.renderInline(text), parts));
}

/** A block of Markdown (paragraphs, lists, tables, whitelisted HTML). */
export function block(src: string | undefined | null): string {
  if (!src) return "";
  const { text, parts } = extractMath(String(src));
  return sanitize(restoreMath(md.render(text), parts)).trim();
}

/** Plain text for search and for prompts. */
export function plain(html: string): string {
  return html
    .replace(/<math[\s\S]*?<\/math>/g, (m) =>
      " " + m.replace(/<annotation[\s\S]*?<\/annotation>/g, "").replace(/<\/mi>(?=<mi[ >])/g, "").replace(/<\/(mi|mn|mo|mtext)>/g, " ").replace(/<[^>]+>/g, "") + " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&")
    .replace(/\s+/g, " ").trim();
}
