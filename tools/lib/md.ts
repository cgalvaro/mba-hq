/** Markdown to sanitised HTML at build time, with heading anchors, a table of contents and Pending callouts. */
import MarkdownIt from "markdown-it";

/** dirname and normalize (POSIX) for page ids, without node:path, so this also runs in the browser. */
const dirname = (p: string) => (p.includes("/") ? p.slice(0, p.lastIndexOf("/")) : ".");
function normalize(p: string): string {
  const out: string[] = [];
  for (const s of p.split("/")) {
    if (s === "" || s === ".") continue;
    if (s === ".." && out.length && out[out.length - 1] !== "..") out.pop();
    else out.push(s);
  }
  return out.join("/") || ".";
}

export interface TocItem { id: string; text: string; level: number }
export interface Rendered { html: string; toc: TocItem[]; text: string; pending: string[]; headings: string[] }

const md = new MarkdownIt({ html: true, linkify: true, typographer: false, breaks: false });

export function esc(s: unknown): string {
  return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
}

export function slugify(s: string): string {
  return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
    .replace(/<[^>]+>/g, "").replace(/[^a-z0-9\s-]/g, "").trim().replace(/[\s-]+/g, "-").slice(0, 80) || "section";
}

/** Removes anything that could run code. The page CSP blocks inline scripts too; this is a second line. */
export function sanitize(html: string): string {
  return html
    .replace(/<\s*(script|style|iframe|object|embed|link|meta|form|base)\b[\s\S]*?(<\s*\/\s*\1\s*>|$)/gi, "")
    .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/(href|src)\s*=\s*(["'])\s*(javascript|vbscript|data):[^"']*\2/gi, '$1="#"');
}

export function plain(html: string): string {
  return html.replace(/<\/?(a|b|strong|em|i|u|s|code|span|mark|sub|sup|abbr|small)\b[^>]*>/gi, "").replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&")
    .replace(/\s+/g, " ").trim();
}

const PENDING = /^\s*(\*\*|__)?pending:?(\*\*|__)?:?\s*/i;

/**
 * Resolves a link found in page `pageId` (e.g. "gmat/plan"). Relative links to other .md pages become hash routes;
 * other relative links are left as they are; absolute URLs open in a new tab.
 */
export function rewriteHref(href: string, pageId: string): { href: string; external: boolean } {
  if (/^[a-z][a-z0-9+.-]*:/i.test(href)) return { href, external: /^https?:/i.test(href) };
  if (href.startsWith("#")) return { href: `#/${pageId}/@${href.slice(1)}`, external: false };
  const [path, anchor] = href.split("#");
  if (/\.md$/i.test(path)) {
    const base = dirname(pageId);
    const target = path.startsWith("/") ? path.slice(1) : normalize(`${base}/${path}`);
    const id = target.replace(/\.md$/i, "");
    return { href: `#/${id}${anchor ? `/@${anchor}` : ""}`, external: false };
  }
  return { href, external: false };
}

/** Renders a page body. `pageId` is its path without .md, used to resolve relative links. `dropTitle` removes a leading H1 equal to the page title. */
export function render(src: string, pageId = "", dropTitle?: string): Rendered {
  const env = {};
  // Obsidian-style [[page]] links (used in the interview wiki) become relative .md links.
  src = src.replace(/\[\[([a-z0-9][\w-]*)(?:\|([^\]]+))?\]\]/gi, (_m, name: string, text?: string) => `[${text || name}](${name}.md)`);
  const tokens = md.parse(src, env);
  const toc: TocItem[] = [];
  const headings: string[] = [];
  const pending: string[] = [];
  const used = new Set<string>();

  // A leading "# Title" duplicates the page header.
  const firstHeading = tokens.findIndex((t) => t.type !== "html_block" || t.content.trim() !== "");
  if (firstHeading >= 0 && tokens[firstHeading].type === "heading_open" && tokens[firstHeading].tag === "h1") {
    const t = tokens[firstHeading + 1]?.content?.trim() || "";
    if (dropTitle === undefined || norm(t) === norm(dropTitle)) tokens.splice(firstHeading, 3);
  }

  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    if (t.type === "heading_open") {
      const inl = tokens[i + 1];
      const txt = plain(md.renderer.renderInline(inl.children || [], md.options, env));
      let id = slugify(txt);
      for (let n = 2; used.has(id); n++) id = `${slugify(txt)}-${n}`;
      used.add(id);
      t.attrSet("id", id);
      const level = +t.tag.slice(1);
      headings.push(txt);
      if (level <= 3) toc.push({ id, text: txt, level });
    } else if (t.type === "blockquote_open") {
      const inl = tokens.slice(i + 1).find((x) => x.type === "inline");
      if (inl && PENDING.test(inl.content)) {
        t.attrJoin("class", "callout pending");
        t.attrSet("role", "note");
        let depth = 0, j = i, body = "";
        for (; j < tokens.length; j++) {
          if (tokens[j].type === "blockquote_open") depth++;
          if (tokens[j].type === "blockquote_close" && --depth === 0) break;
          if (tokens[j].type === "inline") body += (body ? " " : "") + tokens[j].content;
        }
        pending.push(body.replace(PENDING, "").replace(/[*_`]/g, "").trim());
        // Mark the label so it can be styled.
        const first = inl.children?.find((c) => c.type === "text" && PENDING.test(c.content));
        if (first) {
          first.content = first.content.replace(PENDING, "");
          const label = new (Object.getPrototypeOf(first).constructor)("html_inline", "", 0);
          label.content = '<b class="clab">Pending</b> ';
          inl.children!.splice(0, 0, label);
          // Remove a leading empty strong ("**Pending:**" leaves strong_open/close around nothing).
          strip(inl.children!);
        }
      }
    } else if (t.type === "inline" && t.children) {
      for (const c of t.children) {
        if (c.type === "link_open") {
          const r = rewriteHref(String(c.attrGet("href") ?? ""), pageId);
          c.attrSet("href", r.href);
          if (r.external) { c.attrSet("target", "_blank"); c.attrSet("rel", "noopener noreferrer"); }
        }
      }
    } else if (t.type === "table_open") {
      t.attrJoin("class", "tbl");
    }
  }
  const html = sanitize(md.renderer.render(tokens, md.options, env)).trim()
    .replace(/<table class="tbl">/g, '<div class="tablewrap"><table>').replace(/<\/table>/g, "</table></div>");
  return { html, toc, text: plain(html), pending, headings };
}

function strip(children: { type: string; content: string }[]) {
  for (let k = 0; k < children.length - 1; k++) {
    const a = children[k];
    const empty = (x: { type: string; content: string }) => x.type === "text" && x.content.trim() === "";
    if (a.type === "strong_open" || a.type === "em_open") {
      let m = k + 1;
      while (m < children.length && empty(children[m])) m++;
      if (children[m] && children[m].type === a.type.replace("open", "close")) { children.splice(k, m - k + 1); k--; }
    }
  }
}

const norm = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

/** Inline Markdown (notes in YAML rows): bold, italics, code, links. */
export function inline(src: string | undefined | null): string {
  if (!src) return "";
  return sanitize(md.renderInline(String(src)));
}
