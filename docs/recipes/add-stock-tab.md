# Recipe: Add a stock-detail tab

Adding a new view to `app/pages/stocks/[symbol].vue` — the page groups views under 4 top-level tabs (Financials / Analysts / Ownership / News) with a chip sub-row, lazy-mounted via `activatedTabs`.

> Read first if unfamiliar:
> - [docs/principles/architecture.md](../principles/architecture.md) §3–4, §8
> - [docs/principles/ui-design.md](../principles/ui-design.md) §2 (ECharts registration)
> - [add-data-composable](add-data-composable.md)

## Steps

### 1. Data composable

Create/reuse a `use{Feature}Data` composable per [add-data-composable](add-data-composable.md).

### 2. Tab component

`app/components/stock/FooTab.vue` — follows the tab component pattern exactly:

```vue
<script setup lang="ts">
const props = defineProps<{ symbol: string; period: FinancialPeriod }>()
const symbolRef = toRef(props, 'symbol')
const periodRef = toRef(props, 'period')

const { chartData, tableData, yearColumns, data, error, status, refresh } = useFooData(symbolRef, periodRef)
const { colors, axisLabel, splitLine, tooltipMuted } = useChartTheme()

const viewMode = ref<'chart' | 'table'>('chart')
</script>

<template>
  <TabSkeleton v-if="status === 'pending' || status === 'idle'" />
  <ErrorState v-else-if="error" :retry="refresh" />
  <div v-else-if="data?.length" class="space-y-4"><!-- chart or table view --></div>
  <EmptyState v-else />
</template>
```

- Components under `app/components/stock/` auto-import as `<StockFooTab>` — **the folder prefix is mandatory in the template**; an unprefixed tag silently renders nothing.

### 3. Register the tab in the page

In `app/pages/stocks/[symbol].vue`: add the chip/tab entry (i18n key under `stockDetail.tabs.*`, both locales) and mount the component behind the existing `activatedTabs` lazy-mount guard — the tab's composable must not fetch until first activation.

### 4. Charts

Build the `ECOption` object directly (global type, no import) and render via `<DeferredChart :option height />`. A new chart type (e.g. candlestick) MUST be added to `nuxt.config.ts ▸ echarts.charts` first.

### 5. Verify

Dev server → open a stock, switch to the new tab (fetch fires on first activation only — check the network tab), all ladder states render, mobile layout holds (sticky first table column preserved).

## Update documentation

- Root `CLAUDE.md` → **Project Structure** (stock components) + endpoint/type tables if new API surface.
