import type { BalanceSheet, FinancialPeriod, FinancialTableRow } from '~/types/api-models'

export function useBalanceData(symbol: Ref<string>, period: Ref<FinancialPeriod>) {
  const { formatCompact } = useFormatters()
  const { data, error, status, refresh, sorted, xLabel, yearColumns }
    = useFinancialFetch<BalanceSheet>('balance-sheets', symbol, period)

  const balanceChartData = computed(() =>
    sorted.value.map(s => ({
      year: xLabel(s),
      totalAssets: s.totalAssets,
      totalLiabilities: s.totalLiabilities
    }))
  )

  const debtEquityChartData = computed(() =>
    sorted.value.map(s => ({
      year: xLabel(s),
      debtToEquity: s.totalStockholdersEquity
        ? Number((s.totalDebt / s.totalStockholdersEquity).toFixed(2))
        : 0
    }))
  )

  const tableData = computed(() => {
    const labels = sorted.value.map(s => xLabel(s))
    const currency = sorted.value[0]?.reportedCurrency ?? 'USD'

    const metrics: { label: string, field: keyof BalanceSheet }[] = [
      { label: 'Total Assets', field: 'totalAssets' },
      { label: 'Total Liabilities', field: 'totalLiabilities' },
      { label: 'Shareholder Equity', field: 'totalStockholdersEquity' },
      { label: 'Cash & Equivalents', field: 'cashAndCashEquivalents' },
      { label: 'Total Debt', field: 'totalDebt' },
      { label: 'Net Debt', field: 'netDebt' }
    ]

    const rows = metrics.map((m) => {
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

    const deRow: FinancialTableRow = { metric: 'Debt/Equity' }
    const deChart: { year: string, value: number }[] = []
    sorted.value.forEach((s, i) => {
      const ratio = s.totalStockholdersEquity ? s.totalDebt / s.totalStockholdersEquity : 0
      deRow[labels[i]!] = s.totalStockholdersEquity ? ratio.toFixed(2) : '--'
      deChart.push({ year: labels[i]!, value: ratio })
    })
    deRow._chartData = deChart
    rows.push(deRow)

    return rows
  })

  return {
    data,
    error,
    status,
    refresh,
    balanceChartData,
    debtEquityChartData,
    tableData,
    yearColumns
  }
}
