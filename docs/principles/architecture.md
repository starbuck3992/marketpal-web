# Architecture Principles

How this Nuxt 4 / Vue 3 frontend is structured and the rules every page, composable, and component follows.
Applies to: coding agent + reviewer + humans.

Reference data (tables, project tree): [root CLAUDE.md](../../CLAUDE.md).
Module conventions: [composables/CLAUDE.md](../../app/composables/CLAUDE.md) · [dashboard/CLAUDE.md](../../app/components/dashboard/CLAUDE.md) · [investor/CLAUDE.md](../../app/components/investor/CLAUDE.md)
Recipes: [add-page](../recipes/add-page.md) · [add-data-composable](../recipes/add-data-composable.md) · [add-stock-tab](../recipes/add-stock-tab.md) · [connect-endpoint](../recipes/connect-endpoint.md)

---

## 1. Reuse & DRY (the first rule)

**When the same logic appears more than twice, make it reusable** — extract it into a composable (or a shared component / util) instead of copy-pasting. When two things are the same, factor out one source of truth rather than maintaining parallel copies. **Before writing anything cross-cutting, search `app/composables/` and shared `app/components/` for an existing implementation.**

Worked example: the per-row read/unread **optimistic toggle** (flip `isRead` → `POST`/`DELETE` → revert on failure) was duplicated across the two paged dashboard pages **and** the two overview highlight components. It was lifted into `useDashboardRead(kind)` as a shared `toggleRead(item)`, collapsing every call site to `const { toggleRead } = useDashboardRead('earnings' | 'insider')`. The marker UI is likewise one shared `ReadToggle.vue`, not a per-card reimplementation.

## 2. Data flow

```
Page (route param)
  → Composable (useIncomeData, useBalanceData, ...)
    → useFinancialFetch<T> (generic, cached, lazy)
      → useLazyFetch → api.marketpal.io/stocks/{ticker}/...
    → computed charts: { year, value1, value2 }[]
    → computed tables: FinancialTableRow[]
  → Tab Component (FinancialsTab, BalanceSheetTab, ...)
    → ChartCard + DeferredChart (ECharts)
    → FinancialTable (sticky + inline popover charts)
```

## 3. Composable pattern (MUST follow)

All data composables follow the same structure — see [add-data-composable](../recipes/add-data-composable.md) for the full worked example:

1. Fetch with the generic fetcher (`useFinancialFetch<T>` for financial endpoints, or the `$api` + requestId-guard pattern for the rest).
2. `computed` chart data derived from the sorted response.
3. `computed` table rows with `_chartData` for inline charts.
4. Return `{ data, error, status, refresh, chartData, tableData, ... }`.

## 4. Tab component pattern (MUST follow)

```vue
<script setup lang="ts">
const props = defineProps<{ symbol: string; period: FinancialPeriod }>()
const symbolRef = toRef(props, 'symbol')
const periodRef = toRef(props, 'period')

const { chartData, tableData, yearColumns, error, status, refresh } = useFeatureData(symbolRef, periodRef)
</script>

<template>
  <TabSkeleton v-if="status === 'pending'" />
  <ErrorState v-else-if="error" :retry="refresh" />
  <div v-else-if="data?.length" class="space-y-4"><!-- content --></div>
  <EmptyState v-else />
</template>
```

- **Props → composable refs**: always `toRef(props, 'key')` when passing props into a composable — never the raw prop (loses reactivity).

## 5. Data fetching rules

- **`useFinancialFetch`** is the generic fetcher for all financial endpoints. It fetches the last 5 fiscal years via `fiscalYearFrom` (hardcoded `currentYear − 5`) — there is no `limit` param.
- **`useLazyFetch` with `server: false`** — client-side only.
- **Never fetch on the server** for authed data — every imperative `$api` composable guards with `if (import.meta.server) return` (or an empty-input no-op). The only SSR fetch is `auth.ts initAuth` (`/auth/me`, cookie-forwarded) from the route middleware.
- **requestId guard**: composables that refetch on rapid input changes (sort/quarter/search switching) keep a monotonic `requestId` and drop out-of-order responses.
- **Search**: `refDebounced(searchTerm, 300)` from VueUse; fetch triggers on watch, not immediate.
- **Formatters always return `'--'`** for null/undefined — never render `NaN` or `undefined`.

