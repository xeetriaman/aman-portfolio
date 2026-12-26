import { Funnel } from "@/components/admin/funnel";
import { Empty, PageTitle, Section, TABLE_HEAD } from "@/components/admin/section";
import { WeeklyChart, WeeklyTable, weekly } from "@/components/admin/weekly";
import { getJobs, type Job } from "@/lib/admin/data";
import { heardBack, wasApplied } from "@/lib/admin/jobs";
import { getTrack } from "@/lib/admin/track";
import { cn } from "@/lib/utils";

type Group = { name: string; jobs: Job[] };

const band = (jobs: Job[], name: string, value: (j: Job) => number | null, from: number, below: number): Group => ({
  name,
  jobs: jobs.filter((j) => {
    const v = value(j);
    return v != null && v >= from && v < below;
  }),
});

/** Which groups lead anywhere: how many were found, how many you applied to, how many answered. */
function Breakdown({ by, groups }: { by: string; groups: Group[] }) {
  return (
    <table className="w-full border-y text-sm">
      <thead>
        <tr className={cn(TABLE_HEAD, "text-right")}>
          <th scope="col" className="text-left">{by}</th>
          <th scope="col">Found</th>
          <th scope="col">Applied</th>
          <th scope="col">Heard back</th>
        </tr>
      </thead>
      <tbody className="divide-y">
        {groups
          .filter((g) => g.jobs.length > 0)
          .map((g) => {
            const applied = g.jobs.filter(wasApplied);
            const answers = applied.filter(heardBack).length;
            return (
              <tr key={g.name} className="text-right tabular-nums [&>td]:px-3 [&>td]:py-2">
                <th scope="row" className="px-3 py-2 text-left font-medium">{g.name}</th>
                <td>{g.jobs.length}</td>
                <td>{applied.length}</td>
                <td>
                  {answers}
                  {applied.length > 0 && <span className="text-muted-foreground"> ({Math.round((answers / applied.length) * 100)}%)</span>}
                </td>
              </tr>
            );
          })}
      </tbody>
    </table>
  );
}

export default async function AnalyticsPage() {
  const track = await getTrack();
  const jobs = await getJobs(track);
  if (!jobs.length) {
    return (
      <>
        <PageTitle title="Analytics" />
        <Empty className="mt-8">Figures appear here once there are {track} jobs in the list.</Empty>
      </>
    );
  }

  const weeks = weekly(jobs, 12);
  const boards = [...new Set(jobs.map((j) => j.source ?? "Not stated"))]
    .map((name) => ({ name, jobs: jobs.filter((j) => (j.source ?? "Not stated") === name) }))
    .sort((a, b) => b.jobs.length - a.jobs.length);

  const chance = (j: Job) => j.chance;
  const km = (j: Job) => (j.distance_km == null ? null : Number(j.distance_km));
  const bands =
    track === "retail"
      ? [
          band(jobs, "Under 3 km", km, 0, 3),
          band(jobs, "3 to 8 km", km, 3, 8),
          band(jobs, "8 to 15 km", km, 8, 15),
          band(jobs, "15 km or more", km, 15, Infinity),
          { name: "Not stated", jobs: jobs.filter((j) => km(j) == null) },
        ]
      : [
          band(jobs, "7 to 10", chance, 7, 11),
          band(jobs, "5 or 6", chance, 5, 7),
          band(jobs, "1 to 4", chance, 1, 5),
          { name: "Not scored", jobs: jobs.filter((j) => chance(j) == null) },
        ];

  return (
    <>
      <PageTitle title="Analytics">What you sent, what came back, and which places are worth your time. Heard back counts any answer, yes or no.</PageTitle>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-x-12 xl:grid-cols-2">
        <Section title="Applications sent each week">
          <WeeklyChart weeks={weeks} />
        </Section>
        <Section title="From found to offer">
          <Funnel jobs={jobs} />
        </Section>
        <Section title="By job board">
          <Breakdown by="Board" groups={boards} />
        </Section>
        <Section title={track === "retail" ? "By distance from Hurstville" : "By chance out of 10"}>
          <Breakdown by={track === "retail" ? "Distance" : "Chance"} groups={bands} />
        </Section>
      </div>
      <Section title="Week by week">
        <WeeklyTable weeks={weeks} />
      </Section>
    </>
  );
}
