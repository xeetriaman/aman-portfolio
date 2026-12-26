"use client";

import { useRef, useState, useTransition } from "react";
import { setJobStatuses } from "@/app/admin/actions";
import { toast } from "@/components/admin/toaster";
import { Button } from "@/components/ui/button";
import { STATUS_LABEL, type JobStatus } from "@/lib/admin/constants";

const CHOICES: JobStatus[] = ["applied", "skipped", "closed", "queued"];

/** Wraps the job table: ticking rows opens a bar that moves them all at once. */
export function BulkSelect({ children }: { children: React.ReactNode }) {
  const area = useRef<HTMLDivElement>(null);
  const [count, setCount] = useState(0);
  const [saving, startSaving] = useTransition();

  const boxes = () => [...(area.current?.querySelectorAll<HTMLInputElement>('input[name="ids"]') ?? [])];
  const ticked = () => boxes().filter((b) => b.checked);

  function onChange(e: React.FormEvent) {
    const target = e.target as HTMLInputElement;
    if (target.name === "all") boxes().forEach((b) => (b.checked = target.checked));
    if (target.name === "all" || target.name === "ids") setCount(ticked().length);
  }

  function clear() {
    area.current?.querySelectorAll<HTMLInputElement>('input[type="checkbox"]').forEach((b) => (b.checked = false));
    setCount(0);
  }

  function move(status: JobStatus) {
    const ids = ticked().map((b) => Number(b.value));
    startSaving(async () => {
      try {
        await setJobStatuses(ids, status);
        toast({ message: `${ids.length} ${ids.length === 1 ? "job" : "jobs"} moved to ${STATUS_LABEL[status]}.` });
        clear();
      } catch {
        toast({ message: "Some jobs couldn't be saved. Check the list and try again." });
      }
    });
  }

  return (
    <div ref={area} onChange={onChange}>
      {children}
      {count > 0 && (
        <div role="region" aria-label="Selected jobs" aria-busy={saving} className="sticky bottom-3 z-30 mt-3 flex flex-wrap items-center gap-2 rounded-md border bg-background p-2 pl-4 text-sm shadow-lg">
          <span className="mr-2 font-semibold tabular-nums">{count} selected</span>
          {CHOICES.map((s) => (
            <Button key={s} type="button" size="sm" variant="outline" disabled={saving} onClick={() => move(s)}>
              {STATUS_LABEL[s]}
            </Button>
          ))}
          <Button type="button" size="sm" variant="ghost" disabled={saving} onClick={clear}>
            Clear
          </Button>
        </div>
      )}
    </div>
  );
}
