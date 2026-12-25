import { Balance, type Figure } from "@/components/admin/balance";
import { JobTable } from "@/components/admin/job-table";
import { Empty, PageTitle, Section } from "@/components/admin/section";
import { WeeklyLedger, weekStart } from "@/components/admin/weekly-ledger";
import { getCourses, getJobs, getLastRuns, getProjects, getRecruiters, getSkillDemand, type Job, type JobStatus, type Track } from "@/lib/admin/data";
import { closesWithin, daysUntil, isOutdated, longToday, timeAgo } from "@/lib/admin/format";
import { getTrack } from "@/lib/admin/track";

const REPLIED: JobStatus[] = ["replied", "interview", "offer"];
const SHOWN = 8;

// Jobs closing within a week jump the queue. After that: best chance for data, nearest for retail.
function applyOrder(track: Track) {
  return (a: Job, b: Job) =>
    Number(closesWithin(b, 7)) - Number(closesWithin(a, 7)) ||
    (track === "retail" ? (a.distance_km ?? 99) - (b.distance_km ?? 99) : (b.chance ?? 0) - (a.chance ?? 0));
}

export default async function AdminHome() {
  const track = await getTrack();
  const jobs = await getJobs(track);

  const toApply = jobs.filter((j) => j.status === "queued" && !isOutdated(j)).sort(applyOrder(track));
  const closing = toApply.filter((j) => closesWithin(j, 7)).length;
  const applied = jobs.filter((j) => j.applied_on);
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Australia/Sydney" });
  const thisWeek = applied.filter((j) => j.applied_on! >= weekStart(today)).length;
  const replies = jobs.filter((j) => REPLIED.includes(j.status)).length;
  const rejected = jobs.filter((j) => j.status === "rejected").length;

  const figures: Figure[] = [
    { label: "To apply", value: String(toApply.length), note: "open ads" },
    { label: "Closing this week", value: String(closing), note: "apply to these first", tone: closing > 0 ? "alert" : undefined },
    { label: "Applied this week", value: String(thisWeek), note: "since Monday" },
    { label: "Applied in total", value: String(applied.length), note: "all time" },
    { label: "Replies", value: String(replies), note: applied.length ? `${Math.round((replies / applied.length) * 100)}% of applications` : "none sent yet" },
    { label: "Rejected", value: String(rejected), note: "told no" },
  ];

  return (
    <>
      <PageTitle title={longToday()}>
        {toApply.length
          ? `${toApply.length} ${track} ${toApply.length === 1 ? "job is" : "jobs are"} open for you to apply to.`
          : `No open ${track} jobs waiting for you.`}
      </PageTitle>
      <Balance figures={figures} />

      <Section title="Apply next" more={toApply.length > SHOWN ? { href: "/admin/jobs?status=queued", label: `See all ${toApply.length}` } : undefined}>
        {toApply.length ? <JobTable jobs={toApply.slice(0, SHOWN)} track={track} /> : <Empty>The next job search fills this list.</Empty>}
      </Section>

      <div className="grid gap-x-12 lg:grid-cols-2">
        <Section title="Week by week">
          <WeeklyLedger jobs={jobs} today={today} />
        </Section>
        {track === "data" && <DataSummary />}
      </div>
    </>
  );
}

const RUN_LABEL: Record<string, string> = { jobs: "Job search", recruiters: "Recruiters", project: "Project build", report: "Weekly report" };

/** What only matters to the data search: project, study, skill gaps and the automatic runs. */
async function DataSummary() {
  const [projects, courses, skills, runs, recruiters] = await Promise.all([getProjects(), getCourses(), getSkillDemand(), getLastRuns(), getRecruiters()]);
  const project = projects.at(0);
  const gaps = skills.filter((s) => !s.have).slice(0, 4);
  // Follow-ups go out after 5 business days, which is about a week.
  const followUps = recruiters.filter((r) => r.status === "emailed" && r.first_emailed_on && daysUntil(r.first_emailed_on) <= -7).length;
  const lastRun = Object.fromEntries([...runs].reverse().map((r) => [r.kind, r.ran_at]));

  const lines = [
    ...(project ? [{ label: "Latest project", value: project.title }] : []),
    ...courses.map((c) => ({ label: c.name.replace(" Professional Certificate", ""), value: `${c.done_parts} of ${c.total_parts} courses` })),
    { label: "Skills to learn next", value: gaps.map((g) => `${g.skill} (${g.ads})`).join(", ") || "None yet" },
    { label: "Recruiter follow-ups due", value: String(followUps) },
    ...Object.entries(RUN_LABEL).map(([kind, label]) => ({ label: `${label} last ran`, value: lastRun[kind] ? timeAgo(lastRun[kind]) : "Not yet" })),
  ];

  return (
    <Section title="Projects, study and runs">
      <dl className="divide-y border-y text-sm">
        {lines.map((l) => (
          <div key={l.label} className="flex justify-between gap-6 px-3 py-2">
            <dt className="shrink-0 text-muted-foreground">{l.label}</dt>
            <dd className="text-right font-medium tabular-nums">{l.value}</dd>
          </div>
        ))}
      </dl>
    </Section>
  );
}
