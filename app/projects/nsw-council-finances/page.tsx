import { Github } from "lucide-react";
import { Block, ProjectHero, codeUrl, projectMetadata } from "@/components/project-page";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { BarRows } from "@/components/charts/bar-rows";
import { CouncilExplorer } from "@/components/charts/council-explorer";
import { StatRow, type Stat } from "@/components/stat-row";
import data from "@/data/council-finances.json";

export const metadata = projectMetadata(
  "NSW Council Finances, 2019-20 to 2025-26",
  "Financial ratio analysis of all 128 NSW councils over seven years: operating deficits, grant dependence and asset renewal against OLG benchmarks, plus a tested model of next year's deficit."
);

const CODE = codeUrl("nsw-council-finances");

export default function NswCouncilFinancesPage() {
  const { load, years, kinds, benchmarks, persistence, backtest, model } = data;
  const worst = years.reduce((a, b) => (b.pct > a.pct ? b : a));
  const methods = ["Same as last year", "Logistic regression"];

  const stats: Stat[] = [
    { value: worst.pct, suffix: "%", decimals: 1, label: `of councils ran an operating deficit in ${worst.year}` },
    { value: data.always_deficit.length, label: `councils were in deficit in all ${years.length} years` },
    { value: persistence.after_deficit, suffix: "%", decimals: 1, label: "of councils in deficit stayed in deficit the next year" },
    { value: model["Logistic regression"], suffix: "%", decimals: 1, label: `called correctly by the model, against ${model["Same as last year"]}% for "same as last year"` },
  ];

  return (
    <>
      <SiteHeader />
      <main className="container pb-20 pt-12 sm:pt-16">
        <ProjectHero
          question="Which NSW councils are running at a loss?"
          lead={
            <>
              I joined seven years of the Office of Local Government&apos;s figures for all {load.councils} NSW councils ({load.first}{" "}
              to {load.last}), measured each one against OLG&apos;s financial benchmarks in SQL, and tested whether this year&apos;s
              accounts can predict next year&apos;s deficit better than assuming last year repeats.
            </>
          }
          explore={{ href: "#explore", label: "Look up a council" }}
          code={CODE}
          titleWidth={20}
        />

        <StatRow stats={stats} />

        <section id="explore" className="mt-12 scroll-mt-24 rounded-lg border bg-secondary/50 p-6 sm:p-8">
          <h2 className="text-2xl font-extrabold tracking-tight">Look up a council</h2>
          <p className="mt-2 max-w-[62ch] leading-relaxed text-muted-foreground">
            Pick any council to see its operating margin each year against the median NSW council, how often it ran a deficit, and
            the model&apos;s estimate for {data.risk_year}.
          </p>
          <div className="mt-8">
            <CouncilExplorer councils={data.councils} median={data.median} riskYear={data.risk_year} start="Wagga Wagga" />
          </div>
        </section>

        <Block
          title={`${worst.year} was the worst year for deficits`}
          intro={`Share of councils with an operating deficit before capital grants. In ${worst.year}, ${worst.deficit} of ${worst.reported} councils were in deficit, together $${Math.abs(worst.deficits_m).toLocaleString("en-AU")}m. ${years.at(-1)!.year} covers the first ${years.at(-1)!.reported} councils to report.`}
        >
          <BarRows
            max={100}
            rows={years.map((y) => ({
              label: y.year,
              note: `${y.deficit} of ${y.reported}`,
              value: y.pct,
              tone: y.year === worst.year ? ("primary" as const) : ("muted" as const),
            }))}
          />
        </Block>

        <Block
          title="Rural and regional councils run deficits most often"
          intro="Share of council-years in deficit by OLG's classification. Large rural councils run deficits most often; small rural councils, with 60% of revenue from grants, least often."
        >
          <BarRows
            max={100}
            rows={kinds.map((k) => ({
              label: k.kind,
              note: `${k.councils} councils, grants ${k.grants}% of revenue`,
              value: k.pct_deficit,
            }))}
          />
        </Block>

        <Block
          title="Few councils renew their assets as fast as they wear out"
          intro={`Share of the ${benchmarks.councils} councils that reported ${benchmarks.year} meeting each OLG benchmark.`}
        >
          <BarRows max={100} rows={benchmarks.rows.map((b) => ({ label: b.label, value: b.pct }))} />
        </Block>

        <Block
          title={`The model does no better than "same as last year"`}
          intro={`A council in deficit was in deficit again the next year ${persistence.after_deficit}% of the time, against ${persistence.after_surplus}% after a surplus. A logistic regression on seven ratios, trained only on earlier years, did not beat simply repeating last year: shocks like ${worst.year} hit most councils at once.`}
        >
          <div className="grid gap-10 md:grid-cols-2">
            {methods.map((m) => (
              <div key={m}>
                <h3 className="mb-4 font-bold">{m}</h3>
                <BarRows
                  max={100}
                  rows={backtest
                    .filter((b) => b.method === m)
                    .map((b) => ({
                      label: b.year,
                      note: `${b.councils} councils`,
                      value: b.accuracy,
                      tone: m === "Logistic regression" ? ("primary" as const) : ("muted" as const),
                    }))}
                />
              </div>
            ))}
          </div>
        </Block>

        <section className="border-t pt-12">
          <h2 className="text-2xl font-extrabold tracking-tight">How it was built</h2>
          <ul className="mt-5 max-w-[66ch] list-disc space-y-2 pl-5 leading-relaxed marker:text-primary">
            <li>
              Extract: a script downloads the seven &ldquo;Your Council&rdquo; time series workbooks from the Office of Local
              Government unchanged.
            </li>
            <li>
              Load: columns found by heading because positions shift between years; money in thousands converted to dollars and
              fractions to percentages; duplicate councils and mixed units stop the load. {load.council_years.toLocaleString("en-AU")}{" "}
              council-years with financial results.
            </li>
            <li>
              Operating margin uses OLG&apos;s definition: operating result before capital grants over operating revenue before
              capital grants. One impossible result (a loss larger than total expenses) is treated as a reporting error and left out.
            </li>
            <li>
              SQL: deficits by year and type of council, benchmark pass rates, deficit streaks with row_number() and rank(), and
              year-to-year persistence with lead().
            </li>
            <li>
              Model: logistic regression in scikit-learn, backtested on 2023-24, 2024-25 and 2025-26 with training on earlier years
              only, against the baseline &ldquo;same as last year&rdquo;. pytest covers the column matching, unit conversion, the margin
              and the year pairing.
            </li>
          </ul>
          <p className="mt-6 text-sm text-muted-foreground">
            Data: NSW Office of Local Government, Your Council time series data, {load.first} to {load.last}, © State of New South
            Wales (Crown copyright), used for analysis with acknowledgement. Figures come from OLG&apos;s summary workbooks, not the
            audited statements. Tools: Python, pandas, scikit-learn, SQL (SQLite), pytest.
          </p>
          <Button asChild variant="outline" className="mt-6">
            <a href={CODE} target="_blank" rel="noreferrer">
              <Github /> View the code on GitHub
            </a>
          </Button>
        </section>
      </main>
    </>
  );
}
