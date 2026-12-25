import { setTrack } from "@/app/admin/actions";
import { SubmitButton } from "@/components/admin/submit-button";
import { TRACKS, TRACK_LABEL, type Track } from "@/lib/admin/constants";
import { cn } from "@/lib/utils";

export function TrackSwitch({ track }: { track: Track }) {
  return (
    <div role="group" aria-label="Which jobs to show" className="flex rounded-md border p-0.5 text-sm font-semibold">
      {TRACKS.map((t) => (
        <form key={t} action={setTrack}>
          <input type="hidden" name="track" value={t} />
          <SubmitButton
            aria-pressed={t === track}
            className={cn(
              "rounded-[4px] px-3 py-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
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
