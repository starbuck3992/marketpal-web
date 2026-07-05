# Composables — Conventions

Rules for everything under `app/composables/`. The general architecture rules (composable pattern, state management) live in [docs/principles/architecture.md](../../docs/principles/architecture.md); this file is the directory-local distillation + gotchas.

## Fetch conventions (every composable)

- **Client-only**: `useLazyFetch` calls pass `server: false`; imperative `$api` composables start with `if (import.meta.server) return` (or an empty-input no-op). JWT-only API — never fetch during SSR.
- **`useFinancialFetch`** is the generic fetcher for financial endpoints — fetches the **last 5 fiscal years** via `fiscalYearFrom` (hardcoded `currentYear − 5`); there is no `limit` param.
- **requestId guard**: composables that refetch on rapid input changes (sort/quarter/search) keep a monotonic `requestId` and drop out-of-order responses. All investor composables do this; new refetching composables must too.
- **Derive request params from data, never from visibility** — a visibility-gated `from`/`to` once fired with empty params → 400 (`useInsiderPriceCache` history).
- **Search** debounces via `refDebounced(searchTerm, 300)`; fetch triggers on watch.

## State sharing

- **`useState`** for state shared across composable invocations (`useWatchlists`, `useWatchlistStocks`, `useInsiderPriceCache`); local `ref` otherwise.
- **`useStockQuotes` / `useStockTtm` are source-agnostic** — keyed purely by a `Ref<string[]>` of tickers (local `ref`, NOT shared `useState`), so watchlist and portfolio tables each get their own instance safely. (Renamed from `useWatchlist*`.) The portfolio no longer uses `useStockTtm` — Price + Change 1D only; the watchlist still does.
- **`useInsiderPriceCache`** (shared `useState`): **one** historical-price call per ticker — a window union widened to cover every requested trade, reused across same-ticker cards and re-scrolls. Each chart slices its own window from the cached series; per-chart loading state derives from whether **its** window has points (not the shared status), so a range-widening refetch doesn't flash an already-rendered chart back to a skeleton.

## Inputs & types

- Composables take **`Ref`s** — consumers pass `toRef(props, 'key')`, never raw props.
- `FinancialPeriod` comes from `app/types/index.ts` (import from `~/types`) — never redefine.
- Formatters (`useFormatters`, `useTtmFormat`) return `'--'` for null/undefined. TTM percent metrics are raw ratios — ×100 before `formatPercent` (encoded in `useTtmFormat`); investors percents are already 0–100 (no ×100).

## Error semantics

- **Dashboard source 404 ≠ empty** — a deleted/unowned `watchlistId` 404s the whole section endpoint; `useDashboardList` catches it and calls `useDashboardSource().resetToPortfolio()` (+ refetch). A valid-but-empty source returns 200 `items: []` → empty state. Never conflate.
- `useInvestorProfile` resets the quarter cursor on slug change (holdings never fetch investor B with investor A's quarter) and preserves a still-valid user selection on `refresh()`.

## Adding a new composable

Follow [docs/recipes/add-data-composable.md](../../docs/recipes/add-data-composable.md) (financial) or the `$api` pattern in [docs/recipes/connect-endpoint.md](../../docs/recipes/connect-endpoint.md). Grep this directory for reuse first — extraction beats a third copy.
