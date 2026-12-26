"use client";

import { Activity, BriefcaseBusiness, ChartColumn, FolderGit2, LayoutDashboard, Target, Users } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import type { Track } from "@/lib/admin/constants";
import { cn } from "@/lib/utils";

const links = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/jobs", label: "Jobs", icon: BriefcaseBusiness },
  { href: "/admin/analytics", label: "Analytics", icon: ChartColumn },
  { href: "/admin/recruiters", label: "Recruiters", icon: Users, dataOnly: true },
  { href: "/admin/skills", label: "Skills", icon: Target, dataOnly: true },
  { href: "/admin/projects", label: "Projects", icon: FolderGit2, dataOnly: true },
  { href: "/admin/runs", label: "Automation", icon: Activity, dataOnly: true },
];

/** The same links as a sidebar list on a computer and a scrolling row of tabs on a phone. */
export function AdminNav({ track, counts, side }: { track: Track; counts: Record<string, number>; side?: boolean }) {
  const path = usePathname();
  // Mark the page the moment it is tapped, before it has loaded.
  const [pending, setPending] = useState<string | null>(null);
  useEffect(() => setPending(null), [path]);

  return (
    <nav aria-label="Admin" className={side ? "space-y-0.5" : "-mb-px flex gap-5 overflow-x-auto [scrollbar-width:none]"}>
      {links
        .filter((l) => track === "data" || !l.dataOnly)
        .map(({ href, label, icon: Icon }) => {
          const here = href === "/admin" ? path === "/admin" : path.startsWith(href);
          const active = pending ? pending === href : here;
          return (
            <Link
              key={href}
              href={href}
              prefetch
              aria-current={here ? "page" : undefined}
              onClick={() => path !== href && setPending(href)}
              className={cn(
                "flex shrink-0 items-center gap-2.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
                side ? "rounded-md px-3 py-2" : "border-b-2 border-transparent py-2.5",
                active ? "font-semibold text-foreground" : "text-muted-foreground hover:text-foreground",
                active && (side ? "bg-primary/10" : "border-primary")
              )}
            >
              {side && <Icon aria-hidden className={cn("size-4", active && "text-primary")} />}
              {label}
              {counts[href] > 0 && (
                <span className={cn("text-xs font-medium tabular-nums text-muted-foreground", side && "ml-auto")}>{counts[href]}</span>
              )}
            </Link>
          );
        })}
    </nav>
  );
}
