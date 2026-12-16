"use client";

import * as React from "react";
import { BarRows } from "@/components/charts/bar-rows";

type Organisation = { name: string; datasets: number; score: number; rank: number; all_six: number; rules: number[] };
type Rule = { rule: string; pct: number };

/** Pick an agency and see which governance rules its datasets pass, against the whole catalogue. */
export function AgencyScorecard({ organisations, rules, start }: { organisations: Organisation[]; rules: Rule[]; start: string }) {
  const [name, setName] = React.useState(start);
  const org = organisations.find((o) => o.name === name) ?? organisations[0];
  const weakest = org.rules.indexOf(Math.min(...org.rules));

  return (
    <div>
      <label htmlFor="agency" className="text-sm font-semibold">
        Agency or council
      </label>
      <select
        id="agency"
        value={org.name}
        onChange={(e) => setName(e.target.value)}
        className="mt-2 block w-full max-w-md rounded-md border bg-background px-3 py-2.5 text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {[...organisations]
          .sort((a, b) => a.name.localeCompare(b.name))
          .map((o) => (
            <option key={o.name}>{o.name}</option>
          ))}
      </select>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_16rem]">
        <div>
          <h3 className="mb-4 font-bold">% of its datasets passing each rule</h3>
          <BarRows
            max={100}
            rows={rules.map((r, i) => ({
              label: r.rule,
              note: `catalogue ${r.pct}%`,
              value: org.rules[i],
            }))}
          />
        </div>
        <dl className="space-y-5 self-start rounded-lg border p-5">
          <div>
            <dt className="text-sm text-muted-foreground">Rules passed, on average</dt>
            <dd className="text-3xl font-extrabold tabular-nums">
              {org.score.toFixed(2)}
              <span className="text-lg text-muted-foreground"> of 6</span>
            </dd>
          </div>
          <div>
            <dt className="text-sm text-muted-foreground">Rank</dt>
            <dd className="text-3xl font-extrabold tabular-nums">
              {org.rank}
              <span className="text-lg text-muted-foreground"> of {organisations.length}</span>
            </dd>
          </div>
          <div>
            <dt className="text-sm text-muted-foreground">Datasets passing all six</dt>
            <dd className="text-3xl font-extrabold tabular-nums">{org.all_six}%</dd>
          </div>
          <p className="text-sm leading-snug">
            {org.datasets.toLocaleString("en-AU")} datasets. Fix first: <span className="font-semibold">{rules[weakest].rule.toLowerCase()}</span>{" "}
            ({org.rules[weakest]}% pass).
          </p>
        </dl>
      </div>
    </div>
  );
}
