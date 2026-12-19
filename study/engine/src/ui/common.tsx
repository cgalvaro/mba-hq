import type { ComponentChildren } from "preact";
import { useEffect, useState } from "preact/hooks";

/** Renders HTML produced and sanitised by the build. */
export function Html({ html, tag = "div", class: cls }: { html?: string; tag?: "div" | "span" | "p" | "li" | "h2" | "h3"; class?: string }) {
  const Tag = tag as any;
  return <Tag class={cls} dangerouslySetInnerHTML={{ __html: html || "" }} />;
}

export function Seg<V extends string | number>({ value, options, onChange, label, class: cls }: { value: V; options: [V, ComponentChildren][]; onChange: (v: V) => void; label?: string; class?: string }) {
  return (
    <div class={"seg" + (cls ? " " + cls : "")} role="group" aria-label={label}>
      {options.map(([v, l]) => (
        <button type="button" class={v === value ? "on" : ""} aria-pressed={v === value} onClick={() => onChange(v)}>{l}</button>
      ))}
    </div>
  );
}

/** A number field with − and + buttons. */
export function Stepper({ value, min, max, step = 1, onChange, label, small }: { value: number; min: number; max: number; step?: number; onChange: (v: number) => void; label: string; small?: boolean }) {
  const clamp = (v: number) => Math.min(max, Math.max(min, Math.round(v / step) * step));
  const fix = (v: number) => +clamp(v).toFixed(step < 1 ? 2 : 0);
  return (
    <span class={"stepper" + (small ? " sm" : "")}>
      <button type="button" aria-label={`${label} −`} disabled={value <= min} onClick={() => onChange(fix(value - step))}>{Icon.minus}</button>
      <input type="number" inputMode="decimal" aria-label={label} min={min} max={max} step={step} value={value}
        onChange={(e) => { const v = parseFloat((e.target as HTMLInputElement).value); onChange(isNaN(v) ? min : fix(v)); }} />
      <button type="button" aria-label={`${label} +`} disabled={value >= max} onClick={() => onChange(fix(value + step))}>{Icon.plus}</button>
    </span>
  );
}

/** The big back button used in page headers. */
export function Back({ href, children }: { href: string; children: ComponentChildren }) {
  return <a class="back" href={href}><span class="arr">{Icon.back}</span><span>{children}</span></a>;
}

export function go(path: string) { location.hash = path.startsWith("#") ? path : "#" + path; }

export function useRoute(): string[] {
  const read = () => location.hash.replace(/^#\/?/, "").split("/").filter(Boolean).map(decodeURIComponent);
  const [r, setR] = useState(read);
  useEffect(() => {
    const fn = () => { setR(read()); };
    addEventListener("hashchange", fn);
    return () => removeEventListener("hashchange", fn);
  }, []);
  return r;
}

export function useKeys(handler: (key: string) => void, deps: unknown[]) {
  useEffect(() => {
    const fn = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (e.metaKey || e.ctrlKey || e.altKey || (el && /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))) return;
      handler(e.key);
    };
    addEventListener("keydown", fn);
    return () => removeEventListener("keydown", fn);
  }, deps);
}

/** Progress meter: the light part is what has been seen, the solid part what is right. */
export function Bar({ value, total, ok, class: cls }: { value: number; total: number; ok?: number; class?: string }) {
  const p = total ? Math.round((100 * value) / total) : 0;
  const g = total && ok != null ? Math.round((100 * ok) / total) : 0;
  return (
    <span class={"meter" + (cls ? " " + cls : "")} role="img" aria-label={ok != null ? `${ok}/${total}` : `${value}/${total}`}>
      <i style={{ width: p + "%" }} />
      {ok != null && <b style={{ width: g + "%" }} />}
    </span>
  );
}

/** Initials for the subject seal: "Project Management" → PM, "Sistemas de Producción y Fabricación" → SPF. */
export function initials(title: string): string {
  const w = title.replace(/\(.*?\)/g, "").split(/\s+/).filter((x) => /^[A-ZÁÉÍÓÚÑ]/.test(x));
  return (w.length ? w : title.split(/\s+/)).slice(0, 3).map((x) => x[0]).join("").toUpperCase();
}

/** Topic code from its title: "Q1 Number properties" → "Q1". */
export function topicCode(title: string, i: number): string {
  const m = title.match(/^([A-Z]{1,2}\d+)\s/);
  return m ? m[1] : String(i + 1);
}

const svg = (d: ComponentChildren, cls = "ic") => <svg class={cls} viewBox="0 0 24 24" aria-hidden="true">{d}</svg>;

