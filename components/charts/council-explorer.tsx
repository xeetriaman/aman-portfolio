"use client";

import * as React from "react";
import { LineChart } from "@/components/charts/line-chart";

type Council = {
  name: string;
  kind: string;
  years: string[];
  margins: number[];
  deficit_years: number;
  longest_run: number;
  risk: number | null;
};

/** Pick a council and see its operating margin each year against the NSW median, with its deficit record. */
export function CouncilExplorer({
  councils,
  median,
  riskYear,
  start,
}: {
  councils: Council[];
  median: Record<string, number>;
  riskYear: string;
  start: string;
}) {
  const [name, setName] = React.useState(start);
  const council = councils.find((c) => c.name === name) ?? councils[0];
  const medians = council.years.map((y) => median[y]);
  const step = 10;
  const all = [...council.margins, ...medians, 0];
  const min = Math.floor(Math.min(...all) / step) * step;
  const max = Math.ceil(Math.max(...all) / step) * step;
  const chartStep = max - min > 60 ? 20 : step;

  return (
    <div>
      <label htmlFor="council" className="text-sm font-semibold">
        Council
      </label>
      <select
        id="council"
        value={council.name}
        onChange={(e) => setName(e.target.value)}
        className="mt-2 block w-full max-w-md rounded-md border bg-background px-3 py-2.5 text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {councils.map((c) => (
          <option key={c.name}>{c.name}</option>
        ))}
      </select>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_16rem]">
        <div>
          <h3 className="mb-4 font-bold">Operating margin before capital grants, % of operating revenue</h3>
          <LineChart
            title={`${council.name} operating margin by year against the NSW median`}
            labels={council.years}
            series={[
              { name: council.name, values: council.margins, tone: "primary" },
              { name: "NSW median council", values: medians, tone: "muted" },
            ]}
            min={min}
            max={max}
            step={chartStep}
            unit="%"
            everyLabel
          />
        </div>
        <dl className="space-y-5 self-start rounded-lg border p-5">
          <div>
            <dt className="text-sm text-muted-foreground">Years in deficit</dt>
            <dd className="text-3xl font-extrabold tabular-nums">
              {council.deficit_years}
              <span className="text-lg text-muted-foreground"> of {council.years.length}</span>
            </dd>
          </div>
          <div>
            <dt className="text-sm text-muted-foreground">Longest run of deficits</dt>
            <dd className="text-3xl font-extrabold tabular-nums">
              {council.longest_run}
              <span className="text-lg text-muted-foreground"> {council.longest_run === 1 ? "year" : "years"}</span>
            </dd>
          </div>
          <div>
            <dt className="text-sm text-muted-foreground">Model&apos;s chance of a {riskYear} deficit</dt>
            <dd className="text-3xl font-extrabold tabular-nums">{council.risk === null ? "–" : `${council.risk}%`}</dd>
          </div>
          <p className="text-sm leading-snug text-muted-foreground">
            {council.risk === null
              ? "This council had not reported 2025-26 when the data was released."
              : `${council.kind}. The model is no more accurate than assuming last year repeats, so treat this as a rough guide.`}
          </p>
        </dl>
      </div>
    </div>
  );
}
