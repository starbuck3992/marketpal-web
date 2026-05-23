import type { KeyMetrics, Ratios } from '~/types/api-models'
import type { FinancialPeriod, FinancialTableRow } from '~/types'
import type { MetricConfig, FormatType } from '~/config/keyMetricsConfig'

export function useKeyMetricsData(
  symbol: Ref<string>,
  period: Ref<FinancialPeriod>,
  stockCurrency: Ref<string> = ref(''),
) {
  const fiscalYearFrom = computed(() => new Date().getFullYear() - 5)

  const { data: metricsRaw, error: metricsError, status: metricsStatus, refresh: refreshMetrics } = useLazyAPI<KeyMetrics[]>(
    () => `/stocks/${symbol.value}/key-metrics?period=${period.value}&fiscalYearFrom=${fiscalYearFrom.value}`,
    { server: false },
  )
  const { data: ratiosRaw, error: ratiosError, status: ratiosStatus, refresh: refreshRatios } = useLazyAPI<Ratios[]>(
    () => `/stocks/${symbol.value}/ratios?period=${period.value}&fiscalYearFrom=${fiscalYearFrom.value}`,
    { server: false },
  )

  const status = computed(() => {
    if (metricsStatus.value === 'error' || ratiosStatus.value === 'error') return 'error' as const
    if (metricsStatus.value === 'pending' || ratiosStatus.value === 'pending') return 'pending' as const
    if (metricsStatus.value === 'idle' || ratiosStatus.value === 'idle') return 'idle' as const
    return 'success' as const
  })

  const error = computed(() => metricsError.value || ratiosError.value)
  const data = computed(() => metricsRaw.value || ratiosRaw.value)

  function refresh() {
    refreshMetrics()
    refreshRatios()
  }

  const sortedMetrics = computed(() => [...(metricsRaw.value ?? [])].reverse())
  const sortedRatios = computed(() => [...(ratiosRaw.value ?? [])].reverse())

  function xLabel(item: { period: string, fiscalYear: number }) {
    if (period.value === 'quarter')
      return `${item.period} '${String(item.fiscalYear).slice(-2)}`
    return String(item.fiscalYear)
  }

  const currency = computed(() => {
    const first = sortedMetrics.value[0] || sortedRatios.value[0]
    if (first && 'reportedCurrency' in first) {
      return (first as Record<string, unknown>).reportedCurrency as string
    }
    return stockCurrency.value
  })

  const yearColumns = computed(() => {
    const source = sortedMetrics.value.length > 0 ? sortedMetrics.value : sortedRatios.value
    const labels = source.map(item => xLabel(item))
    return [
      { accessorKey: 'metric', header: 'Metric' },
      ...labels.map(year => ({ accessorKey: year, header: year })),
    ]
  })

  function buildKeyMetricsTableRows(
    metricConfigs: MetricConfig[],
    metricsData: KeyMetrics[],
    ratiosData: Ratios[],
    xLabelFn: (item: { period: string, fiscalYear: number }) => string,
    formatters: {
      formatRatio: (v: number, d?: number) => string
      formatPercent: (v: number, d?: number) => string
      formatCompact: (v: number, cur?: string) => string
      formatDays: (v: number) => string
      formatPrice: (v: number, cur?: string) => string
    },
    currencyValue: string,
  ): FinancialTableRow[] {
    return metricConfigs.map(config => {
      const source = config.source === 'metrics' ? metricsData : ratiosData
      const labels = source.map(d => xLabelFn(d))
      const row: FinancialTableRow = { metric: config.label }
      const chartData: { year: string, value: number }[] = []
      const growths: Record<string, number> = {}

      for (let i = 0; i < source.length; i++) {
        const item = source[i]!
        const value = (item as unknown as Record<string, unknown>)[config.key] as number | null
        const numValue = value ?? 0

        // Format value based on type
        let formattedValue: string
        switch (config.format) {
          case 'ratio':
            formattedValue = formatters.formatRatio(numValue)
            break
          case 'pct':
            formattedValue = formatters.formatPercent(numValue * 100, 2)
            break
          case 'compact':
            formattedValue = formatters.formatCompact(numValue, currencyValue)
            break
          case 'days':
            formattedValue = formatters.formatDays(numValue)
            break
          case 'price':
            formattedValue = formatters.formatPrice(numValue, currencyValue)
            break
          default:
            formattedValue = String(numValue)
        }

        row[labels[i]!] = formattedValue
        chartData.push({ year: labels[i]!, value: numValue })

        // Add growth data
        const growthKey = `${String(config.key)}YoyGrowth`
        const growth = (item as unknown as Record<string, unknown>)[growthKey] as number | null
        if (growth != null) {
          growths[labels[i]!] = growth
        }
      }

      row._chartData = chartData
      if (Object.keys(growths).length > 0) {
        row._growths = growths
      }

      return row
    })
  }

  return {
    data,
    error,
    status,
    refresh,
    sortedMetrics,
    sortedRatios,
    xLabel,
    currency,
    yearColumns,
    buildTableRows: buildKeyMetricsTableRows,
  }
}
