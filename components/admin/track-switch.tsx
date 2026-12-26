"use client";

import { setTrack } from "@/app/admin/actions";
import { SubmitButton } from "@/components/admin/submit-button";
import { TRACKS, TRACK_LABEL, type Track } from "@/lib/admin/constants";
import { cn } from "@/lib/utils";

export function TrackSwitch({ track, className }: { track: Track; className?: string }) {
  return (
    <div role="group" aria-label="Which jobs to show" className={cn("flex rounded-md border bg-background p-0.5 text-sm font-semibold", className)}>
      {TRACKS.map((t) => (
        // Switching from the home page stays on the same address, so the browser keeps its place unless told not to.
        <form key={t} action={setTrack} onSubmit={() => window.scrollTo({ top: 0, behavior: "instant" })} className="flex-1">
          <input type="hidden" name="track" value={t} />
          <SubmitButton
            aria-pressed={t === track}
            className={cn(
              "w-full rounded-[4px] px-3 py-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              t === track ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
            )}
          >
            {TRACK_LABEL[t]}
          </SubmitButton>
        </form>
      ))}
    </div>
  );
}
