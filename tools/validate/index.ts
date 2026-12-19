/**
 * Checks the content tree and data/ files against the content contract (CLAUDE.md).
 * Errors (bad front matter, bad YAML rows, duplicate ids) fail; pages without front matter only warn.
 * The content lives in daro-db (mba-hq/), not in this repo: point --root at a checkout of it.
 * Usage: tsx tools/validate/index.ts --root <dir> [--quiet]   e.g. --root ../daro-db/mba-hq
 */
import { loadContent, type Issue } from "../lib/load.ts";

const args = process.argv.slice(2);
const root = args.includes("--root") ? args[args.indexOf("--root") + 1] : process.env.MBA_HQ_CONTENT || "../daro-db/mba-hq";
const quiet = args.includes("--quiet");

const issues: Issue[] = [];
const data = loadContent(root, issues);
const errors = issues.filter((i) => i.level === "error");
const warns = issues.filter((i) => i.level === "warn");

if (!quiet) for (const w of warns) console.warn(`warn   ${w.file}: ${w.message}`);
for (const e of errors) console.error(`error  ${e.file}: ${e.message}`);
console.log(`${data.pages.length} pages, ${data.deadlines.length} deadlines, ${data.tasks.length} tasks, ${data.tracks.length} tracks, ${data.roadmap.length} milestones, ${data.windows.length} windows, ${data.gmat.entries.length} GMAT log entries. ${errors.length} errors, ${warns.length} warnings.`);
if (errors.length) process.exit(1);
