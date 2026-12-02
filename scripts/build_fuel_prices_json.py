"""Builds data/fuel-prices.json for the dashboard from the data-projects outputs.

Usage: python scripts/build_fuel_prices_json.py <path to data-projects/sydney-fuel-prices>
"""
import json
import sys
from pathlib import Path

import pandas as pd


def main(src: Path) -> None:
    out = src / "outputs"
    metrics = json.loads((out / "metrics.json").read_text())
    quality = json.loads((out / "data_quality.json").read_text())
    daily = pd.read_csv(out / "daily_prices.csv", parse_dates=["date"])
    u91 = daily[daily["fuel"] == "U91"]
    low, high = u91.loc[u91["price"].idxmin()], u91.loc[u91["price"].idxmax()]
    monthly = daily.groupby([daily["date"].dt.strftime("%b"), "fuel"], sort=False)["price"].mean().round(1).unstack()
    weekdays = pd.read_csv(out / "01_weekday_prices.csv").query("fuel == 'U91'")
    brands = pd.read_csv(out / "03_brand_premium.csv").query("fuel == 'U91'")
    postcodes = pd.read_csv(out / "04_postcode_spread.csv").sort_values("postcode")

    data = {
        "metrics": metrics,
        "quality": {
            "rows_read": sum(f["rows_read"] for f in quality["files"].values()),
            "files": len(quality["files"]),
            "csv_files": sum(f["format"] == "csv" for f in quality["files"].values()),
            "duplicates": quality["rejected"]["duplicate"],
            "checks": len(quality["checks"]),
            "failed_checks": sum(n > 0 for n in quality["checks"].values()),
            "tables": quality["tables"],
            "renamed_stations": quality["stations_with_more_than_one_name"],
        },
        "swing": {
            "low": {"date": low["date"].strftime("%-d %B"), "price": low["price"]},
            "high": {"date": high["date"].strftime("%-d %B"), "price": high["price"]},
        },
        "months": monthly.index.tolist(),
        "monthly": {fuel: monthly[fuel].tolist() for fuel in ["U91", "E10"]},
        "weekdays": [
            {"day": r.weekday_name, "cents_vs_week": r.cents_vs_week_avg} for r in weekdays.itertuples()
        ],
        "brands": [{"brand": r.brand, "cents": r.cents_vs_sydney_avg, "stations": r.stations} for r in brands.itertuples()],
        "postcodes": [
            {"postcode": str(r.postcode), "suburb": r.main_suburb, "saving": r.cheapest_vs_avg, "stations": r.avg_stations}
            for r in postcodes.itertuples()
        ],
    }
    Path("data/fuel-prices.json").write_text(json.dumps(data, separators=(",", ":")))
    print(f"{len(data['months'])} months, {len(data['brands'])} brands, {len(data['postcodes'])} postcodes")


if __name__ == "__main__":
    main(Path(sys.argv[1]))
