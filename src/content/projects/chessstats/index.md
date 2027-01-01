---
title: chessstats
headline: See which openings any chess.com player wins with, right in the browser
slug: chessstats
category: games
summary: Statistics for any chess.com player (openings, how games end, clock use, rating trends), available as a CLI, a web report, a desktop app and a static site.
featured: false
order: 5
role: Solo project
# Month the repo was created.
dates: Sep 2026
tech: [Python, Pyodide / WebAssembly, pywebview, GitHub Pages, pytest]
metrics:
  - Win/draw/loss rates by opening from a player's full chess.com history
  - Clickable opening tree with an interactive board
  - ETag caching cuts repeat runs to about 2 API calls
repo: https://github.com/LegendaryBean123/ChessProject
demo: https://legendarybean123.github.io/ChessProject/
demoLabel: Look up a chess player
video: null
cover: ./cover.jpg
coverAlt: The chessstats web report in its terminal theme, showing a player's record, score, current ratings, best and worst openings, a rating-over-time chart and most-played openings as White.
status: complete
next:
  - A chess training website that analyses games played on chess.com, finds patterns in them and suggests improvements.
---

## Problem

chess.com shows a player's rating, but not the questions players actually ask: which openings do I
score well with, how do my games end, and do I lose on the clock when I'm ahead?

## Approach

- Downloads a player's full game history from the chess.com API, then fetches only new months on
  later runs.
- One Python core drives four front ends: a terminal CLI, a single-file HTML report, a desktop app
  (pywebview) and a static website.
- The static site runs the same Python in the browser with Pyodide (Python compiled to WebAssembly),
  so it works on GitHub Pages with no server.
- The web report has a terminal theme and a `>` command bar for keyboard control.

## Results

- Win/draw/loss and score by opening, as White and as Black, plus an opening tree with a board.
- Score against stronger and weaker opponents next to what the Elo formula expects.
- Works on phones; the first visit to the live site downloads about 10 MB for Python.

## What I learned

This project taught me how to plan a larger program in phases, where each phase ends with something
that runs: an API client, then a cache, then parsing, analysis, a command-line report, an opening
tree, an HTML report and finally a website. Working with the chess.com API meant handling real-world
limits: I set a proper User-Agent, retried with exponential backoff when the server returned a "too
many requests" error, and cached each finished month with its ETag so games are never downloaded
twice. I also found out that data can be subtly misleading. chess.com stores each player's rating
after the game, so to compare results against what the Elo formula predicts, I had to estimate the
pre-game rating from the player's previous game at the same speed.

The hardest problem was publishing it: GitHub Pages can't run Python, so I used Pyodide to run my
Python analysis directly in the visitor's browser, which let anyone look up a player without a
server. Writing 177 tests along the way made it much safer to keep adding features without breaking
the ones I already had.
