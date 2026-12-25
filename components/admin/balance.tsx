import { cn } from "@/lib/utils";

export type Figure = { label: string; value: string; note: string; tone?: "alert" };

/** The running totals across the top of the ledger, on one ruled line. */
export function Balance({ figures }: { figures: Figure[] }) {
  return (
    <dl className="mt-6 grid grid-cols-2 border-y sm:grid-cols-3 lg:grid-cols-6 lg:divide-x">
      {figures.map((f) => (
        <div key={f.label} className="py-3.5 lg:px-4 lg:first:pl-0">
          <dt className="text-sm text-muted-foreground">{f.label}</dt>
          <dd className={cn("mt-0.5 text-2xl font-bold tabular-nums tracking-tight", f.tone === "alert" && "text-negative")}>{f.value}</dd>
          <dd className="text-xs text-muted-foreground">{f.note}</dd>
        </div>
      ))}
    </dl>
  );
}
