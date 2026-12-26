import type { Run } from "@/lib/admin/data";
import { timeAgo } from "@/lib/admin/format";

export const RUN_LABEL: Record<string, string> = { jobs: "Job search", recruiters: "Recruiter emails", report: "Weekly report", project: "Weekly project" };

/** Each automatic job's latest run. All of them are weekly, so more than 8 days without one means it was missed. */
export function runHealth(runs: Run[]) {
  return Object.entries(RUN_LABEL).map(([kind, label]) => {
    const last = runs.find((r) => r.kind === kind);
    const late = !last || Date.now() - Date.parse(last.ran_at) > 8 * 86_400_000;
    return { kind, label, late, when: last ? timeAgo(last.ran_at) : "Never" };
  });
}
