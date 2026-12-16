import { ogSize, projectCard } from "@/lib/og-card";

export const size = ogSize;
export const contentType = "image/png";
export const alt = "NSW Open Data Governance Audit, 2026";

export default function Image() {
  return projectCard({ title: "NSW Open Data Governance Audit, 2026", question: "How usable is NSW Government open data?", stat: "1.0%", statLabel: "of 17,229 datasets pass all six governance rules; 9.5% are machine-readable" });
}
