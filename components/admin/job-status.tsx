import { setJobStatus } from "@/app/admin/actions";
import { StatusSelect } from "@/components/admin/status-select";
import { STATUS_DOT, STATUS_LABEL } from "@/lib/admin/constants";
import type { Job } from "@/lib/admin/data";

export function JobStatus({ job }: { job: Job }) {
  return <StatusSelect value={job.status} labels={STATUS_LABEL} dots={STATUS_DOT} action={setJobStatus.bind(null, job.id)} label={`Status of ${job.role} at ${job.company}`} />;
}
