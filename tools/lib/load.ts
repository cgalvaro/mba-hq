/** Reads a content tree from disk and compiles it (compile.ts). Node only: the app imports compile.ts directly. */
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { compileContent, type Files, type Issue, type Loaded } from "./compile.ts";

export { compileContent, splitFrontMatter, humanize, SECTIONS, type Files, type Issue, type Loaded } from "./compile.ts";

/** Every file under `root`, as relative "/" paths. node_modules and .git are skipped. */
export function fsFiles(root: string): Files {
  const paths: string[] = [];
  const walk = (dir: string, rel: string) => {
    if (!existsSync(dir) || !statSync(dir).isDirectory()) return;
    for (const name of readdirSync(dir)) {
      if (name === "node_modules" || name === ".git") continue;
      const p = join(dir, name);
      const r = rel ? `${rel}/${name}` : name;
      const st = statSync(p);
      if (st.isDirectory()) walk(p, r);
      else if (st.isFile()) paths.push(r);
    }
  };
  walk(root, "");
  return { paths, read: (p) => (existsSync(join(root, p)) ? readFileSync(join(root, p), "utf8") : undefined) };
}

export function loadContent(root = ".", issues: Issue[] = []): Loaded {
  return compileContent(fsFiles(root), issues);
}
