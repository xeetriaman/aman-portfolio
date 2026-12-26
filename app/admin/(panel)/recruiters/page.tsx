import { setRecruiterStatus } from "@/app/admin/actions";
import { Empty, PageTitle, TABLE_HEAD, Tabs } from "@/components/admin/section";
import { StatusSelect } from "@/components/admin/status-select";
import { RECRUITER_DOT, RECRUITER_LABEL } from "@/lib/admin/constants";
import { getRecruiters, type Recruiter } from "@/lib/admin/data";
import { shortDate } from "@/lib/admin/format";
import { recruiterTask } from "@/lib/admin/recruiters";

function lastContact(r: Recruiter) {
  if (r.followed_up_on) return `Followed up ${shortDate(r.followed_up_on)}`;
  if (r.first_emailed_on) return `Emailed ${shortDate(r.first_emailed_on)}`;
  return "Not yet";
}

export default async function RecruitersPage({ searchParams }: { searchParams: Promise<{ show?: string }> }) {
  const [{ show }, all] = await Promise.all([searchParams, getRecruiters()]);
  const recruiters = [...all].sort((a, b) => (recruiterTask(a)?.rank ?? 9) - (recruiterTask(b)?.rank ?? 9));
  const groups = [
    { key: "all", label: "All", rows: recruiters },
    { key: "needs", label: "Needs you", rows: recruiters.filter(recruiterTask) },
    { key: "contacted", label: "Contacted", rows: recruiters.filter((r) => r.first_emailed_on) },
    { key: "new", label: "Not contacted", rows: recruiters.filter((r) => r.status === "new") },
  ];
  const active = groups.find((g) => g.key === show) ?? groups[0];

  return (
    <>
      <PageTitle title="Recruiters">
        Sydney data recruiters contacted from your Gmail. Each gets one follow-up at most. Set Do not contact to stop emails to someone.
      </PageTitle>
      <Tabs label="Filter recruiters" tabs={groups.map((g) => ({ href: `/admin/recruiters?show=${g.key}`, label: g.label, count: g.rows.length, active: g === active }))} />
      {active.rows.length ? (
        <table className="mt-4 w-full border-y text-sm max-md:block">
          <thead className="max-md:hidden">
            <tr className={TABLE_HEAD}>
              <th scope="col">Recruiter</th>
              <th scope="col">Contact</th>
              <th scope="col">Last contact</th>
              <th scope="col">Next step</th>
              <th scope="col">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y max-md:block">
            {active.rows.map((r) => (
              <tr key={r.id} className="max-md:block max-md:space-y-1.5 max-md:py-3.5 md:hover:bg-secondary/60 md:[&>td]:px-3 md:[&>td]:py-2.5">
                <td className="max-md:block">
                  <p className="text-[15px] font-semibold">{r.name}</p>
                  <p className="text-muted-foreground">{[r.title, r.firm].filter(Boolean).join(", ")}</p>
                </td>
                <td className="max-md:flex max-md:flex-wrap max-md:gap-x-4">
                  {r.email && (
                    <a href={`mailto:${r.email}`} className="block break-all text-brand hover:underline">
                      {r.email}
                    </a>
                  )}
                  {r.linkedin && (
                    <a href={r.linkedin} target="_blank" rel="noreferrer" className="block text-brand hover:underline">
                      LinkedIn
                    </a>
                  )}
                </td>
                <td className="whitespace-nowrap text-muted-foreground max-md:block">{lastContact(r)}</td>
                <td className="font-semibold max-md:block max-md:empty:hidden">{recruiterTask(r)?.label}</td>
                <td className="max-md:block">
                  <StatusSelect value={r.status} labels={RECRUITER_LABEL} dots={RECRUITER_DOT} action={setRecruiterStatus.bind(null, r.id)} label={`Status of ${r.name}`} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <Empty className="mt-4">Nobody here. The weekly outreach run adds new recruiters.</Empty>
      )}
    </>
  );
}
