import { ogSize, projectCard } from "@/lib/og-card";

export const size = ogSize;
export const contentType = "image/png";
export const alt = "What Stops NSW Parents Using Childcare? A Choice Survey Analysis, 2023";

export default function Image() {
  return projectCard({ title: "What Stops NSW Parents Using Childcare? 2023", question: "What stops NSW parents using childcare, and which fix would they choose?", stat: "34.9%", statLabel: "of the time parents picked high out-of-pocket costs as the biggest of nine barriers" });
}
