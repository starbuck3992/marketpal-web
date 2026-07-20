# MarketPal Web — Architecture Guide

## What This Project Is

A SaaS stock market research platform frontend built with Nuxt 4 and Vue 3. It consumes the MarketPal REST API (`api.marketpal.io`) and presents financial data through interactive charts, tables, and stock detail pages. The backend (separate repo: `marketpal-api`) is a .NET 10 Clean Architecture API.

---

## Workflow (how work happens here)

The engineering constitution lives in **[docs/principles/](docs/principles/README.md)** — load the relevant doc before building or reviewing. The loop ([feature-workflow.md](docs/principles/feature-workflow.md)):

```
Asana card (pasted manually — no MCP)  →  /feature: clarify → [HUMAN] architecture gate
  →  branch feature/<slug> off freshly-pulled development  →  build per principles + recipes
    →  verify (lint/typecheck on touched files + preview)  →  /review (marketpal-fe-reviewer)
      →  handoff + proposed commit message  →  [HUMAN] commits & merges
```

Hard rules (full list in [principles/README.md](docs/principles/README.md)):
- **Never commit/push without an explicit instruction** — stop at a clean working tree + proposed message. No Claude signature / `Co-Authored-By`, ever.
- **Every task starts on a fresh branch** off freshly-pulled `development`; never work on `development` directly.
- **The repo is not typecheck/lint clean** — verify only that your files add no new errors. **Never `npm run format`** on `.ts`/`.vue` (no Prettier config; fights ESLint stylistic). Use `npm run lint:fix`.
- Every user-facing string in **both** locale files ([localization.md](docs/principles/localization.md)).
- For a vague idea, run `brainstorming` first → design doc in `docs/plans/`.

## Per-area guidance

| Working on… | Read |
|---|---|
| Pages, composables, data flow, state, SSR, error ladders, naming | [principles/architecture.md](docs/principles/architecture.md) |
| Anything visual — colors, charts (ECharts), headers, formatters | [principles/ui-design.md](docs/principles/ui-design.md) |
| User-facing strings, en/cs rules, report language | [principles/localization.md](docs/principles/localization.md) |
| Consuming BE endpoints, error codes, data shapes, premium gating | [principles/api-integration.md](docs/principles/api-integration.md) |
| Reviewing a diff | [principles/code-review.md](docs/principles/code-review.md) |
| The Asana card contract | [principles/asana-card-template.md](docs/principles/asana-card-template.md) |
| `app/composables/**` | [composables/CLAUDE.md](app/composables/CLAUDE.md) |
| Dashboard widgets/pages (read markers, AI cards, earnings detail) | [components/dashboard/CLAUDE.md](app/components/dashboard/CLAUDE.md) |
| Investors module (13F) | [components/investor/CLAUDE.md](app/components/investor/CLAUDE.md) |
| Watchlist (editing, weekly report) | [components/watchlist/CLAUDE.md](app/components/watchlist/CLAUDE.md) |

Recipes (step-by-step playbooks): [connect-endpoint](docs/recipes/connect-endpoint.md) · [add-page](docs/recipes/add-page.md) · [add-data-composable](docs/recipes/add-data-composable.md) · [add-stock-tab](docs/recipes/add-stock-tab.md)

---

## Tech Stack

