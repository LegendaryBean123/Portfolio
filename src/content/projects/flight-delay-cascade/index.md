---
title: U.S. flight delay cascade analysis
headline: About 35% of 2025 U.S. departure-delay minutes came from the same plane's previous flight
slug: flight-delay-cascade
category: ai
summary: How much of U.S. flight delay is genuine disruption, and how much is cascade delay inherited from the aircraft's previous leg?
featured: true
order: 2
role: Solo project
# Month the repo was created.
dates: Aug 2026
tech: [Python, SQL, DuckDB, Polars, Parquet, scikit-learn, LightGBM, matplotlib, pytest]
metrics:
  - About 35% of departure-delay minutes inherited from the previous leg
  - 7.0M U.S. domestic flights from 2025 analysed
  - Incoming-aircraft features raised ROC AUC from 0.65 to 0.81
repo: https://github.com/LegendaryBean123/AirlineSQLProject
demo: null
video: null
cover: ./cover.png
coverAlt: Chart of the share of departure delay inherited from the aircraft's previous leg by hour of day, rising from near zero in the early morning to almost half at the evening peak.
status: complete
next:
  - Add cancellations, the end state of a cascade that this analysis cannot see yet.
  - Repeat on another year to separate a property of U.S. scheduling from a property of 2025.
---

## Problem

A flight can be late because something went wrong with it, or simply because the aircraft landed
late from somewhere else and the schedule left no room to catch up. To a passenger these look the
same, but they need different fixes: resilience for the first, slack in the timetable for the
second. How do the 7,001,619 U.S. domestic flights of 2025 divide between them?

## Approach

- Loaded twelve monthly BTS on-time files into DuckDB and stored them as Parquet, with named,
  commented SQL rather than queries buried in strings.
- Wrote the data-quality checks as executable assertions and reported the failures instead of
  hiding them.
- Rebuilt aircraft rotations from tail numbers (72% of legs chain to a previous leg) to measure how
  much delay each flight inherited.
- Trained baseline and LightGBM models with a leakage allowlist and a **date-based split** (train
  Jan–Sep, test Oct–Dec), because a random split was optimistic by 6 points.
- Every number in the findings report is written by a script; none is typed by hand.

## Results

- **About 35% of departure-delay minutes were inherited** from the aircraft's previous leg: 40.6M of
  116.6M minutes.
- The estimate ranges from **31.8% to 39.9%** across 28 parameter settings, and reads as a floor:
  every simplification biases it downward.
- Inherited delay grows through the day, from near zero for the first departures to about 47% at
  the evening peak.
- Adding incoming-aircraft features raised ROC AUC from **0.65 to 0.81**.

## What I learned

This project taught me how to turn a big, messy public dataset into an answer to one specific
question: how much US flight delay is inherited from the plane's previous flight? Working with 7
million flights in DuckDB, I learned to load everything as text and convert it explicitly in SQL, to
check the data against its own rules rather than trusting it, and to report the small failures I
found instead of hiding them. Reconstructing which aircraft flew which leg from tail numbers let me
measure the cascade directly: about 35% of departure-delay minutes were inherited. Testing 28
combinations of my assumptions gave a range of 31.8–39.9%, which taught me to report how much an
answer depends on choices I made.

Comparing my estimate with the government's own late-aircraft figure was the most interesting part.
Where I could actually trace the chain, I found 27% more inherited delay than the official numbers,
because I could see delays under the 15-minute reporting threshold that they never record. I also
saw Simpson's paradox in real data: 12 of 14 airlines changed rank once I adjusted for which
airports they fly from.

On the modelling side, I learned that accuracy can be a trap. Predicting "on time" for every flight
already scores 77%, so I judged models by ROC AUC instead, built guards and tests to stop any future
information from leaking into the features, and showed that four facts about the incoming aircraft
raised the AUC from 0.65 to 0.81. I kept a decisions log throughout, which made it much easier to
explain later why I did things the way I did.
