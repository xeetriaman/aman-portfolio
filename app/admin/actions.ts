"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { JOB_STATUSES, RECRUITER_LABEL, TRACKS, type JobStatus, type Track } from "@/lib/admin/constants";
import { today } from "@/lib/admin/format";
import { getTrack, TRACK_COOKIE } from "@/lib/admin/track";
import { createClient } from "@/lib/supabase/server";

const DATE = /^\d{4}-\d{2}-\d{2}$/;

/** Saves one status and returns the applied date it replaced, so Undo can put back both. */
async function saveStatus(id: number, status: string, restoreAppliedOn?: string | null) {
  if (!Number.isInteger(id) || !JOB_STATUSES.includes(status as JobStatus)) throw new Error("Invalid job update");
  if (restoreAppliedOn && !DATE.test(restoreAppliedOn)) throw new Error("Invalid date");

  const jobs = (await createClient()).from("jobs");
  const { data: before, error: readError } = await jobs.select("applied_on").eq("id", id).single();
  if (readError) throw new Error(readError.message);

  let applied_on: string | null = before.applied_on;
  if (restoreAppliedOn !== undefined) applied_on = restoreAppliedOn;
  else if (status === "applied") applied_on ??= today();
  else if (status === "queued") applied_on = null;

  const { error } = await (await createClient()).from("jobs").update({ status, applied_on, updated_at: new Date().toISOString() }).eq("id", id);
  if (error) throw new Error(error.message);
  return before.applied_on as string | null;
}

export async function setJobStatus(id: number, status: string, restoreAppliedOn?: string | null) {
  const previous = await saveStatus(id, status, restoreAppliedOn);
  revalidatePath("/admin", "layout");
  return previous;
}

export async function setJobStatuses(ids: number[], status: string) {
  await Promise.all(ids.map((id) => saveStatus(id, status)));
  revalidatePath("/admin", "layout");
}

export async function setRecruiterStatus(id: number, status: string) {
  if (!Number.isInteger(id) || !(status in RECRUITER_LABEL)) throw new Error("Invalid recruiter update");
  const { error } = await (await createClient()).from("recruiters").update({ status }).eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/admin", "layout");
  return null;
}

/** Adds a job, or saves changes when the form carries an id. Returns a message when something needs fixing. */
export async function saveJob(form: FormData): Promise<string> {
  const text = (name: string) => String(form.get(name) ?? "").trim() || null;
  const [role, company, link] = [text("role"), text("company"), text("link")];
  if (!role || !company || !link) return "Fill in the job title, company and link.";
  if (!/^https?:\/\//i.test(link) || !URL.canParse(link)) return "The link must be a full web address starting with https://.";

  const [closes_on, applied_on] = [text("closes_on"), text("applied_on")];
  if ([closes_on, applied_on].some((d) => d && !DATE.test(d))) return "Check the dates.";

  const [chance, distance_km] = [text("chance"), text("distance_km")].map((n) => (n == null ? null : Number(n)));
  if (chance != null && !(Number.isInteger(chance) && chance >= 1 && chance <= 10)) return "Chance must be a whole number from 1 to 10.";
  if (distance_km != null && !(distance_km >= 0 && distance_km < 1000)) return "Distance must be a number of kilometres.";

  const fields = {
    role,
    company,
    link,
    location: text("location"),
    source: text("source"),
    closes_on,
    applied_on,
    chance,
    distance_km,
    notes: text("notes"),
    cover_letter: text("cover_letter"),
    updated_at: new Date().toISOString(),
  };

  const jobs = (await createClient()).from("jobs");
  let id = Number(form.get("id"));
  let error;
  if (id) {
    ({ error } = await jobs.update(fields).eq("id", id));
  } else {
    const status = String(form.get("status")) as JobStatus;
    if (!JOB_STATUSES.includes(status)) return "Choose a status.";
    const added = { ...fields, status, track: await getTrack(), found_on: today(), applied_on: applied_on ?? (status === "applied" ? today() : null) };
    const result = await jobs.insert(added).select("id").single();
    error = result.error;
    id = result.data?.id;
  }
  if (error) return error.code === "23505" ? "You already have a job with this link." : `Couldn't save: ${error.message}`;

  revalidatePath("/admin", "layout");
  redirect(`/admin/jobs/${id}`);
}

/** Switch the whole admin between the data book and the retail book. */
export async function setTrack(formData: FormData) {
  const track = String(formData.get("track")) as Track;
  if (!TRACKS.includes(track)) throw new Error("Unknown track");
  (await cookies()).set(TRACK_COOKIE, track, { path: "/admin", maxAge: 60 * 60 * 24 * 365, sameSite: "lax", httpOnly: true });
  redirect("/admin");
}

export async function signOut() {
  await (await createClient()).auth.signOut();
  redirect("/admin/login");
}
