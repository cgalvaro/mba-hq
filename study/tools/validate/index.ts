/**
 * Validates study content. Usage: tsx study/tools/validate/index.ts [slug ...] [--root content] [--quiet]
 * Exit 1 on errors. Warnings are grouped.
 */
import { CONTENT, listSubjects, loadSubject, type Issue } from "../lib/load.ts";
import { checkSubject, coverage } from "./checks.ts";
import { renderCheck } from "../build/compile.ts";

const argv = process.argv.slice(2);
let root = CONTENT;
const ri = argv.indexOf("--root");
if (ri >= 0) { root = argv[ri + 1] ?? CONTENT; argv.splice(ri, 2); }
const quiet = argv.includes("--quiet");
const args = argv.filter((a) => !a.startsWith("-"));
const slugs = args.length ? args : listSubjects(root);

let errors = 0;
for (const slug of slugs) {
  const issues: Issue[] = [];
  const ls = loadSubject(slug, issues, root);
  if (ls) { issues.push(...checkSubject(ls)); issues.push(...renderCheck(ls)); }
  const errs = issues.filter((i) => i.level === "error");
  const warns = issues.filter((i) => i.level === "warn");
  errors += errs.length;
  console.log(`${slug}: ${errs.length} errors, ${warns.length} warnings`);
  for (const i of errs) console.log(`  error  ${i.file}: ${i.message}`);
  if (!quiet) {
    const groups = new Map<string, number>();
    for (const w of warns) { const k = w.message.replace(/^[\w.]+: /, "").replace(/'[^']*'/g, "…"); groups.set(k, (groups.get(k) || 0) + 1); }
    for (const [k, n] of groups) console.log(`  warn   ${n} × ${k}`);
    if (ls) for (const l of coverage(ls)) console.log(`  ${l}`);
  }
}
if (!slugs.length) console.log(`no subjects under ${root}/`);
process.exit(errors ? 1 : 0);
