"""Builds data/open-data-governance.json for the dashboard from the data-projects outputs.

Usage: python scripts/build_open_data_governance_json.py <path to data-projects/nsw-open-data-governance>
"""
import json
import sys
from pathlib import Path

import pandas as pd

RULES = ["open_licence", "machine_readable", "described", "named_contact", "schedule_stated", "tagged"]


def main(src: Path) -> None:
    out = src / "outputs"
    load = json.loads((out / "load_summary.json").read_text())
    rules = pd.read_csv(out / "01_rule_pass_rates.csv")
    sources = pd.read_csv(out / "02_by_source.csv")
    orgs = pd.read_csv(out / "03_by_organisation.csv")
    fixes = pd.read_csv(out / "04_one_fix_away.csv")
    fresh = pd.read_csv(out / "05_freshness.csv")
    scores = pd.read_csv(out / "06_score_distribution.csv")

    data = {
        "load": {k: load[k] for k in ("datasets", "resources", "organisations", "datasets_without_resources")},
        "all_six": int(scores.loc[scores.rules_passed == 6, "datasets"].iloc[0]),
        "all_six_pct": float(scores.loc[scores.rules_passed == 6, "pct"].iloc[0]),
        # Rule order matches the columns of sources and organisations, so the scorecard can zip them.
        "rules": [
            {"rule": r.rule, "passing": int(r.datasets_passing), "pct": r.pct_all, "pct_excl_opengov": r.pct_excl_opengov}
            for r in rules.set_index("rule").loc[
                ["Open licence", "Machine-readable format", "Description of 100+ characters",
                 "Named contact", "Update schedule stated", "At least one keyword"]
            ].reset_index().itertuples()
        ],
        "sources": [
            {"source": r.source, "datasets": int(r.datasets), "share": r.pct_of_catalogue, "all_six": r.pct_all_six,
             "machine_readable": r.machine_readable}
            for r in sources.itertuples()
        ],
        "organisations": [
            {"name": r["organisation"], "datasets": int(r["datasets"]), "score": r["avg_rules_passed"],
             "rank": int(r["score_rank"]), "all_six": r["pct_all_six"], "rules": [r[c] for c in RULES]}
            for _, r in orgs.iterrows()
        ],
        "fixes": [
            {"rule": r.rule, "datasets": int(r.datasets_one_fix_away), "top_org": r.top_organisation,
             "top_org_datasets": int(r.top_organisation_datasets)}
            for r in fixes.itertuples()
        ],
        "freshness": [
            {"schedule": r.promised_update, "days": int(r.period_days), "checked": int(r.datasets_checked),
             "overdue": int(r.overdue), "pct": r.pct_overdue}
            for r in fresh.itertuples()
        ],
    }
    Path("data/open-data-governance.json").write_text(json.dumps(data, separators=(",", ":")))
    print(f"{len(data['organisations'])} organisations, {len(data['sources'])} sources, {len(data['rules'])} rules")


if __name__ == "__main__":
    main(Path(sys.argv[1]))
