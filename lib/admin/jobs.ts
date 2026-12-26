import type { Job, Track } from "@/lib/admin/data";
import { closesWithin, isOutdated } from "./format.ts";

/** The jobs page keeps its whole state in the address, so a view can be bookmarked and exported as it is. */
export type JobParams = { status?: string; q?: string; board?: string; skill?: string; sort?: string; page?: string };

const HEARD_BACK = ["replied", "interview", "offer", "rejected"];

/** An application that was really sent, whatever happened to it afterwards. */
export function wasApplied(job: Job) {
  if (job.status === "queued" || job.status === "skipped") return false;
  return job.status === "applied" || HEARD_BACK.includes(job.status) || job.applied_on != null;
}

/** The employer answered, with a yes or a no. */
export const heardBack = (job: Job) => HEARD_BACK.includes(job.status);
export const isOpen = (job: Job) => job.status === "queued" && !isOutdated(job);

export const FILTERS: { key: string; label: string; match: (j: Job) => boolean }[] = [
  { key: "queued", label: "To apply", match: isOpen },
  { key: "applied", label: "Waiting", match: (j) => j.status === "applied" },
  { key: "replies", label: "Replies", match: (j) => ["replied", "interview", "offer"].includes(j.status) },
  { key: "done", label: "Closed", match: (j) => ["rejected", "skipped", "closed"].includes(j.status) || isOutdated(j) },
  { key: "all", label: "All", match: () => true },
];

type SortKey = "role" | "chance" | "distance" | "added" | "closes" | "applied";
const VALUE: Record<SortKey, (j: Job) => string | number | null> = {
  role: (j) => j.role.toLowerCase(),
  chance: (j) => j.chance,
  distance: (j) => (j.distance_km == null ? null : Number(j.distance_km)),
  added: (j) => j.found_on,
  closes: (j) => j.closes_on,
  applied: (j) => j.applied_on,
};

/** Sort choices, each in the direction people want first. A leading minus means highest or newest first. */
const SORT_LABEL: Record<string, string> = {
  "-added": "Newest first",
  "-chance": "Best chance",
  distance: "Nearest",
  closes: "Closing soon",
  "-applied": "Last applied",
  role: "Job title",
};
export const sortOptions = (track: Track) =>
  Object.entries(SORT_LABEL).filter(([key]) => key !== (track === "retail" ? "-chance" : "distance"));

function parseSort(sort: string | undefined, track: Track) {
  const wanted = sort && sort.replace(/^-/, "") in VALUE ? sort : track === "retail" ? "distance" : "-added";
  return { sort: wanted, key: wanted.replace(/^-/, "") as SortKey, down: wanted.startsWith("-") };
}

/** Rows without a value always go last, whichever way the column is sorted. */
function compare(key: SortKey, down: boolean) {
  return (a: Job, b: Job) => {
    const [x, y] = [VALUE[key](a), VALUE[key](b)];
    if (x === y) return 0;
    if (x == null) return 1;
    if (y == null) return -1;
    return (x < y ? -1 : 1) * (down ? -1 : 1);
  };
}

/** Everything the jobs page and its CSV export show for one set of address parameters. */
export function queryJobs(all: Job[], params: JobParams, track: Track) {
  const words = (params.q ?? "").toLowerCase().split(/\s+/).filter(Boolean);
  const skill = params.skill?.toLowerCase();
  const searched = all.filter((j) => {
    const text = [j.role, j.company, j.location, j.source, j.notes].join(" ").toLowerCase();
    return words.every((w) => text.includes(w)) && (!skill || j.skills.some((s) => s.toLowerCase() === skill));
  });
  const boards = [...new Set(all.map((j) => j.source).filter((s): s is string => !!s))].sort();
  const board = boards.find((b) => b === params.board);
  const onBoard = searched.filter((j) => !board || j.source === board);

  const filter = FILTERS.find((f) => f.key === params.status) ?? FILTERS[0];
  const { sort, key, down } = parseSort(params.sort, track);
  return {
    jobs: onBoard.filter(filter.match).sort(compare(key, down)),
    counts: Object.fromEntries(FILTERS.map((f) => [f.key, onBoard.filter(f.match).length])),
    filter,
    sort,
    boards,
    board,
  };
}

/** What to apply to next: closing within a week first, then best chance for data or nearest for retail. */
export function applyNext(jobs: Job[], track: Track) {
  const byValue = track === "retail" ? compare("distance", false) : compare("chance", true);
  return jobs.filter(isOpen).sort((a, b) => Number(closesWithin(b, 7)) - Number(closesWithin(a, 7)) || byValue(a, b));
}

/** A link to the jobs page with some parameters changed and the rest kept. */
export function jobsHref(params: JobParams, change: JobParams = {}, path = "/admin/jobs") {
  const next = new URLSearchParams(Object.entries({ ...params, page: undefined, ...change }).filter(([, v]) => v) as [string, string][]);
  return next.size ? `${path}?${next}` : path;
}

const CSV_COLUMNS = ["role", "company", "location", "distance_km", "source", "status", "chance", "found_on", "closes_on", "applied_on", "link", "notes"] as const;

/** Ad text comes from outside, so a cell that a spreadsheet would run as a formula is turned into plain text. */
export function toCsv(jobs: Job[]) {
  const cell = (value: unknown) => {
    const text = String(value ?? "");
    return `"${(/^[=+\-@\t\r]/.test(text) ? `'${text}` : text).replaceAll('"', '""')}"`;
  };
  return [CSV_COLUMNS.join(","), ...jobs.map((j) => CSV_COLUMNS.map((c) => cell(j[c])).join(","))].join("\r\n");
}
