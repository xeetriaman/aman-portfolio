import Link from "next/link";
import { cn } from "@/lib/utils";

export function PageTitle({ title, action, children }: { title: string; action?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-4">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">{title}</h1>
        {children && <p className="mt-1 max-w-[65ch] text-[15px] text-muted-foreground">{children}</p>}
      </div>
      {action}
    </div>
  );
}

/** Tabs that filter a page through its address, each with how many rows it holds. */
export function Tabs({ label, tabs }: { label: string; tabs: { href: string; label: string; count: number; active: boolean }[] }) {
  return (
    <nav aria-label={label} className="mt-6 flex gap-5 overflow-x-auto border-b text-sm [scrollbar-width:none]">
      {tabs.map((t) => (
        <Link
          key={t.label}
          href={t.href}
          scroll={false}
          aria-current={t.active ? "true" : undefined}
          className={cn(
            "-mb-px shrink-0 border-b-2 py-2.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
            t.active ? "border-primary font-semibold" : "border-transparent text-muted-foreground hover:text-foreground"
          )}
        >
          {t.label} <span className="ml-1 font-normal tabular-nums text-muted-foreground">{t.count}</span>
        </Link>
      ))}
    </nav>
  );
}

/** Column headings shared by every admin table. */
export const TABLE_HEAD = "border-b bg-secondary text-left text-muted-foreground [&>th]:whitespace-nowrap [&>th]:px-3 [&>th]:py-2 [&>th]:font-medium";

export function Section({ title, more, children }: { title: string; more?: { href: string; label: string }; children: React.ReactNode }) {
  return (
    <section className="mt-10">
      <div className="mb-2 flex items-baseline justify-between gap-4">
        <h2 className="text-base font-bold">{title}</h2>
        {more && (
          <Link href={more.href} className="text-sm font-medium text-brand hover:underline">
            {more.label}
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}

export function Empty({ children, className }: { children: React.ReactNode; className?: string }) {
  return <p className={cn("rounded-md border border-dashed px-4 py-6 text-[15px] text-muted-foreground", className)}>{children}</p>;
}

export function Chip({ children, tone = "plain" }: { children: React.ReactNode; tone?: "plain" | "have" | "missing" }) {
  const styles = {
    plain: "border-border text-foreground",
    have: "border-positive/40 bg-positive/10 text-foreground",
    missing: "border-marigold/60 bg-marigold/10 text-foreground",
  };
  return <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[13px] ${styles[tone]}`}>{children}</span>;
}
