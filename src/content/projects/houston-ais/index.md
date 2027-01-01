---
title: Houston Ship Channel vessel screening
headline: Masking busy berths cut false loitering alarms in ship-tracking data by 94%
slug: houston-ais
category: ai
summary: Rebuilds ship routes from one month of public AIS position data, then uses three rules to flag candidate anomalies.
featured: true
order: 2
role: Solo project
# Month the repo was created.
dates: Aug 2026
tech: [Python, pandas, NumPy, SQLite, Shapely, Folium / Leaflet, pytest, GitHub Pages]
metrics:
  - Masking busy berths cut false loitering events by 94%
  - 14.4M position reports from 1,680 vessels, rebuilt into routes
  - 4,288 candidate events across 700 vessels from three physics-based rules
repo: https://github.com/LegendaryBean123/houston-ais-anomaly-detection
demo: https://legendarybean123.github.io/houston-ais-anomaly-detection/
demoLabel: Open the ship map
video: null
cover: ./cover.png
coverAlt: Map of Galveston Bay and the Houston Ship Channel with colored markers for 4,288 candidate events along the shipping lanes, over a blue traffic-density background.
status: complete
next:
  - Check Rule B with a sliding window, since most of the fake events it missed failed on run extent.
  - Re-run the pipeline on a second month to see which thresholds hold outside January 2023.
---

## Problem

Ships broadcast their position over AIS about once a minute. NOAA publishes the archive, but nobody
labels it, so there is no list of which ships behaved unusually. I wanted to know whether a few
rules with clear limits could still pick out candidate events that a person could **review**.

This is **not** machine learning, on purpose. Without labels there is nothing to train or score a
model against, and simple rules show exactly why each event was flagged.

## Approach

- Pulled 31 daily NOAA Marine Cadastre archives (9.5 GB), clipped them to Galveston Bay and kept
  14,358,527 Class A position reports from 1,680 vessels.
- Cleaned the data with eight filters in a fixed order. The script counts what each one drops and
  checks that kept and dropped rows add up to the input.
- Rebuilt per-vessel trajectories (time gap, haversine distance, implied speed, signed course
  change) and ran three rules: **A** transmission gaps by vessels under way, **B** loitering outside
  designated anchorages, **C** physically implausible motion.
- Labeled every threshold as physical, empirical or heuristic, and gave each event a review priority
  by category. A numeric risk score would have looked more precise than it was.
- Tested the rules by adding fake anomalies to clean tracks and by varying each threshold, since
  accuracy can't be measured without labels.

## Results

- **4,288 candidate events across 700 vessels.** Each one comes with its numbers and a plain-English
  explanation.
- **Most loitering candidates were moored ships.** They sit still for hours at terminals. A berth
  mask (200 m grid cells used by five or more different vessels) removed 19,259 events, **94%** of
  the loitering candidates that survived every other filter.
- **85% of transmission-gap candidates** (429 of 506) fall in windows where five or more vessels
  went quiet together, which points to receiver outages rather than anything the vessels did. They
  stay in the results with a flag.
- One rule (C3, turn rate) can never fire at this sampling rate. I kept it, reported it at zero and
  showed the arithmetic.

## What I learned

Nobody labels which ships are behaving unusually, so I couldn't train a model or measure accuracy
the usual way. I chose rules over machine learning because a rule like "this vessel covered 61 km in
10 seconds" can be checked by hand, while an anomaly score of 0.93 can't. I then validated the rules
in other ways. I injected 50 fake anomalies per rule into clean tracks and measured how many came
back (90%, 62% and 100%), tested how sensitive the results were to each threshold, and recomputed
one detection per rule from the raw data with separate code.

That hand-check exposed results that were arithmetically right but meant the wrong thing. A 473-hour
"gap" turned out to be a ship laid up in port, and a speed of 42,890 knots came from two different
ships sharing an ID. My tests also caught a bug where the threshold sweep was quietly reusing the
baseline setting, so it was measuring nothing.

The step I'm proudest of is the berth mask. Ships tied up at private docks kept showing up as
"loitering," so I divided the bay into 200 m cells and masked the cells used by five or more
different vessels, which removed 94% of the false alarms without needing any outside map data. I
also learned to report limits openly: 85% of the gap detections looked like a receiver outage rather
than vessel behavior, and one rule could never fire at all because of how course data is recorded.
Both are in the results.
