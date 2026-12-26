import Link from "next/link";
import { ChevronRight, Plus } from "lucide-react";
import { Figures, type Figure } from "@/components/admin/figures";
import { Funnel } from "@/components/admin/funnel";
import { JobTable } from "@/components/admin/job-table";
import { Empty, PageTitle, Section } from "@/components/admin/section";
import { WeeklyChart, weekly } from "@/components/admin/weekly";
import { Button } from "@/components/ui/button";
import { getJobs, getRecruiters, getRuns } from "@/lib/admin/data";
import { closesWithin, daysUntil, longToday } from "@/lib/admin/format";
import { applyNext, heardBack, wasApplied } from "@/lib/admin/jobs";
import { recruiterTask } from "@/lib/admin/recruiters";
import { runHealth } from "@/lib/admin/runs";
import { getTrack } from "@/lib/admin/track";

const SHOWN = 6;
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export default async function Overview() {
  const track = await getTrack();
  const [jobs, recruiters, runs] = await Promise.all([getJobs(track), track === "data" ? getRecruiters() : [], track === "data" ? getRuns() : null]);

  const toApply = applyNext(jobs, track);
  const closing = toApply.filter((j) => closesWithin(j, 7)).length;
  const applied = jobs.filter(wasApplied);
  const waiting = jobs.filter((j) => j.status === "applied");
  const silent = waiting.filter((j) => j.applied_on && daysUntil(j.applied_on) <= -21).length;
  const answers = applied.filter(heardBack).length;
  const weeks = weekly(jobs, 12);

  const figures: Figure[] = [
    { label: "To apply", value: toApply.length, note: "open ads", href: "/admin/jobs" },
    { label: "Closing in 7 days", value: closing, note: "apply to these first", href: "/admin/jobs?sort=closes", alert: closing > 0 },
    { label: "Applied this week", value: weeks[0].applied, note: `${weeks[1].applied} last week`, href: "/admin/jobs?status=all&sort=-applied" },
    { label: "Applied in total", value: applied.length, note: "all time", href: "/admin/analytics" },
    { label: "Waiting to hear", value: waiting.length, note: "no answer yet", href: "/admin/jobs?status=applied&sort=applied" },
    { label: "Heard back", value: answers, note: applied.length ? `${Math.round((answers / applied.length) * 100)}% of applications` : "none sent yet", href: "/admin/analytics" },
  ];

  const tasks = recruiters.map(recruiterTask);
  const replies = tasks.filter((t) => t?.rank === 0).length;
  const followUps = tasks.filter((t) => t?.rank === 1).length;
  const late = runs ? runHealth(runs).filter((r) => r.late) : [];
  const attention = [
    closing > 0 && { text: `${plural(closing, "job closes", "jobs close")} within 7 days`, href: "/admin/jobs?sort=closes" },
    replies > 0 && { text: `${plural(replies, "recruiter has", "recruiters have")} replied and ${replies === 1 ? "needs" : "need"} an answer from you`, href: "/admin/recruiters" },
    followUps > 0 && { text: `${plural(followUps, "recruiter is", "recruiters are")} due a follow-up`, href: "/admin/recruiters" },
    silent > 0 && { text: `${plural(silent, "application has", "applications have")} had no answer for 3 weeks. Follow up or close ${silent === 1 ? "it" : "them"}`, href: "/admin/jobs?status=applied&sort=applied" },
    late.length > 0 && { text: `Did not run in the last 8 days: ${late.map((r) => r.label.toLowerCase()).join(", ")}`, href: "/admin/runs" },
  ].filter((a) => !!a);

  return (
    <>
      <PageTitle
        title={longToday()}
        action={
          <Button asChild size="sm">
            <Link href="/admin/jobs/new">
              <Plus /> Add job
            </Link>
          </Button>
        }
      >
        {toApply.length ? `${plural(toApply.length, `${track} job is`, `${track} jobs are`)} open for you to apply to.` : `No open ${track} jobs waiting for you.`}
      </PageTitle>
      <Figures figures={figures} />

      {attention.length > 0 && (
        <Section title="Needs you">
          <ul className="divide-y border-y text-[15px]">
            {attention.map((a) => (
              <li key={a.text}>
                <Link href={a.href} className="flex items-center justify-between gap-4 px-3 py-2.5 transition-colors hover:bg-secondary/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring">
                  {a.text}
                  <ChevronRight aria-hidden className="size-4 shrink-0 text-muted-foreground" />
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      )}

      <Section title="Apply next" more={toApply.length > SHOWN ? { href: "/admin/jobs", label: `See all ${toApply.length}` } : undefined}>
        {toApply.length ? <JobTable jobs={toApply.slice(0, SHOWN)} track={track} /> : <Empty>The next job search fills this list. You can also add a job yourself.</Empty>}
      </Section>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-x-12 xl:grid-cols-2">
        <Section title="Applications sent each week" more={{ href: "/admin/analytics", label: "Analytics" }}>
          <WeeklyChart weeks={weeks} />
        </Section>
        <Section title="From found to offer">
          <Funnel jobs={jobs} />
        </Section>
      </div>
    </>
  );
}
