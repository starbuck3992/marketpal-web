import type { IncomeStatement } from '~/types/api-models'
import type { FinancialPeriod } from '~/types'

function margin(numerator: number, denominator: number): number {
  return denominator ? (numerator / denominator) * 100 : 0
}

export function useIncomeData(symbol: Ref<string>, period: Ref<FinancialPeriod>) {
  const { data, error, status, refresh, sorted, xLabel, yearColumns, buildTableRows }
    = useFinancialFetch<IncomeStatement>('income-statements', symbol, period)

  const chartData = computed(() =>
    sorted.value.map(s => ({
      year: xLabel(s),
      fiscalYear: s.fiscalYear,
      period: s.period,
      revenue: s.revenue,
      costOfRevenue: s.costOfRevenue,
      grossProfit: s.grossProfit,
      operatingExpenses: s.operatingExpenses,
      operatingIncome: s.operatingIncome,
      netIncome: s.netIncome,
      epsDiluted: s.epsDiluted,
      ebitda: s.ebitda,
      sharesOutstanding: s.weightedAverageShsOutDil,
      rdExpense: s.researchAndDevelopmentExpenses,
    })),
  )

  const { formatRatio, formatPercent } = useFormatters()

  const financialsTableData = buildTableRows([
    { label: 'Revenue', value: statement => Number(statement.revenue) },
    { label: 'Cost of Revenue', value: statement => Number(statement.costOfRevenue) },
    { label: 'Gross Profit', value: statement => Number(statement.grossProfit) },
    { label: 'Operating Expenses', value: statement => Number(statement.operatingExpenses) },
    { label: 'Operating Income', value: statement => Number(statement.operatingIncome) },
    { label: 'Net Income', value: statement => Number(statement.netIncome) },
    {
      label: 'EPS (Diluted)',
      value: statement => Number(statement.epsDiluted),
      format: value => formatRatio(value),
    },
    { label: 'EBITDA', value: statement => Number(statement.ebitda) },
    { label: 'Shares Outstanding', value: statement => Number(statement.weightedAverageShsOutDil) },
    { label: 'R&D Expense', value: statement => Number(statement.researchAndDevelopmentExpenses) },
  ])

  const marginChartData = computed(() =>
    sorted.value.map(statement => ({
      year: xLabel(statement),
      gross: margin(statement.grossProfit, statement.revenue),
      operating: margin(statement.operatingIncome, statement.revenue),
      net: margin(statement.netIncome, statement.revenue),
    })),
  )

  const marginsTableData = buildTableRows([
    {
      label: 'Gross Margin',
      value: statement => margin(statement.grossProfit, statement.revenue),
      format: value => formatPercent(value),
    },
    {
      label: 'Operating Margin',
      value: statement => margin(statement.operatingIncome, statement.revenue),
      format: value => formatPercent(value),
    },
    {
      label: 'Net Margin',
      value: statement => margin(statement.netIncome, statement.revenue),
      format: value => formatPercent(value),
    },
  ])

  return {
    data,
    error,
    status,
    refresh,
    chartData,
    financialsTableData,
    marginChartData,
    marginsTableData,
    yearColumns,
  }
}