export const Icon = {
  search: svg(<><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></>),
  theme: svg(<><circle cx="12" cy="12" r="8" /><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor" /></>),
  user: svg(<><circle cx="12" cy="8" r="4" /><path d="M4 20c1.5-4 4.5-6 8-6s6.5 2 8 6" /></>),
  back: svg(<path d="M19 12H5M11 6l-6 6 6 6" />),
  fwd: svg(<path d="M5 12h14M13 6l6 6-6 6" />),
  left: svg(<path d="M15 5l-7 7 7 7" />),
  right: svg(<path d="M9 5l7 7-7 7" />),
  check: svg(<path d="M5 12.5l4.5 4.5L19 7.5" />),
  x: svg(<path d="M6 6l12 12M18 6L6 18" />),
  chat: svg(<><path d="M4 5h16v11H9l-5 4z" /><path d="M8 9h8M8 12h5" /></>),
  spark: svg(<path d="M12 3l1.8 5.4L19 10l-5.2 1.6L12 17l-1.8-5.4L5 10l5.2-1.6zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z" />),
  star: svg(<path d="M12 3.5l2.7 5.5 6 .9-4.4 4.2 1 6-5.3-2.8-5.3 2.8 1-6L3.3 9.9l6-.9z" />),
  book: svg(<><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z" /><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5" /></>),
  cards: svg(<><rect x="3" y="7" width="13" height="14" rx="2" /><path d="M8 3h11a2 2 0 0 1 2 2v12" /></>),
  quiz: svg(<><circle cx="12" cy="12" r="9" /><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6M12 17h.01" /></>),
  pencil: svg(<><path d="M4 20h4L19 9l-4-4L4 16z" /><path d="M13.5 6.5l4 4" /></>),
  clock: svg(<><circle cx="12" cy="13" r="8" /><path d="M12 9v4l2.5 2.5M9 2h6" /></>),
  play: svg(<path d="M7 4.5v15l12-7.5z" />),
  pause: svg(<><rect x="6" y="4.5" width="4" height="15" rx="1" /><rect x="14" y="4.5" width="4" height="15" rx="1" /></>),
  restart: svg(<><path d="M4 12a8 8 0 1 0 2.4-5.7" /><path d="M4 4v4h4" /></>),
  plus: svg(<path d="M12 5v14M5 12h14" />),
  minus: svg(<path d="M5 12h14" />),
  bulb: svg(<><path d="M9 18h6M10 21h4" /><path d="M12 3a6 6 0 0 0-3.6 10.8c.6.5 1 1.2 1 2V16h5.2v-.2c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z" /></>),
  alert: svg(<><path d="M12 3l9.5 17h-19z" /><path d="M12 10v4M12 17.5h.01" /></>),
  flask: svg(<><path d="M9 3h6M10 3v6L4.5 19A1.5 1.5 0 0 0 5.8 21h12.4a1.5 1.5 0 0 0 1.3-2L14 9V3" /><path d="M7.5 15h9" /></>),
  hand: svg(<><circle cx="12" cy="12" r="9" /><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6M12 17h.01" /></>),
  link: svg(<><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" /><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" /></>),
  ext: svg(<><path d="M14 4h6v6M20 4l-9 9" /><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" /></>),
  copy: svg(<><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3" /></>),
  target: svg(<><circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="4.5" /><circle cx="12" cy="12" r=".8" fill="currentColor" /></>),
  list: svg(<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01" />),
  bookmark: svg(<path d="M6 3.5h12v17l-6-4.2-6 4.2z" />),
  bookmarkOn: svg(<path d="M6 3.5h12v17l-6-4.2-6 4.2z" fill="currentColor" />),
  log: svg(<><path d="M5 4h11l3 3v13H5z" /><path d="M9 10l6 6M15 10l-6 6" /></>),
  layers: svg(<><path d="M12 3l9 5-9 5-9-5z" /><path d="M3 13l9 5 9-5" /></>),
  home: svg(<><path d="M4 11l8-7 8 7" /><path d="M6 9.5V20h12V9.5" /></>),
  sort: svg(<path d="M8 4v16M4 8l4-4 4 4M16 20V4M12 16l4 4 4-4" />),
};

/** The mba-hq brand mark: three book spines and a leaning one, in a rounded square. Same as the dashboard. */
export function Mark({ size = 28 }: { size?: number }) {
  return (
    <svg class="brand" width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="9" class="b-bg" />
      <rect x="8" y="9" width="3.6" height="15" rx="1.2" class="b-sp" />
      <rect x="13" y="7" width="3.6" height="17" rx="1.2" class="b-sp" />
      <rect x="18" y="10" width="3.6" height="14" rx="1.2" class="b-sp" opacity=".7" transform="rotate(-16 21.6 24)" />
      <rect x="7" y="24.6" width="18" height="1.6" rx=".8" class="b-sp" />
    </svg>
  );
}

