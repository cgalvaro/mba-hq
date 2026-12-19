import { useEffect, useRef, useState } from "preact/hooks";
import { changesText, effective, toggled } from "../core/tasks.ts";
import type { CTask } from "../types.ts";
import { DueChip, Icon } from "./common.tsx";
import { clearOverrides, data, page, setTaskStatus, today, useStore } from "./state.ts";

function Check({ t }: { t: CTask }) {
  const o = useStore();
  const done = effective(t, o) === "done";
  return (
    <input class="check" type="checkbox" checked={done} aria-label={`${done ? "Mark not done" : "Mark done"}: ${t.title}`}
      onChange={() => setTaskStatus(t.id, toggled(t, o))} />
  );
}

/** Home rows: one line, the reason under it in muted text. */
export function TaskLine({ t, ask }: { t: CTask; ask?: boolean }) {
  const o = useStore();
  const st = effective(t, o);
  return (
    <li class={"tline" + (st === "done" ? " isdone" : "")}>
      {ask ? <span class="askic">{Icon.ask}</span> : <Check t={t} />}
      <a class="tl-body" href={`#/task/${encodeURIComponent(t.id)}`}>
        <span class="tl-title">{t.title}</span>
        {t.why && <span class="tl-why">{t.why}</span>}
      </a>
      {t.due && <DueChip date={t.due} done={st === "done"} />}
    </li>
  );
}

const STATE: Partial<Record<string, string>> = { "waiting-alvaro": "Your answer", blocked: "Blocked", doing: "In progress" };

/** Track rows: one line that expands in place to the reason, the detail and the page. */
export function TaskItem({ t, open: open0 }: { t: CTask; open?: boolean }) {
  const o = useStore();
  const [open, setOpen] = useState(!!open0);
  const ref = useRef<HTMLLIElement>(null);
  useEffect(() => {
    if (!open0) return;
    setOpen(true);
    ref.current?.scrollIntoView({ block: "center" });
    ref.current?.classList.add("flash");
    const id = setTimeout(() => ref.current?.classList.remove("flash"), 1600);
    return () => clearTimeout(id);
  }, [open0]);
  const st = effective(t, o);
  const p = t.page ? page(t.page) : undefined;
  const local = !!o[t.id];
  const id = `task-${t.id}`;
  return (
    <li ref={ref} id={id} class={"titem" + (st === "done" ? " isdone" : "") + (open ? " open" : "")}>
      <div class="ti-row">
        <Check t={t} />
        <button type="button" class="ti-toggle" aria-expanded={open} aria-controls={`${id}-more`} onClick={() => setOpen(!open)}>
          <span class="ti-title">{t.title}</span>
          <span class="ti-meta">
            {STATE[st] && <span class={`state s-${st}`}>{STATE[st]}</span>}
            {t.due && <DueChip date={t.due} done={st === "done"} />}
          </span>
          <span class="chev">{Icon.down}</span>
        </button>
      </div>
      {open && (
        <div class="ti-more" id={`${id}-more`}>
          {t.why && <p class="ti-why">{t.why}</p>}
          {t.notes && <p class="ti-notes">{t.notes}</p>}
          {(p || local) && (
            <p class="ti-links">
              {p && <a href={`#/${p.id}`}>{Icon.doc}<span>{p.title}</span></a>}
              {local && <span class="faint">Changed on this device</span>}
            </p>
          )}
          {!t.why && !t.notes && !p && <p class="faint">No more detail yet.</p>}
        </div>
      )}
    </li>
  );
}

async function copy(text: string): Promise<boolean> {
  try { await navigator.clipboard.writeText(text); return true; } catch { /* blocked in some iframes */ }
  try {
    const ta = document.createElement("textarea");
    ta.value = text; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta); ta.select();
    const ok = document.execCommand("copy");
    ta.remove();
    return ok;
  } catch { return false; }
}

/** Appears only when tasks were ticked on this device. */
export function Changes() {
  const o = useStore();
  const [state, setState] = useState<"" | "ok" | "fail">("");
  const n = Object.keys(o).length;
  if (!n) return null;
  const text = changesText(data.tasks, o, today);
  return (
    <div class="changes" role="status">
      <span class="num">{n} {n === 1 ? "change" : "changes"} on this device</span>
      <button type="button" class="btn sm" onClick={async () => setState((await copy(text)) ? "ok" : "fail")}>
        {Icon.copy}{state === "ok" ? "Copied" : "Copy for Claude"}
      </button>
      <button type="button" class="icon sm" title="Discard changes" aria-label="Discard local changes" onClick={() => { clearOverrides(); setState(""); }}>{Icon.x}</button>
      {state === "fail" && <textarea class="manual" readOnly value={text} aria-label="Changes to copy" />}
    </div>
  );
}
