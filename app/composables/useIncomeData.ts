import type { IncomeStatement, FinancialPeriod, FinancialTableRow } from '~/types/api-models'

export function useIncomeData(symbol: Ref<string>, period: Ref<FinancialPeriod>) {
  const { formatCompact } = useFormatters()
  const { data, error, status, refresh, sorted, xLabel, yearColumns }
    = useFinancialFetch<IncomeStatement>('income-statements', symbol, period)

  const revenueChartData = computed(() =>
    sorted.value.map(s => ({ year: xLabel(s), revenue: s.revenue, netIncome: s.netIncome }))
  )

  const epsChartData = computed(() =>
    sorted.value.map(s => ({ year: xLabel(s), epsDiluted: s.epsDiluted }))
  )

  const financialsTableData = computed(() => {
    const labels = sorted.value.map(s => xLabel(s))
    const currency = sorted.value[0]?.reportedCurrency ?? 'USD'

    const metrics = [
      { label: 'Revenue', field: 'revenue' as const },
      { label: 'Cost of Revenue', field: 'costOfRevenue' as const },
      { label: 'Gross Profit', field: 'grossProfit' as const },
      { label: 'Operating Expenses', field: 'operatingExpenses' as const },
      { label: 'Operating Income', field: 'operatingIncome' as const },
      { label: 'Net Income', field: 'netIncome' as const },
      { label: 'EPS (Diluted)', field: 'epsDiluted' as const },
      { label: 'EBITDA', field: 'ebitda' as const },
      { label: 'Shares Outstanding', field: 'weightedAverageShsOutDil' as const },
      { label: 'R&D Expense', field: 'researchAndDevelopmentExpenses' as const }
    ] as const

    return metrics.map((m) => {
      const row: FinancialTableRow = { metric: m.label }
      const chartData: { year: string, value: number }[] = []
      sorted.value.forEach((s, i) => {
        const val = Number(s[m.field])
        row[labels[i]!]
          = m.field === 'epsDiluted'
            ? val != null
              ? val.toFixed(2)
              : '--'
            : formatCompact(val, currency)
        chartData.push({ year: labels[i]!, value: val })
      })
      row._chartData = chartData
      return row
    })
  })

  const marginChartData = computed(() =>
    sorted.value.map(s => ({
      year: xLabel(s),
      gross: s.revenue ? (s.grossProfit / s.revenue) * 100 : 0,
      operating: s.revenue ? (s.operatingIncome / s.revenue) * 100 : 0,
      net: s.revenue ? (s.netIncome / s.revenue) * 100 : 0
    }))
  )

  const marginsTableData = computed(() => {
    const labels = sorted.value.map(s => xLabel(s))
    const marginMetrics = [
      { label: 'Gross Margin', num: 'grossProfit' as const },
      { label: 'Operating Margin', num: 'operatingIncome' as const },
      { label: 'Net Margin', num: 'netIncome' as const }
    ]

    return marginMetrics.map((m) => {
      const row: FinancialTableRow = { metric: m.label }
      const chartData: { year: string, value: number }[] = []
      sorted.value.forEach((s, i) => {
        const num = Number(s[m.num])
        const den = Number(s.revenue)
        const pct = den ? (num / den) * 100 : 0
        row[labels[i]!] = den ? pct.toFixed(1) + '%' : '--'
        chartData.push({ year: labels[i]!, value: pct })
      })
      row._chartData = chartData
      return row
    })
  })

  return {
    data,
    error,
    status,
    refresh,
    revenueChartData,
    epsChartData,
    financialsTableData,
    marginChartData,
    marginsTableData,
    yearColumns
  }
}
