# MarketPal Web — Architecture Guide

## What This Project Is

A SaaS stock market research platform frontend built with Nuxt 4 and Vue 3. It consumes the MarketPal REST API (`api.marketpal.io`) and presents financial data through interactive charts, tables, and stock detail pages. The backend (separate repo: `marketpal-api`) is a .NET 10 Clean Architecture API.

---

## Tech Stack

| Aspect | Tool | Version |
|--------|------|---------|
| **Framework** | Nuxt | 4.3.1 |
| **UI Framework** | Vue | 3.x |
| **Language** | TypeScript | 5.9.3 |
| **Styling** | Tailwind CSS | 4.1.18 |
| **UI Library** | @nuxt/ui | 4.4.0 |
| **Charts** | nuxt-echarts (ECharts, SVG renderer) | 1.0.1 |
| **i18n** | @nuxtjs/i18n | 10.2.3 |
| **State** | Pinia + persistedstate | 3.0.4 |
| **Validation** | Zod | 4.3.6 |
| **Images** | @nuxt/image | 2.0.0 |
| **Analytics** | nuxt-clarity-analytics | — |
| **Utils** | @vueuse/core | — |
| **Linting** | ESLint + Prettier | 10, 3.8 |

---

## Project Structure

```
app/
├── pages/
│   ├── index.vue                 # Redirect → /coming-soon (302)
│   ├── coming-soon.vue           # Animated landing page
│   ├── dashboard.vue             # Parent: source selector + sub-nav + <NuxtPage> (the new /home)
│   ├── dashboard/                # index.vue (overview) + earnings/ (index + [id] detail page) + insider.vue
│   ├── portfolio.vue             # User holdings (tickers only) — read-only Price/Change 1D + CSV-import notice (English UI)
│   ├── usage.vue                 # Token balance + monthly consumption (linked from settings)
│   ├── settings.vue              # Settings hub — report-language toggle + change password; links to /usage, /pricing
│   ├── investors/                # index.vue (13F super-investor list) + [slug].vue (detail)
│   └── stocks/[symbol].vue       # Stock detail; views grouped under 4 top-level tabs (Financials / Analysts / Ownership / News) + a chip sub-row, lazy-mounted via activatedTabs
├── layouts/
│   ├── default.vue               # UDashboard shell + navbar + search (sidebar resizable; narrow by default — defaultSize 12, min 10, max 22)
│   └── landing.vue               # Minimal fullscreen wrapper
├── components/
│   ├── Search.vue                # Debounced stock search (UDashboardSearch)
│   ├── StockLogo.vue             # Logo with first-char fallback
│   ├── EmptyState.vue            # No data fallback
│   ├── ErrorState.vue            # Error with retry + go home
│   ├── TabSkeleton.vue           # Loading skeleton mimicking chart layout
│   ├── UserMenu.vue              # Authed user popover (Settings link + Log out)
│   ├── PremiumRequiredModal.vue  # Upgrade gate shown when a free user triggers a premium-only action
│   ├── TokenLimitModal.vue       # 429 catch — shown by interceptor when user runs out of tokens
│   ├── SubscriptionBadge.vue     # Plan badge in user menu
│   ├── AddStockDialog.vue        # Shared add-tickers dialog (search + popular) — watchlist + portfolio
│   ├── SentimentBadge.vue        # Shared Bullish/Bearish/Neutral pill — weekly report + AI summaries
│   ├── dashboard/                # Dashboard widgets
│   │   ├── SourceSelector.vue    # Portfolio ⇄ watchlist source dropdown
│   │   ├── HighlightsEarnings.vue # Overview strip — most recent reported earnings
│   │   ├── HighlightsInsider.vue # Overview strip — open-market conviction trades
│   │   ├── EarningsList.vue      # Earnings cards — 10 metrics visible + Detail link + AI button
│   │   ├── EarningsMetric.vue    # EPS/Revenue actual vs est + surprise % (fallback for unmatched rows)
│   │   ├── EarningsReportMetrics.vue # Lazy per-card 10-metric loader (fetches when card scrolls in)
│   │   ├── ReportMetricsGrid.vue # 10 key report metrics + YoY (earnings card + detail)
│   │   ├── ReportSection.vue     # Generic full-report section (every field + YoY)
│   │   ├── InsiderList.vue       # Insider cards — % of position + price chart visible + AI button
│   │   ├── InsiderTradeChart.vue # Lazy mini price chart marking one insider trade (reuses useInsiderChart + useInsiderPriceCache)
│   │   ├── ReadToggle.vue        # Minimal read/unread dot on dashboard cards (toggles via useDashboardRead)
│   │   ├── AiAnalysis.vue        # Inline AI panel — button → generate/view → content (per-card state)
│   │   └── AiSummaryContent.vue  # AI body (summary/highlights/pros-cons/verdict)
│   ├── portfolio/                # Portfolio holdings table (read-only)
│   │   ├── TableView.vue         # Price/Change 1D table + search (no TTM, no column toggle, no editable cells)
│   │   └── MobileCard.vue        # Mobile holding card — Price/Change 1D only
│   ├── stock/                    # Stock detail page widgets (Heading, tabs, picker)
│   │   ├── NewsTab.vue           # News tab — LatestNews + PressReleases side by side
│   │   ├── TtmSidebar.vue        # Sidebar with 11 TTM metrics (valuation/margins/returns)
│   │   └── ...                   # Financial tabs, LatestNews, PressReleases, …
│   ├── watchlist/
│   │   ├── Card.vue              # Grid card (logo, change, price) — view temporarily disabled
│   │   ├── TableView.vue         # Stocks view: search + column multiselect; table (lg+) / cards (mobile)
│   │   ├── MobileCard.vue        # Mobile row card: quote + editable metadata + collapsible TTM metrics
│   │   ├── EditableCell.vue      # Per-cell editor (targets w/ ±% presets, note, reason) firing PUT on save
│   │   ├── Selector.vue          # Watchlist switcher dropdown
│   │   ├── NameDialog.vue        # Create / rename dialog
│   │   ├── DeleteDialog.vue      # Delete confirmation
│   │   └── report/               # Weekly report (see Architecture Patterns ▸ Watchlist Report)
│   │       ├── Section.vue       # Root collapsible; lazy-load + Generate now
│   │       ├── Summary.vue       # Intro paragraph (souhrn týdne)
│   │       ├── StockCard.vue     # One significant stock (headline + drivers + watch points)
│   │       ├── HistoryDropdown.vue # Pick older week
│   │       ├── QuietList.vue     # Quiet tickers as chips
│   │       ├── Placeholder.vue   # Empty state (never generated)
│   │       ├── StubState.vue     # "Klidný týden" when stocks is empty
│   │       └── Skeleton.vue      # Generating / loading skeleton
│   └── calendar/                 # Earnings calendar widgets
├── composables/
│   ├── useFormatters.ts          # Intl + Luxon number/date formatting
│   ├── useFinancialFetch.ts      # Generic financial data fetcher + caching
│   ├── useIncomeData.ts          # Income statement charts + table rows
│   ├── useBalanceData.ts         # Balance sheet charts + table rows
│   ├── useCashFlowData.ts        # Cash flow charts + table rows
│   ├── useChartTheme.ts          # Colors, categories, formatters, range utils
│   ├── usePopularStocks.ts       # Static popular stocks list (6 tickers)
│   ├── useWatchlists.ts          # Watchlist CRUD + selection
│   ├── useWatchlistStocks.ts     # Rows (ticker + metadata) in a single watchlist + updateStock PUT
│   ├── useStockQuotes.ts         # Bulk /stocks summaries keyed by ticker (watchlist + portfolio)
│   ├── useStockTtm.ts            # Batched /financials/ttm metrics keyed by ticker (watchlist + portfolio)
│   ├── usePortfolio.ts           # Portfolio holdings CRUD (tickers only)
│   ├── useDashboardSource.ts     # Shared portfolio/watchlist source selection + persistence + 404 fallback
│   ├── useDashboardList.ts       # Generic paged + highlights fetchers for dashboard sections
│   ├── useReportApi.ts           # POST /financials/{type} batch report fetcher (thin)
│   ├── useEarningsReport.ts      # Earnings detail orchestration (10 key metrics + full 5-section report)
│   ├── useInsiderPriceCache.ts   # Shared per-ticker historical-price cache for insider charts (union window, dedup)
│   ├── useDashboardRead.ts       # POST/DELETE /dashboard/{kind}/read — toggleRead + markReadOnOpen
│   ├── useDashboardExpand.ts     # ?expandId deep-link: scroll target card to centre + ring-highlight (shared by earnings/insider lists)
│   ├── useAiSummaryApi.ts        # Raw /ai/{earnings,insider}/{id}/summary calls
│   ├── useTtmFormat.ts           # formatTtmValue — ×100 rule for ratio percentages
│   ├── useWatchlistReport.ts     # State + orchestration for weekly report
│   ├── useWatchlistReportApi.ts  # Raw report endpoint calls
│   ├── useTokenBalance.ts        # GET /tokens/balance + refresh
│   ├── useTokenLimit.ts          # Pinia-less state for TokenLimitModal (triggered by 429)
│   └── usePremiumGate.ts         # `requirePremium()` short-circuits + opens PremiumRequiredModal
├── stores/
│   ├── auth.ts                   # Current user + Discord login flow
│   ├── uiSession.ts              # Persisted UI flags (view mode, filters)
│   └── watchlistReport.ts        # In-memory cache of reports + ticker metadata
├── config/
│   ├── compareMetrics.ts         # Metric configs for the comparer
│   ├── keyMetricsConfig.ts       # Key-metrics tab config
│   ├── ttmMetrics.ts             # 11 TTM metric configs + TTM_PROPERTIES (table, filter, sidebar)
│   ├── tokenCosts.ts             # AI_SUMMARY_TOKEN_COST (mirrors BE TokenCosts)
│   ├── reportMetrics.ts          # 10 earnings-detail key metrics + per-endpoint properties
│   └── aiSummarySample.ts        # Static blurred sample shown in the AI teaser
├── types/
│   ├── api-models.ts             # All API response interfaces + constants
│   └── index.ts                  # FinancialPeriod, FinancialTableRow/Column
├── plugins/
│   └── pinia-persisted.ts        # Pinia localStorage persistence
├── assets/css/
│   └── main.css                  # Tailwind + custom utilities + keyframes
├── app.vue                       # Root: <UApp :locale="cs">
└── app.config.ts                 # UI color scheme: primary, success, warning, error
i18n/
├── locales/cs.json               # Czech translations (primary)
└── locales/en.json               # English translations (parity)
```

