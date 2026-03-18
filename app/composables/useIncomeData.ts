import type { IncomeStatement } from '~/types/api-models'
import type { FinancialPeriod } from '~/types'

export function useIncomeData(symbol: Ref<string>, period: Ref<FinancialPeriod>) {
  const { data, error, status, refresh, sorted, xLabel, yearColumns, buildTableRows }
    = useFinancialFetch<IncomeStatement>('income-statements', symbol, period)

  const revenueChartData = computed(() =>
    sorted.value.map(statement => ({
      year: xLabel(statement),
      revenue: statement.revenue,
      netIncome: statement.netIncome,
    })),
  )

  const epsChartData = computed(() =>
    sorted.value.map(statement => ({ year: xLabel(statement), epsDiluted: statement.epsDiluted })),
  )

  const epsFormat = (value: number) => (value != null ? value.toFixed(2) : '--')
  const pctFormat = (value: number) => (value ? value.toFixed(1) + '%' : '--')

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
      format: value => epsFormat(value),
    },
    { label: 'EBITDA', value: statement => Number(statement.ebitda) },
    { label: 'Shares Outstanding', value: statement => Number(statement.weightedAverageShsOutDil) },
    { label: 'R&D Expense', value: statement => Number(statement.researchAndDevelopmentExpenses) },
  ])

  const marginChartData = computed(() =>
    sorted.value.map(statement => ({
      year: xLabel(statement),
      gross: statement.revenue ? (statement.grossProfit / statement.revenue) * 100 : 0,
      operating: statement.revenue ? (statement.operatingIncome / statement.revenue) * 100 : 0,
      net: statement.revenue ? (statement.netIncome / statement.revenue) * 100 : 0,
    })),
  )

  const marginsTableData = buildTableRows([
    {
      label: 'Gross Margin',
      value: statement =>
        statement.revenue ? (statement.grossProfit / statement.revenue) * 100 : 0,
      format: value => pctFormat(value),
    },
    {
      label: 'Operating Margin',
      value: statement =>
        statement.revenue ? (statement.operatingIncome / statement.revenue) * 100 : 0,
      format: value => pctFormat(value),
    },
    {
      label: 'Net Margin',
      value: statement => (statement.revenue ? (statement.netIncome / statement.revenue) * 100 : 0),
      format: value => pctFormat(value),
    },
  ])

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
    yearColumns,
  }
}
