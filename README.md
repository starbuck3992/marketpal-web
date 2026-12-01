# MarketPal – web

MarketPal was a stock research and portfolio app for retail investors. It ran at marketpal.io from 2024 to August 2026, when it closed. This is an archived copy of the frontend; the backend is in [marketpal-api](https://github.com/starbuck3992/marketpal-api).

![Watchlist with an AI weekly report](docs/screenshots/1-watchlist-report.png)

## What it did
- **Portfolio** – import of broker exports (Trading 212, eToro and others), with currencies, fees and the same ticker listed on EU and US exchanges.
- **Stocks** – price history, financial statements, key metrics, segments, analysts, news and insider trades, in interactive charts.
- **Watchlists** – custom lists with a table of valuation metrics, earnings, insider trades and an AI-written weekly report.
- **Investors** – institutional investors and their 13F filings: holdings, allocation, activity and performance against the S&P 500.
- **AI analysis** – "explain what happened" for price moves and insider trades, and a portfolio review: how it's doing and what to add or remove. Paid by tokens per subscription tier.
- **Alerts, calendar, compare** – price and event alerts, an earnings calendar, side-by-side comparison of stocks.
- Czech and English.

## Stack
Nuxt 4 · Vue 3 · TypeScript · Pinia · Nuxt UI · Tailwind CSS · Apache ECharts (nuxt-echarts) · FullCalendar · zod · Luxon · @nuxtjs/i18n · ESLint + Prettier. Deployed on Google Cloud Run through Cloud Build.

## Screenshots
| | |
|---|---|
| ![NVIDIA financials](docs/screenshots/2-nvidia-financials.png) | ![JPMorgan as an investor](docs/screenshots/3-jpmorgan-investor.png) |
| ![Watchlist table](docs/screenshots/4-watchlist-big-tech.png) | ![Insider trades](docs/screenshots/5-insider-trades.png) |
| ![Dashboard](docs/screenshots/6-dashboard-big-tech.png) | |

## Running it
```
npm install
npm run dev
```
It needs the API running and its URL configured; the data providers' keys are not part of this repository. The project is closed and the repository is read-only.