---

## Architecture Patterns

### Reuse & DRY (FOLLOW THIS)

**When the same logic appears more than twice, make it reusable** — extract it into a composable (or a shared component / util) instead of copy-pasting. When two things are the same, factor out one source of truth rather than maintaining parallel copies.

Worked example: the per-row read/unread **optimistic toggle** (flip `isRead` → `POST`/`DELETE` → revert on failure) was duplicated across the two paged dashboard pages **and** the two overview highlight components. It was lifted into `useDashboardRead(kind)` as a shared `toggleRead(item)`, collapsing every call site to `const { toggleRead } = useDashboardRead('earnings' | 'insider')`. The marker UI is likewise one shared `ReadToggle.vue`, not a per-card reimplementation.

### Data Flow

```
Page (route param)
  → Composable (useIncomeData, useBalanceData, ...)
    → useFinancialFetch<T> (generic, cached, lazy)
      → useLazyFetch → api.marketpal.io/stocks/{ticker}/...
    → computed charts: { year, value1, value2 }[]
    → computed tables: FinancialTableRow[]
  → Tab Component (FinancialsTab, BalanceSheetTab, ...)
    → ChartCard + BarChart/AreaChart
    → FinancialTable (sticky + inline popover charts)
```

### Composable Pattern (FOLLOW THIS)

All financial composables follow the same structure:

```typescript
export function use{Feature}Data(symbol: Ref<string>, period: Ref<FinancialPeriod>) {
  // 1. Fetch data with generic fetcher
  const { data, error, status, refresh, sorted, xLabel, yearColumns } =
    useFinancialFetch<ResponseType>('/stocks/{endpoint}', symbol, period)

  // 2. Compute chart data from sorted response
  const chartData = computed(() =>
    sorted.value.map(item => ({
      year: xLabel(item),
      value: item.someField
    }))
  )

  // 3. Compute table rows with _chartData for inline charts
  const tableData = computed(() => [
    {
      metric: 'Label',
      _chartData: sorted.value.map(item => ({ year: xLabel(item), value: item.field })),
      ...Object.fromEntries(sorted.value.map(item => [xLabel(item), formatCompact(item.field)]))
    }
  ])

  return { data, error, status, refresh, chartData, tableData, yearColumns }
}
```

### Tab Component Pattern (FOLLOW THIS)

```vue
<script setup lang="ts">
const props = defineProps<{ symbol: string; period: FinancialPeriod }>()
const symbolRef = toRef(props, 'symbol')
const periodRef = toRef(props, 'period')

const { chartData, tableData, yearColumns, error, status, refresh } = useFeatureData(symbolRef, periodRef)
const { barDefaults, categories, chartRanges, sliceByRange, makeXFormatter, compactFormatter } = useChartTheme()

const viewMode = ref<'chart' | 'table'>('chart')
const range = ref('5Y')
</script>

<template>
  <TabSkeleton v-if="status === 'pending'" />
  <ErrorState v-else-if="error" :retry="refresh" />
  <div v-else-if="data?.length" class="space-y-4">
    <!-- chart or table view -->
  </div>
  <EmptyState v-else />
</template>
```

### Data Fetching Rules

- **useFinancialFetch** — generic fetcher for all financial endpoints. Quarter fetches 20 items, FY fetches 10.
- **useLazyFetch** with `server: false` — client-side only, with `getCachedData` for caching.
- **Search** — `refDebounced(searchTerm, 300)` from VueUse. Fetch triggers on watch, not immediate.
- **Never fetch on server** for financial data — all charts/tables are client-rendered.
- **Always return `'--'`** for null/undefined values in formatters.

### State Management Rules

- **Pinia stores** exist for cross-page state — `auth` (current user), `uiSession` (view mode / filters, `persist: true`), `watchlistReport` (in-memory report + metadata cache, **no** persistence).
- **Local state** — `ref()` and `computed()` in composables and components.
- **`useState`** — used by `useWatchlists`/`useWatchlistStocks` to share state across composable invocations without going full Pinia.
- **UI persistence** — `localStorage` for selected watchlist id; report section uses default-collapsed each session.
- **Props → composable refs** — always use `toRef(props, 'key')` when passing props to composables.

### Watchlist Report Pattern

The weekly report feature consumes `WatchlistWeekly` reports from BE. Lives under `app/components/watchlist/report/`. Key conventions:

```
watchlist.vue
  └─ <WatchlistReportSection :watchlist-id :tickers />
        ├─ uses useWatchlistReport(watchlistId)        ← state + actions
        │     └─ uses useWatchlistReportApi()           ← raw fetch calls
        │     └─ reads/writes useWatchlistReportStore   ← Pinia cache
        ├─ lazy fetch: `ensureLoaded()` runs only after first expand
        ├─ Generate now button:
        │     - disabled when latest report already covers the most recent
        │       completed Mon–Sun (computed via Luxon, mirroring BE)
        │     - hidden when watchlist has 0 tickers (avoids 400 BadRequest)
        │     - toast on success / failure via `useToast()`
        ├─ History dropdown — sorted desc by `periodStart`
        └─ Bulk ticker metadata via `/stocks?tickers=...` after every
           report load; skips tickers already in `store.metadataByTicker`

Stub state (`stocks.length === 0 && quietStocks.length > 0`) → render
`StubState.vue` instead of card grid + quiet list. Never render `0 cards`.
```

The report section follows the page's existing flow (TabSkeleton → ErrorState → content → EmptyState). Outlook badges (Bullish/Bearish/Neutral) use `bg-success-100 / bg-error-100 / bg-elevated` from the existing color tokens — never hardcode hex.

### Premium Gate Pattern

Premium-only actions (e.g. generating a weekly report, enabling auto-generate) are gated **client-side** before any API request is sent. Pattern:

```ts
const premiumGate = usePremiumGate()

async function handleGenerateReport() {
  if (!selected.value) return
  // Pre-flight: opens PremiumRequiredModal and returns false for free users.
  if (!premiumGate.requirePremium()) return
  await report.generate()
}
```

Rules:

