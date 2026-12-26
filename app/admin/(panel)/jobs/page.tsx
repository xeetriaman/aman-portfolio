import Form from "next/form";
import Link from "next/link";
import { Download, Plus, Search, X } from "lucide-react";
import { AutoSelect } from "@/components/admin/auto-select";
import { BulkSelect } from "@/components/admin/bulk-select";
import { JobTable } from "@/components/admin/job-table";
import { Empty, PageTitle, Tabs } from "@/components/admin/section";
import { Button } from "@/components/ui/button";
import { getJobs } from "@/lib/admin/data";
import { FILTERS, jobsHref, queryJobs, sortOptions, type JobParams } from "@/lib/admin/jobs";
import { getTrack } from "@/lib/admin/track";

const PER_PAGE = 25;

export default async function JobsPage({ searchParams }: { searchParams: Promise<JobParams> }) {
  const [params, track] = await Promise.all([searchParams, getTrack()]);
  const { jobs, counts, filter, sort, boards, board } = queryJobs(await getJobs(track), params, track);

  const pages = Math.max(Math.ceil(jobs.length / PER_PAGE), 1);
  const page = Math.min(Math.max(Math.trunc(Number(params.page)) || 1, 1), pages);
  const start = (page - 1) * PER_PAGE;
  const shown = jobs.slice(start, start + PER_PAGE);
  const narrowed = params.q || params.skill || board;
  const options = sortOptions(track);

  return (
    <>
      <PageTitle
        title={track === "retail" ? "Retail jobs" : "Data jobs"}
        action={
          <div className="flex gap-2">
            <Button asChild size="sm" variant="outline">
              <a href={jobsHref(params, { status: filter.key, sort }, "/admin/jobs/export")} download>
                <Download /> Export
              </a>
            </Button>
            <Button asChild size="sm">
              <Link href="/admin/jobs/new">
                <Plus /> Add job
              </Link>
            </Button>
          </div>
        }
      >
        Status changes save straight away. Ads that have closed, or were found over 30 days ago, move to Closed by themselves.
      </PageTitle>

      <Tabs label="Filter by status" tabs={FILTERS.map((f) => ({ href: jobsHref(params, { status: f.key }), label: f.label, count: counts[f.key], active: f === filter }))} />

      {/* The key refills the fields when a link elsewhere changes the address. */}
      <Form key={jobsHref(params)} action="/admin/jobs" scroll={false} className="my-3 flex flex-wrap items-center gap-2">
        <input type="hidden" name="status" value={filter.key} />
        {params.skill && <input type="hidden" name="skill" value={params.skill} />}
        <label className="relative w-full sm:w-72">
          <span className="sr-only">Search jobs</span>
          <Search aria-hidden className="pointer-events-none absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
          <input
            type="search"
            name="q"
            defaultValue={params.q}
            placeholder="Search title, company, suburb"
            className="h-9 w-full rounded-md border bg-background pl-9 pr-3 text-base placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:text-sm"
          />
        </label>
        <AutoSelect name="board" aria-label="Job board" defaultValue={board ?? ""} className="max-sm:flex-1">
          <option value="">All boards</option>
          {boards.map((b) => (
            <option key={b}>{b}</option>
          ))}
        </AutoSelect>
        <AutoSelect name="sort" aria-label="Sort jobs" defaultValue={sort} className="max-sm:flex-1">
          {options.map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
          {!options.some(([key]) => key === sort) && <option value={sort}>Column order</option>}
        </AutoSelect>
        {params.skill && <span className="px-2 text-sm">Asks for {params.skill}</span>}
        {narrowed && (
          <Button asChild size="sm" variant="ghost">
            <Link href={jobsHref({ status: params.status, sort: params.sort })} scroll={false}>
              <X /> Clear filters
            </Link>
          </Button>
        )}
      </Form>

      {shown.length ? (
        <BulkSelect key={jobsHref(params, { page: String(page) })}>
          <JobTable jobs={shown} track={track} sorting={{ params, sort }} selectable showApplied={filter.key === "applied" || filter.key === "replies"} />
        </BulkSelect>
      ) : (
        <Empty>{narrowed ? "Nothing matches these filters. Try another tab, or clear the filters." : `No ${track} jobs here. Pick another tab, or add a job yourself.`}</Empty>
      )}

      {pages > 1 && (
        <nav aria-label="Pages" className="mt-4 flex items-center justify-between gap-4 text-sm">
          <p className="tabular-nums text-muted-foreground">
            {start + 1} to {start + shown.length} of {jobs.length}
          </p>
          <div className="flex gap-2">
            {page > 1 && (
              <Button asChild size="sm" variant="outline">
                <Link href={jobsHref(params, { page: String(page - 1) })}>Previous</Link>
              </Button>
            )}
            {page < pages && (
              <Button asChild size="sm" variant="outline">
                <Link href={jobsHref(params, { page: String(page + 1) })}>Next</Link>
              </Button>
            )}
          </div>
        </nav>
      )}
    </>
  );
}
