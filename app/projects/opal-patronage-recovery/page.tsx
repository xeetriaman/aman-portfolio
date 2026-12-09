import { Github } from "lucide-react";
import { Block, ProjectHero, codeUrl, projectMetadata } from "@/components/project-page";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { BarRows } from "@/components/charts/bar-rows";
import { LineChart } from "@/components/charts/line-chart";
import { RecoveryExplorer } from "@/components/charts/recovery-explorer";
import { StatRow, type Stat } from "@/components/stat-row";
import data from "@/data/opal-recovery.json";

export const metadata = projectMetadata(
  "Opal Patronage Recovery: A PySpark Pipeline, 2016–2026",
  "A PySpark lakehouse pipeline over ten years of Opal trip counts asks whether Sydney's trains, buses, ferries, metro and light rail have recovered from COVID, and who has not come back."
);

const CODE = codeUrl("opal-patronage-recovery");
const CHANGE_SCALE = 70; // millions of trips; both columns share it so losses and gains compare honestly

export default function OpalPatronageRecoveryPage() {
  const { quality, cards, yearly } = data;
  const byMode = Object.fromEntries(data.modes.map((m) => [m.mode, m]));
  const network = byMode["All modes"];
  const modes = [network, ...data.modes.filter((m) => m !== network)];
  const school = cards.find((c) => c.card === "School Student")!;
  const adult = cards.find((c) => c.card === "Adult")!;
  const net = yearly["All modes"];
  const lowest = Math.min(...net.pct);

  const stats: Stat[] = [
    { value: network.pct, suffix: "%", decimals: 1, label: "of pre-COVID trips across the whole network" },
    { value: byMode.Train.pct, suffix: "%", decimals: 1, label: "for trains, the biggest mode" },
    { value: byMode.Bus.pct, suffix: "%", decimals: 1, label: "for buses" },
    { value: school.pct, suffix: "%", decimals: 1, label: "for school student trips" },
  ];

  return (
    <>
      <SiteHeader />
      <main className="container pb-20 pt-12 sm:pt-16">
        <ProjectHero
          question="Has Sydney's public transport recovered from COVID?"
          lead={
            <>
              Transport for NSW publishes monthly Opal trip counts for every train line, bus region, ferry route and light rail line. I
              built a PySpark pipeline that cleans ten years of them into bronze, silver and gold layers, checks them in Spark SQL, and
              compares the latest 12 months with the same months before COVID.
            </>
          }
          explore={{ href: "#explore", label: "Explore each mode" }}
          code={CODE}
          titleWidth={20}
        />

        <StatRow stats={stats} />

        <section id="explore" className="mt-12 scroll-mt-24 rounded-lg border bg-secondary/50 p-6 sm:p-8">
          <h2 className="text-2xl font-extrabold tracking-tight">Follow one mode through COVID</h2>
          <p className="mt-2 max-w-[62ch] leading-relaxed text-muted-foreground">
            Pick a mode to see its trips in each 12 months to October, against the 12 months to October 2019. 100% means back to
            where it was before COVID.
          </p>
          <div className="mt-8">
            <RecoveryExplorer modes={modes} yearly={yearly} />
          </div>
        </section>

        <Block
          title="Back to 2019, almost"
          intro={`The network fell to ${lowest}% of its pre-COVID trips in the year to October 2021. In the latest 12 months it carried ${(network.latest / 1e6).toFixed(1)} million trips, ${((network.base - network.latest) / 1e6).toFixed(1)} million short of the same months before COVID.`}
        >
          <LineChart
            title="Opal trips across the network in each 12 months to October, millions"
            labels={net.years}
            series={[{ name: "All modes", values: net.trips.map((t) => Math.round(t / 1e6)), tone: "primary" }]}
            min={300}
            max={800}
            step={100}
            unit="m"
            everyLabel
          />
        </Block>

        <Block
          title="New lines filled the gap trains and buses left"
          intro="Change in yearly trips since before COVID, in millions. Metro opened in May 2019 and light rail has added lines since, so their gains are mostly new services, not returning riders."
        >
          <div className="grid gap-10 md:grid-cols-2">
            {[
              { title: "Fewer trips", rows: modes.filter((m) => m !== network && m.change < 0), tone: "muted" as const },
              { title: "More trips", rows: modes.filter((m) => m !== network && m.change >= 0), tone: "primary" as const },
            ].map((group) => (
              <div key={group.title}>
                <h3 className="mb-4 font-bold">{group.title}</h3>
                <BarRows
                  max={CHANGE_SCALE}
                  unit="m"
                  decimals={1}
                  rows={group.rows.map((m) => ({ label: m.mode, value: Math.abs(m.change) / 1e6, tone: group.tone }))}
                />
              </div>
            ))}
          </div>
        </Block>

        <Block
          title="Adults and seniors are back; students are not"
          intro={`Trips by card type, latest 12 months as a percentage of the same months before COVID. Adult includes contactless bank card and phone taps, and now makes up ${adult.share_latest.toFixed(1)}% of all trips, up from ${adult.share_base.toFixed(1)}%.`}
        >
          <BarRows
            max={120}
            reference={100}
            rows={cards.map((c) => ({ label: c.card, value: c.pct, tone: c.pct >= 100 ? ("primary" as const) : ("muted" as const) }))}
          />
        </Block>

        <section className="border-t pt-12">
          <h2 className="text-2xl font-extrabold tracking-tight">How it was built</h2>
          <ul className="mt-5 max-w-[66ch] list-disc space-y-2 pl-5 leading-relaxed marker:text-primary">
            <li>
              Extract: a script downloads five Opal trip files (train, metro, bus, ferry, light rail, July 2016 to October 2026) from
              the Transport for NSW open data hub, unchanged.
            </li>
            <li>
              Bronze: PySpark reads every file as text into one table of {quality.rows_read.toLocaleString("en-AU")} rows in Parquet,
              with the mode added. Nothing is dropped.
            </li>
            <li>
              Silver: two month formats parsed, trip counts cast, card types grouped (contactless taps counted as adult) and rows
              rejected by rule; {quality.rejected} failed. Light rail lists one row per station with no station column, so rows are
              summed, never deduplicated. {quality.silver_rows.toLocaleString("en-AU")} rows, partitioned by mode.
            </li>
            <li>
              Gold: monthly trips by mode and card group ({quality.gold_rows.toLocaleString("en-AU")} rows). Line names change too
              often over ten years to compare lines, so every comparison is at mode level.
            </li>
            <li>
              {quality.checks} data quality checks in Spark SQL (grain, missing months, gold totals equal silver) stop the pipeline if
              any fails. All {quality.checks} passed.
            </li>
            <li>Questions answered in Spark SQL with rollup, lag and window sums; unit tests run Spark locally on small files.</li>
          </ul>
          <p className="mt-6 text-sm text-muted-foreground">
            Data: Transport for NSW, Opal trip counts by month, card type and line, opendata.transport.nsw.gov.au (CC BY). Opal counts
            trips, not people. Tools: Python, PySpark, Spark SQL, Parquet, pytest.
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
