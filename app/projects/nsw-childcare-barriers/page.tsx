import { Github } from "lucide-react";
import { Block, ProjectHero, codeUrl, projectMetadata } from "@/components/project-page";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { BarRows } from "@/components/charts/bar-rows";
import { PlanBuilder } from "@/components/charts/plan-builder";
import { StatRow, type Stat } from "@/components/stat-row";
import data from "@/data/childcare-barriers.json";

export const metadata = projectMetadata(
  "What Stops NSW Parents Using Childcare? A Choice Survey Analysis, 2023",
  "Best-worst scaling and a discrete choice model on NSW Treasury's 2023 survey of 2,015 parents: which barriers keep families away from childcare, and which government plan they would choose."
);

const CODE = codeUrl("nsw-childcare-barriers");
const pct = (x: number) => Math.round(x * 1000) / 10;

export default function NswChildcareBarriersPage() {
  const { load, barriers, usage, features, metrics } = data;
  const subsidy = features.find((f) => f.feature === "subsidy")!;
  const level = (feature: string, name: string) =>
    features.find((f) => f.feature === feature)!.levels.findIndex((l) => l.level === name);
  const odds = (name: string) => subsidy.levels[level("subsidy", name)].odds;
  const hits = metrics.hit_rate;
  const lowest = barriers.slice(-3).map((b) => b.barrier.toLowerCase());

  const stats: Stat[] = [
    { value: barriers[0].pct_biggest, suffix: "%", decimals: 1, label: "of the time, high out-of-pocket costs was picked as the biggest barrier on screen" },
    { value: odds("$5 a day"), prefix: "×", decimals: 2, label: `odds of a plan being picked with a $5 daily subsidy; $40 a day gives ×${odds("$40 a day").toFixed(2)}` },
    { value: pct(hits.choice_model), suffix: "%", decimals: 1, label: `of unseen parents' choices predicted, against ${pct(hits.most_popular_position)}% for the best simple rule` },
    { value: load.respondents, label: "NSW parents of children aged 0 to 5 surveyed" },
  ];

  return (
    <>
      <SiteHeader />
      <main className="container pb-20 pt-12 sm:pt-16">
        <ProjectHero
          question="What stops NSW parents using childcare, and which fix would they choose?"
          lead={
            <>
              NSW Treasury asked {load.respondents.toLocaleString("en-AU")} parents to pick the biggest and smallest of {load.barriers}{" "}
              barriers to childcare, screen by screen, and to choose between government plans built from seven features. I ranked
              the barriers with best-worst scaling in SQL and fitted a choice model that weighs every plan feature, tested on parents
              it never saw.
            </>
          }
          explore={{ href: "#explore", label: "Build two plans" }}
          code={CODE}
        />

        <StatRow stats={stats} />

        <section id="explore" className="mt-12 scroll-mt-24 rounded-lg border bg-secondary/50 p-6 sm:p-8">
          <h2 className="text-2xl font-extrabold tracking-tight">Build two plans and see which parents would pick</h2>
          <p className="mt-2 max-w-[62ch] leading-relaxed text-muted-foreground">
            Each feature level carries the weight the choice model gave it, shown as how much it multiplies a plan&apos;s odds of being
            picked against &ldquo;No change&rdquo;. Try a big subsidy alone against a small one with longer opening hours.
          </p>
          <div className="mt-8">
            <PlanBuilder
              features={features}
              startA={{ subsidy: level("subsidy", "$40 a day") }}
              startB={{ subsidy: level("subsidy", "$5 a day"), flexibility: level("flexibility", "Longer opening hours") }}
            />
          </div>
        </section>

        <Block
          title="Cost is the biggest barrier by far"
          intro={`How often each barrier was picked as the biggest of the nine on screen; the dashed line is the 11.1% a random pick would give. The ten highest are shown. The smallest barriers were ${lowest.join(", ")}.`}
        >
          <BarRows
            max={40}
            reference={100 / 9}
            rows={barriers.slice(0, 10).map((b) => ({
              label: b.barrier,
              value: b.pct_biggest,
              tone: b.category === "Cost of childcare" ? ("primary" as const) : ("muted" as const),
            }))}
          />
        </Block>

        <Block
          title="Families already using childcare feel the cost most"
          intro="Best-worst score (times picked biggest minus smallest, per time shown) of the top three barriers in each group. All three groups rank the two cost barriers first and suitable hours third."
        >
          <div className="space-y-10">
            {usage.map((g) => (
              <div key={g.group}>
                <h3 className="mb-4 font-bold">
                  {g.group}s <span className="font-normal text-muted-foreground">({load.by_usage[g.group as keyof typeof load.by_usage]})</span>
                </h3>
                <BarRows
                  max={0.4}
                  unit=""
                  decimals={3}
                  rows={g.barriers.slice(0, 3).map((b) => ({ label: b.barrier, value: b.score }))}
                />
              </div>
            ))}
          </div>
        </Block>

        <Block
          title="Any subsidy helps, but the amount barely matters"
          intro="Odds ratio of a plan being picked with each daily subsidy, against no subsidy, from the choice model fitted on all parents. The 95% intervals of every level overlap: $5 a day did as well as $40."
        >
          <BarRows
            max={1.8}
            unit=""
            prefix="×"
            decimals={2}
            reference={1}
            rows={subsidy.levels.slice(1).map((l) => ({ label: l.level, note: `${l.low.toFixed(2)} to ${l.high.toFixed(2)}`, value: l.odds }))}
          />
        </Block>

        <Block
          title="The model beats simple rules, modestly"
          intro={`Share of the ${metrics.test_screens.toLocaleString("en-AU")} choices made by ${metrics.test_parents} parents left out of fitting that each method predicted correctly. Parents differ a lot, so one set of weights only goes so far.`}
        >
          <BarRows
            max={50}
            decimals={1}
            reference={100 / 3}
            rows={[
              { label: "Choice model", value: pct(hits.choice_model) },
              { label: `Always ${metrics.most_popular_position}`, value: pct(hits.most_popular_position), tone: "muted" as const },
              { label: "Plan with the highest subsidy", value: pct(hits.highest_subsidy), tone: "muted" as const },
              { label: "Random guess", value: pct(hits.random_guess), tone: "muted" as const },
            ]}
          />
        </Block>

        <section className="border-t pt-12">
          <h2 className="text-2xl font-extrabold tracking-tight">How it was built</h2>
          <ul className="mt-5 max-w-[66ch] list-disc space-y-2 pl-5 leading-relaxed marker:text-primary">
            <li>
              Extract and reshape: the published file has one row per parent and 678 columns. A Python script turns it into SQLite
              tables with one row per barrier shown (145,080) and one per plan shown (30,225), and checks every answer against what
              was on screen.
            </li>
            <li>
              Best-worst scaling in SQL: each barrier&apos;s score is times picked biggest minus times picked smallest, divided by
              times shown, ranked overall and within each childcare-use group with rank() over partitions.
            </li>
            <li>
              Choice model: a conditional logit (statsmodels) on the plan each parent liked most, one weight per feature level
              against &ldquo;No change&rdquo;. Parents were split 80/20 so nobody&apos;s answers were in both the fitting and the test.
            </li>
            <li>
              Limits: the file has no survey weights, so results describe the respondents, not every NSW family; the model gives
              everyone the same weights; and the least preferred answers are not used in it.
            </li>
            <li>pytest covers answer parsing, the screen checks, loading and that the model recovers a known preference.</li>
          </ul>
          <p className="mt-6 text-sm text-muted-foreground">
            Data: NSW Treasury, ECEC Survey 2023 (parents and carers of children aged 0 to 5, January and February 2023), from
            data.nsw.gov.au under Creative Commons Attribution, © State of New South Wales (NSW Treasury). Tools: Python, pandas,
            statsmodels, SQL (SQLite), pytest.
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
