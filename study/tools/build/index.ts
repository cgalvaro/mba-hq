/**
 * Builds the study page: dist/<slug>/index.html, one self-contained file per subject (today only gmat).
 * No network requests, CSP, noindex. Tolerant: a topic part with errors (another session may be writing it)
 * is left out with a warning; subject-level errors fail the build.
 * Usage (from the repo root): tsx study/tools/build/index.ts [slug ...] [--root content] [--out dist]
 */
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { build } from "esbuild";
import { dropBrokenParts, listSubjects, loadSubject, type Issue } from "../lib/load.ts";
import { checkSubject } from "../validate/checks.ts";
import { compileSubject } from "./compile.ts";

const argv = process.argv.slice(2);
const opt = (name: string, def: string) => { const i = argv.indexOf(name); if (i < 0) return def; const v = argv[i + 1]; argv.splice(i, 2); return v ?? def; };
const ROOT = opt("--root", "content");
const OUT = opt("--out", "dist");
const WORK = ".work/study";
const HERE = "study/engine";

const css = readFileSync(join(HERE, "src/styles.css"), "utf8")
  .replace(/\/\*[\s\S]*?\*\//g, "").replace(/\s*\n\s*/g, "").replace(/\s*([{};:,])\s*/g, "$1").replace(/;}/g, "}");

/** Same theme key as the dashboard, set before first paint. Guarded: storage may be blocked. */
const themeBoot = `(function(){var t=null;try{t=localStorage.getItem("mba-hq:theme")}catch(e){}var d=t?t==="dark":!!(window.matchMedia&&matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.dataset.theme=d?"dark":"light"})();`;

const FAVICON = "data:image/svg+xml," + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="9" fill="#111216"/><g fill="#fff"><rect x="8" y="9" width="3.6" height="15" rx="1.2"/><rect x="13" y="7" width="3.6" height="17" rx="1.2"/><rect x="18" y="10" width="3.6" height="14" rx="1.2" opacity=".7" transform="rotate(-16 21.6 24)"/><rect x="7" y="24.6" width="18" height="1.6" rx=".8"/></g></svg>',
);

async function bundle(entry: string): Promise<string> {
  const r = await build({
    entryPoints: [entry], bundle: true, write: false, format: "iife", target: "es2020", minify: true, legalComments: "none",
    jsx: "automatic", jsxImportSource: "preact", alias: { "@study/figure-kit": resolve(HERE, "src/figures/kit.ts") }, logLevel: "warning",
  });
  return r.outputFiles[0].text;
}

/**
 * JSON inside a <script> block. Only "</" (which could close the block) and "<!--" are escaped, not every "<":
 * the data is mostly MathML, and escaping each tag would double its size.
 */
const embed = (v: unknown) => JSON.stringify(v).replace(/<\//g, "<\\/").replace(/<!--/g, "<\\u0021--").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");

function page(title: string, dataJson: string, js: string): string {
  const sha = (s: string) => createHash("sha256").update(s).digest("base64");
  const csp = [
    "default-src 'none'",
    `script-src 'sha256-${sha(js)}' 'sha256-${sha(themeBoot)}'`,
    "style-src 'unsafe-inline'",
    "img-src data:",
    "base-uri 'none'",
    "form-action 'none'",
  ].join("; ");
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="${csp}">
<meta name="referrer" content="no-referrer">
<meta name="robots" content="noindex, nofollow, noarchive">
<meta name="color-scheme" content="light dark">
<title>${title.replace(/[<&]/g, "")}</title>
<link rel="icon" href="${FAVICON}">
<script>${themeBoot}</script>
<style>${css}</style>
</head>
<body>
<div id="app"></div>
<script type="application/json" id="data">${dataJson}</script>
<script>${js}</script>
</body>
</html>
`;
}

const kb = (n: number) => `${(n / 1024).toFixed(0)} KB`;

async function main() {
  const args = argv.filter((a) => !a.startsWith("-"));
  const slugs = args.length ? args : listSubjects(ROOT);
  mkdirSync(WORK, { recursive: true });
  let failed = false;
  for (const slug of slugs) {
    const loadIssues: Issue[] = [];
    const ls = loadSubject(slug, loadIssues, ROOT);
    if (!ls) { failed = true; console.error(`${slug}: not built`); for (const e of loadIssues) console.error(`  ${e.file}: ${e.message}`); continue; }
    const issues = dropBrokenParts(ls, [...loadIssues, ...checkSubject(ls)], checkSubject);
    const data = await compileSubject(ls, issues, { tolerant: true });
    for (const w of issues.filter((i) => i.message.startsWith("left out") || i.level === "error")) console.warn(`  ${w.level}  ${w.file}: ${w.message}`);
    if (issues.some((i) => i.level === "error")) { failed = true; console.error(`${slug}: not built, subject-level errors`); continue; }
    const figures = ls.topics.flatMap((t) => t.figures);
    const entry = join(WORK, `entry-${slug}.ts`);
    const rel = (f: string) => "./" + relative(WORK, f).replace(/\\/g, "/");
    writeFileSync(entry, [
      `import { boot } from ${JSON.stringify(rel(join(HERE, "src/main.tsx")))};`,
      ...figures.map((f, i) => `import f${i} from ${JSON.stringify(rel(f))};`),
      `boot([${figures.map((_, i) => `f${i}`).join(", ")}]);`,
      "",
    ].join("\n"));
    const js = await bundle(entry);
    const json = embed(data);
    const html = page(`${data.subject.title} study · mba-hq`, json, js);
    mkdirSync(join(OUT, slug), { recursive: true });
    writeFileSync(join(OUT, slug, "index.html"), html);
    const nQ = data.topics.reduce((s, t) => s + t.questions.length, 0);
    const nX = data.topics.reduce((s, t) => s + t.exercises.length, 0);
    const written = data.topics.filter((t) => t.state === "written").length;
    console.log(`${OUT}/${slug}/index.html: ${kb(html.length)} (engine ${kb(js.length)}, css ${kb(css.length)}, data ${kb(json.length)}). ${data.topics.length} topics (${written} written), ${nQ} questions, ${nX} exercises, ${Object.keys(data.stimuli).length} stimuli, ${figures.length} figures.`);
  }
  if (failed) process.exit(1);
}

main().catch((e) => { console.error(e); process.exit(1); });
