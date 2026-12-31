"""Build src/data/ship-replay.json, the data behind the ship replay on the Houston AIS page.

Not part of the site build: run it by hand only to change the day shown. Needs pandas.

    python scripts/build_ship_replay.py AIS_2023_01_10.zip detections.csv masked_loitering.csv

- The zip is one daily archive from https://coast.noaa.gov/htdata/CMSP/AISDataHandler/2023/
- detections.csv is data/processed/detections.csv in the houston-ais-anomaly-detection repo.
- masked_loitering.csv is written by export_masked_loitering.py.

Ship names and MMSI numbers are left out on purpose: events are candidates, not findings about a
particular vessel.

Output units: time in 10-second steps since 00:00 UTC; x and y in 0.0001 degree (about 10 m) steps
east and south of the study area's north-west corner. Each track is a flat list
[t, x, y, dt, dx, dy, dt, dx, dy, ...] where later points are differences from the one before.
"""

import json
import re
import sys
import zipfile
from pathlib import Path

import numpy as np
import pandas as pd

# Study area, Class A filter, valid-MMSI range, 30-minute gap and 40-knot ceiling all match
# src/config.py in the project.
LAT_MIN, LAT_MAX, LON_MIN, LON_MAX = 29.15, 29.80, -95.35, -94.55
GAP_S = 1800
MAX_KNOTS = 40
# Largest distance a drawn ship may be from its reported position.
TOLERANCE_M = 60
STEP_S, STEP_DEG = 10, 1e-4
M_PER_DEG = 111_195
M_PER_DEG_LON = M_PER_DEG * np.cos(np.radians((LAT_MIN + LAT_MAX) / 2))
OUT = Path(__file__).resolve().parent.parent / "src" / "data" / "ship-replay.json"


def load(zip_path):
    cols = ["MMSI", "BaseDateTime", "LAT", "LON", "TransceiverClass"]
    kept = []
    with zipfile.ZipFile(zip_path) as zf:
        (name,) = [n for n in zf.namelist() if n.lower().endswith(".csv")]
        with zf.open(name) as fh:
            for c in pd.read_csv(fh, usecols=cols, dtype={"MMSI": str}, chunksize=1_000_000):
                kept.append(
                    c[
                        c.LAT.between(LAT_MIN, LAT_MAX)
                        & c.LON.between(LON_MIN, LON_MAX)
                        & (c.TransceiverClass == "A")
                    ]
                )
    df = pd.concat(kept)
    print("rows in study area, Class A:", len(df))
    mid = pd.to_numeric(df.MMSI.str[:3], errors="coerce")
    df = df[df.MMSI.str.fullmatch(r"\d{9}") & mid.between(201, 775)]
    df = df.drop_duplicates(["MMSI", "BaseDateTime"])
    when = pd.to_datetime(df.BaseDateTime)
    day = when.min().normalize()
    df["t"] = (when - day).dt.total_seconds()
    return df.sort_values(["MMSI", "t"]), day


def simplify(t, x, y):
    """Indices to keep so that straight-line motion between them stays within TOLERANCE_M.

    Douglas-Peucker, but comparing positions at the same moment rather than the nearest point on
    the line, so speed changes are preserved as well as shape.
    """
    keep = {0, len(t) - 1}
    stack = [(0, len(t) - 1)]
    while stack:
        a, b = stack.pop()
        if b - a < 2:
            continue
        f = (t[a + 1 : b] - t[a]) / (t[b] - t[a])
        off = np.hypot(x[a + 1 : b] - x[a] - f * (x[b] - x[a]), y[a + 1 : b] - y[a] - f * (y[b] - y[a]))
        i = int(off.argmax())
        if off[i] > TOLERANCE_M:
            m = a + 1 + i
            keep.add(m)
            stack += [(a, m), (m, b)]
    return sorted(keep)


def encode(t, lon, lat):
    p = np.column_stack(
        [np.round(t / STEP_S), np.round((lon - LON_MIN) / STEP_DEG), np.round((LAT_MAX - lat) / STEP_DEG)]
    ).astype(int)
    return np.vstack([p[:1], np.diff(p, axis=0)]).ravel().tolist()


def main(zip_path, detections_path, masked_path):
    df, day = load(zip_path)
    ships, points = [], 0
    for _, g in df.groupby("MMSI", sort=False):
        t, lon, lat = g.t.to_numpy(), g.LON.to_numpy(), g.LAT.to_numpy()
        x, y = lon * M_PER_DEG_LON, lat * M_PER_DEG
        dt = np.diff(t)
        knots = np.hypot(np.diff(x), np.diff(y)) / dt * 1.943844
        # Break the track at transmission gaps, and at impossible jumps (a bad fix, or two ships
        # sharing an ID), so the replay never draws movement that was not reported.
        cuts = np.flatnonzero((dt > GAP_S) | (knots > MAX_KNOTS)) + 1
        tracks = []
        for idx in np.split(np.arange(len(t)), cuts):
            if len(idx) < 2:
                continue
            k = idx[simplify(t[idx], x[idx], y[idx])]
            tracks.append(encode(t[k], lon[k], lat[k]))
            points += len(k)
        if tracks:
            ships.append(tracks)

    det = pd.read_csv(detections_path)
    det["start"] = pd.to_datetime(det.t_start).dt.tz_localize(None)
    det["end"] = pd.to_datetime(det.t_end).dt.tz_localize(None)
    det = det[det.start.dt.normalize() == day].sort_values("start")
    events = [
        {
            "rule": e.rule[0],
            "start": round((e.start - day).total_seconds() / STEP_S),
            "end": min(round((e.end - day).total_seconds() / STEP_S), 86400 // STEP_S),
            "x": round((e.lon - LON_MIN) / STEP_DEG),
            "y": round((LAT_MAX - e.lat) / STEP_DEG),
            "why": e.explanation,
        }
        for e in det.itertuples()
    ]

    # Loitering events the berth mask removed, as [start, end, x, y]: too many to explain one by one.
    masked = pd.read_csv(masked_path)
    masked["start"] = pd.to_datetime(masked.t_start).dt.tz_localize(None)
    masked["end"] = pd.to_datetime(masked.t_end).dt.tz_localize(None)
    masked = masked[masked.start.dt.normalize() == day].sort_values("start")
    at_berth = [
        [
            round((e.start - day).total_seconds() / STEP_S),
            min(round((e.end - day).total_seconds() / STEP_S), 86400 // STEP_S),
            round((e.lon - LON_MIN) / STEP_DEG),
            round((LAT_MAX - e.lat) / STEP_DEG),
        ]
        for e in masked.itertuples()
    ]
    text = json.dumps(
        {"date": f"{day:%Y-%m-%d}", "ships": ships, "events": events, "masked": at_berth},
        separators=(",", ":"),
    )
    names = {str(n) for n in det.vessel_name.dropna() if len(str(n)) > 3}
    assert not re.search(r"\b\d{9}\b", text), "an MMSI leaked into the output"
    assert not [n for n in names if n in text], "a vessel name leaked into the output"
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(text, encoding="utf-8", newline="\n")
    print(f"{len(df)} positions, {len(ships)} ships, {points} points kept, {len(events)} events, {len(at_berth)} masked")
    print(f"{OUT} {len(text) / 1e3:.0f} KB")


if __name__ == "__main__":
    main(*sys.argv[1:])
