import type { CashFlowStatement, FinancialPeriod, FinancialTableRow } from '~/types/api-models'

export function useCashFlowData(symbol: Ref<string>, period: Ref<FinancialPeriod>) {
  const { formatCompact } = useFormatters()
  const { data, error, status, refresh, sorted, xLabel, yearColumns }
    = useFinancialFetch<CashFlowStatement>('cash-flow-statements', symbol, period)

  const chartData = computed(() =>
    sorted.value.map(s => ({
      year: xLabel(s),
      operating: s.netCashProvidedByOperatingActivities,
      investing: s.netCashProvidedByInvestingActivities,
      financing: s.netCashProvidedByFinancingActivities
    }))
  )

  const tableData = computed(() => {
    const labels = sorted.value.map(s => xLabel(s))
    const currency = sorted.value[0]?.reportedCurrency ?? 'USD'

    const metrics: { label: string, field: keyof CashFlowStatement }[] = [
      { label: 'Operating Cash Flow', field: 'operatingCashFlow' },
      { label: 'Capital Expenditures', field: 'capitalExpenditure' },
      { label: 'Free Cash Flow', field: 'freeCashFlow' },
      { label: 'Investing Cash Flow', field: 'netCashProvidedByInvestingActivities' },
      { label: 'Financing Cash Flow', field: 'netCashProvidedByFinancingActivities' },
      { label: 'Dividends Paid', field: 'commonDividendsPaid' },
      { label: 'Share Buybacks', field: 'commonStockRepurchased' }
    ]

    return metrics.map((m) => {
      const row: FinancialTableRow = { metric: m.label }
      const chartData: { year: string, value: number }[] = []
      sorted.value.forEach((s, i) => {
        const val = Number(s[m.field])
        row[labels[i]!] = formatCompact(val, currency)
        chartData.push({ year: labels[i]!, value: val })
      })
      row._chartData = chartData
      return row
    })
  })

  return { data, error, status, refresh, chartData, tableData, yearColumns }
}
