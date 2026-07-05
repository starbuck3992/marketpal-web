# Watchlist Components — Conventions

Rules for `app/components/watchlist/*` and `watchlist.vue`. General rules: [docs/principles/architecture.md](../../../docs/principles/architecture.md) · [api-integration.md](../../../docs/principles/api-integration.md).

## Editing metadata (the PUT gotchas)

- **PUT needs a Stock GUID** — rows from `GET /watchlist/{id}/stocks` carry no id; the `stockId` for `PUT /watchlist/{id}/stocks/{stockId}` is `StockSummary.id` taken from the quotes batch (`useStockQuotes`). Editable cells stay **disabled until the quote loads**.
- **PUT is a full replace** — always send all four metadata fields (targets, note, reason); a null/omitted field is cleared on the BE. `EditableCell` merges the current row with the single edited field.

## Views

- **Tiles view is commented out** — grid view + `ViewToggle` in `watchlist.vue` are temporarily disabled; the table is the only view. The code is kept commented for re-enabling.
- `TableView`: search + column multiselect; table on `lg+`, `MobileCard`s on mobile (quote + editable metadata + collapsible TTM metrics).
- TTM columns come from `useStockTtm` (batched, source-agnostic — see [composables/CLAUDE.md](../../composables/CLAUDE.md)); percent metrics need the ×100 rule (`useTtmFormat`).

## Weekly report (`watchlist/report/`)

```
watchlist.vue
  └─ <WatchlistReportSection :watchlist-id :tickers />
        ├─ uses useWatchlistReport(watchlistId)        ← state + actions
        │     └─ uses useWatchlistReportApi()           ← raw fetch calls
        │     └─ reads/writes useWatchlistReportStore   ← Pinia cache (in-memory, no persistence)
        ├─ lazy fetch: `ensureLoaded()` runs only after first expand
        ├─ Generate now button:
        │     - premium-gated client-side (requirePremium() pre-flight)
        │     - disabled when the latest report already covers the most recent
        │       completed Mon–Sun (computed via Luxon, mirroring BE)
        │     - hidden when the watchlist has 0 tickers (avoids 400 BadRequest)
        │     - toast on success / failure via useToast()
        ├─ History dropdown — sorted desc by `periodStart`
        └─ Bulk ticker metadata via `/stocks?tickers=...` after every report load;
           skips tickers already in `store.metadataByTicker`
```

- **Stub state**: `stocks.length === 0 && quietStocks.length > 0` → render `StubState.vue` ("quiet week") instead of card grid + quiet list. Never render 0 cards.
- **`positioningNote` ("For you" block)**: `StockReportItem.positioningNote` is a nullable, BE-localized 1-2 sentence note on the week's price vs the user's own targets/reason. `StockCard.vue` renders it as the last section (highlighted `bg-accented/50` box, `i-lucide-target`, `watchlist.report.forYou` label) **only when non-null** — hide the block entirely otherwise (null = user set no metadata; old reports deserialize it as null). It is factual context, never advice — the BE guarantees no buy/sell wording. Report prose (`summary`, `headline`, `drivers`, `watchPoints`, `positioningNote`) arrives in the user's report language, baked in at generation time (a later language switch does NOT re-translate cached weeks); `outlook` stays the English code.
- The section follows the standard ladder (TabSkeleton → ErrorState → content → EmptyState); report section is default-collapsed each session.
- Outlook badges (Bullish/Bearish/Neutral) use `bg-success-100 / bg-error-100 / bg-elevated` tokens — never hardcode hex (shared `SentimentBadge`).
