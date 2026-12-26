"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { saveJob } from "@/app/admin/actions";
import { Spinner } from "@/components/admin/spinner";
import { Button } from "@/components/ui/button";
import { STATUS_LABEL, type Track } from "@/lib/admin/constants";
import type { Job } from "@/lib/admin/data";
import { cn } from "@/lib/utils";

const FIELD = "mt-1.5 block w-full rounded-md border bg-background px-3 text-base font-normal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:text-[15px]";

function Field({ label, hint, wide, children }: { label: string; hint?: string; wide?: boolean; children: React.ReactNode }) {
  return (
    <label className={cn("block text-sm font-semibold", wide && "sm:col-span-2")}>
      {label}
      {hint && <span className="ml-2 font-normal text-muted-foreground">{hint}</span>}
      {children}
    </label>
  );
}

/** One form for adding a job by hand and for editing any job. */
export function JobForm({ job, track }: { job?: Job; track: Track }) {
  const [error, setError] = useState("");
  const [saving, startSaving] = useTransition();
  const input = cn(FIELD, "h-10");

  // Submitted by hand rather than through `action`, which would clear the fields when a check fails.
  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    startSaving(async () => setError((await saveJob(form)) ?? ""));
  }

  return (
    <form onSubmit={submit} className="mt-6 grid max-w-3xl gap-x-6 gap-y-5 sm:grid-cols-2">
      {job && <input type="hidden" name="id" value={job.id} />}
      <Field label="Job title">
        <input name="role" required maxLength={200} defaultValue={job?.role} className={input} />
      </Field>
      <Field label="Company">
        <input name="company" required maxLength={200} defaultValue={job?.company} className={input} />
      </Field>
      <Field label="Link to the ad" wide>
        <input name="link" type="url" required placeholder="https://" defaultValue={job?.link} className={input} />
      </Field>
      <Field label="Location">
        <input name="location" maxLength={200} defaultValue={job?.location ?? ""} className={input} />
      </Field>
      <Field label="Found on" hint="SEEK, Jora, company site">
        <input name="source" maxLength={60} defaultValue={job?.source ?? ""} className={input} />
      </Field>
      <Field label="Closes">
        <input name="closes_on" type="date" defaultValue={job?.closes_on ?? ""} className={input} />
      </Field>
      <Field label="Applied on">
        <input name="applied_on" type="date" defaultValue={job?.applied_on ?? ""} className={input} />
      </Field>
      {/* The other track's number is kept as it was, not wiped, when a job is saved. */}
      {track === "retail" ? (
        <Field label="Distance" hint="km from Hurstville">
          <input name="distance_km" type="number" min={0} step={0.1} defaultValue={job?.distance_km ?? ""} className={input} />
          <input type="hidden" name="chance" value={job?.chance ?? ""} />
        </Field>
      ) : (
        <Field label="Chance" hint="1 to 10">
          <input name="chance" type="number" min={1} max={10} defaultValue={job?.chance ?? ""} className={input} />
          <input type="hidden" name="distance_km" value={job?.distance_km ?? ""} />
        </Field>
      )}
      {!job && (
        <Field label="Status">
          <select name="status" defaultValue="queued" className={input}>
            {Object.entries(STATUS_LABEL).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </Field>
      )}
      <Field label="Notes" wide>
        <textarea name="notes" rows={4} defaultValue={job?.notes ?? ""} className={cn(FIELD, "py-2")} />
      </Field>
      <Field label="Cover letter" wide>
        <textarea name="cover_letter" rows={job?.cover_letter ? 12 : 4} defaultValue={job?.cover_letter ?? ""} className={cn(FIELD, "py-2")} />
      </Field>

      <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
        <Button type="submit" disabled={saving}>
          {saving && <Spinner />}
          {job ? "Save changes" : "Add job"}
        </Button>
        <Button asChild variant="ghost">
          <Link href={job ? `/admin/jobs/${job.id}` : "/admin/jobs"}>Cancel</Link>
        </Button>
        <p role="alert" className="text-sm font-medium text-negative">
          {error}
        </p>
      </div>
    </form>
  );
}
