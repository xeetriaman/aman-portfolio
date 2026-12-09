"use client";

import * as React from "react";
import { LineChart } from "@/components/charts/line-chart";
import { niceStep } from "@/components/charts/forecast-explorer";
import { cn } from "@/lib/utils";

type Yearly = { years: number[]; pct: number[]; trips: number[] };
type Mode = { mode: string; base: number; latest: number; pct: number };

const NETWORK = "All modes";
const millions = (n: number) => `${(n / 1e6).toFixed(1)}m`;

/** Pick a mode and follow its trips, year by year, against the 12 months before COVID. */
export function RecoveryExplorer({ modes, yearly }: { modes: Mode[]; yearly: Record<string, Yearly> }) {
  const [name, setName] = React.useState(NETWORK);
  const mode = modes.find((m) => m.mode === name)!;
  const y = yearly[name];
  const network = yearly[NETWORK];
  const networkPct = y.years.map((year) => network.pct[network.years.indexOf(year)]);

  const values = [...y.pct, ...networkPct, 100];
  const step = niceStep(Math.max(...values) - Math.min(...values));
  const min = Math.floor(Math.min(...values) / step) * step;
  const max = Math.ceil(Math.max(...values) / step) * step;
  const recovered = mode.pct >= 100;

  return (
    <div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Transport mode">
        {modes.map(({ mode: m }) => (
          <button
            key={m}
            type="button"
            aria-pressed={m === name}
            onClick={() => setName(m)}
            className={cn(
              "rounded-full border px-3.5 py-1.5 text-sm transition-colors active:scale-[0.97]",
              m === name ? "border-primary bg-primary text-primary-foreground" : "bg-background hover:border-foreground/40"
            )}
          >
            {m}
          </button>
        ))}
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_16rem]">
        <LineChart
          title={`${name}: Opal trips in each 12 months to October, as a percentage of the 12 months to October 2019`}
          labels={y.years}
          series={
            name === NETWORK
              ? [{ name: NETWORK, values: y.pct, tone: "primary" }]
              : [
                  { name, values: y.pct, tone: "primary" },
                  { name: "Whole network", values: networkPct, tone: "muted" },
                ]
          }
          min={min}
          max={max}
          step={step}
          unit="%"
          everyLabel
        />
        <dl className="space-y-5 self-start rounded-lg border p-5">
          <div>
            <dt className="text-sm text-muted-foreground">Trips, Nov 2025 to Oct 2026</dt>
            <dd className="text-3xl font-extrabold tabular-nums">{millions(mode.latest)}</dd>
          </div>
          <div>
            <dt className="text-sm text-muted-foreground">Same months before COVID</dt>
            <dd className="text-3xl font-extrabold tabular-nums text-muted-foreground">{millions(mode.base)}</dd>
          </div>
          <p className={cn("text-sm font-semibold", recovered ? "text-positive" : "text-negative")}>
            {name === "Metro"
              ? "Metro opened in May 2019, so its pre-COVID year holds only six months."
              : `${mode.pct.toFixed(1)}% of its pre-COVID trips${recovered ? "." : ": not yet recovered."}`}
          </p>
        </dl>
      </div>
    </div>
  );
}
