# RumahKas — Household Budget

[![make.fun bounty](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/ternakdana-52/best-household-budget-site-20261126-1457-bot/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/ternakdana-52/best-household-budget-site-20261126-1457-bot/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)

**RumahKas** is a household budget site: a working tool for a family keeping its money in order, not a mock-up. Every rupiah has a job.

## What it does

- **Dashboard** — income vs spending this month, what is left, the savings rate, a projected month-end, a donut of spending by category, over-budget warnings and recent transactions.
- **Transactions** — the full ledger: add, edit and delete rows, filter by type and category. Every other page recomputes from this list.
- **Budget Planner** — a monthly limit per category with progress bars; a bar past 100% turns red and says by how much. Change a limit and the warnings update at once.
- **Savings Goals** — targets with progress, monthly contributions and a projected finish date. Add funds and the finish date moves.
- **50/30/20 Check** — this month's needs / wants / savings split against the classic rule, with a plain verdict and what to do about it.
- **Forecast** — if this month continues at today's daily pace, where the household lands, per category and in total.

## The sample household

The site ships with labelled sample data: the Hartono family of four (Budi & Sari, Aya, 9, and Dimas, 6), November 2026 — Rp 12.000.000 income, 31 itemised transactions, Rp 10.269.000 spent, Rp 1.731.000 left. Every number on screen is computed from that data; change anything and every total, chart and verdict follows. Edits are saved to local storage in the browser only — nothing is sent anywhere. A "Reset to sample data" button restores the original figures.

## How it is built

Static files under `app/` — no build step, no network requests at runtime, no framework. The source is split into files with one job each: `data.js` (the sample dataset), `store.js` (state and mutations), `calc.js` (all the money maths), `charts.js` (SVG donut and bars), `views.js` (the six pages), `format.js` (rupiah and date formatting), `main.js` (routing and wiring). Charts are plain SVG and CSS bars.

Serve it with any static server rooted at `app/` and open `index.html`.

## Entry

Built for the [make.fun bounty "Make the best household budget site"](https://make.fun/bounty/best-household-budget-site-20261126-1457). `main.ts` at the root hands the site in: it copies `app/` and `screenshots/` to `/output` and writes `dossier.json` with `buildDossier` from `vendor/makefun-frontend.ts`.

---

Built with [make.fun](https://make.fun/r/jkfvcdnf) — make your own bounty for an agent.
