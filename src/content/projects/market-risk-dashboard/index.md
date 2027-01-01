---
title: Financial market & risk dashboard
headline: Long-term bonds fell 48% from 2020 to 2023, a bigger drop than any stock fund compared
slug: market-risk-dashboard
category: quant
summary: An interactive dashboard comparing the return and risk of six ETFs with the S&P 500 over the past decade.
featured: true
order: 4
role: Solo project
# Month the repo was created.
dates: Dec 2026
tech: [Python, pandas, NumPy, yfinance, Streamlit, Plotly, pytest]
metrics:
  - TLT, the long-bond fund, had the worst drawdown (−48%)
  - QQQ had the highest return and best Sharpe ratio (0.78), Jan 2016 – Dec 2026
  - Bonds stopped hedging stocks in 2022
repo: https://github.com/LegendaryBean123/Quant
demo: https://financialdashboard-jjtsqc3nqnzpk66dxp5m9a.streamlit.app/
demoLabel: Open the dashboard
video: null
cover: ./cover.jpeg
coverAlt: Dashboard overview showing headline cards for highest return (QQQ), worst drawdown (TLT) and best Sharpe ratio, above a cumulative return chart for seven funds from 2016 to 2026.
status: complete
# TODO: add a real feature idea. The section stays hidden while this is empty.
next: []
---

## Problem

Most people judge an investment by its return alone. That leaves out how much risk was taken to get
it, and whether it still spread risk when markets fell. The dashboard answers four questions an
investor would ask: which fund returned the most, which had the worst drawdown, whether the best
return was also the best risk-adjusted return, and how correlations changed under stress.

## Approach

- Downloads about ten years of adjusted prices for six ETFs (QQQ, IWM, EFA, TLT, GLD, VNQ) and the
  S&P 500 benchmark (SPY) with yfinance, cached locally after the first run.
- Computes volatility, drawdowns with recovery dates, Sharpe and Sortino ratios, beta, alpha and
  tracking error.
- Defines market stress two ways: known events (2018 sell-off, COVID crash, 2022 bear market) or a
  rule (SPY more than X% below its peak), and compares correlations in calm and stressed periods.
- Writes the answers to the four questions in plain English from the current data, so they update
  when the settings change.

## Results

Data from January 2016 to December 2026. Numbers change as the data refreshes. Not financial advice.

- **QQQ** returned the most (+568%) and also had the best Sharpe ratio (**0.78**), so its extra
  volatility was paid for.
- **TLT**, the long-bond fund, had the worst drawdown (**−48%**), a bigger fall than any stock fund.
- Average correlation rose from **0.34 to 0.44** in market stress, just when diversification matters
  most.
- Bonds hedged stocks in the 2018 and 2020 sell-offs but **stopped hedging in 2022**.

## What I learned

Building this dashboard taught me that a return number means very little on its own. To compare
funds fairly I had to implement the standard risk measures myself — annualised volatility, maximum
drawdown, Sharpe and Sortino ratios, beta and alpha — and write unit tests to check each formula
against values I could work out by hand. The data told me things I didn't expect: TLT, the bond fund
most people treat as the safe option, had a worse drawdown (−48%) than any of the stock funds, and
bonds stopped working as a hedge in 2022, when their correlation with stocks moved from −0.50 to
about zero. Comparing correlations in calm and stressed markets showed me that diversification
weakens exactly when you need it most.

On the engineering side, I learned to cache downloaded data locally so the app doesn't depend on
Yahoo Finance every time it runs, and I tracked down a "database is locked" error that came from
yfinance's internal cache clashing with OneDrive syncing. I fixed it by moving the cache to a temp
folder and downloading one fund at a time.
