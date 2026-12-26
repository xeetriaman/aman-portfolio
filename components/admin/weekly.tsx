import { TABLE_HEAD } from "@/components/admin/section";
import type { Job } from "@/lib/admin/data";
import { shortDate, today, weekStart } from "@/lib/admin/format";
import { wasApplied } from "@/lib/admin/jobs";
import { cn } from "@/lib/utils";

type Week = { week: string; found: number; applied: number; total: number };

/** Jobs found, applications sent and the total carried forward, one line per week, newest first. */
export function weekly(jobs: Job[], count: number): Week[] {
  const applied = jobs.filter((j) => wasApplied(j) && j.applied_on).map((j) => weekStart(j.applied_on!));
  const found = jobs.map((j) => weekStart(j.found_on));
  return Array.from({ length: count }, (_, i) => {
    const week = weekStart(today(), -i);
    return {
      week,
      found: found.filter((w) => w === week).length,
      applied: applied.filter((w) => w === week).length,
      total: applied.filter((w) => w <= week).length,
    };
  });
}

const name = (week: string, i: number) => (i === 0 ? "This week" : shortDate(week));

export function WeeklyTable({ weeks }: { weeks: Week[] }) {
  return (
    <table className="w-full border-y text-sm">
      <thead>
        <tr className={cn(TABLE_HEAD, "text-right")}>
          <th scope="col" className="text-left">Week of</th>
          <th scope="col">Found</th>
          <th scope="col">Applied</th>
          <th scope="col">Total applied</th>
        </tr>
      </thead>
      <tbody className="divide-y">
        {weeks.map((w, i) => (
          <tr key={w.week} className="text-right tabular-nums [&>td]:px-3 [&>td]:py-2">
            <th scope="row" className="whitespace-nowrap px-3 py-2 text-left font-medium">
              {name(w.week, i)}
            </th>
            <td className={cn(!w.found && "text-muted-foreground")}>{w.found}</td>
            <td className={cn(w.applied ? "font-semibold" : "text-muted-foreground")}>{w.applied}</td>
            <td className="font-semibold">{w.total}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** Applications sent per week, oldest on the left. Each column names its week and figures on hover or focus. */
export function WeeklyChart({ weeks }: { weeks: Week[] }) {
  const top = Math.max(...weeks.map((w) => w.applied), 1);
  return (
    <ol className="flex h-56">
      {weeks
        .map((w, i) => ({ ...w, name: name(w.week, i) }))
        .reverse()
        .map((w, i) => (
          <li key={w.week} tabIndex={0} aria-label={`${w.name}: ${w.applied} applied, ${w.found} found`} className="group relative flex min-w-0 flex-1 flex-col items-center justify-end focus-visible:outline-none">
            {w.applied > 0 && <span className="mb-1 text-xs font-semibold tabular-nums">{w.applied}</span>}
            <span
              className="w-full max-w-6 rounded-t bg-primary transition-opacity group-hover:opacity-75 group-focus-visible:ring-2 group-focus-visible:ring-ring group-focus-visible:ring-offset-2"
              style={{ height: `${(w.applied / top) * 72}%` }}
            />
            <span aria-hidden className={cn("flex h-7 w-full border-t pt-2", i === weeks.length - 1 ? "justify-end" : "justify-center")}>
              {(weeks.length - 1 - i) % 3 === 0 && <span className="whitespace-nowrap text-xs text-muted-foreground">{w.name}</span>}
            </span>
            <span
              aria-hidden
              className={cn(
                "pointer-events-none absolute top-0 z-10 hidden whitespace-nowrap rounded-md border bg-background px-3 py-2 text-xs shadow-md group-hover:block group-focus-visible:block",
                i < 2 && "left-0",
                i > weeks.length - 3 && "right-0"
              )}
            >
              <span className="block text-muted-foreground">{w.name === "This week" ? w.name : `Week of ${w.name}`}</span>
              <strong className="font-semibold">{w.applied}</strong> applied
              <br />
              <strong className="font-semibold">{w.found}</strong> found
            </span>
          </li>
        ))}
    </ol>
  );
}
