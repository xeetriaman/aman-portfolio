import type { Metadata } from "next";
import { ResumeViewer } from "@/components/resume-viewer";
import { SiteHeader } from "@/components/site-header";
import { retail } from "@/data/retail";

export const metadata: Metadata = { title: "Retail resume | Aman Chhetri" };

export default function RetailResumePage() {
  return (
    <div data-track="retail">
      <SiteHeader track="retail" />
      <ResumeViewer src={retail.resume} title="Aman Chhetri, retail resume" backHref="/retail" />
    </div>
  );
}
