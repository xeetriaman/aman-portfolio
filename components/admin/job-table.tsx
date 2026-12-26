import Link from "next/link";
import { ArrowDown, ArrowUp, ArrowUpRight } from "lucide-react";
import { SourceBadge } from "@/components/admin/source-badge";
import { JobStatus } from "@/components/admin/job-status";
import { TABLE_HEAD } from "@/components/admin/section";
import type { Job, Track } from "@/lib/admin/data";
import { closesWithin, daysUntil, isOutdated, shortDate } from "@/lib/admin/format";
import { jobsHref, type JobParams } from "@/lib/admin/jobs";
import { cn } from "@/lib/utils";

function Closes({ job }: { job: Job }) {
  if (isOutdated(job)) return <span className="text-muted-foreground">Outdated</span>;
  if (!job.closes_on) return <span className="text-muted-foreground">Not stated</span>;
  if (job.status !== "queued" || !closesWithin(job, 7)) return <>{shortDate(job.closes_on)}</>;
  const days = daysUntil(job.closes_on);
  return <span className="font-semibold text-negative">{days === 0 ? "Today" : `${days} ${days === 1 ? "day" : "days"} left`}</span>;
}

function Chance({ value }: { value: number | null }) {
  if (value == null) return <span className="text-muted-foreground">–</span>;
  return (
    <span className={cn("font-semibold", value >= 7 && "text-positive")}>
      {value}
      <span className="font-normal text-muted-foreground">/10</span>
    </span>
  );
}

function km({ distance_km }: Job) {
  if (distance_km == null) return "–";
  return Number(distance_km) < 1 ? "Under 1 km" : `${Number(distance_km).toFixed(1)} km`;
}

type Sorting = { params: JobParams; sort: string };

/** A heading that sorts by its column, and flips direction when it already does. Plain text without `sorting`. */
function Head({ children, by, first = "", sorting, right }: { children: string; by?: string; first?: "" | "-"; sorting?: Sorting; right?: boolean }) {
  const active = sorting && by && sorting.sort.replace(/^-/, "") === by;
  const down = sorting?.sort.startsWith("-");
  const next = active ? (down ? by : `-${by}`) : `${first}${by}`;
  return (
    <th scope="col" aria-sort={active ? (down ? "descending" : "ascending") : undefined} className={cn(right && "text-right")}>
      {sorting && by ? (
        <Link href={jobsHref(sorting.params, { sort: next })} scroll={false} className={cn("inline-flex items-center gap-1 hover:text-foreground", active && "font-semibold text-foreground")}>
          {children}
          {active && (down ? <ArrowDown aria-hidden className="size-3.5" /> : <ArrowUp aria-hidden className="size-3.5" />)}
        </Link>
      ) : (
        children
      )}
    </th>
  );
}

const CHECKBOX = "size-4 cursor-pointer accent-[hsl(var(--primary))]";

/**
 * Jobs as ledger lines. On a phone each line stacks: job and link on top, status below.
 * `sorting` turns headings into sort links, `selectable` adds tick boxes for BulkSelect.
 */
export function JobTable({ jobs, track, sorting, selectable, showApplied }: { jobs: Job[]; track: Track; sorting?: Sorting; selectable?: boolean; showApplied?: boolean }) {
  const retail = track === "retail";
  return (
    <table className="w-full border-y text-sm max-md:block">
      <thead className="max-md:hidden">
        <tr className={TABLE_HEAD}>
          {selectable && (
            <th scope="col" className="w-9">
              <input type="checkbox" name="all" aria-label="Select every job on this page" className={cn(CHECKBOX, "align-middle")} />
            </th>
          )}
          <Head by="role" sorting={sorting}>Job</Head>
          <Head>Where</Head>
          {retail ? (
            <Head by="distance" sorting={sorting} right>Distance</Head>
          ) : (
            <Head by="chance" first="-" sorting={sorting} right>Chance</Head>
          )}
          <Head>Found on</Head>
          {showApplied ? (
            <Head by="applied" first="-" sorting={sorting} right>Applied</Head>
          ) : (
            <Head by="added" first="-" sorting={sorting} right>Added</Head>
          )}
          <Head by="closes" sorting={sorting}>Closes</Head>
          <Head>Status</Head>
          <th scope="col">
            <span className="sr-only">Ad</span>
          </th>
        </tr>
      </thead>
      <tbody className="divide-y max-md:block">
        {jobs.map((job) => (
          <tr
            key={job.id}
            className={cn(
              "transition-colors hover:bg-secondary/60 has-[input:checked]:bg-primary/5 max-md:grid max-md:items-start max-md:gap-x-3 max-md:gap-y-2 max-md:py-3 md:[&>td]:px-3 md:[&>td]:py-2.5",
              selectable ? "max-md:grid-cols-[auto_1fr_auto]" : "max-md:grid-cols-[1fr_auto]"
            )}
          >
            {selectable && (
              <td className="max-md:pt-0.5">
                <input type="checkbox" name="ids" value={job.id} aria-label={`Select ${job.role} at ${job.company}`} className={cn(CHECKBOX, "align-middle")} />
              </td>
            )}
            <td className="min-w-0">
              <Link href={`/admin/jobs/${job.id}`} className="text-[15px] font-semibold underline-offset-4 hover:underline">
                {job.role}
              </Link>
              <p className="text-muted-foreground">{job.company}</p>
              <p className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-1 text-muted-foreground md:hidden">
                {job.location && <span>{job.location}</span>}
                <span className="tabular-nums">{retail ? km(job) : job.chance != null && <Chance value={job.chance} />}</span>
                {showApplied && job.applied_on && <span>Applied {shortDate(job.applied_on)}</span>}
                {(job.closes_on || isOutdated(job)) && <Closes job={job} />}
              </p>
            </td>
            <td className="max-md:hidden">{job.location ?? "–"}</td>
            <td className="whitespace-nowrap text-right tabular-nums max-md:hidden">{retail ? km(job) : <Chance value={job.chance} />}</td>
            <td className="whitespace-nowrap max-md:hidden">
              <SourceBadge source={job.source} />
            </td>
            <td className="whitespace-nowrap text-right tabular-nums max-md:hidden">{showApplied ? shortDate(job.applied_on) || "–" : shortDate(job.found_on)}</td>
            <td className="whitespace-nowrap tabular-nums max-md:hidden">
              <Closes job={job} />
            </td>
            <td className={cn("max-md:order-last", selectable ? "max-md:col-start-2" : "max-md:col-span-2")}>
              <JobStatus job={job} />
            </td>
            <td>
              <a
                href={job.apply_url ?? job.link}
                target="_blank"
                rel="noreferrer"
                aria-label={`Open the ad for ${job.role} at ${job.company}`}
                className="grid size-10 place-items-center rounded-md border transition-colors hover:border-foreground/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:size-9"
              >
                <ArrowUpRight className="size-4" />
              </a>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
