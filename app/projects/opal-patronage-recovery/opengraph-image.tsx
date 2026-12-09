import { ogSize, projectCard } from "@/lib/og-card";

export const size = ogSize;
export const contentType = "image/png";
export const alt = "Opal Patronage Recovery: A PySpark Pipeline, 2016–2026";

export default function Image() {
  return projectCard({ title: "Opal Patronage Recovery: A PySpark Pipeline, 2016–2026", question: "Has Sydney's public transport recovered from COVID?", stat: "99.1%", statLabel: "of pre-COVID trips across the network, but trains 87.2% and buses 80.7%" });
}