- `requirePremium()` returns `true` when `authStore.user?.plan != null` (any active plan), otherwise opens the upgrade modal and returns `false` — caller short-circuits.
- `isPremium()` is the read-only variant for disabling buttons or hiding CTAs without opening the modal.
- The modal (`PremiumRequiredModal.vue`) is registered globally in `app.vue` next to `TokenLimitModal`. The "View plans" CTA navigates to `/pricing`.
- **Why client-side gating in addition to BE**: BE currently returns a generic 503 for free users hitting paid endpoints, which the interceptor cannot tell apart from real outages. Until BE returns 402/403/429 properly, gating in the page is the only way to surface a meaningful upgrade prompt instead of an "Something went wrong" toast.
- Do **not** use this pattern for token-exhausted users on a paid plan — that case is owned by `useTokenLimit` and the 429 path in the interceptor.

---

## API Integration

### Base URL

```
https://api.marketpal.io
```

Configured in `nuxt.config.ts` via `runtimeConfig.public.apiBase`.

### Endpoints Consumed

| Method | Path | Returns | Used In |
|--------|------|---------|---------|
| GET | `/stocks/search?query=` | `StockSearchResult[]` | Search.vue |
| GET | `/stocks?tickers=AAPL,MSFT` | `StockSummary[]` | watchlist/home views |
| GET | `/stocks/{ticker}` | `StockDetail` | stocks/[symbol].vue |
| GET | `/stocks/{ticker}/income-statements?period=FY&fiscalYearFrom=2022` | `IncomeStatement[]` | useIncomeData |
| GET | `/stocks/{ticker}/balance-sheets?period=FY&fiscalYearFrom=2022` | `BalanceSheet[]` | useBalanceData |
| GET | `/stocks/{ticker}/cash-flow-statements?period=FY&fiscalYearFrom=2022` | `CashFlowStatement[]` | useCashFlowData |
| GET | `/stocks/{ticker}/key-metrics?period=FY&fiscalYearFrom=2022` | `KeyMetrics[]` | useKeyMetricsData |
| GET | `/stocks/{ticker}/ratios?period=FY&fiscalYearFrom=2022` | `Ratios[]` | useMarginsData / ratios views |
| GET | `/stocks/{ticker}/ttm?properties=` | `TtmMetrics` | TtmSidebar (stock detail) |
| GET | `/financials/ttm?tickers=&properties=` | `TtmMetricsBatchItem[]` | useStockTtm (watchlist + portfolio tables) |
| GET | `/stocks/{ticker}/revenue-product-segmentation?period=annual&fiscalYearFrom=2022` | `RevenueProductSegmentation[]` | useSegmentationData |
| GET | `/stocks/{ticker}/revenue-geographic-segmentation?period=annual&fiscalYearFrom=2022` | `RevenueGeographicSegmentation[]` | useSegmentationData |
| GET | `/stocks/{ticker}/analyst-estimates?period=FY&fiscalYearFrom=2022` | `AnalystEstimate[]` | useAnalystEstimates |
| GET | `/stocks/{ticker}/historical-price?from=&to=` | `HistoricalPrice[]` | price chart |
| GET | `/stocks/{ticker}/insider-trading?from=&to=` | `InsiderTrade[]` | insider trading view |
| GET | `/stocks/{ticker}/news?limit=20&page=0` | `StockNews[]` | news feed |
| GET | `/stocks/{ticker}/press-releases?limit=20&page=0` | `PressRelease[]` | press release feed |
| GET | `/stocks/{ticker}/analysts/price-target-consensus` | `PriceTargetConsensus` | analyst consensus card |
| GET | `/stocks/{ticker}/analysts/grades-consensus` | `GradesConsensus` | analyst consensus card |
| GET | `/earnings-calendar?from=&to=&limit=5&tickers[]=` | `EarningsCalendarDay[]` | earnings calendar |
| POST | `/auth/discord` | `AuthResult` | Discord login |
| POST | `/auth/logout` | — | logout |
| GET | `/auth/me` | `CurrentUser` | current user (incl. `language`) |
| PUT | `/auth/language` | 204 | set report-language preference (`{ language: 'en' \| 'cs' }`) |
| POST | `/auth/change-password` | 204 | change password (rejects Discord-only accounts) |
| GET | `/watchlist` | `Watchlist[]` | watchlist list |
| POST | `/watchlist` | `CreateWatchlistResponse` | create watchlist |
| PATCH | `/watchlist/{id}` | 204 | rename watchlist |
| DELETE | `/watchlist/{id}` | 204 | delete watchlist |
| GET | `/watchlist/{id}/stocks` | `WatchlistStock[]` | watchlist rows (ticker + user metadata) |
| POST | `/watchlist/{id}/stocks` | `AddStocksToWatchlistResponse` | add tickers |
| DELETE | `/watchlist/{id}/stocks` | `RemoveStocksFromWatchlistResponse` | remove tickers |
| PUT | `/watchlist/{id}/stocks/{stockId}` | `WatchlistStock` | update stock metadata (full replace) |
| GET | `/watchlist/contains/{ticker}` | `Watchlist[]` | watchlist membership |
| POST | `/reports/watchlist/{watchlistId}/weekly` | `GenerateWatchlistReportResponse` | generate weekly report |
| GET | `/reports/watchlist/{watchlistId}` | `ReportSummary[]` | list reports for watchlist |
| GET | `/reports/{id}` | `GetReportResponse` | fetch report detail |
| GET | `/portfolio` | `PortfolioHolding[]` | usePortfolio (holdings) |
| POST | `/portfolio/stocks` | `AddStocksToPortfolioResponse` | add tickers to portfolio |
| DELETE | `/portfolio/stocks` | `RemoveStocksFromPortfolioResponse` | remove tickers from portfolio |
| GET | `/dashboard/earnings?watchlistId=&tickers=&page=&limit=` | `DashboardEarningsPage` | useDashboardPaged (earnings) |
| GET | `/dashboard/earnings/highlights?watchlistId=&limit=` | `DashboardEarningsItem[]` | useDashboardHighlights (overview) |
| GET | `/dashboard/insider?watchlistId=&tickers=&page=&limit=` | `DashboardInsiderPage` | useDashboardPaged (insider) |
| GET | `/dashboard/insider/highlights?watchlistId=&limit=` | `DashboardInsiderItem[]` | useDashboardHighlights (overview) |
| POST / DELETE | `/dashboard/earnings/read` | `{ count }` | useDashboardRead (mark read / unread; body `{ ids }`) |
| POST / DELETE | `/dashboard/insider/read` | `{ count }` | useDashboardRead (mark read / unread; body `{ ids }`) |
| POST/GET | `/ai/earnings/{earningsId}/summary` | `EarningsSummaryContent` / `402 {balance,required}` | AiAnalysis (earnings) |
| POST/GET | `/ai/insider/{insiderTradeId}/summary` | `InsiderSummaryContent` / `402 {balance,required}` | AiAnalysis (insider) |
| GET | `/tokens/balance` | `TokenBalance` | useTokenBalance |
| POST | `/financials/income-statements?properties=` | `ReportItem<IncomeStatement>[]` | useReportApi (earnings detail) |
| POST | `/financials/balance-sheets?properties=` | `ReportItem<BalanceSheet>[]` | useReportApi (full report) |
| POST | `/financials/cash-flow-statements?properties=` | `ReportItem<CashFlowStatement>[]` | useReportApi (earnings detail) |
| POST | `/financials/key-metrics?properties=` | `ReportItem<KeyMetrics>[]` | useReportApi (earnings detail) |
| POST | `/financials/ratios?properties=` | `ReportItem<Ratios>[]` | useReportApi (earnings detail) |
| GET | `/investors?featured=&page=&pageSize=&orderBy=&filter=` | `PagedList<InvestorListItem>` | investors list (Gridify) |
| GET | `/investors/{slug}` | `InvestorDetail` | investor detail header |
| GET | `/investors/{slug}/quarters` | `InvestorQuarter[]` | quarter picker |
| GET | `/investors/{slug}/holdings?year=&quarter=&orderBy=` | `HoldingsSnapshot` | holdings table + allocation donut |
| GET | `/investors/{slug}/holdings/{ticker}` | `InvestorHoldingDetail` | holding-detail drawer + transactions |
| GET | `/investors/{slug}/transactions?page=&pageSize=&orderBy=` | `PagedList<InvestorTransaction>` | investor-detail Activity feed (all quarters) |
| GET | `/investors/{slug}/performance` | `InvestorPerformance` | performance scalars (fallback bars) |
| GET | `/investors/{slug}/performance/series` | `PerformanceSeries` | detail: cumulative vs-S&P line chart |
| GET | `/investors/performance/series` | `PerformanceSeries` | list: aggregate "our investors vs S&P" chart |
| GET | `/stocks/{ticker}/investors` | `StockInvestors` | stock-detail institutional holders tab (tracked mode) |
| GET | `/stocks/{ticker}/investors/all?page=&pageSize=` | `StockAllInvestors` | stock tab "all institutions" mode (⚠️ first request per stock/quarter is a slow lazy FMP import) |
| GET | `/stocks/{ticker}/investors/history` | `StockInvestorsHistory` | stock tab ownership-trend chart |
| GET | `/dashboard/filings/highlights?limit=` | `InvestorFilingHighlight[]` | dashboard "new 13F filings" strip (+ POST/DELETE `/dashboard/filings/read`) |

