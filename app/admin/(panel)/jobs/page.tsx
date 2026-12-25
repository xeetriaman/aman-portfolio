import Link from "next/link";
import { JobTable } from "@/components/admin/job-table";
import { Empty, PageTitle } from "@/components/admin/section";
import { getJobs, type Job, type Track } from "@/lib/admin/data";
import { isOutdated } from "@/lib/admin/format";
import { getTrack } from "@/lib/admin/track";
import { cn } from "@/lib/utils";

const FILTERS: { key: string; label: string; match: (j: Job) => boolean }[] = [
  { key: "queued", label: "To apply", match: (j) => j.status === "queued" && !isOutdated(j) },
  { key: "applied", label: "Applied", match: (j) => j.status === "applied" },
  { key: "replies", label: "Replies", match: (j) => ["replied", "interview", "offer"].includes(j.status) },
  { key: "done", label: "Closed", match: (j) => ["rejected", "skipped", "closed"].includes(j.status) || isOutdated(j) },
  { key: "all", label: "All", match: () => true },
];

type Sort = { key: string; label: string; compare: (a: Job, b: Job) => number };
const NEWEST: Sort = { key: "newest", label: "Newest", compare: () => 0 }; // already newest first from the database
// Jobs with a closing date come first, soonest first; open-ended ads after.
const CLOSING: Sort = { key: "closing", label: "Closing soon", compare: (a, b) => (a.closes_on ?? "9999").localeCompare(b.closes_on ?? "9999") };
const SORTS: Record<Track, Sort[]> = {
  data: [NEWEST, { key: "chance", label: "Best chance", compare: (a, b) => (b.chance ?? 0) - (a.chance ?? 0) }, CLOSING],
  retail: [{ key: "nearest", label: "Nearest", compare: (a, b) => (a.distance_km ?? 99) - (b.distance_km ?? 99) }, NEWEST, CLOSING],
};

type Params = { status?: string; sort?: string; board?: string };

/** Link to this page with one parameter changed and the others kept. */
function hrefWith(params: Params, change: Params) {
  const next = new URLSearchParams(Object.entries({ ...params, ...change }).filter(([, v]) => v) as [string, string][]);
  const qs = next.toString();
  return qs ? `/admin/jobs?${qs}` : "/admin/jobs";
}

function Choice({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      aria-current={active ? "true" : undefined}
      className={cn("rounded-md px-2.5 py-1.5", active ? "bg-secondary font-semibold" : "text-muted-foreground hover:text-foreground")}
    >
      {children}
    </Link>
  );
}

export default async function JobsPage({ searchParams }: { searchParams: Promise<Params> }) {
  const [params, track] = await Promise.all([searchParams, getTrack()]);
  const all = await getJobs(track);
  const active = FILTERS.find((f) => f.key === params.status) ?? FILTERS[0];
  const sort = SORTS[track].find((s) => s.key === params.sort) ?? SORTS[track][0];
  const matching = all.filter(active.match);
  const boards = [...new Set(matching.map((j) => j.source).filter(Boolean))].sort() as string[];
  const board = boards.find((b) => b === params.board);
  const jobs = matching.filter((j) => !board || j.source === board).sort(sort.compare);

  return (
    <>
      <PageTitle title={track === "retail" ? "Retail jobs" : "Data jobs"}>
        Change a status and it saves straight away. Ads that have closed, or were found over 30 days ago, move to Closed by themselves.
      </PageTitle>

      <nav aria-label="Filter by status" className="mt-6 flex gap-5 overflow-x-auto border-b text-sm [scrollbar-width:none]">
        {FILTERS.map((f) => (
          <Link
            key={f.key}
            href={hrefWith(params, { status: f.key, board: undefined })}
            aria-current={f === active ? "true" : undefined}
            className={cn(
              "-mb-px shrink-0 border-b-2 py-2.5 transition-colors",
              f === active ? "border-primary font-semibold" : "border-transparent text-muted-foreground hover:text-foreground"
            )}
          >
            {f.label} <span className="ml-1 tabular-nums text-muted-foreground">{all.filter(f.match).length}</span>
          </Link>
        ))}
      </nav>

      <div className="my-3 flex flex-wrap items-center gap-x-6 gap-y-1 text-sm">
        <div role="group" aria-label="Sort jobs" className="flex flex-wrap items-center">
          {SORTS[track].map((s) => (
            <Choice key={s.key} href={hrefWith(params, { sort: s.key })} active={s === sort}>
              {s.label}
            </Choice>
          ))}
        </div>
        {boards.length > 1 && (
          <div role="group" aria-label="Filter by job board" className="flex flex-wrap items-center md:ml-auto">
            <Choice href={hrefWith(params, { board: undefined })} active={!board}>
              All boards
            </Choice>
            {boards.map((b) => (
              <Choice key={b} href={hrefWith(params, { board: b })} active={b === board}>
                {b}
              </Choice>
            ))}
          </div>
        )}
      </div>

      {jobs.length ? <JobTable jobs={jobs} track={track} /> : <Empty>No {track} jobs here. Pick another status above, or wait for the next job search.</Empty>}
    </>
  );
}
