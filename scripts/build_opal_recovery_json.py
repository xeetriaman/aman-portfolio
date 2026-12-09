"""Builds data/opal-recovery.json for the dashboard from the data-projects outputs.

Usage: python scripts/build_opal_recovery_json.py <path to data-projects/opal-patronage-recovery>
"""
import json
import sys
from pathlib import Path

import pandas as pd


def main(src: Path) -> None:
    out = src / "outputs"
    quality = json.loads((out / "data_quality.json").read_text())
    modes = pd.read_csv(out / "01_mode_recovery.csv")
    cards = pd.read_csv(out / "02_card_recovery.csv")
    yearly = pd.read_csv(out / "03_yearly_recovery.csv")

    data = {
        "quality": {
            "rows_read": quality["bronze_rows"],
            "rejected": sum(quality["rejected"].values()),
            "silver_rows": quality["silver_rows"],
            "gold_rows": quality["gold_rows"],
            "checks": len(quality["checks_run"]),
            "failed_checks": len(quality["checks_failed"]),
        },
        "modes": [
            {"mode": r.mode, "base": r.trips_base, "latest": r.trips_latest, "change": r.change_trips, "pct": r.recovery_pct}
            for r in modes.itertuples()
        ],
        "cards": [
            {"card": r.card_group, "pct": r.recovery_pct, "share_base": r.share_base_pct, "share_latest": r.share_latest_pct}
            for r in cards.itertuples()
        ],
        # Year to October -> {year: [...], pct: [...], trips: [...]} per mode, in year order.
        "yearly": {
            mode: {"years": g["year_to_october"].tolist(), "pct": g["pct_of_2019"].tolist(), "trips": g["trips"].tolist()}
            for mode, g in yearly.sort_values("year_to_october").groupby("mode")
        },
    }
    Path("data/opal-recovery.json").write_text(json.dumps(data, separators=(",", ":")))
    print(f"{len(data['modes'])} modes, {len(data['cards'])} card groups, {len(data['yearly'])} yearly series")


if __name__ == "__main__":
    main(Path(sys.argv[1]))
