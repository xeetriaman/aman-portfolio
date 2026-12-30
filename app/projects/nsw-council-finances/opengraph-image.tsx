import { ogSize, projectCard } from "@/lib/og-card";

export const size = ogSize;
export const contentType = "image/png";
export const alt = "NSW Council Finances, 2019-20 to 2025-26";

export default function Image() {
  return projectCard({ title: "NSW Council Finances, 2019-20 to 2025-26", question: "Which NSW councils are running at a loss?", stat: "73.0%", statLabel: "of NSW councils ran an operating deficit in 2024-25; nine did in all seven years" });
}
