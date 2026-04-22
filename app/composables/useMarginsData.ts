import type { Ratios } from '~/types/api-models'
import type { FinancialPeriod } from '~/types'

export function useMarginsData(symbol: Ref<string>, period: Ref<FinancialPeriod>) {
  const { data, error, status, refresh, sorted, xLabel, yearColumns, buildTableRows }
    = useFinancialFetch<Ratios>('ratios', symbol, period)

  const { formatPercent } = useFormatters()

  const chartData = computed(() =>
    sorted.value.map(r => ({
      year: xLabel(r),
      gross: r.grossProfitMargin != null ? r.grossProfitMargin * 100 : 0,
      grossGrowth: r.grossProfitMarginYoyGrowth,
      operating: r.operatingProfitMargin != null ? r.operatingProfitMargin * 100 : 0,
      operatingGrowth: r.operatingProfitMarginYoyGrowth,
      net: r.netProfitMargin != null ? r.netProfitMargin * 100 : 0,
      netGrowth: r.netProfitMarginYoyGrowth,
    })),
  )

  const tableData = buildTableRows([
    {
      label: 'Gross Margin',
      value: r => Number(r.grossProfitMargin ?? 0) * 100,
      growth: r => r.grossProfitMarginYoyGrowth,
      format: v => formatPercent(v),
    },
    {
      label: 'Operating Margin',
      value: r => Number(r.operatingProfitMargin ?? 0) * 100,
      growth: r => r.operatingProfitMarginYoyGrowth,
      format: v => formatPercent(v),
    },
    {
      label: 'Net Margin',
      value: r => Number(r.netProfitMargin ?? 0) * 100,
      growth: r => r.netProfitMarginYoyGrowth,
      format: v => formatPercent(v),
    },
  ])

  return {
    data,
    error,
    status,
    refresh,
    chartData,
    tableData,
    yearColumns,
  }
}
