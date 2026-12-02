import { Github } from "lucide-react";
import { Block, ProjectHero, codeUrl, projectMetadata } from "@/components/project-page";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { BarRows } from "@/components/charts/bar-rows";
import { FuelSavings } from "@/components/charts/fuel-savings";
import { LineChart } from "@/components/charts/line-chart";
import { StatRow, type Stat } from "@/components/stat-row";
import data from "@/data/fuel-prices.json";

export const metadata = projectMetadata(
  "Sydney Fuel Prices: ETL Pipeline and Warehouse, 2026",
  "An ETL pipeline that loads 1.38 million NSW FuelCheck price changes into a tested SQLite star schema, then asks when and where Sydney drivers pay least for petrol."
);

const CODE = codeUrl("sydney-fuel-prices");
const BRAND_SCALE = 8; // cents; the weekday and brand charts share it so their sizes compare honestly

export default function SydneyFuelPricesPage() {
  const { metrics, quality, swing, weekdays, brands } = data;
  const u91 = metrics.U91;
  const where = metrics.where_to_buy_u91;
  const cheapestDay = Math.min(...weekdays.map((d) => d.cents_vs_week));
  const weekdayGap = Math.max(...weekdays.map((d) => d.cents_vs_week)) - cheapestDay;
  const tests = u91.test_cents_per_litre;

  const stats: Stat[] = [
    { value: quality.rows_read, label: `price changes cleaned and checked from ${quality.files} files` },
    { value: weekdayGap, suffix: "¢", decimals: 2, label: "a litre between the cheapest and dearest day of the week" },
    { value: where.brand_gap_cents, suffix: "¢", decimals: 1, label: "a litre between the cheapest and dearest big brand" },
    { value: where.median_postcode_saving_per_year_dollars, prefix: "$", label: "a year from the cheapest station in your postcode" },
  ];

  return (
    <>
      <SiteHeader />
      <main className="container pb-20 pt-12 sm:pt-16">
        <ProjectHero
          question="When is the cheapest time to buy petrol in Sydney?"
          lead={
            <>
              Every NSW service station reports its prices to FuelCheck. I built a pipeline that loads a year of those reports, twelve
              monthly files in mixed CSV and Excel layouts, into a star-schema warehouse with automated data quality checks. Then I
              asked SQL when, and where, Sydney drivers pay least.
            </>
          }
          explore={{ href: "#explore", label: "Work out your saving" }}
          code={CODE}
          titleWidth={20}
        />

        <StatRow stats={stats} />

        <section id="explore" className="mt-12 scroll-mt-24 rounded-lg border bg-secondary/50 p-6 sm:p-8">
          <h2 className="text-2xl font-extrabold tracking-tight">Timing or place: what would you save?</h2>
          <p className="mt-2 max-w-[62ch] leading-relaxed text-muted-foreground">
            Pick your postcode and how much you use. The timing figure comes from a backtest on July to November 2026; the brand and
            postcode figures are 2026 averages. {where.postcodes} postcodes with at least four stations are listed.
          </p>
          <div className="mt-8">
            <FuelSavings
              postcodes={data.postcodes}
              timing={{ label: `Fill up on a ${u91.best_weekday}`, cents: u91.test_saving_vs_fixed_cents.best_weekday }}
              brand={{ label: `Switch to ${where.cheapest_brand}`, cents: -where.cheapest_brand_vs_avg_cents }}
            />
          </div>
        </section>

        <Block
          title="A year of big swings"
          intro={`The Sydney average for U91 ran from ${swing.low.price.toFixed(1)} cents on ${swing.low.date} to ${swing.high.price.toFixed(1)} cents on ${swing.high.date}. Those swings dwarf anything a driver can time within a week.`}
        >
          <LineChart
            title="Average price across Greater Sydney stations by month, 2026, cents per litre"
            labels={data.months}
            series={[
              { name: "Unleaded 91", values: data.monthly.U91, tone: "primary" },
              { name: "E10", values: data.monthly.E10, tone: "muted" },
            ]}
            min={140}
            max={260}
            step={20}
            unit="¢"
            everyLabel
          />
        </Block>

        <Block
          title="The day of the week is noise"
          intro={`Each day against the average of its own week, so a rising month cannot favour any weekday. Cents a litre above the cheapest day, drawn on the same scale as the brand chart below.`}
        >
          <BarRows
            max={BRAND_SCALE}
            unit="¢"
            decimals={2}
            rows={weekdays.map((d) => ({
              label: d.day,
              value: d.cents_vs_week - cheapestDay,
              tone: d.cents_vs_week === cheapestDay ? ("primary" as const) : ("muted" as const),
            }))}
          />
        </Block>

        <Block
          title="The brand on the sign matters far more"
          intro="U91 against the Sydney average on the same day, for brands with at least 15 Sydney stations. Independent chains undercut the big names by up to ten cents."
        >
          <div className="grid gap-10 md:grid-cols-2">
            {[
              { title: "Cheaper than average", rows: brands.filter((b) => b.cents < 0), tone: "primary" as const },
              { title: "Dearer than average", rows: brands.filter((b) => b.cents >= 0), tone: "muted" as const },
            ].map((group) => (
              <div key={group.title}>
                <h3 className="mb-4 font-bold">{group.title}</h3>
                <BarRows
                  max={BRAND_SCALE}
                  unit="¢"
                  rows={group.rows.map((b) => ({ label: b.brand, value: Math.abs(b.cents), note: `${b.stations} stations`, tone: group.tone }))}
                />
              </div>
            ))}
          </div>
        </Block>

        <Block
          title="No timing rule beat a fixed day"
          intro={`Average price paid for U91 from July to November, filling every 4 to 7 days. The rule's setting and the best weekday were chosen on January to June only. Waiting for a price near its 28-day low cost $${Math.abs(u91.test_saving_per_year_dollars.low_price_rule).toFixed(2)} more a year than not trying.`}
        >
          <BarRows
            max={240}
            unit="¢"
            decimals={2}
            reference={tests.fixed_day}
            rows={[
              { label: "Every 7 days (baseline)", value: tests.fixed_day, tone: "muted" as const },
              { label: `Every ${u91.best_weekday}`, value: tests.best_weekday, tone: "primary" as const },
              { label: "Wait for a near-low price", value: tests.low_price_rule, tone: "accent" as const },
            ]}
          />
        </Block>

        <section className="border-t pt-12">
          <h2 className="text-2xl font-extrabold tracking-tight">How it was built</h2>
          <ul className="mt-5 max-w-[66ch] list-disc space-y-2 pl-5 leading-relaxed marker:text-primary">
            <li>
              Extract: a script finds twelve monthly FuelCheck files (December 2025 to November 2026) in the data.nsw.gov.au catalogue
              and downloads them unchanged: {quality.csv_files} CSV and {quality.files - quality.csv_files} Excel, one with a report
              title above its header.
            </li>
            <li>
              Transform: one reader handles every layout, standardises names and text, and rejects rows by rule (missing fields,
              unknown fuels, dates outside the file&apos;s month, impossible prices, duplicates). {quality.duplicates} duplicates
              were removed. Stations have no ID, so each is keyed on its cleaned address; {quality.renamed_stations} changed name
              during the year.
            </li>
            <li>
              Load: a SQLite star schema with station, fuel and date dimensions, {quality.tables.fact_price_change.toLocaleString("en-AU")}{" "}
              price changes, and {quality.tables.fact_daily_price.toLocaleString("en-AU")} daily prices: the price in force at noon
              at each Greater Sydney station.
            </li>
            <li>
              {quality.checks} data quality checks in SQL run after every load (orphan keys, duplicates, grain, missing days) and stop
              the pipeline if any fails. All {quality.checks} passed.
            </li>
            <li>Four questions answered in SQL with window functions, and a timing rule backtested against two baselines.</li>
            <li>Unit tests cover header detection, every cleaning rule, the noon snapshot and the fill-up simulation.</li>
          </ul>
          <p className="mt-6 text-sm text-muted-foreground">
            Data: NSW Government, FuelCheck price history, data.nsw.gov.au (CC BY-SA). Greater Sydney is approximated by postcode.
            Averages weight every station equally, not by sales. Tools: Python, pandas, SQL (SQLite), pytest.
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
