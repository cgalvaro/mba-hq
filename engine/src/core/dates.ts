/** Date helpers. All dates are ISO "YYYY-MM-DD" strings compared as calendar days, in the browser's local time. Pure. */

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MONTHS_LONG = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

const pad = (n: number) => String(n).padStart(2, "0");
export function todayIso(now = new Date()): string {
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}
const utc = (iso: string) => Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10));

/** Whole days from `from` to `to` (positive when `to` is later). */
export function daysBetween(from: string, to: string): number {
  return Math.round((utc(to) - utc(from)) / 86400000);
}

/** "15 Jan 2027"; the year is dropped when `short` and it is the current year. */
export function fmtDate(iso: string, short = false, today = todayIso()): string {
  const d = +iso.slice(8, 10), m = +iso.slice(5, 7) - 1, y = iso.slice(0, 4);
  return `${d} ${MONTHS[m]}${short && y === today.slice(0, 4) ? "" : " " + y}`;
}
export const monthShort = (m: number) => MONTHS[m];
export const monthLong = (iso: string) => `${MONTHS_LONG[+iso.slice(5, 7) - 1]} ${iso.slice(0, 4)}`;

/** "Today", "Tomorrow", "in 12 days", "in 5 weeks", "in 4 months", "3 days ago". */
export function countdown(days: number): string {
  if (days === 0) return "Today";
  if (days === 1) return "Tomorrow";
  if (days === -1) return "Yesterday";
  const a = Math.abs(days);
  const y = Math.round(a / 365.25);
  const unit = a < 42 ? `${a} days` : a < 120 ? `${Math.round(a / 7)} weeks` : a < 548 ? `${Math.round(a / 30.4)} months` : y === 1 ? "about a year" : `${y} years`;
  return days > 0 ? `in ${unit}` : `${unit} ago`;
}

/** First day of the month of `iso`, shifted by `add` months. */
export function monthStart(iso: string, add = 0): string {
  const y = +iso.slice(0, 4), m = +iso.slice(5, 7) - 1 + add;
  const yy = y + Math.floor(m / 12), mm = ((m % 12) + 12) % 12;
  return `${yy}-${pad(mm + 1)}-01`;
}

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
/** "Saturday 20 December". */
export function fmtLong(iso: string): string {
  const wd = new Date(Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10))).getUTCDay();
  return `${DAYS[wd]} ${+iso.slice(8, 10)} ${MONTHS_LONG[+iso.slice(5, 7) - 1]}`;
}

/** Roadmap `when` ("YYYY", "YYYY-MM", "YYYY-MM-DD") as a comparable ISO day: a bare year sits mid-year, a bare month mid-month. */
export function whenIso(when: string): string {
  if (/^\d{4}$/.test(when)) return `${when}-07-01`;
  if (/^\d{4}-\d{2}$/.test(when)) return `${when}-15`;
  return when;
}
/** "2029", "Sep 2027", "13 Mar 2027". */
export function fmtWhen(when: string): string {
  if (/^\d{4}$/.test(when)) return when;
  if (/^\d{4}-\d{2}$/.test(when)) return `${MONTHS[+when.slice(5, 7) - 1]} ${when.slice(0, 4)}`;
  return fmtDate(when);
}
/** Position of a day inside its year, 0 to 1. */
export function yearFraction(iso: string): number {
  const y = +iso.slice(0, 4);
  return (utc(iso) - Date.UTC(y, 0, 1)) / (Date.UTC(y + 1, 0, 1) - Date.UTC(y, 0, 1));
}
