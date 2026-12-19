import { useEffect, useState } from "preact/hooks";
import { countdown, daysBetween, fmtDate } from "../core/dates.ts";
import { groupLabel } from "../core/search.ts";
import type { CPage, SectionId, Track } from "../types.ts";
import { data, today } from "./state.ts";
import { LUCIDE, type IconName } from "./lucide.ts";

/** Renders HTML produced and sanitised by the build. */
export function Html({ html, class: cls }: { html?: string; class?: string }) {
  return <div class={cls} dangerouslySetInnerHTML={{ __html: html || "" }} />;
}

export function go(path: string) { location.hash = path.startsWith("#") ? path : "#" + path; }

/** Hash route as segments: "#/gmat/plan/@study-blocks" → ["gmat", "plan", "@study-blocks"]. */
export function useRoute(): string[] {
  const read = () => location.hash.replace(/^#\/?/, "").split("/").filter(Boolean).map((s) => { try { return decodeURIComponent(s); } catch { return s; } });
  const [r, setR] = useState(read);
  useEffect(() => {
    const fn = () => setR(read());
    addEventListener("hashchange", fn);
    return () => removeEventListener("hashchange", fn);
  }, []);
  return r;
}

export const TRACKS: Track[] = ["gmat", "scholarships", "mba", "profile"];
const DEFAULT_NAME: Record<Track, string> = { gmat: "GMAT", scholarships: "Scholarships", mba: "MBA", profile: "Profile" };
export const trackName = (t: Track) => data.tracks.find((k) => k.id === t)?.name || DEFAULT_NAME[t];
export const trackInfo = (t: Track) => data.tracks.find((k) => k.id === t);
export const isTrack = (s: string): s is Track => (TRACKS as string[]).includes(s);

/** Where a page lives, for breadcrumbs: its track page, or the plan for strategy pages. */
export function home(section: SectionId): { href: string; label: string } {
  return section === "strategy" ? { href: "#/plan", label: "Plan" } : { href: `#/${section}`, label: trackName(section) };
}
export const pageWhere = (p: CPage) => [home(p.section).label, ...p.group.map(groupLabel)];

/** Track identity: a small marker, never a fill or border. */
export const Dot = ({ track }: { track: Track | "life" }) => <i class={`dot tr-${track}`} aria-hidden="true" />;

/** Due date chip: "20 Dec", amber within three days, red when overdue. */
export function DueChip({ date, done }: { date: string; done?: boolean }) {
  const d = daysBetween(today, date);
  const cls = done ? "" : d < 0 ? " over" : d <= 3 ? " soon" : "";
  const label = done ? fmtDate(date, true) : d < 0 ? "Overdue" : d === 0 ? "Today" : d === 1 ? "Tomorrow" : fmtDate(date, true);
  return <span class={"due num" + cls} title={`${fmtDate(date)}, ${countdown(d).toLowerCase()}`}>{label}</span>;
}

/** One outline icon set (Lucide), one stroke width, one size grid. */
export function I({ n, class: cls }: { n: IconName; class?: string }) {
  return <svg class={"ic" + (cls ? " " + cls : "")} viewBox="0 0 24 24" aria-hidden="true" dangerouslySetInnerHTML={{ __html: LUCIDE[n] }} />;
}
export const Icon = {
  search: <I n="search" />, theme: <I n="moon" />, right: <I n="chevron-right" />, down: <I n="chevron-down" />, left: <I n="chevron-left" />,
  fwd: <I n="arrow-right" />, back: <I n="arrow-left" />, check: <I n="check" />, ext: <I n="external-link" />, copy: <I n="copy" />,
  doc: <I n="file-text" />, ask: <I n="message-circle-question" />, x: <I n="x" />, map: <I n="map" />,
};
export const TRACK_ICON: Record<Track | "life", IconName> = { gmat: "notebook-pen", scholarships: "award", mba: "graduation-cap", profile: "user-round", life: "flag" };

/** The brand mark: three book spines and a leaning one, in a rounded square. */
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

/** A photo by key, or the school photo whose `match` words appear in a page id. */
export function photo(key: string) { return data.photos?.[key]; }
export function schoolPhoto(pageId: string) {
  const slug = pageId.split("/").pop() || "";
  return Object.values(data.photos || {}).find((p) => p.match?.some((w) => slug.split("-").includes(w)));
}

export interface Crumb { href?: string; label: string }
/** Home / MBA / Schools / Harvard Business School. The last item is the current page. */
export function Crumbs({ items, light }: { items: Crumb[]; light?: boolean }) {
  return (
    <nav class={"crumbs" + (light ? " light" : "")} aria-label="Breadcrumb">
      <a href="#/"><I n="house" /><span class="sr">Home</span></a>
      {items.map((c, i) => (
        <>
          <I n="chevron-right" class="sep" />
          {c.href && i < items.length - 1 ? <a href={c.href}>{c.label}</a> : <span aria-current={i === items.length - 1 ? "page" : undefined}>{c.label}</span>}
        </>
      ))}
    </nav>
  );
}

/** Section heading with its icon. */
export function SecH({ icon, title, id, children }: { icon: IconName; title: string; id?: string; children?: preact.ComponentChildren }) {
  return (
    <header class="sec-h">
      <h2 id={id}><span class="sh-ic"><I n={icon} /></span>{title}</h2>
      {children}
    </header>
  );
}

/** Page header: a photo with a soft scrim and the title, status and main action on top. Falls back to a tonal wash. */
export function Banner({ photoKey, img, crumbs, kicker, kickerIcon, title, lead, action, compact, overlap }: {
  photoKey?: string; img?: { src: string; alt: string; pos?: string }; crumbs: Crumb[]; kicker?: string; kickerIcon?: IconName;
  title: string; lead?: string; action?: preact.ComponentChildren; compact?: boolean; overlap?: boolean;
}) {
  const p = img || (photoKey ? photo(photoKey) : undefined);
  return (
    <section class={"banner" + (p ? " has-photo" : " no-photo") + (compact ? " compact" : "") + (overlap ? " overlap" : "")}>
      {p && <div class="bn-media"><img src={p.src} alt={p.alt} style={p.pos ? { objectPosition: p.pos } : undefined} /></div>}
      <div class="wrap bn-inner">
        <Crumbs items={crumbs} light={!!p} />
        <div class="bn-text">
          {kicker && <p class="kicker">{kickerIcon && <I n={kickerIcon} />}{kicker}</p>}
          <h1>{title}</h1>
          {lead && <p class="lead">{lead}</p>}
        </div>
        {action && <div class="bn-act">{action}</div>}
      </div>
    </section>
  );
}

export type Kind = "guide" | "school" | "programme" | "draft" | "source" | "notes" | "strategy";
export const KIND: Record<Kind, { label: string; icon: IconName }> = {
  guide: { label: "Guide", icon: "book-open" }, school: { label: "School", icon: "landmark" }, programme: { label: "Programme", icon: "award" },
  draft: { label: "Draft", icon: "pen-line" }, source: { label: "Source", icon: "archive" }, notes: { label: "Notes", icon: "presentation" },
  strategy: { label: "Strategy", icon: "compass" },
};
export function kindOf(p: CPage): Kind {
  const g = p.group;
  if (g.includes("drafts")) return "draft";
  if (g.includes("sources")) return "source";
  if (g.includes("schools")) return "school";
  if (g.includes("programs")) return "programme";
  if (g.includes("workshop")) return "notes";
  if (p.section === "strategy") return "strategy";
  return "guide";
}