> Investors module is the canonical 13F super-investor API (route `/investors`),
> (the legacy `notable-investors` module was deleted on FE and BE). All
> endpoints are JWT-only and serialize camelCase. List items still lack top-N
> positions / portfolio value / QoQ-YoY deltas (FE degrades gracefully — see
> Investors Module note below).

### Type Models (`types/api-models.ts`)

| Interface | Fields | Purpose |
|-----------|--------|---------|
| `StockSearchResult` | 6 | Search results list |
| `StockSummary` | 11 | Lightweight list view (watchlists, comparisons) |
| `StockDetail` | 26 | Full stock profile + quote |
| `IncomeStatement` | 35 + 31 YoY | Revenue, expenses, EPS, EBITDA |
| `BalanceSheet` | 57 + 53 YoY | Assets, liabilities, equity, debt |
| `CashFlowStatement` | 43 + 39 YoY | Operating, investing, financing flows |
| `KeyMetrics` | 47 + 42 YoY | EV, returns, yields, capex ratios |
| `Ratios` | 60 + 56 YoY | Margins, turnover, liquidity, valuation, leverage |
| `TtmMetrics` | 104 | Unified TTM key-metrics + ratios + derived (all nullable) |
| `TtmMetricsBatchItem` | 2 | `{ ticker, data: TtmMetrics \| null }` batch wrapper |
| `RevenueProductSegmentation` | 5 | Revenue by product segment |
| `RevenueGeographicSegmentation` | 5 | Revenue by region |
| `HistoricalPrice` | 3 | Daily EOD price + volume |
| `AnalystEstimate` | 16 | Revenue/EBITDA/EPS analyst estimates |
| `InsiderTrade` | 20 | Insider transactions + BE-derived fields |
| `StockNews` | 7 | News articles |
| `PressRelease` | 7 | Press releases |
| `PriceTargetConsensus` | 3 | Analyst price target range |
| `GradesConsensus` | 6 | Analyst grade distribution |
| `EarningsCalendarDay` | 3 | Earnings grouped by day |
| `EarningsCalendar` | 8 | Per-stock earnings entry |
| `AuthResult` / `CurrentUser` | 8 / 9 | Auth payloads (`CurrentUser` from `/auth/me` adds `language`) |
| `Watchlist` | 3 | Watchlist row |
| `WatchlistStock` | 5 | Watchlist stock row (ticker + sell/buy target, note, reason) |
| `UpdateWatchlistStockRequest` | 4 | PUT body — full replace of stock metadata |
| `WatchlistReason` | const | `'Buy' \| 'Sell' \| 'Hold' \| 'Watch'` |
| `StockReportItem` | 6 | Per-stock entry in a weekly report |
| `WatchlistWeeklyReport` | 5 | Weekly watchlist report payload |
| `ReportSummary` | 6 | Lightweight report listing entry |
| `GenerateWatchlistReportResponse` | 2 | POST response (id + body) |
| `GetReportResponse` | 2 | GET report response (type + content) |
| `ReportType` | const | `'WatchlistWeekly'` discriminator |
| `PortfolioHolding` | 3 | Portfolio row (ticker, companyName, logoUrl) |
| `AddStocksToPortfolioResponse` | 2 | `{ addedCount, notFoundTickers }` |
| `RemoveStocksFromPortfolioResponse` | 1 | `{ removedCount }` |
| `TransactionCategory` | const | `OpenMarketBuy \| OpenMarketSell \| OptionExercise \| Award \| Gift \| Other` |
| `SentimentDirection` | const | `Bullish \| Bearish \| Neutral` (insider rows + AI verdict) |
| `DashboardEarnings` / `…Page` / `…Item` | 17 / 2 / 7 | Paged earnings (+`fiscalYear`/`period` report keys) + slim highlights item |
| `DashboardInsider` / `…Page` / `…Item` | 25 / 2 / 9 | Paged insider trades + conviction highlights item |
| `ReportPeriodRequest` | 3 | Report batch request cell `{ ticker, fiscalYear, period }` |
| `ReportItem<T>` | 4 | Report batch response cell `{ …keys, data: T \| null }` (T = IncomeStatement / …) |
| `ReportStatementType` / `ReportPeriod` | const | 5 statement endpoints / `Q1..Q4 \| FY` |
| `EarningsSummaryContent` | 5 | AI earnings summary (summary/highlights/pros/cons/outlook) |
| `InsiderSummaryContent` | 5 | AI insider summary (last field `sentiment`) |
| `InsufficientTokensError` | 2 | 402 body `{ balance, required }` |
| `TokenBalance` | 3 | `{ balance, monthlyAllocation, resetsAt: string \| null }` |
| `PagedList<T>` | 5 | Generic Gridify paged envelope (items + paging) |
| `InvestorListItem` | 11+ | Investor list card (incl. optional BE-enrich fields) |
| `InvestorDetail` | 12 | Investor profile header |
| `InvestorQuarter` | 3 | `{ year, quarter, label }` reported quarter |
| `InvestorPerformance` | 14 | Scalar returns incl. `perfVsSpy*` |
| `HoldingsSnapshot` / `FilerHolding` / `FilerSector` | — | Quarterly holdings + sector allocation |
| `InvestorHoldingDetail` / `FilerHoldingTransaction` | — | Single holding + per-quarter activity |
| `InvestorTransaction` | 17 | One changed holding in one quarter, flattened across the whole portfolio (Activity feed) |
| `StockInvestors` / `StockInvestorPosition` | — | Institutional holders of a stock (tracked mode) |
| `StockAllInvestors` / `StockAllInvestorPosition` / `StockPositionsSummary` | — | Reverse-13F all-holders view + FMP all-institutions aggregate |
| `PerformanceSeries` / `PerformanceSeriesPoint` | — | Quarterly cumulative vs-S&P500 return series (per investor + aggregate) |
| `InvestorFilingHighlight` | 12 | Dashboard "new 13F filings" strip item (per-user `isRead`) |
| `FinancialTableRow` | dynamic | Table row with `_chartData` for inline charts (in `types/index.ts`) |
| `FinancialTableColumn` | 2 | `accessorKey` + `header` (in `types/index.ts`) |
| `FinancialPeriod` | — | `'FY' \| 'quarter' \| 'Q1' \| 'Q2' \| 'Q3' \| 'Q4'` (in `types/index.ts`) |

---

## Styling & Design System

### Brand Colors (defined in `assets/css/main.css`)

| Token | Hex | Usage |
|-------|-----|-------|
| **Primary** | `#1B4AAE` | Brand blue, buttons, links |
| **Success** | `#10B981` | Positive changes, green indicators |
| **Warning** | `#F59E0B` | Caution states |
| **Error** | `#EF4444` | Negative changes, error states |
| **Neutral** | zinc scale | Backgrounds, borders, muted text |

### Chart Colors (defined in `useChartTheme`)

| Key | Hex | Used For |
|-----|-----|----------|
| primary | `#93B5E1` | Revenue, Total Assets, Operating CF |
| secondary | `#7ECBA1` | Net Income, Gross Margin |
| tertiary | `#C4A8E0` | Operating Margin, Financing CF |
| negative | `#F2A8A8` | Total Liabilities, Investing CF |
| neutral | `#F2CB7F` | Net Margin |

### Custom CSS Utilities

| Utility | Purpose |
|---------|---------|
| `bg-base` | `var(--ui-bg)` — theme-aware background |
| `from-base` | Gradient from `var(--ui-bg)` |
| `animate-fade-in` | 0.4s ease-out fadeIn (opacity + translateY) |
| `animate-pulse-slow` | 3s pulseSlow (scale 1→1.1, opacity 0.4→0.7) |
| `scrollbar-hide` | Hides scrollbars cross-browser |

