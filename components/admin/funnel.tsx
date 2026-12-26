import type { Job } from "@/lib/admin/data";
import { heardBack, wasApplied } from "@/lib/admin/jobs";

/** How far jobs get, from found to offer. Each bar is measured against the number found. */
export function Funnel({ jobs }: { jobs: Job[] }) {
  const applied = jobs.filter(wasApplied).length;
  const steps = [
    { label: "Found", value: jobs.length, of: null },
    { label: "Applied", value: applied, of: { total: jobs.length, name: "found" } },
    { label: "Heard back", value: jobs.filter(heardBack).length, of: { total: applied, name: "applied" } },
    { label: "Interview", value: jobs.filter((j) => j.status === "interview" || j.status === "offer").length, of: { total: applied, name: "applied" } },
    { label: "Offer", value: jobs.filter((j) => j.status === "offer").length, of: { total: applied, name: "applied" } },
  ];
  return (
    <dl className="space-y-3 border-t pt-4 text-sm">
      {steps.map((s) => (
        <div key={s.label} className="grid grid-cols-[5.5rem_1fr_6.5rem] items-center gap-3">
          <dt className="text-muted-foreground">{s.label}</dt>
          <dd className="flex items-center gap-2">
            <span aria-hidden className="h-4 rounded-r bg-primary" style={{ width: `${(s.value / Math.max(jobs.length, 1)) * 85}%` }} />
            <span className="font-semibold tabular-nums">{s.value}</span>
          </dd>
          <dd className="text-right tabular-nums text-muted-foreground">{s.of && s.of.total > 0 && `${Math.round((s.value / s.of.total) * 100)}% of ${s.of.name}`}</dd>
        </div>
      ))}
    </dl>
  );
}
