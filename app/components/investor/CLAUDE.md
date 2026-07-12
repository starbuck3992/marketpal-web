# Investors Module — Conventions

The canonical 13F super-investor feature (`/investors` API): `app/pages/investors/*`, `app/components/investor/*`, `app/components/stock/InvestorsTab.vue`, and the `useInvestor*` composables. Mirrors alocano.cz cards + the StableBread track-record concept. General rules: [docs/principles/architecture.md](../../../docs/principles/architecture.md) · [api-integration.md](../../../docs/principles/api-integration.md).

> **No committed BE integration doc exists for this module** (`marketpal-api/docs/frontend/` currently carries only alerts / dashboard-portfolio-ai / watchlist-weekly-report) — the contract knowledge lives in this file and `app/types/api-models.ts`; ask the BE side when a field is ambiguous. FE consumes enrichment fields as optional and lights up automatically when BE ships them.
> **The legacy `notable-investors` module was fully deleted** (FE + BE) — don't resurrect `NotableInvestor*` types or `/notable-investors` endpoints.

## Data & formatting rules

- **Money is whole USD** — `valueUsd`, `assetsUnderManagement`, `shares` are whole units; format with `formatCompact(value, 'USD')`.
- **`weightPct` / sector `weight` are already 0–100** — `formatPercent` directly, **no ×100** (unlike the TTM ratio rule).
- **Data is lazy/backfilled**: enrichment fields stay null and series empty until admin resyncs run (filer resync per cik, quote import, check-filings). Every surface degrades gracefully: fallback scalar bars, demo-badged charts, `≈` price estimates, hidden pills. The ownership-trend chart auto-falls back to a "Demo data"-badged synthetic series while `/investors/history` returns empty.
- **First `/stocks/{ticker}/investors/all` request per (stock, quarter) is a slow lazy FMP import** — show the patient loading hint, not an error.

## Pages

- **`investors/index.vue`**: collapsible `TrackRecordChart` scatter (excess-return vs track-record, StableBread-style, lazy-mounted); cards ↔ table toggle, search, sort, pagination. View mode persisted via `uiSession.investorsViewMode`.
- **`investors/[slug].vue`**: heading (stock-detail-style: big AUM value + colored 1Y line, then flex-wrap icon **pills** — style / positions / options / turnover / avg-hold / quarter / related managers); an always-visible two-column **overview band** (`Overview.vue` = allocation donut | performance-vs-S&P, `md:grid-cols-2`); then **full-width** `Holdings | Activity` tabs. A slim `UBreadcrumb` (`Investoři › {name}`) above the heading doubles as the way back (no standalone back-link). The **`QuarterPicker` lives in the Holdings tab's control bar** (with the sort select, `sticky top-0`), not at the page top.

## Holdings

- `HoldingsList` is a rich, full-width `UTable`. Columns, importance-ordered: identity · %-of-portfolio · recent-activity · value (`currentValueUsd ?? snapshotValueUsd`) · vs-buy · shares · avg-buy · **reported price** (FE-derived `snapshotValueUsd/shares`, ≈) · current price · **vs. reported** (colored `(current−reported)/reported`). Responsive hiding via each column's `meta.class` (`hidden md:table-cell`); `column-pinning: { left: ['stock'] }`.
- **No search/filter chips on holdings** — deliberately not cloning alocano's filter bar.
- Row click expands an **inline accordion** via `v-model:expanded` + the `#expanded` slot (single-open, keyed by row id, reset on snapshot reload) rendering `HoldingExpanded` — no side panel/slideover.
- `HoldingExpanded` (lazy — fetches only when selected): price chart + key stats left, scrollable latest-trades list right. The accordion header shows **no stock identity** (the row above already has logo + ticker + name): just current price (left) + "Open stock detail →" link (right). Trades list capped `max-h-64 lg:max-h-80`.
- **Estimated trade economics** (FE-derived, no BE field): `priceThen ≈ valueUsd/shares` (quarter-end), `tradeValue ≈ |Δshares| × priceThen`, colored `pnl = (currentPrice − priceThen) × Δshares` — the trade's gain/loss **vs. doing nothing** (true realized P&L is impossible without cost basis, which 13F lacks). Rows without a computable price (sold-out/zero-share quarters) hide the line.
- `HoldingPriceChart` plots the price line (`/stocks/{ticker}/historical-price`) with green ▲ buy / red ▼ sell markers snapped to quarter-end dates from the holding's `transactions[]`.

## Activity tab

- Portfolio-wide **transaction feed across all quarters** (not the selected snapshot quarter), backed by `GET /investors/{slug}/transactions` (Gridify, newest first, `TRANSACTIONS_PAGE_SIZE = 50`). `TransactionList` groups rows by quarter label; rows **navigate to the stock page** (`/stocks/{ticker}`). BE flattens every `FilerHolding` row where `sharesDelta != 0 || isNew || isSoldOut`; sortable via `year`/`quarter`/`valueUsd`/`changeInWeightPct`.

## Composables

`useInvestors` (list + `INVESTOR_SORTS` + `toggleOrderBy`) · `useInvestorProfile` (detail + quarters + performance; owns the selected-quarter cursor) · `useInvestorHoldings(slug, year, quarter, { filter?, defaultOrderBy? })` (snapshot + sectors + `HOLDINGS_SORTS`) · `useInvestorTransactions(slug)` (paged feed + `TRANSACTION_SORTS`) · `useInvestorHolding` (single holding + transactions) · `useStockAllInvestors(ticker, enabled)` (reverse-13F ALL institutions — the only stock-tab view; no featured/all toggle) · `useStockOwnershipHistory(ticker)` (all-institutions ownership trend for the stock-tab chart) · `useInvestorPerformanceSeries(slug | null)` (cumulative vs-S&P; `null` = aggregate) · `useDashboardFilings` (13F filings strip).

- **Fetch conventions**: every fetch starts with `if (import.meta.server) return` + a monotonic requestId guard (drops out-of-order responses on rapid quarter/sort/search switching). `useInvestorProfile` resets the quarter cursor on slug change and preserves a still-valid selection on `refresh()`. Skeletons only on first load (`pending && empty`) — refetches keep current rows visible.
- **List sorting is server-side** (Gridify `orderBy`): `SortHeader` emits a field → page calls `toggleOrderBy()` → composable setter.

## Components

`Card` (centered avatar + AUM/positions + top-position ticker chips + QoQ/1Y footer, alocano-style) · `TableView` · `SortHeader` · `Heading` · `Avatar` (portrait fallback chain: bundled `/public/investors/{slug}.png` → API `photoUrl` → initials) · `StyleBadge` · `ChangePill` · `ActivityLabel` (StableBread-style "Recent Activity" — Add/Reduce share-count % computed FE-side from `shares`/`sharesDelta`; renders nothing for an unchanged hold) · `QuarterPicker` · `AllocationDonut` · `PerformanceChart` · `Overview` · content-aligned skeletons (`GridSkeleton` cards, `ListSkeleton` rows, `DetailSkeleton` heading + overview + list) · `HoldingsList` · `TransactionList` · `HoldingExpanded` → `HoldingPriceChart`.

## Rendering

- `/investors` + `/investors/**` are **`ssr: false`** (routeRules, same convention as `/dashboard/**`) — JWT-gated data; SSR could only render the idle/error shell (error-flash + hydration mismatch on refresh). State ladders treat **`idle` like `pending`** (skeleton, never ErrorState/EmptyState) so the first client frame is always a skeleton.
- Tables use `UTable` with `@select="(event, row) => …"` (two args).
