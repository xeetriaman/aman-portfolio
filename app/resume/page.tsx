import type { Metadata } from "next";
import { ResumeViewer } from "@/components/resume-viewer";
import { SiteHeader } from "@/components/site-header";
import { profile } from "@/data/profile";

export const metadata: Metadata = { title: "Resume | Aman Chhetri" };

export default function ResumePage() {
  return (
    <>
      <SiteHeader />
      <ResumeViewer src={profile.resume} title="Aman Chhetri, data resume" backHref="/" />
    </>
  );
}
