# Dashboard Components — Conventions

Rules for the dashboard widgets (`app/components/dashboard/`) and the pages that own them (`app/pages/dashboard/`). General rules: [docs/principles/architecture.md](../../../docs/principles/architecture.md) · [api-integration.md](../../../docs/principles/api-integration.md).

> **Auto-import prefix**: components here register as `<Dashboard...>` — `ReportMetricsGrid.vue` → `<DashboardReportMetricsGrid>`. An unprefixed tag silently fails to render at runtime (typecheck/build don't flag it).

## Read/unread markers

- Every dashboard item DTO (paged + highlights, earnings + insider + filings) carries `isRead` (default `false`). `useDashboardRead(kind)` calls `POST /dashboard/{kind}/read` (mark read) / `DELETE` (mark unread), body `{ ids }` (max 500) → `{ count }`; state is per-row (BE keys `UserId+ItemType+ItemId`).
- The `<DashboardReadToggle>` dot (solid primary = unread, hollow = read) appears on **both** the paged `EarningsList`/`InsiderList` cards **and** the overview `Highlights{Earnings,Insider}` cards. Each owner (the page for paged lists; the Highlights component for the overview — both own a mutable `items` ref) does the optimistic flip + call in `toggleRead` (flip → call → revert on failure).
- On highlight cards the toggle is a **sibling** of the card `<NuxtLink>` inside a `relative` wrapper — never a `<button>` nested in the `<a>`.
- **Opening an item marks it read** via `markReadOnOpen(item)` (idempotent): the highlight card `@click` and the earnings card's "Show full report" (`openDetail`) both call it.

## Deep-link expand

- Overview highlight strips deep-link to `/dashboard/{earnings,insider}?expandId={id}`. The `?expandId` scroll-to-centre + ring-highlight lives in `useDashboardExpand` (shared by both paged lists); it re-centres a couple of times so the target settles as lazy content (AI accordion, metric grid, chart) loads and grows the page. No auto-generate on deep-link.

## AI analysis (inline per-card)

- `AiAnalysis.vue` (per-instance state) renders a bottom button — generate CTA "Explain what happened · N tokens" (`dashboard.ai.generate`); an "AI analysis" accordion once unlocked. Clicking generates (or GETs) directly into loading → content. **No blurred teaser, no slideover** (the old singleton `useAiSummary` + `AiSummaryButton`/`AiSummarySlideover` and `aiSummarySample.ts` are gone; thin `useAiSummaryApi` stays).
- **402 ≠ 429**: AI POST returns `402 {balance, required}` → handled **inline** in `AiAnalysis.vue` (balance + `/pricing` CTA + refresh `useTokenBalance`). The global interceptor only handles 401 (logout) and 429 (`TokenLimitModal`). Generate is premium-gated client-side (`requirePremium()`) — free users never POST.
- **Earnings `id` is not stable across imports** — always pass a freshly-fetched id from the current list to `/ai/earnings/{id}/summary`; never persist it. (Insider ids are stable but treated the same.)
- **Insider AI summary is shared per (stockId, transactionDate)** — one summary covers all same-day trades of a stock; unlocking one flips `aiSummaryUnlocked` on every same-day row (`dashboard/insider.vue` `markUnlocked`).

## Cards (earnings + insider)

- **Not body-expandable** — key content is always visible. Earnings: EPS/Revenue **beat row** (actual vs estimate + surprise %, `EarningsMetric.vue`) in darker `bg-default` tiles under "Results vs. estimates", then the 10-metric grid (matched rows) in lighter `bg-accented` tiles under "Reported fundamentals". Insider: the price chart.
- **Lazy per card**: the metric grid + chart load via `useElementVisibility` (`EarningsReportMetrics.vue` / `InsiderTradeChart.vue`) — never fire key-metrics/ratios + historical-price for every row on page load. Insider charts slice from the shared `useInsiderPriceCache` (see [composables/CLAUDE.md](../../composables/CLAUDE.md)).
- **No fake zeroes**: insider `price`/`transactionValue` of `0` is correct data (RSU/option/award/gift) — render the category badge + share count, never "$0" (`InsiderList` shows value only when `price > 0`). Earnings surprise `null` → "—", never "0%".

## Earnings detail (`dashboard/earnings/[id].vue`)

- **Report batch** (`POST /financials/{type}`): `data: null` per cell when no report — always guard; `?properties=` nulls non-requested numeric fields (metadata stays populated); margins/ratios YoY is **relative %** (not pp); P/E YoY is low-signal (value-only). `data` reuses the existing `IncomeStatement`/`BalanceSheet`/… types; the full report renders generically off present keys.
- **`fiscalYear`/`period` null on an earnings row** → no matched report yet → render "report not available", don't call the batch. Highlights items don't carry these keys — the detail link comes from the paged list only.
- **Full report = collapsible accordions**: `ReportSection.vue` is default-collapsed (button + `v-show` + chevron, like `AiAnalysis.vue`). **4** sections titled via `stockDetail.tabs.*` (income→`financials`, balance→`balanceSheet`, cashFlow→`cashFlow`, keyMetrics→`keyMetrics`). **Ratios are merged into the Key Metrics section** (`{ ...keyMetrics, ...ratios }`) — mirroring the stock detail; no separate "Margins" accordion.
- **Titles disambiguate**: the top 10-metric grid is "Reported fundamentals" (`dashboard.earnings.metricsTitle`, same as the card) — NOT "Key metrics" (clashes with the accordion). The stock-detail TTM sidebar is "TTM snapshot" (`stockDetail.ttm.title`) for the same reason.
- **Metric naming = stock detail (English, hardcoded)** — the 10 earnings key metrics carry hardcoded English labels in `config/reportMetrics.ts` mirroring `useIncomeData`/`useCashFlowData`/`useMarginsData` + `keyMetricsConfig.ts` (`Revenue`, `Net Income`, `EPS (Diluted)`, `Gross Margin`, `Operating Margin`, `Free Cash Flow`, `Operating Cash Flow`, `ROE`, `Net Debt/EBITDA`, `P/E`) — not i18n. YoY shows a bare colored `+X%` (no "YoY" prefix), matching `FinancialTable`.

## Source selection

- `useDashboardSource` owns the portfolio ⇄ watchlist selection + persistence. **404 on the source ≠ empty** — see [composables/CLAUDE.md](../../composables/CLAUDE.md). `/dashboard/**` (+ `/portfolio`) are `ssr: false` — personalized + localStorage-driven.
