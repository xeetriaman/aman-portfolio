import Link from "next/link";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { profile } from "@/data/profile";
import { retail } from "@/data/retail";
import { cn } from "@/lib/utils";

export type Track = "data" | "retail";

const TRACKS = [
  { key: "data", href: "/", label: "Data" },
  { key: "retail", href: "/retail", label: "Retail" },
] as const;

const LINKS: Record<Track, { href: string; label: string }[]> = {
  data: [
    { href: "/#projects", label: "Projects" },
    { href: "/#experience", label: "Experience" },
    { href: "/#skills", label: "Skills" },
    { href: "/#contact", label: "Contact" },
  ],
  retail: [
    { href: "#experience", label: "Experience" },
    { href: "#skills", label: "Skills" },
    { href: "#contact", label: "Contact" },
  ],
};

export function SiteHeader({ track = "data" }: { track?: Track }) {
  return (
    <header className="sticky top-0 z-40 border-b bg-background">
      <div className="container flex h-16 items-center gap-4">
        <Link href="/" className="text-lg font-extrabold tracking-tight">
          {profile.name}
        </Link>
        <nav aria-label="Kind of work" className="flex rounded-md border p-0.5 text-sm font-semibold">
          {TRACKS.map((t) => (
            <Link
              key={t.key}
              href={t.href}
              aria-current={t.key === track ? "true" : undefined}
              className={cn(
                "rounded-[4px] px-3 py-1.5 transition-colors",
                t.key === track ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
              )}
            >
              {t.label}
            </Link>
          ))}
        </nav>
        <nav aria-label="Sections" className="ml-auto hidden items-center gap-6 text-[15px] text-muted-foreground md:flex">
          {LINKS[track].map((l) => (
            <a key={l.href} href={l.href} className="hover:text-foreground">
              {l.label}
            </a>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-1 md:ml-2">
          <Button asChild size="sm" variant="outline" className="hidden sm:inline-flex">
            <a href={track === "retail" ? retail.resume : profile.resume} download>
              Resume
            </a>
          </Button>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
