import { groupLabel } from "../core/search.ts";
import type { CPage, SectionId } from "../types.ts";
import { I, Icon, KIND, kindOf, SecH } from "./common.tsx";
import { data, page } from "./state.ts";

interface Node { name: string; pages: CPage[]; children: Node[]; min: number }

/** Folders that hold raw material: shown last and collapsed. Drafts come first. */
const QUIET = new Set(["sources"]);
const FIRST = new Set(["drafts"]);

function tree(pages: CPage[]): Node {
  const root: Node = { name: "", pages: [], children: [], min: Infinity };
  for (const p of pages) {
    let n = root;
    for (const name of p.group) {
      let c = n.children.find((x) => x.name === name);
      if (!c) { c = { name, pages: [], children: [], min: Infinity }; n.children.push(c); }
      n = c;
    }
    n.pages.push(p);
  }
  const sort = (n: Node): number => {
    n.pages.sort((a, b) => a.order - b.order || a.title.localeCompare(b.title));
    const mins = n.children.map(sort);
    n.min = Math.min(...n.pages.map((p) => p.order), ...mins);
    n.children.sort((a, b) => +FIRST.has(b.name) - +FIRST.has(a.name) || +QUIET.has(a.name) - +QUIET.has(b.name) || a.min - b.min || a.name.localeCompare(b.name));
    return n.min;
  };
  sort(root);
  return root;
}
const count = (n: Node): number => n.pages.length + n.children.reduce((s, c) => s + count(c), 0);

function Row({ p }: { p: CPage }) {
  const k = kindOf(p);
  return (
    <li>
      <a class={`lrow k-${k}`} href={`#/${p.id}`}>
        <span class="lr-ic" title={KIND[k].label}><I n={KIND[k].icon} /></span>
        <span class="lr-text">
          <span class="lr-title">{p.title}</span>
          {p.summary && <span class="lr-sum">{p.summary}</span>}
          <span class="lr-meta">
            <span class="lr-kind">{KIND[k].label}</span>
            {p.asks ? <span class="asks num">{p.asks} open {p.asks === 1 ? "question" : "questions"}</span> : null}
            {!p.asks && p.status === "pending-input" && <span class="needs">Needs input</span>}
          </span>
        </span>
        {Icon.right}
      </a>
    </li>
  );
}

function Folder({ n, quiet }: { n: Node; quiet: boolean }) {
  const body = (
    <>
      {n.pages.length > 0 && <ul class="lrows">{n.pages.map((p) => <Row p={p} />)}</ul>}
      {n.children.map((c) => <Folder n={c} quiet={quiet || QUIET.has(c.name)} />)}
    </>
  );
  if (quiet) {
    return (
      <details class="lgroup quiet">
        <summary><span>{groupLabel(n.name)}</span><small class="num">{count(n)}</small>{Icon.down}</summary>
        {body}
      </details>
    );
  }
  return <div class={"lgroup" + (FIRST.has(n.name) ? " drafts" : "")}><h3 class="lg-h">{groupLabel(n.name)}{FIRST.has(n.name) && <span class="lg-note">Your work in progress</span>}</h3>{body}</div>;
}

/** A section's documents: top-level pages first, then folders as groups, raw sources collapsed. */
export function Library({ section, title = "Library", skip }: { section: SectionId; title?: string; skip?: string[] }) {
  const s = data.sections.find((x) => x.id === section);
  const pages = (s?.pages || []).map((id) => page(id)!).filter(Boolean);
  if (!pages.length) return null;
  const t = tree(pages);
  return (
    <section class="library" aria-labelledby={`lib-${section}`}>
      <SecH icon="library" title={title} id={`lib-${section}`} />
      {t.children.filter((c) => FIRST.has(c.name)).map((c) => <Folder n={c} quiet={false} />)}
      {t.pages.length > 0 && <div class="lgroup">{t.children.length > 0 && <h3 class="lg-h">Guides</h3>}<ul class="lrows">{t.pages.map((p) => <Row p={p} />)}</ul></div>}
      {t.children.filter((c) => !FIRST.has(c.name) && !(skip || []).includes(c.name)).map((c) => <Folder n={c} quiet={QUIET.has(c.name)} />)}
    </section>
  );
}
