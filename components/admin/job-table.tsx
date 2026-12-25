import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { SourceBadge } from "@/components/admin/source-badge";
import { StatusSelect } from "@/components/admin/status";
import type { Job, Track } from "@/lib/admin/data";
import { closesWithin, daysUntil, isOutdated, shortDate } from "@/lib/admin/format";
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

/** Jobs as ledger lines. On a phone each line stacks: job and link on top, status below. */
export function JobTable({ jobs, track }: { jobs: Job[]; track: Track }) {
  const retail = track === "retail";
  return (
    <table className="w-full border-y text-sm max-md:block">
      <thead className="max-md:hidden">
        <tr className="border-b bg-secondary text-left text-muted-foreground [&>th]:px-3 [&>th]:py-2 [&>th]:font-medium">
          <th scope="col">Job</th>
          <th scope="col">Where</th>
          <th scope="col" className="!text-right">{retail ? "Distance" : "Chance"}</th>
          <th scope="col">Found on</th>
          <th scope="col" className="!text-right">Added</th>
          <th scope="col">Closes</th>
          <th scope="col">Status</th>
          <th scope="col">
            <span className="sr-only">Ad</span>
          </th>
        </tr>
      </thead>
      <tbody className="divide-y max-md:block">
        {jobs.map((job) => (
          <tr
            key={job.id}
            className="transition-colors hover:bg-secondary/60 max-md:grid max-md:grid-cols-[1fr_auto] max-md:items-center max-md:gap-x-3 max-md:gap-y-2 max-md:py-3 md:[&>td]:px-3 md:[&>td]:py-2.5"
          >
            <td className="min-w-0">
              <Link href={`/admin/jobs/${job.id}`} className="text-[15px] font-semibold underline-offset-4 hover:underline">
                {job.role}
              </Link>
              <p className="text-muted-foreground">{job.company}</p>
              <p className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-1 text-muted-foreground md:hidden">
                {job.location && <span>{job.location}</span>}
                <span className="tabular-nums">{retail ? km(job) : job.chance != null && <Chance value={job.chance} />}</span>
                {(job.closes_on || isOutdated(job)) && <Closes job={job} />}
              </p>
            </td>
            <td className="max-md:hidden">{job.location ?? "–"}</td>
            <td className="whitespace-nowrap text-right tabular-nums max-md:hidden">{retail ? km(job) : <Chance value={job.chance} />}</td>
            <td className="whitespace-nowrap max-md:hidden">
              <SourceBadge source={job.source} />
            </td>
            <td className="whitespace-nowrap text-right tabular-nums max-md:hidden">{shortDate(job.found_on)}</td>
            <td className="whitespace-nowrap tabular-nums max-md:hidden">
              <Closes job={job} />
            </td>
            <td className="max-md:order-last max-md:col-span-2">
              <StatusSelect id={job.id} status={job.status} />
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
