const TZ = "Australia/Sydney";

export function shortDate(iso: string | null) {
  if (!iso) return "";
  return new Date(iso.length === 10 ? `${iso}T00:00:00` : iso).toLocaleDateString("en-AU", { day: "numeric", month: "short", timeZone: TZ });
}

/** Today in Sydney as yyyy-mm-dd, the form every date column uses. */
export function today() {
  return new Date().toLocaleDateString("en-CA", { timeZone: TZ });
}

export function longToday() {
  return new Date().toLocaleDateString("en-AU", { weekday: "long", day: "numeric", month: "long", timeZone: TZ });
}

/** Whole days from today (Sydney) to a yyyy-mm-dd date; negative when past. */
export function daysUntil(date: string) {
  return Math.round((Date.parse(date) - Date.parse(today())) / 86_400_000);
}

export function timeAgo(iso: string) {
  const hours = Math.round((Date.now() - new Date(iso).getTime()) / 3_600_000);
  if (hours < 1) return "just now";
  if (hours < 24) return `${hours} h ago`;
  const days = Math.round(hours / 24);
  return days === 1 ? "yesterday" : `${days} days ago`;
}

/** How long a listing stays trusted after it was last found, matching the usual 30-day ad. */
const LISTING_DAYS = 30;

/** A job still waiting to be applied to whose ad has closed or is too old to trust. */
export function isOutdated(job: { status: string; closes_on: string | null; found_on: string }) {
  if (job.status !== "queued") return false;
  return job.closes_on ? daysUntil(job.closes_on) < 0 : daysUntil(job.found_on) < -LISTING_DAYS;
}

/** Closes today or within the next `days` days. */
export function closesWithin(job: { closes_on: string | null }, days: number) {
  if (!job.closes_on) return false;
  const left = daysUntil(job.closes_on);
  return left >= 0 && left <= days;
}

/** Monday (yyyy-mm-dd) of the week a date falls in, moved by whole weeks. */
export function weekStart(iso: string, shift = 0) {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7) + shift * 7);
  return d.toISOString().slice(0, 10);
}
