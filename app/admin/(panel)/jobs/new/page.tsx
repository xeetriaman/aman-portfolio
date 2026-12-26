import { JobForm } from "@/components/admin/job-form";
import { PageTitle } from "@/components/admin/section";
import { TRACK_LABEL } from "@/lib/admin/constants";
import { getTrack } from "@/lib/admin/track";

export default async function NewJobPage() {
  const track = await getTrack();
  return (
    <>
      <PageTitle title="Add a job">This goes into your {TRACK_LABEL[track].toLowerCase()} list. For the other list, switch first.</PageTitle>
      <JobForm track={track} />
    </>
  );
}
