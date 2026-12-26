"use client";

import { useOptimistic, useState, useTransition } from "react";
import { Spinner } from "@/components/admin/spinner";
import { toast } from "@/components/admin/toaster";
import { cn } from "@/lib/utils";

type Props = {
  value: string;
  labels: Record<string, string>;
  dots: Record<string, string>;
  /** Saves the new value. What it returns is handed back when the change is undone. */
  action: (next: string, restore?: string | null) => Promise<string | null>;
  label: string;
};

/** A plain select that saves as soon as it changes, showing the new status straight away. */
export function StatusSelect({ value, labels, dots, action, label }: Props) {
  const [current, showNow] = useOptimistic(value);
  const [saving, startSaving] = useTransition();
  const [failed, setFailed] = useState(false);

  function save(next: string) {
    setFailed(false);
    startSaving(async () => {
      showNow(next);
      try {
        const replaced = await action(next);
        toast({ message: `Moved to ${labels[next]}.`, undo: () => action(value, replaced) });
      } catch {
        setFailed(true);
        toast({ message: "Couldn't save. Check your connection and try again." });
      }
    });
  }

  return (
    <span className="relative inline-flex items-center">
      <span aria-hidden className={cn("pointer-events-none absolute left-3 size-2 rounded-full", dots[current])} />
      <select
        value={current}
        aria-label={label}
        aria-busy={saving}
        aria-invalid={failed}
        onChange={(e) => save(e.target.value)}
        className={cn(
          "h-9 cursor-pointer appearance-none rounded-md border bg-background pl-7 pr-8 text-sm font-medium transition-colors hover:border-foreground/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          saving && "text-muted-foreground",
          failed && "border-negative"
        )}
      >
        {Object.entries(labels).map(([key, text]) => (
          <option key={key} value={key}>
            {text}
          </option>
        ))}
      </select>
      {saving ? (
        <Spinner className="pointer-events-none absolute right-2.5 size-3.5 text-muted-foreground" />
      ) : (
        <svg aria-hidden viewBox="0 0 12 12" className="pointer-events-none absolute right-3 size-3 text-muted-foreground">
          <path d="M3 4.5 6 7.5 9 4.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      )}
    </span>
  );
}
