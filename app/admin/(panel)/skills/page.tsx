import Link from "next/link";
import { Chip, Empty, PageTitle, TABLE_HEAD, Tabs } from "@/components/admin/section";
import { getSkillDemand } from "@/lib/admin/data";
import { jobsHref } from "@/lib/admin/jobs";

export default async function SkillsPage({ searchParams }: { searchParams: Promise<{ show?: string }> }) {
  const [{ show }, skills] = await Promise.all([searchParams, getSkillDemand()]);
  const top = skills[0]?.ads ?? 1;
  const groups = [
    { key: "missing", label: "Missing", skills: skills.filter((s) => !s.have) },
    { key: "have", label: "You have", skills: skills.filter((s) => s.have) },
    { key: "all", label: "All", skills },
  ];
  const active = groups.find((g) => g.key === show) ?? groups[0];

  return (
    <>
      <PageTitle title="Skills">How many job ads ask for each skill. Tap one to see the jobs. Missing skills with the most ads become the next project.</PageTitle>
      <Tabs label="Filter skills" tabs={groups.map((g) => ({ href: `/admin/skills?show=${g.key}`, label: g.label, count: g.skills.length, active: g === active }))} />
      {active.skills.length ? (
        <table className="mt-4 w-full border-y text-sm">
          <thead>
            <tr className={TABLE_HEAD}>
              <th scope="col">Skill</th>
              <th scope="col" className="w-1/2">Job ads</th>
              <th scope="col">On your resume</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {active.skills.map((s) => (
              <tr key={s.skill} className="hover:bg-secondary/60 [&>td]:px-3 [&>td]:py-2">
                <td>
                  <Link href={jobsHref({ status: "all", skill: s.skill })} className="font-semibold underline-offset-4 hover:underline">
                    {s.skill}
                  </Link>
                </td>
                <td>
                  <span className="flex items-center gap-2">
                    <span aria-hidden className="h-3 rounded-r bg-primary" style={{ width: `${(s.ads / top) * 85}%` }} />
                    <span className="tabular-nums">{s.ads}</span>
                  </span>
                </td>
                <td>
                  <Chip tone={s.have ? "have" : "missing"}>{s.have ? "Yes" : "Missing"}</Chip>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <Empty className="mt-4">Skills appear here once a job search has read some ads.</Empty>
      )}
    </>
  );
}
