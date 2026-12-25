import type { Job } from "@/lib/admin/data";
import { shortDate } from "@/lib/admin/format";

const WEEKS = 8;

/** Monday (yyyy-mm-dd) of the week a date falls in, moved by whole weeks. */
export function weekStart(iso: string, shift = 0) {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7) + shift * 7);
  return d.toISOString().slice(0, 10);
}

/** Week by week: jobs found, applications sent, and the total carried forward. Newest week first. */
export function WeeklyLedger({ jobs, today }: { jobs: Job[]; today: string }) {
  const applied = jobs.filter((j) => j.applied_on).map((j) => weekStart(j.applied_on!));
  const found = jobs.map((j) => weekStart(j.found_on));
  const weeks = Array.from({ length: WEEKS }, (_, i) => weekStart(today, -i));
  const lines = weeks.map((week) => ({
    week,
    found: found.filter((w) => w === week).length,
    applied: applied.filter((w) => w === week).length,
    total: applied.filter((w) => w <= week).length,
  }));

  return (
    <table className="w-full border-y text-sm">
      <thead>
        <tr className="border-b bg-secondary text-right text-muted-foreground [&>th]:px-3 [&>th]:py-2 [&>th]:font-medium">
          <th scope="col" className="text-left">Week of</th>
          <th scope="col">Found</th>
          <th scope="col">Applied</th>
          <th scope="col">Total applied</th>
        </tr>
      </thead>
      <tbody className="divide-y">
        {lines.map((l, i) => (
          <tr key={l.week} className="text-right tabular-nums [&>td]:px-3 [&>td]:py-2">
            <th scope="row" className="px-3 py-2 text-left font-medium">
              {i === 0 ? "This week" : shortDate(l.week)}
            </th>
            <td>{l.found || <span className="text-muted-foreground">0</span>}</td>
            <td className={l.applied ? "font-semibold text-positive" : "text-muted-foreground"}>{l.applied ? `+${l.applied}` : 0}</td>
            <td className="font-semibold">{l.total}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
