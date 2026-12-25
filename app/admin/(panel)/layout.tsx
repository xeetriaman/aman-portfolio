import type { Metadata } from "next";
import { AdminNav } from "@/components/admin/admin-nav";
import { SubmitButton } from "@/components/admin/submit-button";
import { ThemeToggle } from "@/components/theme-toggle";
import { TrackSwitch } from "@/components/admin/track-switch";
import { signOut } from "@/app/admin/actions";
import { getTrack } from "@/lib/admin/track";

export const metadata: Metadata = { title: "Career admin", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const track = await getTrack();
  return (
    <div data-track={track}>
      <header className="sticky top-0 z-40 border-b bg-background">
        <div className="container max-w-[1200px] flex h-14 items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <a href="/admin" className="font-extrabold tracking-tight">
              Ledger
            </a>
            <TrackSwitch track={track} />
          </div>
          <div className="flex items-center gap-1">
            <a href={track === "retail" ? "/retail" : "/"} className="hidden px-2 text-sm text-muted-foreground hover:text-foreground sm:block">
              Public site
            </a>
            <form action={signOut}>
              <SubmitButton className="whitespace-nowrap px-2 text-sm text-muted-foreground hover:text-foreground">Sign out</SubmitButton>
            </form>
            <ThemeToggle />
          </div>
        </div>
        <div className="container max-w-[1200px]">
          <AdminNav track={track} />
        </div>
      </header>
      <main className="container max-w-[1200px] pb-24 pt-8">{children}</main>
    </div>
  );
}
