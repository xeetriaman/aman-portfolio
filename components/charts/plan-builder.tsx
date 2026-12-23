"use client";

import * as React from "react";

type Level = { level: string; weight: number; odds: number };
type Feature = { feature: string; label: string; levels: Level[] };
type Plan = Record<string, number>;

/** Build two government plans from the survey's features; the fitted choice model says which parents would pick. */
export function PlanBuilder({ features, startA, startB }: { features: Feature[]; startA: Plan; startB: Plan }) {
  const [plans, setPlans] = React.useState([startA, startB]);
  const utility = (plan: Plan) => features.reduce((u, f) => u + f.levels[plan[f.feature] ?? 0].weight, 0);
  const [ua, ub] = plans.map(utility);
  const shareA = Math.round((100 * Math.exp(ua)) / (Math.exp(ua) + Math.exp(ub)));

  const choose = (planIndex: number, feature: string, level: number) =>
    setPlans((prev) => prev.map((p, i) => (i === planIndex ? { ...p, [feature]: level } : p)));

  return (
    <div>
      <div className="grid gap-8 md:grid-cols-2">
        {plans.map((plan, i) => (
          <fieldset key={i} className="rounded-lg border bg-background p-5">
            <legend className="px-1 font-bold">Plan {"AB"[i]}</legend>
            <div className="space-y-4">
              {features.map((f) => {
                const id = `plan-${i}-${f.feature}`;
                return (
                  <div key={f.feature}>
                    <label htmlFor={id} className="text-sm font-semibold">
                      {f.label}
                    </label>
                    <select
                      id={id}
                      value={plan[f.feature] ?? 0}
                      onChange={(e) => choose(i, f.feature, Number(e.target.value))}
                      className="mt-1.5 block w-full rounded-md border bg-background px-3 py-2 text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {f.levels.map((l, j) => (
                        <option key={l.level} value={j}>
                          {l.level}
                          {j > 0 ? ` (odds ×${l.odds.toFixed(2)})` : ""}
                        </option>
                      ))}
                    </select>
                  </div>
                );
              })}
            </div>
          </fieldset>
        ))}
      </div>

      <div className="mt-8" aria-live="polite">
        <p className="text-lg">
          Shown these two plans, parents would pick <span className="font-extrabold">Plan A {shareA}%</span> of the time and{" "}
          <span className="font-extrabold">Plan B {100 - shareA}%</span>.
        </p>
        <div aria-hidden className="mt-3 flex h-6 overflow-hidden rounded-sm">
          <span className="bg-primary transition-[width] duration-500 ease-out" style={{ width: `${shareA}%` }} />
          <span className="flex-1 bg-muted-foreground/35" />
        </div>
      </div>
    </div>
  );
}
