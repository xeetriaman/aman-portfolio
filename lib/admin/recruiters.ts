import type { Recruiter } from "@/lib/admin/data";
import { daysUntil } from "@/lib/admin/format";

/** What, if anything, a recruiter needs next. Lower rank is more urgent. */
export function recruiterTask(r: Recruiter): { rank: number; label: string } | null {
  if (r.status === "replied") return { rank: 0, label: "Reply in Gmail" };
  // Follow-ups go out after five business days, which is about a week.
  if (r.status === "emailed" && r.first_emailed_on && daysUntil(r.first_emailed_on) <= -7) return { rank: 1, label: "Follow-up due" };
  if (r.status === "new" && !r.email && r.linkedin) return { rank: 2, label: "Connect on LinkedIn" };
  return null;
}
