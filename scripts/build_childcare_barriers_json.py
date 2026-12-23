"""Builds data/childcare-barriers.json for the dashboard from the data-projects outputs.

Usage: python scripts/build_childcare_barriers_json.py <path to data-projects/nsw-childcare-barriers>
"""
import json
import sys
from pathlib import Path

import pandas as pd

FEATURES = {
    "subsidy": "Daily subsidy",
    "flexibility": "Hours and flexibility",
    "access": "Where new places go",
    "service_type": "Type of service",
    "staff": "Staff",
    "information": "Information for parents",
    "facilities": "Facilities",
}
# Shorter wording for the dropdowns; the survey's own text is cut off or long for a few levels.
SHORT = {
    "Increase ECEC options outside of traditional working hours (e.g. nights, weekends and on holidays)":
        "Care at nights, weekends and holidays",
    "More ECEC centres close to transport hubs, such as major train stations": "More centres near transport hubs",
    "More ECEC centres close to home": "More centres near home",
    "More ECEC centres close to work": "More centres near work",
    "Expanding existing ECEC centres to accommodate more children": "Expand existing centres",
    "Increase public transport options close to early childcare services": "More public transport to centres",
    "Incentives for nannies/in-home help": "Incentives for nannies and in-home help",
    "More long day care centres (including those that offer preschool programs)": "More long day care",
    "More before and after school care centres": "More before and after school care",
    "More preschools (usually community based and operates generally from 9am to 3:30pm during NSW school terms)":
        "More preschools",
    "More family day care centres": "More family day care",
    "Increase formal training support for staff": "More training support for staff",
    "Increase formal qualification requirements for staff": "Higher qualification requirements",
    "Improving transparency of out-of-pocket ECEC costs": "Clearer out-of-pocket costs",
    "Creating and increasing awareness of online tools to identify and compare availabilities/waitlists/costs of ECEC provide":
        "Online tools to compare places, waitlists and costs",
    "Improve exterior facilities of childcare centres (e.g., sports equipments, playground)": "Better outdoor facilities",
    "Improve interior facilities of childcare centres (e.g., equipment, beds, books)": "Better indoor facilities",
}


def levels(rows: pd.DataFrame) -> pd.DataFrame:
    """Subsidies from $5 up to $40 a day; other features keep the output's order, strongest first."""
    if rows.feature.iloc[0] != "subsidy":
        return rows
    return rows.sort_values("level", key=lambda s: s.str.extract(r"(\d+)", expand=False).astype(int))


def main(src: Path) -> None:
    out = src / "outputs"
    load = json.loads((out / "load_summary.json").read_text())
    metrics = json.loads((out / "model_metrics.json").read_text())
    barriers = pd.read_csv(out / "01_barrier_scores.csv")
    usage = pd.read_csv(out / "02_barriers_by_usage.csv")
    regions = pd.read_csv(out / "03_categories_by_region.csv")
    effects = pd.read_csv(out / "plan_feature_effects.csv")

    data = {
        "load": {k: load[k] for k in ("respondents", "barriers", "by_usage")},
        "barriers": [
            {"barrier": r.barrier, "category": r.category, "score": r.bw_score, "rank": int(r.rank),
             "pct_biggest": round(100 * r.times_biggest / r.times_shown, 1)}
            for r in barriers.itertuples()
        ],
        "usage": [
            {"group": g, "barriers": [{"barrier": r.barrier, "score": r.bw_score} for r in rows.itertuples()]}
            for g, rows in usage.groupby("usage", sort=False)
        ],
        "regions": [
            {"category": r.category, "sydney": r.sydney, "rest": r.rest_of_nsw} for r in regions.itertuples()
        ],
        # Each feature's levels with the fitted weight; "No change" is the reference at weight 0.
        "features": [
            {
                "feature": key,
                "label": label,
                "levels": [{"level": "No change", "weight": 0.0, "odds": 1.0, "low": 1.0, "high": 1.0}]
                + [
                    {"level": SHORT.get(r.level, r.level), "weight": r.weight, "odds": r.odds_ratio,
                     "low": r.odds_ratio_low, "high": r.odds_ratio_high}
                    for r in levels(effects[effects.feature == key]).itertuples()
                ],
            }
            for key, label in FEATURES.items()
        ],
        "metrics": metrics,
    }
    Path("data/childcare-barriers.json").write_text(json.dumps(data, separators=(",", ":")))
    print(f"{len(data['barriers'])} barriers, {sum(len(f['levels']) for f in data['features'])} plan levels")


if __name__ == "__main__":
    main(Path(sys.argv[1]))
