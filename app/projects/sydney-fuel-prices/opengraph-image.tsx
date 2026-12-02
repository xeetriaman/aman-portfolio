import { ogSize, projectCard } from "@/lib/og-card";

export const size = ogSize;
export const contentType = "image/png";
export const alt = "Sydney Fuel Prices: ETL Pipeline and Warehouse, 2026";

export default function Image() {
  return projectCard({ title: "Sydney Fuel Prices: ETL Pipeline and Warehouse, 2026", question: "When is the cheapest time to buy petrol in Sydney?", stat: "0.36¢", statLabel: "a litre between the cheapest and dearest weekday, against 9.9¢ between brands" });
}
