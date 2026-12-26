import { PageTitle, Section, TABLE_HEAD } from "@/components/admin/section";
import { getRuns } from "@/lib/admin/data";
import { shortDate } from "@/lib/admin/format";
import { RUN_LABEL, runHealth } from "@/lib/admin/runs";
import { cn } from "@/lib/utils";

export default async function RunsPage() {
  const runs = await getRuns();

  return (
    <>
      <PageTitle title="Automation">The weekly tasks that find jobs, email recruiters, send your report and build a project.</PageTitle>

      <Section title="Is everything running?">
        <table className="w-full border-y text-sm">
          <thead>
            <tr className={TABLE_HEAD}>
              <th scope="col">Task</th>
              <th scope="col">Last ran</th>
              <th scope="col">State</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {runHealth(runs).map((r) => (
              <tr key={r.kind} className="[&>td]:px-3 [&>td]:py-2.5">
                <td className="font-semibold">{r.label}</td>
                <td>{r.when}</td>
                <td>
                  <span className="inline-flex items-center gap-2">
                    <span aria-hidden className={cn("size-2 rounded-full", r.late ? "bg-negative" : "bg-positive")} />
                    {r.late ? "Missed a week" : "On time"}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Section>

      <Section title="What each run did">
        <ul className="divide-y border-y">
          {runs.map((r) => (
            <li key={`${r.kind}-${r.ran_at}`} className="grid gap-x-6 gap-y-1 px-3 py-3 text-sm sm:grid-cols-[9rem_1fr]">
              <p>
                <span className="font-semibold">{RUN_LABEL[r.kind] ?? r.kind}</span>
                <span className="ml-2 text-muted-foreground sm:ml-0 sm:block">{shortDate(r.ran_at)}</span>
              </p>
              {r.summary && (
                <details className="group max-w-[80ch]">
                  <summary className="cursor-pointer list-none leading-relaxed [&::-webkit-details-marker]:hidden">
                    <span className="line-clamp-2 group-open:line-clamp-none">{r.summary}</span>
                    <span className="font-medium text-brand group-open:hidden">Show all</span>
                  </summary>
                </details>
              )}
            </li>
          ))}
        </ul>
      </Section>
    </>
  );
}
