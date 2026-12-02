"use client";

import * as React from "react";
import { BarRows } from "@/components/charts/bar-rows";

type Postcode = { postcode: string; suburb: string; saving: number };
type Option = { label: string; cents: number };

const WEEKS_PER_YEAR = 52;

/** Pick a postcode and weekly litres; compare a year's saving from timing against choosing where to buy. */
export function FuelSavings({
  postcodes,
  timing,
  brand,
  start = "2170",
}: {
  postcodes: Postcode[];
  timing: Option;
  brand: Option;
  start?: string;
}) {
  const [code, setCode] = React.useState(postcodes.some((p) => p.postcode === start) ? start : postcodes[0].postcode);
  const [litres, setLitres] = React.useState(50);
  const place = postcodes.find((p) => p.postcode === code) ?? postcodes[0];
  const dollars = (cents: number) => Math.max(0, (cents * litres * WEEKS_PER_YEAR) / 100);
  const rows = [
    { label: timing.label, value: dollars(timing.cents), tone: "muted" as const },
    { label: brand.label, value: dollars(brand.cents), tone: "primary" as const },
    { label: `Cheapest station in ${place.postcode}`, value: dollars(place.saving), tone: "accent" as const },
  ];
  const most = Math.max(...postcodes.map((p) => p.saving), brand.cents);

  return (
    <div className="grid gap-8 md:grid-cols-[17rem_1fr] md:gap-12">
      <div className="space-y-6">
        <div>
          <label htmlFor="postcode" className="text-sm font-semibold">
            Your postcode
          </label>
          <select
            id="postcode"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="mt-2 block w-full rounded-md border bg-background px-3 py-2.5 text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {postcodes.map((p) => (
              <option key={p.postcode} value={p.postcode}>
                {p.postcode} {p.suburb}
              </option>
            ))}
          </select>
        </div>
        <div>
          <div className="flex items-baseline justify-between">
            <label htmlFor="litres" className="text-sm font-semibold">
              Litres a week
            </label>
            <span className="text-sm font-semibold tabular-nums">{litres} L</span>
          </div>
          <input
            id="litres"
            type="range"
            min={10}
            max={150}
            step={5}
            value={litres}
            onChange={(e) => setLitres(Number(e.target.value))}
            className="mt-2 w-full accent-[hsl(var(--primary))]"
          />
        </div>
        <p className="text-sm leading-relaxed text-muted-foreground">
          U91, against paying the Sydney average. In {place.postcode} the cheapest station was {place.saving.toFixed(1)} cents a
          litre below the local average on a typical day.
        </p>
      </div>
      <div aria-live="polite">
        <h3 className="mb-4 font-bold">Saving over a year</h3>
        <BarRows rows={rows} max={dollars(most) * 1.15 || 1} unit="" prefix="$" decimals={0} />
      </div>
    </div>
  );
}
