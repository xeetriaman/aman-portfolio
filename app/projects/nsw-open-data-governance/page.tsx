import { Github } from "lucide-react";
import { Block, ProjectHero, codeUrl, projectMetadata } from "@/components/project-page";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { AgencyScorecard } from "@/components/charts/agency-scorecard";
import { BarRows } from "@/components/charts/bar-rows";
import { StatRow, type Stat } from "@/components/stat-row";
import data from "@/data/open-data-governance.json";

export const metadata = projectMetadata(
  "NSW Open Data Governance Audit, 2026",
  "A data governance audit of all 17,229 datasets in the data.nsw.gov.au catalogue: open licence, machine-readable formats, contacts, update schedules and freshness, scored by agency."
);

const CODE = codeUrl("nsw-open-data-governance");
const count = (n: number) => n.toLocaleString("en-AU");

export default function NswOpenDataGovernancePage() {
  const { load, rules, sources, organisations, fixes, freshness } = data;
  const byRule = Object.fromEntries(rules.map((r) => [r.rule, r]));
  const opengov = sources.find((s) => s.source === "OpenGov")!;
  const frequent = freshness.filter((f) => f.days <= 31);
  const frequentChecked = frequent.reduce((n, f) => n + f.checked, 0);
  const frequentOverdue = frequent.reduce((n, f) => n + f.overdue, 0);
  const contactFix = fixes.find((f) => f.rule === "Named contact")!;

  const stats: Stat[] = [
    { value: data.all_six_pct, suffix: "%", decimals: 1, label: `of ${count(load.datasets)} datasets pass all six rules` },
    { value: byRule["Machine-readable format"].pct, suffix: "%", decimals: 1, label: "offer a machine-readable file or API" },
    { value: opengov.share, suffix: "%", decimals: 1, label: "of the catalogue is PDF publications, not data" },
    { value: frequentOverdue, label: `of ${frequentChecked} file datasets promising daily to monthly updates are overdue` },
  ];

  return (
    <>
      <SiteHeader />
      <main className="container pb-20 pt-12 sm:pt-16">
        <ProjectHero
          question="How usable is NSW Government open data?"
          lead={
            <>
              data.nsw.gov.au lists {count(load.datasets)} datasets from {load.organisations} organisations. I audited every one
              against six metadata rules that decide whether someone can find, trust and reuse it, checked whether datasets that
              promise regular updates keep that promise, and scored each agency, with the rules written in SQL.
            </>
          }
          explore={{ href: "#explore", label: "Check an agency" }}
          code={CODE}
          titleWidth={20}
        />

        <StatRow stats={stats} />

        <section id="explore" className="mt-12 scroll-mt-24 rounded-lg border bg-secondary/50 p-6 sm:p-8">
          <h2 className="text-2xl font-extrabold tracking-tight">Check an agency&apos;s scorecard</h2>
          <p className="mt-2 max-w-[62ch] leading-relaxed text-muted-foreground">
            Pick any of the {organisations.length} agencies and councils with at least 25 datasets to see how often its datasets
            pass each rule, how it ranks, and which fix would help its users most.
          </p>
          <div className="mt-8">
            <AgencyScorecard organisations={organisations} rules={rules} start="Transport for NSW" />
          </div>
        </section>

        <Block
          title="Machine-readable data is the rarest thing in the catalogue"
          intro={`Share of datasets passing each rule. Half the catalogue (${count(opengov.datasets)} entries) is harvested from the OpenGov archive of government reports, one PDF each, so the right column leaves it out.`}
        >
          <div className="grid gap-10 md:grid-cols-2">
            {[
              { title: "Whole catalogue", key: "pct" as const, tone: "primary" as const },
              { title: "Without OpenGov", key: "pct_excl_opengov" as const, tone: "muted" as const },
            ].map((group) => (
              <div key={group.title}>
                <h3 className="mb-4 font-bold">{group.title}</h3>
                <BarRows max={100} rows={rules.map((r) => ({ label: r.rule, value: r[group.key], tone: group.tone }))} />
              </div>
            ))}
          </div>
        </Block>

        <Block
          title="Frequent update promises are rarely kept"
          intro="Datasets that promise a regular schedule and hold only downloadable files, counted as overdue when the newest file is older than twice the promised gap. Annual datasets mostly keep up; daily and monthly ones almost never do."
        >
          <BarRows
            max={100}
            rows={freshness.map((f) => ({
              label: f.schedule[0].toUpperCase() + f.schedule.slice(1),
              note: `${f.overdue} of ${f.checked}`,
              value: f.pct,
              tone: f.pct >= 50 ? ("primary" as const) : ("muted" as const),
            }))}
          />
        </Block>

        <Block
          title="The cheapest fixes"
          intro={`Datasets that fail exactly one rule. Adding a named contact to ${contactFix.datasets} datasets, ${contactFix.top_org_datasets} of them from one department, would take the fully compliant count from ${data.all_six} to ${data.all_six + contactFix.datasets}.`}
        >
          <BarRows
            max={Math.max(...fixes.map((f) => f.datasets)) * 1.15}
            unit=""
            rows={fixes.map((f) => ({ label: f.rule, note: `most from ${f.top_org}`, value: f.datasets }))}
          />
        </Block>

        <section className="border-t pt-12">
          <h2 className="text-2xl font-extrabold tracking-tight">How it was built</h2>
          <ul className="mt-5 max-w-[66ch] list-disc space-y-2 pl-5 leading-relaxed marker:text-primary">
            <li>
              Extract: a script pages through the data.nsw.gov.au CKAN API, 1,000 datasets at a time, and saves the metadata
              unchanged. It stops if the catalogue changes mid-download.
            </li>
            <li>
              Load: {count(load.datasets)} datasets and {count(load.resources)} files, links and services flattened into SQLite.
              Format names cleaned (&ldquo;Excel (.xlsx)&rdquo; becomes XLSX) and classed as structured data, documents or unknown;
              descriptions measured without HTML; duplicates refused.
            </li>
            <li>
              Rules: one SQL view gives every dataset a pass or fail on open licence, machine-readable format, a 100-character
              description, a named contact, a stated update schedule and keywords, plus the freshness check.
            </li>
            <li>
              Freshness only covers datasets made of downloadable files, because services and links update in place, and
              re-harvesting can refresh old file dates, so overdue counts are a lower bound. ZIP files count as unknown, so the
              machine-readable rate is a lower bound too.
            </li>
            <li>Scorecards and the fix list in SQL with rank() and row_number(); pytest covers each rule and the freshness cut-off.</li>
          </ul>
          <p className="mt-6 text-sm text-muted-foreground">
            Data: NSW Government, data.nsw.gov.au catalogue metadata through the public CKAN API, snapshot of 16 December 2026 (CC BY
            4.0). The audit checks metadata, not the data inside the files. Tools: Python, pandas, SQL (SQLite), pytest.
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
