"""Builds data/council-finances.json for the dashboard from the data-projects outputs.

Usage: python scripts/build_council_finances_json.py <path to data-projects/nsw-council-finances>
"""
import json
import sys
from pathlib import Path

import pandas as pd


def fy(year: int) -> str:
    return f"{year - 1}-{str(year)[2:]}"


def main(src: Path) -> None:
    out = src / "outputs"
    load = json.loads((out / "load_summary.json").read_text())
    metrics = json.loads((out / "model_metrics.json").read_text())
    years = pd.read_csv(out / "01_deficits_by_year.csv")
    kinds = pd.read_csv(out / "02_by_classification.csv")
    bench = pd.read_csv(out / "03_benchmarks_by_year.csv")
    streaks = pd.read_csv(out / "04_deficit_streaks.csv")
    persist = pd.read_csv(out / "05_deficit_persistence.csv").set_index("this_year")
    history = pd.read_csv(out / "06_council_history.csv")
    risk = pd.read_csv(out / "deficit_risk_next_year.csv").set_index("council")
    backtest = pd.read_csv(out / "model_backtest.csv")

    median = history.groupby("year")["operating_margin_pct"].median().round(1)
    latest = bench.iloc[-1]
    data = {
        "load": {"councils": load["councils"], "council_years": load["with_financials"], "first": fy(load["years"][0]), "last": fy(load["years"][-1])},
        "years": [
            {"year": fy(r.year), "reported": int(r.councils_reported), "deficit": int(r.councils_in_deficit), "pct": r.pct_in_deficit,
             "deficits_m": r.total_deficits_m}
            for r in years.itertuples()
        ],
        "kinds": [
            {"kind": r.classification, "councils": int(r.councils), "pct_deficit": r.pct_years_in_deficit, "margin": r.avg_operating_margin_pct,
             "grants": r.avg_grants_pct}
            for r in kinds.itertuples()
        ],
        "benchmarks": {
            "year": fy(int(latest.year)), "councils": int(latest.councils),
            "rows": [
                {"label": "Operating surplus", "pct": latest.pct_operating_surplus},
                {"label": "Grants under 40% of revenue", "pct": latest.pct_grants_under_40},
                {"label": "Maintenance at 100% of need", "pct": latest.pct_maintenance_100},
                {"label": "Renewal at 100% of wear", "pct": latest.pct_renewal_100},
                {"label": "Backlog under 2%", "pct": latest.pct_backlog_under_2},
            ],
        },
        "always_deficit": streaks.loc[streaks.deficit_years == 7, "council"].tolist(),
        "persistence": {"after_deficit": persist.loc["Deficit this year", "pct_deficit_next_year"],
                        "after_surplus": persist.loc["Surplus this year", "pct_deficit_next_year"]},
        "backtest": [
            {"year": fy(int(r.outcome_year)), "method": r.method, "councils": int(r.councils), "accuracy": round(100 * r.accuracy, 1)}
            for r in backtest.itertuples()
        ],
        "model": {k: round(100 * v["accuracy"], 1) for k, v in metrics["mean_over_test_years"].items()},
        "risk_year": fy(int(risk["year"].iloc[0]) + 1),
        "median": {fy(int(y)): float(v) for y, v in median.items()},
        "councils": [
            {
                "name": name,
                "kind": g["classification"].iloc[-1],
                "years": [fy(int(y)) for y in g["year"]],
                "margins": g["operating_margin_pct"].tolist(),
                "deficit_years": int(s.deficit_years),
                "longest_run": int(s.longest_deficit_run),
                "risk": float(risk.loc[name, "deficit_risk_pct"]) if name in risk.index else None,
            }
            for name, g in history.groupby("council")
            for s in [streaks.set_index("council").loc[name]]
        ],
    }
    Path("data/council-finances.json").write_text(json.dumps(data, separators=(",", ":")))
    print(f"{len(data['councils'])} councils, {len(data['years'])} years")


if __name__ == "__main__":
    main(Path(sys.argv[1]))