### Fonts

Primary: **Inter**, fallback: Public Sans, ui-sans-serif, system-ui

### UI Components Used (@nuxt/ui)

Dashboard: `UApp`, `UDashboardGroup`, `UDashboardPanel`, `UDashboardNavbar`, `UDashboardSearch`, `UDashboardSearchButton`
General: `UButton`, `UIcon`, `UColorModeButton`, `UAvatar`, `UTabs`, `UPopover`, `USkeleton`
Charts: `BarChart`, `AreaChart` (from nuxt-charts / vue-chrts)

---

## Internationalization

- **Locales**: Czech (`cs`, primary) and English (`en`) — keep both in sync
- **Strategy**: `no_prefix` — no language prefix in URLs
- **Files**: `i18n/locales/cs.json` and `i18n/locales/en.json`
- **Usage**: `useI18n()` → `t('key')` in templates and composables
- **Meta templates**: `{name}`, `{ticker}`, `{price}`, `{marketCap}`, `{sector}`, `{exchange}`
- **All user-facing text must go through i18n** — never hardcode Czech strings in templates.

---

## SSR & Performance

- **SSR enabled** globally (`ssr: true`) — but effectively only for the public marketing/auth chrome. **Every API endpoint is JWT-only (by decision — nothing is public)**, so no page SSRs real data.
- **Prerendered**: `/` (redirect page)
- **Client-only routes** (`ssr: false` routeRules): `/stocks/**`, `/dashboard(/**)`, `/portfolio`, `/investors(/**)` — all authed data pages. SSR could only render a logged-in user's content (via the cookie-forwarding `$api` interceptor) and an error shell for anyone else, so they render client-side.
- **All data fetching is client-side**: every `useLazyAPI` call passes `server: false`; imperative `$api` composables guard with `import.meta.server`/`import.meta.client` returns or empty-input no-ops. The only SSR fetch left is `auth.ts initAuth` (`/auth/me`, cookie-forwarded) from the route middleware.
- **State ladders treat `idle` like `pending`** (skeleton/spinner) so a client-only page's first frame never flashes an error/empty state.
- **Image optimization**: WebP format, quality 85, responsive via `@nuxt/image`
- **Nitro**: `compressPublicAssets: true`, `minify: true`
- **Chart transitions**: 300-600ms duration
- **Search debounce**: 300ms via `refDebounced`

---

## Naming Conventions

| Element | Convention | Example |
|---------|-----------|---------|
| **Pages** | kebab-case | `coming-soon.vue`, `[symbol].vue` |
| **Components** | PascalCase | `StockHeading.vue`, `FinancialTable.vue` |
| **Composables** | camelCase with `use` prefix | `useFinancialFetch.ts`, `useChartTheme.ts` |
| **Types** | PascalCase interfaces | `StockDetail`, `IncomeStatement` |
| **CSS utilities** | kebab-case | `animate-fade-in`, `scrollbar-hide` |
| **i18n keys** | dot-notation nested | `stockDetail.tabs.financials` |
| **Props** | camelCase via `defineProps<>` | `modelValue`, `viewMode` |
| **Emits** | camelCase via `defineEmits<>` | `update:modelValue`, `toggleView` |

---

## Error Handling Pattern

Every data-dependent view follows this template order:

```
1. TabSkeleton       — v-if="status === 'pending'"
2. ErrorState        — v-else-if="error" :retry="refresh"
3. Content           — v-else-if="data?.length"
4. EmptyState        — v-else
```

- `ErrorState` always receives a `retry` callback (the `refresh` from useFetch).
- `EmptyState` uses i18n defaults — no hardcoded text.
- Formatters return `'--'` for null/undefined — never show `NaN` or `undefined`.

---

## Known Gotchas

