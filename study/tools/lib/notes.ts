/** Parser for notes.md: sections of typed blocks (docs/SPEC.md §8.1). Pure, no file access. */

export type RawBlock =
  | { t: "md"; text: string }
  | { t: "box"; kind: BoxKind; title?: string; text: string }
  | { t: "img"; src: string; caption: string; width?: number }
  | { t: "figure"; id: string; caption?: string }
  | { t: "see"; ref: string; text?: string }
  | { t: "practice"; id: string };

export const BOX_KINDS = ["key", "pitfall", "example", "question", "answer", "cards"] as const;
export type BoxKind = (typeof BOX_KINDS)[number];

export interface RawSection {
  id: string;
  title: string;
  concepts: string[];
  source?: string;
  blocks: RawBlock[];
  line: number;
}

export interface NotesIssue { line: number; message: string }

export function parseAttrs(src: string | undefined): Record<string, string> {
  const out: Record<string, string> = {};
  if (!src) return out;
  for (const m of src.matchAll(/#([^\s}"]+)|([a-zA-Z_][\w-]*)=(?:"((?:[^"\\]|\\.)*)"|([^\s}]+))/g)) {
    if (m[1]) out.id = m[1];
    else out[m[2]] = (m[3] ?? m[4] ?? "").replace(/\\"/g, '"');
  }
  return out;
}

export function slug(s: string): string {
  return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 48) || "x";
}

export function parseNotes(src: string, topicId: string): { sections: RawSection[]; issues: NotesIssue[] } {
  const lines = src.replace(/\r\n/g, "\n").split("\n");
  const sections: RawSection[] = [];
  const issues: NotesIssue[] = [];
  let cur: RawSection | null = null;
  let buf: string[] = [];
  const flush = () => {
    const text = buf.join("\n").trim();
    buf = [];
    if (!text) return;
    if (!cur) { issues.push({ line: 1, message: "text before the first '## ' section heading" }); return; }
    cur.blocks.push({ t: "md", text });
  };
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const h = /^##\s+(.+?)\s*(\{[^}]*\})?\s*$/.exec(line);
    if (h && !line.startsWith("###")) {
      flush();
      const a = parseAttrs(h[2]);
      cur = {
        id: a.id || `${topicId}/${slug(h[1])}`,
        title: h[1].trim(),
        concepts: (a.concepts || "").split(/\s+/).filter(Boolean),
        source: a.source,
        blocks: [],
        line: i + 1,
      };
      sections.push(cur);
      continue;
    }
    const open = /^:::([a-z]+)\s*(\{[^}]*\})?\s*$/.exec(line);
    if (open) {
      flush();
      const kind = open[1] as BoxKind;
      const a = parseAttrs(open[2]);
      const body: string[] = [];
      let j = i + 1;
      while (j < lines.length && !/^:::\s*$/.test(lines[j])) body.push(lines[j++]);
      if (j >= lines.length) issues.push({ line: i + 1, message: `':::${kind}' is never closed with ':::'` });
      if (!(BOX_KINDS as readonly string[]).includes(kind)) issues.push({ line: i + 1, message: `unknown block ':::${kind}'` });
      else if (cur) cur.blocks.push({ t: "box", kind, title: a.title, text: body.join("\n").trim() });
      else issues.push({ line: i + 1, message: "block before the first section heading" });
      i = j;
      continue;
    }
    const leaf = /^::([a-z]+)\s*(\{[^}]*\})\s*$/.exec(line);
    if (leaf) {
      flush();
      const a = parseAttrs(leaf[2]);
      if (!cur) { issues.push({ line: i + 1, message: "directive before the first section heading" }); continue; }
      if (leaf[1] === "figure" && a.id) cur.blocks.push({ t: "figure", id: a.id, caption: a.caption });
      else if (leaf[1] === "see" && a.ref) cur.blocks.push({ t: "see", ref: a.ref, text: a.text });
      else if (leaf[1] === "practice" && a.id) cur.blocks.push({ t: "practice", id: a.id });
      else issues.push({ line: i + 1, message: `unknown or incomplete directive '::${leaf[1]}'` });
      continue;
    }
    const img = /^!\[([^\]]*)\]\(([^)\s]+)\)\s*(\{[^}]*\})?\s*$/.exec(line);
    if (img) {
      flush();
      const a = parseAttrs(img[3]);
      if (cur) cur.blocks.push({ t: "img", caption: img[1], src: img[2], width: a.width ? +a.width : undefined });
      continue;
    }
    buf.push(line);
  }
  flush();
  const seen = new Set<string>();
  for (const s of sections) {
    if (seen.has(s.id)) issues.push({ line: s.line, message: `duplicate section id '${s.id}'` });
    seen.add(s.id);
  }
  return { sections, issues };
}
