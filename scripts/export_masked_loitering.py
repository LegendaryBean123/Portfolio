"""List the loitering events that the berth mask removes, for the ship replay's mask switch.

Uses the project's own code. Run it from a checkout of houston-ais-anomaly-detection, with its
requirements installed, after `python -m src.acquire` has downloaded the month (9.5 GB):

    python <portfolio>/scripts/export_masked_loitering.py masked_loitering.csv

The mask marks 200 m cells where five or more different ships sat still during the month, so it
needs all 31 days even though the replay shows one.
"""

import sys
from pathlib import Path

sys.path.insert(0, str(Path.cwd()))

from src import clean, ingest, trajectories  # noqa: E402
from src.config import BASELINE, DETECTIONS_CSV  # noqa: E402
from src.rules import loitering  # noqa: E402

import pandas as pd  # noqa: E402

# From the project README, section 2: events before and after the mask.
PUBLISHED = (20_533, 1_274)


def main(out):
    raw = ingest.load(BASELINE)
    cleaned, _ = clean.clean(raw, BASELINE)
    del raw
    tracks = trajectories.build(cleaned, BASELINE)
    del cleaned
    runs, mask = loitering.prepare(tracks, BASELINE)

    after = loitering.detect(tracks, BASELINE, prepared=(runs, mask))
    before = loitering.detect(tracks, BASELINE, prepared=(runs, mask.iloc[0:0]))
    found = (len(before), len(after))
    print("events before and after the mask:", found, "| masked cells:", len(mask))
    assert found == PUBLISHED, f"expected {PUBLISHED}"

    # The events that survive must be the published ones, not merely as many.
    key = ["mmsi", "t_start"]
    for d in (before, after):
        d["mmsi"] = d.mmsi.astype(str)
        d["t_start"] = pd.to_datetime(d.t_start, utc=True)
    published = pd.read_csv(DETECTIONS_CSV, dtype={"mmsi": str})
    published = published[published.rule == "B"]
    published_keys = set(zip(published.mmsi, pd.to_datetime(published.t_start, utc=True)))
    after_keys = set(zip(after.mmsi, after.t_start))
    assert after_keys == published_keys, "surviving events differ from detections.csv"

    removed = before[[k not in after_keys for k in zip(before.mmsi, before.t_start)]]
    assert len(removed) == found[0] - found[1]
    removed[[*key, "t_end", "lat", "lon"]].to_csv(out, index=False)
    print("wrote", out, len(removed), "removed events")


if __name__ == "__main__":
    main(*sys.argv[1:])
