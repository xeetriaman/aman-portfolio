import { notFound } from "next/navigation";
import { JobForm } from "@/components/admin/job-form";
import { PageTitle } from "@/components/admin/section";
import { getJob } from "@/lib/admin/data";

export default async function EditJobPage({ params }: { params: Promise<{ id: string }> }) {
  const job = await getJob(Number((await params).id));
  if (!job) notFound();
  return (
    <>
      <PageTitle title="Edit job">
        {job.role} at {job.company}
      </PageTitle>
      <JobForm job={job} track={job.track} />
    </>
  );
}