| Aspect | Tool | Version |
|--------|------|---------|
| **Framework** | Nuxt | 4.1.3 |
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
│   ├── index.vue                 # Animated landing/auth page (orbs/particles scoped CSS + LandingAuthCard) — treat as standalone landing art
│   ├── dashboard.vue             # Parent: source selector + sub-nav + <NuxtPage> (the new /home)
│   ├── dashboard/                # index.vue (overview) + earnings/ (index + [id] detail page) + insider.vue
│   ├── portfolio.vue             # User holdings (tickers only) — read-only Price/Change 1D + CSV-import notice (English UI)
│   ├── usage.vue                 # Token balance + monthly consumption (linked from settings)
│   ├── settings.vue              # Settings hub — login methods (link email/Discord) + report-language toggle + change password + delete account; links to /usage, /pricing
│   ├── investors/                # index.vue (13F super-investor list) + [slug].vue (detail)
│   ├── alerts.vue                # Alerts — tabs: manage (list + create/edit/delete) + fired-alert history (?tab=history)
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
│   ├── settings/                 # Settings widgets — LoginMethods (add email / link Discord), AddEmailDialog, DeleteAccountDialog (typed-DELETE guard)
│   ├── AddStockDialog.vue        # Shared add-tickers dialog (search + popular) — watchlist + portfolio
│   ├── SentimentBadge.vue        # Shared Bullish/Bearish/Neutral pill — weekly report + AI summaries
│   ├── dashboard/                # Dashboard widgets → see app/components/dashboard/CLAUDE.md
│   │   ├── SourceSelector.vue    # Portfolio ⇄ watchlist source dropdown
│   │   ├── HighlightsEarnings.vue # Overview strip — most recent reported earnings
│   │   ├── HighlightsInsider.vue # Overview strip — open-market conviction trades
│   │   ├── HighlightsFilings.vue # Overview strip — new 13F filings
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
│   ├── watchlist/                # Watchlist views + weekly report → see app/components/watchlist/CLAUDE.md
│   │   ├── Card.vue              # Grid card (logo, change, price) — view temporarily disabled
│   │   ├── TableView.vue         # Stocks view: search + column multiselect; table (lg+) / cards (mobile)
│   │   ├── MobileCard.vue        # Mobile row card: quote + editable metadata + collapsible TTM metrics
│   │   ├── EditableCell.vue      # Per-cell editor (targets w/ ±% presets, note, reason) firing PUT on save
│   │   ├── Selector.vue          # Watchlist switcher dropdown
│   │   ├── NameDialog.vue        # Create / rename dialog
│   │   ├── DeleteDialog.vue      # Delete confirmation
│   │   └── report/               # Weekly report widgets (Section, Summary, StockCard, HistoryDropdown, QuietList, Placeholder, StubState, Skeleton)
│   ├── investor/                 # Investors module widgets → see app/components/investor/CLAUDE.md
│   ├── calendar/                 # Earnings calendar widgets
│   └── alerts/                   # Alerts UI — Card, CreateModal (type switch + stock search), EditModal (rule immutable), DeleteDialog, HistoryList + FireCard (fired-alert feed + lastError); unlinked delivery channels gated via useAlertChannelLinks
├── composables/                  # → see app/composables/CLAUDE.md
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
│   ├── useEarningsReport.ts      # Earnings detail orchestration (10 key metrics + full report)
│   ├── useInsiderPriceCache.ts   # Shared per-ticker historical-price cache for insider charts (union window, dedup)
│   ├── useDashboardRead.ts       # POST/DELETE /dashboard/{kind}/read — toggleRead + markReadOnOpen (earnings/insider/filings)
│   ├── useDashboardFilings.ts    # 13F filings highlights strip
│   ├── useDashboardExpand.ts     # ?expandId deep-link: scroll target card to centre + ring-highlight
│   ├── useAiSummaryApi.ts        # Raw /ai/{earnings,insider}/{id}/summary calls
│   ├── useTtmFormat.ts           # formatTtmValue — ×100 rule for ratio percentages
│   ├── useWatchlistReport.ts     # State + orchestration for weekly report
│   ├── useWatchlistReportApi.ts  # Raw report endpoint calls
│   ├── useTokenBalance.ts        # GET /tokens/balance + refresh
│   ├── useTokenLimit.ts          # Pinia-less state for TokenLimitModal (triggered by 429)
│   ├── usePremiumGate.ts         # `requirePremium()` short-circuits + opens PremiumRequiredModal
│   ├── useAlertsApi.ts           # Raw /alerts endpoint calls + extractAlertErrorMessage (plain-string 400/409 bodies)
│   ├── useAlerts.ts              # Alerts list orchestration — load + optimistic toggle + delete
│   ├── useAlertMetrics.ts        # Cached /alerts/metrics catalog + humanizeMetricName
│   ├── useAlertFires.ts          # Paged /alerts/fires history — requestId guard + silent refetch on window focus
│   ├── useAlertChannelLinks.ts   # Channel ↔ account link state from authStore (Email=email, Discord=discordId; no fetch)
│   └── useInvestor*.ts …         # Investors module composables → see app/components/investor/CLAUDE.md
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
│   └── alerts.ts                 # Alert operator symbols + delivery-channel icons/order (language-neutral)
├── types/
│   ├── api-models.ts             # All API response interfaces + constants
│   └── index.ts                  # FinancialPeriod, FinancialTableRow/Column
├── plugins/
│   ├── api-interceptor.ts        # $api plugin — auth cookie forwarding + 401/429 handling
│   └── pinia-persisted.client.ts # Pinia localStorage persistence
├── assets/css/
│   └── main.css                  # Tailwind + custom utilities + keyframes
├── app.vue                       # Root: <UApp>
└── app.config.ts                 # UI color scheme: primary, success, warning, error
i18n/
├── locales/cs.json               # Czech translations
└── locales/en.json               # English translations (parity — every key in both)
docs/
├── principles/                   # The engineering constitution (see Workflow above)
├── recipes/                      # Step-by-step playbooks
└── plans/                        # Brainstormed design docs (YYYY-MM-DD-<topic>-design.md)
.claude/
├── skills/                       # /feature, /review, brainstorming (versioned)
├── agents/                       # marketpal-fe-reviewer
└── launch.json                   # nuxt-dev server config (port 3333)
```

---

## API Integration

Rules and error-code semantics: [principles/api-integration.md](docs/principles/api-integration.md). Base URL `https://api.marketpal.io` via `runtimeConfig.public.apiBase` in `nuxt.config.ts`.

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
| POST | `/auth/link/email` | `AuthResult` / `400`·`409` (plain-string body) | add email+password login to the current account (no merging; refreshes cookie) |
| POST | `/auth/link/discord` | `AuthResult` / `409` (plain-string body) | link Discord via OAuth `code` (keeps username, adopts globalName/avatar, may flip `patreonMember`/`plan`) |
| DELETE | `/auth/me` | 204 / `409` (plain-string body) | delete (anonymize) account — 409 while a subscription is Active/Canceling/PastDue; cookie cleared server-side |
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
| GET | `/investors/{slug}/holdings/{ticker}` | `InvestorHoldingDetail` | holding-detail accordion + transactions |
| GET | `/investors/{slug}/transactions?page=&pageSize=&orderBy=` | `PagedList<InvestorTransaction>` | investor-detail Activity feed (all quarters) |
| GET | `/investors/{slug}/performance` | `InvestorPerformance` | performance scalars (fallback bars) |
| GET | `/investors/{slug}/performance/series` | `PerformanceSeries` | detail: cumulative vs-S&P line chart |
| GET | `/investors/performance/series` | `PerformanceSeries` | list: aggregate "our investors vs S&P" chart |
| GET | `/stocks/{ticker}/investors` | `StockInvestors` | stock-detail institutional holders tab (tracked mode) |
| GET | `/stocks/{ticker}/investors/all?page=&pageSize=` | `StockAllInvestors` | stock tab "all institutions" mode (⚠️ first request per stock/quarter is a slow lazy FMP import) |
| GET | `/stocks/{ticker}/investors/history` | `StockInvestorsHistory` | stock tab ownership-trend chart |
| GET | `/dashboard/filings/highlights?limit=` | `InvestorFilingHighlight[]` | dashboard "new 13F filings" strip (+ POST/DELETE `/dashboard/filings/read`) |
| GET | `/alerts` | `AlertDto[]` | alerts list (useAlerts) |
| GET | `/alerts/{id}` | `AlertDto` | alert detail (404 if not caller's) |
| GET | `/alerts/metrics` | `AlertMetricGroup[]` | metric-picker catalog (useAlertMetrics, cached) |
| POST | `/alerts/metric` | `{ id, createdDisabled }` / `400`·`409` (plain-string body) | create metric-threshold alert (at the enabled-limit → saved disabled) |
| POST | `/alerts/report` | `{ id, createdDisabled }` / `400`·`409` (plain-string body) | create report-event alert (at the enabled-limit → saved disabled) |
| PATCH | `/alerts/{id}` | `AlertDto` / `400`·`409` (plain-string body) | update name / isEnabled / deliveryChannels / generateAiSummary only (rule immutable; unlinked-channel 400 only when `deliveryChannels` is sent) |
| DELETE | `/alerts/{id}` | 204 | delete alert |
| GET | `/alerts/fires?page=&limit=` | `AlertFiresPage` | fired-alert history feed, newest first (useAlertFires; page 1-based, params clamped not rejected) |

> Alerts (`/alerts`): definitions + management, plus the fired-alert history
> (`/alerts/fires`) — evaluation and delivery run server-side; a fire's
> `status` is the **delivery** status (`Pending` → `Sent`/`Failed`, flips when
> the delivery job runs). Code fields (`type`, `operator`, `frequency`,
> `eventType`, channels, fire `status`) are stable English enums — mapped to
> labels on the FE. `400`/`409` bodies are a plain message string (surface
> verbatim, don't parse). Metric vs report fire fields are mutually exclusive;
> `firedForPeriod` is overloaded (period label / earnings date / null).
> **Enabled-alert tier limit**: `CurrentUser.alertLimit` (config-driven,
> 0 = no subscription — never hardcode per-tier values) caps how many alerts
> may be ON at once; usage is counted client-side. Create at the limit
> succeeds but returns `createdDisabled: true`; enabling past the limit →
> `409` (message string, no error code — indistinguishable from
> duplicate-name); downgrades auto-disable the excess server-side (newest
> kept) — reflect `isEnabled` from a fresh `GET /alerts`. **Report alerts**
> carry `generateAiSummary` (opt-out, default true — the delivered
> notification includes an AI summary; null/not-sent for metric alerts).
> **Delivery-channel link validation**: create/PATCH → `400` (plain string,
> all-or-nothing) when a selected channel isn't linked to the account; linked
> iff `email`/`discordId` non-null on `/auth/me` (FE pre-empts via
> `useAlertChannelLinks` — unlinked checkboxes disabled + Settings CTA; in
> Edit a checked-but-unlinked channel stays uncheckable-only). Fires carry
> `lastError` (verbatim English delivery diagnostic, never parsed) — non-null
> on `Sent` = partial delivery, so it is NOT Failed-only; FE shows it on
> Failed (cause) + Sent (soft note), hides it on Pending (transient). See
> `marketpal-api/docs/frontend/alerts-management.md` + `alerts-history.md`
> + `alerts-tier-limits.md` + `alerts-ai-summary-toggle.md`
> + `alerts-channel-validation.md`.

> Investors module is the canonical 13F super-investor API (route `/investors`);
> the legacy `notable-investors` module was deleted on FE and BE. All endpoints
> are JWT-only and serialize camelCase. List items still lack top-N positions /
> portfolio value / QoQ-YoY deltas (FE degrades gracefully — see
> [components/investor/CLAUDE.md](app/components/investor/CLAUDE.md)).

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
| `AuthResult` / `CurrentUser` | 8 / 10 | Auth payloads (`CurrentUser` from `/auth/me` adds `language` + `alertLimit`) |
| `Watchlist` | 3 | Watchlist row |
| `WatchlistStock` | 5 | Watchlist stock row (ticker + sell/buy target, note, reason) |
| `UpdateWatchlistStockRequest` | 4 | PUT body — full replace of stock metadata |
| `WatchlistReason` | const | `'Buy' \| 'Sell' \| 'Hold' \| 'Watch'` |
| `StockReportItem` | 7 | Per-stock entry in a weekly report (+ nullable localized `positioningNote` vs user targets) |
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
| `AlertDto` | 13 | Alert (discriminated by `type`; metric fields vs `eventType` mutually exclusive; `generateAiSummary` null on metric alerts) |
| `AlertMetricGroup` | 2 | `{ source, metrics }` catalog entry for the metric picker |
| `CreateMetricAlertRequest` / `CreateReportAlertRequest` | 7 / 5 | POST create bodies (report adds optional `generateAiSummary`, default true) |
| `UpdateAlertRequest` | 4 | PATCH body (name / isEnabled / deliveryChannels / generateAiSummary — rule immutable) |
| `AlertType` / `AlertOperator` / `AlertFrequency` / `AlertEventType` / `AlertDeliveryChannel` | const | Alert code-field enums (English literals) |
| `AlertFireDto` | 13 | One fired alert (branch on `type`; `firedForPeriod` overloaded; `status` = delivery status; `lastError` verbatim delivery diagnostic — non-null on Sent = partial) |
| `AlertFiresPage` | 2 | `{ totalCount, items }` history-feed page envelope |
| `AlertFireStatus` | const | `'Pending' \| 'Sent' \| 'Failed'` delivery status |
| `FinancialTableRow` | dynamic | Table row with `_chartData` for inline charts (in `types/index.ts`) |
| `FinancialTableColumn` | 2 | `accessorKey` + `header` (in `types/index.ts`) |
| `FinancialPeriod` | — | `'FY' \| 'quarter' \| 'Q1' \| 'Q2' \| 'Q3' \| 'Q4'` (in `types/index.ts`) |

---

## Known Gotchas (cross-cutting)

Module-specific gotchas live in the nested CLAUDE.md files (dashboard, investor, watchlist, composables) and the principle docs — this list is only what has no better home.

- **`usePopularStocks` is hardcoded** — returns a static array of 6 tickers (AAPL, MSFT, GOOGL, AMZN, NVDA, TSLA). Not fetched from the API.
- **`UserMenu.vue` is real auth** — shows the authed user (name/avatar/plan from `authStore`); the menu is just **Settings** (→`/settings`) + **Log out**. All other account actions live on `/settings`.
- **Change-password gates on `auth.hasEmailLogin`** (`= !!user.email` — an email login implies a password); accounts without an email login see a note pointing to "Add email login" instead (the BE rejects passwordless accounts regardless). Login methods are linked on `/settings` (`POST /auth/link/{email,discord}` — no account merging; a 409 means the identity belongs to another account, which must be deleted first). The Discord-link popup reuses the login OAuth flow with `state=link` — `auth/callback.vue` branches on it. `login`/`register`/link call `refreshUser()` so `user` is always the full `CurrentUser` (incl. `language`).
- **`index.vue` is the animated landing/auth page** (standalone landing art — don't refactor the animation code unless asked). Routing home is done by `app/middleware/auth.global.ts`: authed users → `/dashboard`, unauthed → `/`. `/home` is gone: `routeRules` redirects `/home` → `/dashboard` — the dashboard is the personalized home.
- **No Prettier config** — `npm run format` conflicts with ESLint stylistic (`semi: false`, single quotes) and would rewrite nearly every file. Never run it on `.ts`/`.vue`; use `npm run lint:fix`. Prettier is fine for `.json` only.
- **Build/perf config** (nuxt.config): images WebP quality 85 via `@nuxt/image`; Nitro `compressPublicAssets: true`, `minify: true`.

---

## What Is Not Yet Built

- Sentiment feed (news now live in the News tab on stock detail)
- Alert-history niceties — no polling for `Pending → Sent` transitions (only a silent refetch on window focus), no "view alert" link from a fire row back to its definition.
- Investors advanced widgets that the BE doesn't supply yet: cross-investor aggregates (most owned / most bought / most sold), follower counts
- Re-enabled watchlist tiles view (commented out in `watchlist.vue`)
- Sidebar navigation (prepared in layout, currently hidden)
- Real search suggestions/autocomplete from API
- Pagination on the watchlist list (dashboard earnings & insider sections and the investors list are paged via `UPagination`)
- Dashboard `tickers` filter UI (BE supports `?tickers=` intersection; source selector is the only narrowing for now)
- Watchlist report ON/OFF toggle + token billing (BE flag + cron auto-generate)
- Country pie chart / composition breakdown of watchlist (needs `country` in `StockSummary` from BE)
- Tests (unit, integration, e2e) — **zero test coverage**; no test runner installed (a `/tests` skill + testing principles arrive with the Vitest setup card)
- CI/CD pipeline
- PWA / service worker
- Dark mode chart color variants
- Historical price charts (candlestick/line)
- Mobile app (potential React Native or Capacitor)

---

## Development Commands

```bash
npm run dev            # Nuxt dev server (http://localhost:3000; Claude preview uses port 3333 via .claude/launch.json)
npm run build          # Production build
npm run preview        # Preview production build
npm run lint           # ESLint check
npm run lint:fix       # ESLint auto-fix
npm run format         # Prettier — DO NOT run on .ts/.vue (see Known Gotchas)
npm run typecheck      # vue-tsc type checking (baseline is NOT clean — check only your files)
```

---

## Documentation Maintenance (MANDATORY)

A change is not done until the docs it invalidates are updated in the same branch — the full rider lives in [principles/README.md](docs/principles/README.md). In short: this file's tables (Endpoints, Type Models, Project Structure, What Is Not Yet Built), the touched module's nested `CLAUDE.md`, and the relevant principle doc + recipe when a canonical flow changes. New user-facing strings land in **both** locale files.