- **`coming-soon.vue` is 376 lines** — heaviest page with 140+ lines of scoped CSS animations (orbs, particles, orbits). Treat as standalone landing art — don't refactor animation code unless specifically asked.
- **No Pinia stores exist** — only the persistence plugin is registered. State lives in composables and component refs.
- **`usePopularStocks` is hardcoded** — returns static array of 6 tickers (AAPL, MSFT, GOOGL, AMZN, NVDA, TSLA). Not fetched from API.
- **`UserMenu.vue` is real auth** — shows the authed user (name/avatar/plan from `authStore`); the menu is just **Settings** (→`/settings`) + **Log out**. All other account actions live on `/settings`.
- **App is English-only** — i18n `defaultLocale: 'en'` + `detectBrowserLanguage: false` (ignores browser/`i18n_redirected` cookie); `useFormatters`/`useTimeAgo` hardcode `'en-US'` and `calendar.vue` uses `'en'`, so numbers (`$111.2B`, dot decimal — never `mld.`/`mil.`) and dates (`Apr 30, 2026`, worded) are always English regardless of any preference. `<UApp :locale="en">`; `htmlAttrs.lang: 'en'`.
- **Report language ≠ UI language** — the Settings toggle calls `auth.setLanguage('en'|'cs')` → `PUT /auth/language`, a **server-side** preference the BE uses to localize AI reports/summaries (FE sends no language param when generating). It does **not** call `setLocale` — the UI stays English. Read via `auth.language` (from `CurrentUser.language`, BE default `'cs'`).
- **Discord users can't change password** — `auth.isDiscordUser` (`= !!user.discordId`); `/settings` hides the change-password button and shows a note (the BE rejects passwordless accounts regardless). `login`/`register` call `refreshUser()` so `user` is always the full `CurrentUser` (incl. `language`).
- **Glossary is bilingual in-data** — `app/data/glossary.ts` carries `definition` (cs) + `definitionEn` (and `formula`/`formulaEn`, `example`/`exampleEn`); `glossary.vue` picks by locale (cs → Czech, anything else → English) and `useGlossarySearch` searches both languages. 51 terms incl. the `investing` category (13F, AUM, institutional investor, turnover, holding period, portfolio weight, insider trading, benchmark). Czech still remains in `components/landing/*` + SEO `<head>` meta (marketing content, left as-is).
- **Page-header convention** — content pages use wrapper `p-4 sm:p-6`, header block `mb-4 sm:mb-6` with `h1.text-2xl sm:text-3xl font-bold text-highlighted tracking-tight` + subtitle `p.text-sm text-muted mt-1` (see calendar/compare/investors/glossary). The narrow "focused" pages (usage, pricing) keep their `mx-auto max-w-* px-4 py-8 sm:py-12` wrappers but share the same h1 typography.
- **`index.vue` redirects to `/coming-soon`** — change to `/dashboard` when launching the main app.
- **`/home` is gone → `/dashboard`** — the old popular-stocks `home.vue` was removed; `routeRules` redirects `/home` → `/dashboard` and the post-login redirect (middleware + `AuthCard`) targets `/dashboard`. The dashboard is the personalized home.
- **`/dashboard/**` + `/portfolio` are `ssr: false`** — they are personalized and source/localStorage-driven, so they render client-side only (set in `nitro.routeRules`). This avoids hydration mismatch from the persisted source selection.
- **Quarter fetch limit is 20, FY is 10** — hardcoded in `useFinancialFetch`.
- **Chart CurveType import** — `import { CurveType } from 'vue-chrts'` (not from nuxt-charts).
- **FinancialTable sticky column** — first column is `sticky left-0 z-5 bg-base` for horizontal scroll on mobile. Any table changes must preserve this.
- **`FinancialPeriod` type and `DEFAULT_PERIOD`** — defined in `api-models.ts`, not in individual composables. Import from there.
- **Watchlist stock PUT needs a Stock GUID** — `GET /watchlist/{id}/stocks` rows carry no id; the `stockId` for `PUT /watchlist/{id}/stocks/{stockId}` is `StockSummary.id` taken from the quotes batch (`useStockQuotes`). Editable cells stay disabled until the quote loads.
- **Watchlist stock PUT is a full replace** — always send all four metadata fields; a null/omitted field is cleared on the BE. `EditableCell` merges the current row with the single edited field.
- **TTM percent metrics are raw ratios** — BE returns `0.253` for 25.3 %; multiply by 100 before `formatPercent` (encoded in `useTtmFormat`).
- **BE binds `string[]` query params from comma-separated values** — a global `CommaSeparatedArrayModelBinder` on the BE accepts `?tickers=AAPL,MSFT` and `?properties=a,b`.
- **Watchlist tiles view is commented out** — grid view + ViewToggle in `watchlist.vue` are temporarily disabled; the table is the only view. The code is kept commented for re-enabling.
- **Charts are ECharts, not vue-chrts** — the app uses `nuxt-echarts` via `DeferredChart.vue` (`<DeferredChart :option height />`, lazy via IntersectionObserver). Build the `ECOption` object directly. A chart **type must be registered** in `nuxt.config.ts` `echarts.charts` or it fails typecheck and won't render (e.g. `PieChart` was added for the sector donut). CLAUDE.md previously mislabeled this as nuxt-charts.
- **Investors money is whole USD** — `valueUsd`, `assetsUnderManagement`, `shares` are whole units; format with `formatCompact(v, 'USD')`. `weightPct` and sector `weight` are already 0–100 percentages — use `formatPercent` directly, **no ×100** (unlike the TTM ratio rule).
- **Stock pages are not public** — the whole `StocksController` is `[Authorize]`-gated, and it was **decided the API stays private**; `/stocks/**` is therefore `ssr: false` like every other authed page.
- **The legacy `notable-investors` module was fully deleted** (FE pages/components/composables/types + BE) — the `/investors` module is the only 13F feature. Don't resurrect `NotableInvestor*` types or `/notable-investors` endpoints.
- **`useStockQuotes` / `useStockTtm` are source-agnostic** — keyed purely by a `Ref<string[]>` of tickers (local `ref`, not shared `useState`), so the watchlist and portfolio tables each get their own instance safely. (Renamed from `useWatchlist*`.) **The portfolio no longer uses `useStockTtm`** — it shows Price + Change 1D only; the watchlist still does.
- **Portfolio is intentionally minimal & English** — Price + Change 1D columns only (no TTM, no column toggle, no editable cells) + an info notice that CSV import is planned and holdings currently power the dashboard. All copy is English via `portfolio.*` i18n keys whose values are **identical in `cs.json` and `en.json`**, so the page reads English regardless of the active locale while the watchlist stays Czech. Don't reach for shared `watchlist.*` keys here.
- **Dashboard source 404 ≠ empty** — a deleted/unowned `watchlistId` returns 404 for the whole section endpoint; `useDashboardList` catches it and calls `useDashboardSource().resetToPortfolio()` (+ refetch). A valid-but-empty source returns 200 with `items: []` → empty state. Never conflate the two.
- **Earnings `id` is not stable across imports** — always pass a freshly-fetched `id` from the current list to `/ai/earnings/{id}/summary`; never persist it. (Insider ids are stable but treated the same.)
- **Insider AI summary is shared per (stockId, transactionDate)** — one summary covers all of a stock's same-day trades; unlocking one flips `aiSummaryUnlocked` on every same-day row (`dashboard/insider.vue` `markUnlocked`). Overview highlight strips deep-link to `/dashboard/{earnings,insider}?expandId={id}` (the list auto-expands that card if it's on the loaded page).
- **AI summaries: 402 ≠ 429** — AI POST returns `402 {balance,required}` (handled inline in the per-card `AiAnalysis.vue` → shows balance + `/pricing` CTA + refreshes `useTokenBalance`). The global interceptor only handles 401 (logout) and 429 (`TokenLimitModal`). Generate is premium-gated client-side (`requirePremium()`); free users never POST.
- **Dashboard read/unread** — every dashboard item DTO (paged + highlights, earnings + insider) carries `isRead` (default `false`). `useDashboardRead` calls `POST /dashboard/{earnings,insider}/read` (mark read) / `DELETE` (mark unread), body `{ ids }` (max 500) → `{ count }`; state is **per-row** (BE keys `UserId+ItemType+ItemId`). The `<DashboardReadToggle>` dot (solid primary = unread, hollow = read) appears on **both** the paged `EarningsList`/`InsiderList` cards **and** the overview `Highlights{Earnings,Insider}` cards; each owner (the page for paged lists; the Highlights component for the overview — both own a mutable `items` ref) does the optimistic flip + call in `toggleRead` (mirrors `markUnlocked`). On the highlight cards the toggle is a **sibling** of the card `<NuxtLink>` inside a `relative` wrapper (never a `<button>` nested in the `<a>`). **Opening an item marks it read** via `markReadOnOpen(item)` (idempotent): the highlight card `@click` and the earnings card's "Show full report" (`openDetail`) both call it. The `?expandId` deep-link scroll-to-centre + ring-highlight lives in `useDashboardExpand` (shared by both paged lists); it re-centres a couple of times so the target settles in the middle as lazy content (AI accordion, metric grid, chart) loads and grows the page.
- **AI analysis is inline per-card, no slideover/teaser** — `AiAnalysis.vue` (per-instance state) renders a bottom button (the generate CTA is "Explain what happened · N tokens" via `dashboard.ai.generate`; an "AI analysis" accordion once unlocked); clicking it generates (or GETs) **directly** into loading → content. No blurred teaser (removed; `aiSummarySample.ts` deleted). The old singleton `useAiSummary` + `AiSummaryButton`/`AiSummarySlideover` are gone; `useAiSummaryApi` (thin) stays.
- **Earnings/insider cards are not body-expandable** — the key content is always visible: earnings show the EPS/Revenue **beat row** (actual vs estimate + surprise %, via `EarningsMetric.vue`) on top — in darker `bg-default` tiles under a "Results vs. estimates" title — then the 10-metric grid (matched rows) in lighter `bg-accented` tiles under a "Reported fundamentals" title; insider shows the price chart. The grid + chart load **lazily per card** via `useElementVisibility` (`EarningsReportMetrics.vue` / `InsiderTradeChart.vue`) — avoids firing key-metrics/ratios + historical-price for every row on page load. Overview deep-link (`?expandId`) scrolls to + briefly ring-highlights the card (no auto-generate).
- **Insider price charts share a per-ticker cache** — `useInsiderPriceCache` (shared `useState`) fetches **one** historical-price call per ticker (a window union widened to cover every requested trade), reused across same-ticker cards and re-scrolls; never per-card. `from`/`to` are derived from the trade date (never visibility-gated), so the fetch can't fire with empty params (the old 400). Each chart slices its own ±90/30d window from the cached series; its loading state is derived from whether **its** window has points (not the shared status) so a range-widening refetch doesn't flash an already-rendered chart back to a skeleton.
- **Metric naming = stock detail (English, hardcoded)** — the stock-detail tabs are the source of truth for any metric label. The 10 earnings key metrics carry hardcoded English `label`s in `config/reportMetrics.ts` mirroring `useIncomeData`/`useCashFlowData`/`useMarginsData` + `keyMetricsConfig.ts` (`Revenue`, `Net Income`, `EPS (Diluted)`, `Gross Margin`, `Operating Margin`, `Free Cash Flow`, `Operating Cash Flow`, `ROE`, `Net Debt/EBITDA`, `P/E`) — **not** i18n. YoY shows a bare colored `+X%` (no "r/r"/"YoY" prefix), matching `FinancialTable`. The full report's generic fields stay humanized English.
- **Full report = collapsible accordions** — `ReportSection.vue` is a default-collapsed accordion (button + `v-show` + chevron, like `AiAnalysis.vue`). The earnings detail (`dashboard/earnings/[id].vue`) titles its **4** sections via `stockDetail.tabs.*` (income→`financials`, balance→`balanceSheet`, cashFlow→`cashFlow`, keyMetrics→`keyMetrics`). **Ratios are merged into the Key Metrics section** (`{ ...keyMetrics, ...ratios }`) — mirroring the stock detail, whose Key Metrics tab combines both; there is **no** separate "Margins" accordion. The detail's **top 10-metric grid is titled "Reported fundamentals"** (`dashboard.earnings.metricsTitle`, same as the earnings card) — NOT "Key metrics", to avoid clashing with the "Key Metrics" accordion below. Likewise the stock-detail **TTM sidebar is "TTM snapshot"** (`stockDetail.ttm.title`), distinct from the "Key Metrics" tab.
- **Earnings report batch (`POST /financials/{type}`)** — `data: null` per cell when no report (always guard); `?properties=` nulls non-requested numeric fields (metadata always populated); margins/ratios YoY is **relative %**, not pp; P/E YoY is low-signal (shown value-only). Endpoints currently need **no JWT** (Authorize commented out) but `$api` sends the cookie anyway. `data` reuses the existing `IncomeStatement`/`BalanceSheet`/… types; the full report renders generically off present keys.
- **`fiscalYear`/`period` null on an earnings row** → no matched report yet → render "report not available", don't call the batch. Highlights items don't carry these keys, so the detail link/expansion comes from the paged list only.
- **Dashboard components auto-import with the `Dashboard` prefix** — `components/dashboard/ReportMetricsGrid.vue` → `<DashboardReportMetricsGrid>`. An unprefixed tag silently fails to render at runtime (typecheck/build don't flag it).
- **Insider `price`/`transactionValue` of `0` is correct data** — RSU/option/award/gift lines carry no cash price. Render the category badge + share count, **never "$0"** (`InsiderList` shows value only when `price > 0`). Earnings surprise `null` → "—", never "0%".
- **No Prettier config → `format`/`format:check` conflict with ESLint stylistic** — the repo enforces style via ESLint (`semi: false`, single quotes) and has no `.prettierrc`, so `prettier` defaults disagree and flag nearly every file (incl. untouched ones). **Don't run `npm run format`** on `.ts`/`.vue` (it would add semicolons); rely on `npm run lint:fix`. Prettier is fine for `.json` only.
- **ECharts chart/component registration** — only chart types listed in `nuxt.config.ts ▸ echarts.charts` render AND get included in the global `ECOption` type (`PieChart` added for the allocation donut). Adding a new chart type (e.g. candlestick) requires updating that array. **Use the global `ECOption` type unqualified — do NOT `import { ECOption } from 'echarts'`** (that import is broken; it's a global from nuxt-echarts).
- **Investors module BE contracts are fully shipped** (see `marketpal-api/docs/frontend/investors-module.md` + `investors-module-be-additions.md`) — list enrichment (`topPositions` incl. nullable `ticker`, `portfolioValueUsd`, QoQ/YoY, scatter fields), transactions feed, `reportedPrice`/`yearLow`/`yearHigh` on holdings, `ownershipPct`, `/investors/history`, per-investor + aggregate `/performance/series`, `/investors/all` (reverse 13F), and the dashboard filings strip. **Data is lazy/backfilled**: fields stay null and series empty until the admin resyncs run (filer resync per cik, quote import, check-filings; see the additions doc's Data-readiness checklist) — every FE surface degrades gracefully meanwhile (fallback scalar bars, demo-badged charts, `≈` price estimates, hidden pills). The **first `/investors/all` request per (stock, quarter) is a slow lazy FMP import** — the tab shows a patient loading hint. The ownership-trend chart still auto-falls back to a "Demo data"-badged synthetic series while `/investors/history` returns empty.

---

## Investors Module

Canonical 13F super-investor feature (`/investors` API). Mirrors alocano.cz cards + stablebread track-record concept.

> **BE work guide:** everything the backend still owes this module (new endpoints, DTO enrichments, priorities, exact contracts + why) is specified in `marketpal-api/docs/frontend/investors-module.md`. FE consumes every listed field as optional and lights up automatically when BE ships it.
>
> **BE additions guide (FE work pending):** the reverse direction — contracts the BE has since shipped that the FE hasn't built yet (dashboard "X just filed" strip, all-institutional-holders view per stock, cumulative vs-S&P performance series, `reportedPrice`/52-week swaps) — is specified in `marketpal-api/docs/frontend/investors-module-be-additions.md`, executable top-to-bottom.

- **Pages**: `app/pages/investors/index.vue` (a collapsible `TrackRecordChart` scatter [excess-return vs track-record, StableBread-style, lazy-mounted]; cards ↔ table, search, sort, pagination) and `app/pages/investors/[slug].vue` — heading (stock-detail-style: big AUM main value + colored 1Y line, then a flex-wrap row of icon **pills** — style / positions / options / turnover / avg-hold / quarter / related managers); an always-visible two-column **overview band** (`Overview.vue` = allocation donut | performance-vs-S&P, `md:grid-cols-2`); then **full-width** `Holdings | Activity` tabs. A slim `UBreadcrumb` (`Investoři › {name}`) sits above the heading and doubles as the way back to the list (no standalone back-link). The **`QuarterPicker` lives in the Holdings tab's control bar** (with the sort select, `sticky top-0` so it stays reachable while scrolling), not at the page top. `HoldingsList` is a **rich, full-width `UTable`** (columns, importance-ordered: identity · %-of-portfolio · recent-activity · value (`currentValueUsd ?? snapshotValueUsd`) · vs-buy · shares · avg-buy · **reported price** (FE-derived `snapshotValueUsd/shares`, ≈) · current price · **vs. reported** (colored `(current−rep)/rep`); responsive hiding via each column's `meta.class` `hidden md:table-cell`; `column-pinning: { left: ['stock'] }`); **no search/filter chips on holdings** — deliberately not cloning alocano's filter bar; a row click **expands an inline accordion** via `v-model:expanded` + the `#expanded` slot (single-open, keyed by row id, reset on snapshot reload) rendering `HoldingExpanded` (price chart + trades side-by-side: chart & key stats left, scrollable latest-trades list right) — no side panel/slideover. Activity-feed rows **navigate to the stock page** (`/stocks/{ticker}`).
- **Composables**: `useInvestors` (list + `INVESTOR_SORTS` + `toggleOrderBy`), `useInvestorProfile` (detail+quarters+performance, owns selected-quarter cursor), `useInvestorHoldings(slug, year, quarter, { filter?, defaultOrderBy? })` (snapshot + sectors + `HOLDINGS_SORTS`), `useInvestorTransactions(slug)` (paged cross-stock transaction feed + `TRANSACTION_SORTS` + `TRANSACTIONS_PAGE_SIZE`, powers the **Activity** tab), `useInvestorHolding` (single-holding detail + transactions, used by the panel), `useStockInvestors` (stock tab, tracked mode), `useStockAllInvestors(ticker, enabled)` (reverse-13F all-holders, fetches only while the "all" mode is active), `useInvestorPerformanceSeries(slug | null)` (cumulative vs-S&P series; `null` = aggregate), `useDashboardFilings` (13F filings strip).
- **Components**: `app/components/investor/*` (`Card` [centered avatar + AUM/positions + top-position ticker chips + QoQ/1Y footer, alocano-style], `TableView`, `SortHeader`, `Heading`, `Avatar` [Wikipedia portrait via `photoUrl` (list + detail), initials fallback; the detail heading shows a tiny "Foto: Wikipedia" attribution link parsed from `photoAttribution`], `StyleBadge`, `ChangePill`, `ActivityLabel` [StableBread-style "Recent Activity" — Add/Reduce share-count % computed FE-side from `shares`/`sharesDelta`; renders nothing for an unchanged hold], `QuarterPicker`, `AllocationDonut`, `PerformanceChart`, `Overview` [allocation + performance, the always-visible two-column overview band], content-aligned skeletons (`GridSkeleton` [cards], `ListSkeleton` [table rows], `DetailSkeleton` [heading + overview + list]), `HoldingsList` [rich full-width `UTable`; row click → `#expanded` accordion] + `TransactionList` [quarter-grouped feed, `@select` → stock page], `HoldingExpanded` [accordion body: chart + stats + latest trades, lazy] → `HoldingPriceChart`) + `app/components/stock/InvestorsTab.vue`.
- **Holding price markers**: `HoldingPriceChart` plots the price line (`/stocks/{ticker}/historical-price`) with green ▲ buy / red ▼ sell scatter markers snapped to quarter-end dates from the holding's `transactions[]`. `HoldingExpanded` fetches only when a holding is selected (lazy). The accordion header shows **no stock identity** (the table row directly above already carries logo + ticker + name — repeating it looked duplicated): just the current price (left) and an "Open stock detail →" text link (right). The latest-trades list is capped (`max-h-64 lg:max-h-80`, scrollable) and each trade row carries **estimated trade economics** (FE-derived, no BE field): `priceThen ≈ valueUsd/shares` (quarter-end), `tradeValue ≈ |Δshares|×priceThen`, and a colored `pnl = (currentPrice − priceThen) × Δshares` — the trade's gain/loss **vs. doing nothing** (true realized P&L is impossible without the sold shares' cost basis, which 13F data lacks). Rows without a computable price (sold-out/zero-share quarters) hide the line.
- **Activity tab** is a portfolio-wide **transaction feed** across **all quarters** (not the selected snapshot quarter), backed by `GET /investors/{slug}/transactions` (Gridify, newest first, `TRANSACTIONS_PAGE_SIZE=50`). `TransactionList` groups rows by quarter label; picking a row opens the holding panel. BE flattens every `FilerHolding` row where `sharesDelta != 0 || isNew || isSoldOut`; sortable via `year`/`quarter`/`valueUsd`/`changeInWeightPct` (added `year`/`quarter` to `FilerHoldingGridifyMapper`).
- **List sorting is server-side** (Gridify `orderBy`): `SortHeader` emits a field, pages call `toggleOrderBy()` then the composable setter.
- **Rendering**: `/investors` + `/investors/**` are **`ssr: false`** (nuxt.config routeRules, same convention as `/dashboard/**`) — the data is JWT-gated so SSR could only ever render the idle/error shell, which caused an error-flash + hydration mismatch on refresh. State ladders treat **`idle` like `pending`** (skeleton, never ErrorState/EmptyState) so the first client frame is always a skeleton.
- **Fetch conventions (all investor composables)**: every fetch starts with `if (import.meta.server) return` (JWT-only endpoints — never fetch during SSR) and a monotonic `requestId` guard that drops out-of-order responses (rapid quarter/sort/search switching). `useInvestorProfile` resets the quarter cursor on slug change (so holdings never fetch investor B with investor A's quarter) and preserves a still-valid user selection on `refresh()`. Loading skeletons render only on first load (`pending && empty`) — refetches keep current rows visible.
- View mode persisted via `uiSession.investorsViewMode`. Tables use `UTable` with `@select="(event, row) => …"` (two args).

---

## What Is Not Yet Built

- Sentiment feed (news now live in the News tab on stock detail)
- Investors advanced widgets that the BE doesn't supply yet: cross-investor aggregates (most owned / most bought / most sold), follower counts. (Per-investor + aggregate performance time-series, all-holders-per-stock, and 13F filing highlights ARE now supplied — FE work pending, see marketpal-api/docs/frontend/investors-module-be-additions.md.)
- Re-enabled watchlist tiles view (commented out in `watchlist.vue`)
- Sidebar navigation (prepared in layout, currently hidden)
- Real search suggestions/autocomplete from API
- Pagination on the watchlist list (dashboard earnings & insider sections and the investors list are paged via `UPagination`)
- Dashboard `tickers` filter UI (BE supports `?tickers=` intersection; source selector is the only narrowing for now)
- Watchlist report ON/OFF toggle + token billing (BE flag + cron auto-generate)
- Country pie chart / composition breakdown of watchlist (needs `country` in `StockSummary` from BE)
- Tests (unit, integration, e2e) — **zero test coverage**
- CI/CD pipeline
- PWA / service worker
- Dark mode chart color variants
- Historical price charts (candlestick/line)
- Mobile app (potential React Native or Capacitor)

---

## Development Commands

```bash
npm run dev            # Nuxt dev server (http://localhost:3000)
npm run build          # Production build
npm run preview        # Preview production build
npm run lint           # ESLint check
npm run lint:fix       # ESLint auto-fix
npm run format         # Prettier format
npm run format:check   # Prettier check
npm run typecheck      # vue-tsc type checking
```

---

## AI Skills & Agents — Proactive Usage Rules

This project has specialized skills (`.claude/skills/`) installed. **You MUST actively use them** — do not wait for the user to ask. The rules below define WHEN each skill activates automatically.

### Core Principle

Before starting ANY task, evaluate which skills apply. Chain them when appropriate. The goal is maximum quality with minimum manual oversight.

---

### Workflow Chains (use these sequences automatically)

**New Feature Development:**
1. `brainstorming` skill — explore requirements, intent, design alternatives BEFORE writing any code
2. `writing-plans` skill — create detailed implementation plan with exact file paths and code
3. `senior-frontend` skill — follow React/Vue frontend patterns, component architecture
4. `frontend-design` skill — ensure distinctive, production-grade UI (no generic AI aesthetics)
5. `ui-ux-pro-max` skill — run design system search for MarketPal context:
   ```bash
   python3 .claude/skills/ui-ux-pro-max/scripts/search.py "fintech dashboard stock" --design-system -p "MarketPal"
   python3 .claude/skills/ui-ux-pro-max/scripts/search.py "<keyword>" --stack vue
   ```
6. Implement the feature following existing patterns (composable → tab component → chart/table)
7. `clean-code` skill — verify SRP, DRY, KISS, YAGNI, max 20-line functions
8. `code-reviewer` skill — automated review: security scanning, best practice checking
9. `api-integration-specialist` skill — if touching API calls: error handling, retry, rate limiting

**Bug Fix / Debugging:**
1. `systematic-debugging` skill — Phase 1: root cause investigation (NO fixes without understanding)
2. Read error messages completely, reproduce, check recent changes
3. Phase 2: find working examples in codebase, compare differences
4. Phase 3: form single hypothesis, test minimally
5. Phase 4: create failing test, implement fix, verify
6. `code-reviewer` skill — review the fix for quality

**Code Review (when user asks for review or before PR):**
1. `code-reviewer` skill — comprehensive quality review (TypeScript, security, patterns)
2. `clean-code` skill — verify naming, function size, no unnecessary abstractions
3. `senior-frontend` skill — verify frontend best practices, performance patterns

**UI/UX Work (any visual change):**
1. `frontend-design` skill — distinctive design direction, avoid generic aesthetics
2. `ui-ux-pro-max` skill — search for styles, colors, typography, charts:
   ```bash
   python3 .claude/skills/ui-ux-pro-max/scripts/search.py "fintech dashboard" --domain chart
   python3 .claude/skills/ui-ux-pro-max/scripts/search.py "professional data" --domain style
   python3 .claude/skills/ui-ux-pro-max/scripts/search.py "layout responsive" --stack vue
   ```
3. Check pre-delivery checklist: no emojis as icons, cursor-pointer on clickables, 4.5:1 contrast, responsive at 375/768/1024/1440px

**Testing (when adding tests or user asks):**
1. `webapp-testing` skill — Playwright E2E testing patterns
2. Wait for `networkidle` before DOM inspection on dynamic pages
3. Use reconnaissance-then-action pattern for selectors

**Planning Complex Tasks:**
1. `brainstorming` skill — one question at a time, multiple choice preferred, YAGNI ruthlessly
2. `writing-plans` skill — break into 2-5 min tasks, TDD approach, exact file paths
3. Save plan to `docs/plans/YYYY-MM-DD-<topic>-design.md`

---

### Automatic Trigger Rules

These skills activate **without being asked** when their conditions are met:

| Condition | Auto-activate |
|-----------|---------------|
| Any new feature or significant change | `brainstorming` → `writing-plans` → implement → `code-reviewer` |
| Any code written or modified | `clean-code` self-check before completing |
| Any UI component created or modified | `frontend-design` + `ui-ux-pro-max` style/chart search |
| Any API integration change | `api-integration-specialist` (error handling, retry, types) |
| Any bug report or error investigation | `systematic-debugging` (Phase 1-4, no guessing) |
| Complex multi-step task | `writing-plans` skill before implementation |
| Before claiming task complete | `clean-code` mandatory self-check (goal met? files edited? code works? no errors?) |

---

### Skill Reference (quick lookup)

| Category | Skills |
|----------|--------|
| **Development** | `senior-frontend`, `clean-code`, `code-reviewer`, `api-integration-specialist`, `webapp-testing` |
| **Design** | `frontend-design`, `ui-ux-pro-max` (with Python scripts + CSV databases for Vue/Nuxt stacks) |
| **Planning** | `brainstorming`, `writing-plans` |
| **Debugging** | `systematic-debugging` (4-phase root cause methodology) |

---

### Documentation Maintenance (MANDATORY)

After every significant change, update relevant documentation:

1. **CLAUDE.md** — Keep this file current. When adding new components, composables, pages, types, or changing architecture, update the corresponding sections.
2. **API Endpoints table** — Add/update rows when new endpoints are consumed.
3. **Type Models table** — Update when new interfaces are added to `api-models.ts`.
4. **Project Structure tree** — Update when files are added or moved.
5. **Known Gotchas** — Add new gotchas discovered during development.
6. **What Is Not Yet Built** — Remove items as they get implemented, add new planned items.
7. **i18n** — All new user-facing strings must be added to `cs.json` first.
