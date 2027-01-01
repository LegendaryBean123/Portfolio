---
title: U.S. flight delay cascade analysis
headline: About 35% of 2025 U.S. departure-delay minutes came from the same plane's previous flight
slug: flight-delay-cascade
category: ai
summary: How much of U.S. flight delay starts with the flight itself, and how much carries over from the plane's previous flight?
featured: true
order: 3
role: Solo project
# Month the repo was created.
dates: Aug 2026
tech: [Python, SQL, DuckDB, Polars, Parquet, scikit-learn, LightGBM, matplotlib, pytest]
metrics:
  - About 35% of departure-delay minutes carried over from the plane's previous flight
  - 7.0M U.S. domestic flights from 2025 analyzed
  - Adding data about the incoming plane raised ROC AUC from 0.65 to 0.81
repo: https://github.com/LegendaryBean123/AirlineSQLProject
demo: null
video: null
cover: ./cover.png
coverAlt: Chart of the share of departure delay inherited from the aircraft's previous leg by hour of day, rising from near zero in the early morning to almost half at the evening peak.
status: complete
next:
  - Add cancellations, which this analysis can't see yet.
  - Repeat it on another year to see which patterns are specific to 2025.
---

## Problem

A flight can be late because something went wrong with it, or because its plane landed late from
somewhere else and the schedule left no room to catch up. Passengers can't tell the difference, but
the second kind calls for more slack in the timetable. I wanted to know how much of each there was
across the 7,001,619 U.S. domestic flights of 2025.

## Approach

- Loaded twelve monthly BTS on-time files into DuckDB and stored them as Parquet, using named,
  commented SQL queries.
- Wrote data-quality checks that run as code, and reported the ones that failed.
- Rebuilt aircraft rotations from tail numbers (72% of legs chain to a previous leg) to measure how
  much delay each flight inherited.
- Trained baseline and LightGBM models with a leakage allowlist and a **date-based split** (train
  Jan–Sep, test Oct–Dec), because a random split made the results look 6 points better than they
  were.
- Had a script write every number in the findings report, so none is typed by hand.

## Results

- **About 35% of departure-delay minutes were inherited** from the aircraft's previous leg: 40.6M of
  116.6M minutes.
- The estimate ranges from **31.8% to 39.9%** across 28 parameter settings. The true share is
  probably higher, because every simplification pushes the estimate down.
- Inherited delay grows through the day, from near zero for the first departures to about 47% at the
  evening peak.
- Adding incoming-aircraft features raised ROC AUC from **0.65 to 0.81**.

## What I learned

Working with 7 million flights in DuckDB, I learned to load everything as text and convert it
explicitly in SQL, to check the data against its own rules before trusting it, and to report the
small failures I found. Reconstructing which aircraft flew which leg from tail numbers let me
measure the cascade directly: about 35% of departure-delay minutes were inherited. Testing 28
combinations of my assumptions gave a range of 31.8–39.9%, which taught me to report how much an
answer depends on choices I made.

Comparing my estimate with the government's own late-aircraft figure was the most interesting part.
Where I could actually trace the chain, I found 27% more inherited delay than the official numbers,
because I could see delays under the 15-minute reporting threshold that they never record. I also
saw Simpson's paradox in real data: 12 of 14 airlines changed rank once I adjusted for which
airports they fly from.

On the modeling side, I learned that accuracy can mislead. Predicting "on time" for every flight
already scores 77%, so I judged models by ROC AUC instead, built guards and tests to stop any future
information from leaking into the features, and showed that four facts about the incoming aircraft
raised the AUC from 0.65 to 0.81. I kept a decisions log throughout, which made it much easier to
explain later why I did things the way I did.