## 6. State management

- **Pinia stores** only for cross-page state: `auth` (current user), `uiSession` (view modes / filters, `persist: true`), `watchlistReport` (in-memory cache, no persistence).
- **`useState`** for state shared across composable invocations without going full Pinia (`useWatchlists`, `useInsiderPriceCache`).
- **Local `ref()`/`computed()`** for everything else. Do not add a store for single-page state.
- **UI persistence**: `localStorage` via the persisted `uiSession` store or explicit keys (selected watchlist id).

## 7. SSR & rendering

- SSR is enabled globally but **every API endpoint is JWT-only (by decision)** — no page SSRs real data.
- **Authed data pages are `ssr: false`** via `nitro.routeRules`: `/stocks/**`, `/dashboard(/**)`, `/portfolio`, `/investors(/**)`. SSR could only render an error shell → error-flash + hydration mismatch. New authed pages MUST be added to the routeRules.
- **State ladders treat `idle` like `pending`** (skeleton) so a client-only page's first frame never flashes an error/empty state.
- Loading skeletons render only on first load (`pending && empty`) — refetches keep current rows visible.

## 8. Error handling ladder (MUST — every data-dependent view)

```
1. TabSkeleton   — v-if="status === 'pending'" (and 'idle' on ssr:false pages)
2. ErrorState    — v-else-if="error" :retry="refresh"
3. Content       — v-else-if="data?.length"
4. EmptyState    — v-else
```

- `ErrorState` always receives a `retry` callback (the `refresh` from useFetch).
- `EmptyState` uses i18n defaults — no hardcoded text.
- A 404 from a scoped resource (deleted watchlist) is **not** an empty state — see [api-integration.md](api-integration.md).

## 9. Naming conventions

| Element | Convention | Example |
|---------|-----------|---------|
| Pages | kebab-case | `settings.vue`, `[symbol].vue` |
| Components | PascalCase | `StockHeading.vue`, `FinancialTable.vue` |
| Composables | camelCase, `use` prefix | `useFinancialFetch.ts` |
| Types | PascalCase interfaces in `app/types/api-models.ts` | `StockDetail` |
| CSS utilities | kebab-case | `animate-fade-in` |
| i18n keys | dot-notation nested | `stockDetail.tabs.financials` |
| Props / emits | camelCase via `defineProps<>` / `defineEmits<>` | `modelValue`, `update:modelValue` |
| Variables | full words, no abbreviations (even in lambdas) | `investor`, not `inv` |

- **Component auto-import prefix**: components in a subfolder auto-import with the folder prefix — `components/dashboard/ReportMetricsGrid.vue` → `<DashboardReportMetricsGrid>`. An unprefixed tag **silently fails to render at runtime** (typecheck/build don't flag it).

## 10. Cross-cutting gotchas

- **`FinancialPeriod`** lives in `app/types/index.ts` — import from `~/types`, never redefine.
- **FinancialTable pinned column**: the first column is pinned via `UTable`'s `:column-pinning="{ left: ['metric'] }"` for horizontal scroll on mobile — any table change must preserve it.
- **`index.vue` is standalone landing art** — the animated landing/auth page (orbs, particles, 140+ lines of scoped CSS animations + `LandingAuthCard`); don't refactor the animation code unless asked.
- **Routing home**: `app/middleware/auth.global.ts` sends authed users to `/dashboard` and unauthed users to `/`. `/home` is gone; `routeRules` redirects it to `/dashboard`.
