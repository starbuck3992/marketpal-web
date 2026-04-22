import type { FinancialPeriod, FinancialTableRow } from '~/types'

interface HasPeriodAndYear {
  period: string
  fiscalYear: number
}

export interface MetricDef<T> {
  label: string
  value: (item: T) => number
  growth?: (item: T) => number | null | undefined
  // True for metrics where "more" is undesirable (debt, share dilution, costs).
  // Flips success/error colouring on the YoY cell.
  inverted?: boolean
  format?: (value: number, currency: string) => string
}

export function useFinancialFetch<T extends HasPeriodAndYear>(
  endpoint: string,
  symbol: Ref<string>,
  period: Ref<FinancialPeriod>,
  stockCurrency: Ref<string> = ref(''),
) {
  const { formatCompact } = useFormatters()
  // 5 visible years (or 20 quarters); BE imports 6 and consumes the oldest internally
  // so YoY growth is populated even on the earliest visible row.
  const fetchLimit = computed(() => (period.value === 'quarter' ? 20 : 5))

  const { data, error, status, refresh } = useLazyAPI<T[]>(
    () =>
      `/stocks/${symbol.value}/${endpoint}?period=${period.value}&limit=${fetchLimit.value}`,
    { server: false },
  )

  const sorted = computed(() => [...(data.value ?? [])].reverse())

  function xLabel(statement: HasPeriodAndYear) {
    if (period.value === 'quarter')
      return `${statement.period} '${String(statement.fiscalYear).slice(-2)}`
    return String(statement.fiscalYear)
  }

  const currency = computed(() => {
    const first = sorted.value[0]
    if (first && 'reportedCurrency' in first && typeof (first as Record<string, unknown>).reportedCurrency === 'string') {
      return (first as Record<string, unknown>).reportedCurrency as string
    }
    return stockCurrency.value
  })

  const yearColumns = computed(() => {
    const labels = sorted.value.map(statement => xLabel(statement))
    return [
      { accessorKey: 'metric', header: 'Metric' },
      ...labels.map(year => ({ accessorKey: year, header: year })),
    ]
  })

  function buildTableRows(
    metrics: MetricDef<T>[],
  ): ComputedRef<FinancialTableRow[]> {
    return computed(() => {
      const labels = sorted.value.map(statement => xLabel(statement))

      return metrics.map(metric => {
        const row: FinancialTableRow = { metric: metric.label }
        const chartData: { year: string, value: number }[] = []
        const growths: Record<string, number> = {}
        const formatter
          = metric.format
            ?? ((value: number, cur: string) => formatCompact(value, cur))

        for (let i = 0; i < sorted.value.length; i++) {
          const value = metric.value(sorted.value[i]!)
          row[labels[i]!] = formatter(value, currency.value)
          chartData.push({ year: labels[i]!, value })
          if (metric.growth) {
            const g = metric.growth(sorted.value[i]!)
            if (g != null) growths[labels[i]!] = g
          }
        }

        row._chartData = chartData
        if (Object.keys(growths).length > 0) row._growths = growths
        if (metric.inverted) row._inverted = true
        return row
      })
    })
  }

  return {
    data,
    error,
    status,
    refresh,
    sorted,
    xLabel,
    currency,
    yearColumns,
    buildTableRows,
  }
}
