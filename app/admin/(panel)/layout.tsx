import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink, LogOut } from "lucide-react";
import { signOut } from "@/app/admin/actions";
import { AdminNav } from "@/components/admin/admin-nav";
import { SubmitButton } from "@/components/admin/submit-button";
import { Toaster } from "@/components/admin/toaster";
import { TrackSwitch } from "@/components/admin/track-switch";
import { ThemeToggle } from "@/components/theme-toggle";
import { getJobs, getRecruiters } from "@/lib/admin/data";
import { isOpen } from "@/lib/admin/jobs";
import { recruiterTask } from "@/lib/admin/recruiters";
import { getTrack } from "@/lib/admin/track";

export const metadata: Metadata = { title: "Career admin", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

const ICON_LINK = "grid size-9 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const track = await getTrack();
  const [jobs, recruiters] = await Promise.all([getJobs(track), track === "data" ? getRecruiters() : []]);
  const counts = { "/admin/jobs": jobs.filter(isOpen).length, "/admin/recruiters": recruiters.filter(recruiterTask).length };

  const brand = (
    <Link href="/admin" className="font-extrabold tracking-tight">
      Ledger
    </Link>
  );
  const tools = (
    <div className="flex items-center gap-1">
      <a href={track === "retail" ? "/retail" : "/"} aria-label="Open the public site" title="Public site" className={ICON_LINK}>
        <ExternalLink className="size-4" />
      </a>
      <ThemeToggle />
      <form action={signOut}>
        <SubmitButton aria-label="Sign out" title="Sign out" className={ICON_LINK}>
          <LogOut className="size-4" />
        </SubmitButton>
      </form>
    </div>
  );

  return (
    <div data-track={track} className="lg:grid lg:grid-cols-[15rem_minmax(0,1fr)]">
      <aside className="sticky top-0 hidden h-dvh flex-col border-r bg-secondary/50 p-4 lg:flex">
        <p className="px-3 pt-1 text-lg">{brand}</p>
        <TrackSwitch track={track} className="mb-5 mt-5" />
        <AdminNav track={track} counts={counts} side />
        <div className="mt-auto border-t pt-3">{tools}</div>
      </aside>

      <div className="min-w-0">
        <header className="sticky top-0 z-40 border-b bg-background px-5 lg:hidden">
          <div className="flex h-14 items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              {brand}
              <TrackSwitch track={track} />
            </div>
            {tools}
          </div>
          <AdminNav track={track} counts={counts} />
        </header>
        <main className="mx-auto max-w-[1240px] px-5 pb-24 pt-7 lg:px-9">{children}</main>
      </div>
      <Toaster />
    </div>
  );
}
