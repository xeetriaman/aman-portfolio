import Link from "next/link";
import { cn } from "@/lib/utils";

export type Figure = { label: string; value: number; note: string; href: string; alert?: boolean };

/** The main numbers across the top of the overview. Each one opens the list behind it. */
export function Figures({ figures }: { figures: Figure[] }) {
  return (
    <ul className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-md border bg-border sm:grid-cols-3 xl:grid-cols-6">
      {figures.map((f) => (
        <li key={f.label} className="bg-background">
          <Link href={f.href} className="block h-full px-4 py-3.5 transition-colors hover:bg-secondary/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring">
            <span className="block text-sm text-muted-foreground">{f.label}</span>
            <span className={cn("mt-0.5 block text-[1.75rem] font-bold leading-tight tracking-tight", f.alert && "text-negative")}>{f.value}</span>
            <span className="block text-xs text-muted-foreground">{f.note}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
