# Recipe: Add a financial data composable

The canonical `use{Feature}Data` shape every financial composable follows (`useIncomeData`, `useBalanceData`, `useCashFlowData`, …). Example: `useFooData`.

> Read first if unfamiliar:
> - [docs/principles/architecture.md](../principles/architecture.md) §3–5
> - [app/composables/CLAUDE.md](../../app/composables/CLAUDE.md)

## Steps

### 1. Check reuse first

Does an existing composable already return this data (or a superset)? Grep `app/composables/` before writing. If two composables would share >half their body, extract the shared part instead.

### 2. The structure

`app/composables/useFooData.ts`:

```ts
export function useFooData(symbol: Ref<string>, period: Ref<FinancialPeriod>) {
  // 1. Fetch with the generic fetcher (lazy, client-only; last 5 fiscal years via fiscalYearFrom)
  const { data, error, status, refresh, sorted, xLabel, yearColumns } =
    useFinancialFetch<FooResponse>('/stocks/{endpoint}', symbol, period)

  // 2. Chart data derived from the sorted response
  const chartData = computed(() =>
    sorted.value.map(item => ({
      year: xLabel(item),
      value: item.someField
    }))
  )

  // 3. Table rows with _chartData for the inline popover charts
  const tableData = computed<FinancialTableRow[]>(() => [
    {
      metric: 'Some Field', // metric labels are hardcoded English — mirror the stock-detail tabs
      _chartData: sorted.value.map(item => ({ year: xLabel(item), value: item.someField })),
      ...Object.fromEntries(sorted.value.map(item => [xLabel(item), formatCompact(item.someField)]))
    }
  ])

  return { data, error, status, refresh, chartData, tableData, yearColumns }
}
```

Rules baked into this shape:
- `FinancialPeriod` comes from `app/types/index.ts` (import from `~/types`) — never redefine.
- Formatters return `'--'` for null/undefined.
- The consumer passes `toRef(props, 'symbol')` — the composable takes `Ref`s, never raw values.

### 3. Consume from a tab component

Follow the tab component pattern ([architecture §4](../principles/architecture.md)): skeleton → error → content → empty; `viewMode` chart/table toggle where applicable; chart theming from `useChartTheme`.

### 4. Verify

Dev server → tab renders for a ticker with data (chart + table), a ticker without data (empty state), and while loading (skeleton). Period toggle refetches correctly.

## Update documentation

- Root `CLAUDE.md` → **Project Structure** composables list (+ endpoint table if a new endpoint).
