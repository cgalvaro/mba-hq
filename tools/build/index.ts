/**
 * Builds dist/index.html: one self-contained page with all CSS, JS and public data (photos, GMAT study summary) inlined.
 *
 * Two modes:
 * - Public (default, what GitHub Pages serves): no personal content inside. The page asks for a GitHub token and
 *   loads the content from the daro-db repository (REMOTE below). Its only network requests go to api.github.com.
 * - Local (--root <dir>): the content tree at <dir> is embedded, for example ../daro-db/mba-hq. No sign-in, no
 *   network, works from file://. Never publish a local build: it holds personal data.
 *
 * Content with errors is left out and the build exits 1 after writing, so the page stays viewable.
 * Usage: tsx tools/build/index.ts [--root <dir>] [--out <file>]
 */
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { build } from "esbuild";
import type { CData, CRemote } from "../../engine/src/types.ts";
import { compileContent, loadContent, type Issue } from "../lib/load.ts";
import { loadPhotos } from "../lib/photos.ts";
import { studySummary } from "../../study/tools/summary.ts";

const args = process.argv.slice(2);
const opt = (name: string, def: string) => (args.includes(name) ? args[args.indexOf(name) + 1] : def);
const root = opt("--root", "");
const out = opt("--out", "dist/index.html");

/** Where the public build loads the content from. */
const REMOTE: CRemote = { owner: "cgalvaro", repo: "daro-db", branch: "main", dir: "mba-hq" };

const css = readFileSync("engine/src/styles.css", "utf8")
  .replace(/\/\*[\s\S]*?\*\//g, "").replace(/\s*\n\s*/g, "").replace(/\s*([{};,>])\s*/g, "$1").replace(/;}/g, "}");

/** JSON inside a <script> block: the only sequences that could end the block are neutralised. */
const embed = (v: unknown) => JSON.stringify(v).replace(/</g, "\\u003c").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");

/** Sets the theme before first paint, so a dark-theme reload does not flash white. Guarded for sandboxed iframes. */
const themeBoot = `(function(){var t=null;try{t=localStorage.getItem("mba-hq:theme")}catch(e){}var d=t?t==="dark":!!(window.matchMedia&&matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.dataset.theme=d?"dark":"light"})();`;

/** Favicon: the brand mark (book spines in a rounded square). */
const FAVICON = "data:image/svg+xml," + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="9" fill="#111216"/><g fill="#fff"><rect x="8" y="9" width="3.6" height="15" rx="1.2"/><rect x="13" y="7" width="3.6" height="17" rx="1.2"/><rect x="18" y="10" width="3.6" height="14" rx="1.2" opacity=".7" transform="rotate(-16 21.6 24)"/><rect x="7" y="24.6" width="18" height="1.6" rx=".8"/></g></svg>',
);

function page(dataJson: string, js: string, remote: boolean): string {
  const sha = (s: string) => createHash("sha256").update(s).digest("base64");
  const csp = [
    "default-src 'none'",
    `script-src 'sha256-${sha(js)}' 'sha256-${sha(themeBoot)}'`,
    "style-src 'unsafe-inline'",
    "img-src data:",
    ...(remote ? ["connect-src https://api.github.com"] : []),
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
<title>mba-hq</title>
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

async function main() {
  const issues: Issue[] = [];
  const loaded = root ? loadContent(root, issues) : compileContent({ paths: [], read: () => undefined }, issues);
  const data: CData = {
    ...loaded, ...loadPhotos(), study: studySummary("."), built: new Date().toISOString().slice(0, 10),
    ...(root ? {} : { remote: REMOTE }),
  };
  const r = await build({
    entryPoints: ["engine/src/main.tsx"],
    bundle: true,
    write: false,
    format: "iife",
    target: "es2020",
    minify: true,
    legalComments: "none",
    jsx: "automatic",
    jsxImportSource: "preact",
    logLevel: "warning",
  });
  const js = r.outputFiles[0].text;
  const json = embed(data);
  const html = page(json, js, !root);
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, html);
  const kb = (n: number) => `${(n / 1024).toFixed(0)} KB`;
  const errors = issues.filter((i) => i.level === "error");
  console.log(`${root ? `local build with the content of ${root}` : `public build, content from ${REMOTE.owner}/${REMOTE.repo}/${REMOTE.dir}`}`);
  console.log(`${out}: ${kb(html.length)} (engine ${kb(js.length)}, css ${kb(css.length)}, data ${kb(json.length)}). ${data.pages.length} pages, ${data.deadlines.length} deadlines, ${data.tasks.length} tasks, ${data.gmat.entries.length} GMAT entries, ${Object.keys(data.photos || {}).length} photos.`);
  if (errors.length) {
    console.error(`built with ${errors.length} content errors (left out of the page). Run npm run validate for details.`);
    process.exit(1);
  }
}

main().catch((e) => { console.error(e); process.exit(1); });
