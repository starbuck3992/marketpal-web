# API Integration Principles

How this FE consumes the MarketPal API — interceptor contracts, error-code semantics, data-shape rules, and gating.
Applies to: coding agent + reviewer + humans.

Reference: the full endpoint + type tables live in the [root CLAUDE.md](../../CLAUDE.md). Base URL `https://api.marketpal.io` via `runtimeConfig.public.apiBase`.
Recipes: [connect-endpoint](../recipes/connect-endpoint.md)
Siblings: [architecture](architecture.md) · [feature-workflow](feature-workflow.md)

---

## 1. The BE integration doc is the contract

When the BE ships an FE-facing feature, it ships `marketpal-api/docs/frontend/<feature>.md` covering every property, every scenario, every gotcha. **Read the markdown, not the C#.** If the doc and reality disagree, that's a BE bug to raise, not something to paper over silently.

- All endpoints are **JWT-only (by decision — nothing is public)**; auth rides on the cookie the `$api` plugin forwards. Responses serialize camelCase.
- **BE binds `string[]` query params from comma-separated values** — `?tickers=AAPL,MSFT`, `?properties=a,b` (global `CommaSeparatedArrayModelBinder`).
- Gridify powers list endpoints (`orderBy`, `filter`, `page`, `pageSize`) returning `PagedList<T>`.

## 2. Error-code semantics (who owns which status)

| Status | Meaning | Owner |
|---|---|---|
| **401** | Session gone → logout | global `$api` interceptor |
| **429** | Out of tokens (paid plan) → `TokenLimitModal` | global `$api` interceptor + `useTokenLimit` |
| **402** | AI summary: insufficient tokens, body `{ balance, required }` | **inline per-card** (`AiAnalysis.vue`): show balance + `/pricing` CTA + refresh `useTokenBalance`. NOT the interceptor. |
| **404 on a scoped resource** | Deleted/unowned resource (e.g. dashboard `watchlistId`) | caller — e.g. `useDashboardList` catches it and calls `useDashboardSource().resetToPortfolio()` + refetch |
| **200 with `items: []`** | Valid-but-empty source → EmptyState | the view ladder |

- **404 ≠ empty. Never conflate them** — a 404 means the source is gone (recover/reset), an empty 200 means "no data" (empty state).
- **402 ≠ 429** — 402 is per-action AI token pricing (inline UX); 429 is the account-level monthly cap (global modal).

## 3. Premium gate (client-side pre-flight)

Premium-only actions are gated **client-side before any request**:

```ts
const premiumGate = usePremiumGate()
if (!premiumGate.requirePremium()) return   // opens PremiumRequiredModal for free users
await report.generate()
```

- `requirePremium()` → `true` when `authStore.user?.plan != null`; otherwise opens the modal and returns `false` (caller short-circuits). `isPremium()` is the read-only variant for disabling buttons.
- **Why**: the BE currently returns a generic 503 for free users on paid endpoints — indistinguishable from an outage in the interceptor. Client gating is what makes the upgrade prompt possible.
- Do **not** use this for token-exhausted paid users — that's `useTokenLimit` + the 429 path.

## 4. Data-shape rules (the ×100 traps)

| Source | Shape | Rule |
|---|---|---|
| TTM percent metrics | raw ratio (`0.253` = 25.3 %) | **×100 before `formatPercent`** — encoded in `useTtmFormat` |
| Investors `weightPct` / sector `weight` | already 0–100 | `formatPercent` directly, **no ×100** |
| Investors `valueUsd` / `assetsUnderManagement` / `shares` | whole USD / units | `formatCompact(value, 'USD')` |
| Margins/ratios YoY (report batch) | **relative %**, not percentage points | label accordingly; P/E YoY is low-signal (value-only) |

## 5. Stability & identity gotchas

- **Earnings `id` is not stable across imports** — always pass a freshly-fetched id from the current list to `/ai/earnings/{id}/summary`; never persist it. (Insider ids are stable but treated the same.)
- **Watchlist stock PUT needs a Stock GUID** — rows from `GET /watchlist/{id}/stocks` carry no id; use `StockSummary.id` from the quotes batch (`useStockQuotes`). Editable cells stay disabled until the quote loads.
- **Watchlist stock PUT is a full replace** — send all four metadata fields; a null/omitted field is cleared on the BE. Merge the current row with the single edited field.
- **Report batch cells can be `data: null`** (no report) — always guard; `?properties=` nulls non-requested numeric fields (metadata stays populated). `fiscalYear`/`period` null on an earnings row → no matched report → render "report not available", don't call the batch.
- **Slow lazy imports exist**: the first `/stocks/{ticker}/investors/all` request per (stock, quarter) triggers a slow FMP import — show a patient loading hint, don't treat it as an error.

## 6. Fetch discipline (summary — details in [architecture.md](architecture.md) §5)

- `server: false` everywhere; `if (import.meta.server) return` in imperative composables.
- requestId guard against out-of-order responses.
- Derive request params from data, never from visibility (a visibility-gated `from`/`to` once fired empty → 400).
- Shared per-key caches for repeated lookups (`useInsiderPriceCache`: one historical-price call per ticker, window union) — never per-card fetches of the same series.
- Cap and debounce anything user-typed (search 300 ms).

## 7. When the FE adds a new endpoint consumption

Follow [connect-endpoint](../recipes/connect-endpoint.md): types into `app/types/api-models.ts` → composable → view ladder → update the root CLAUDE.md endpoint + type tables (documentation rider).
