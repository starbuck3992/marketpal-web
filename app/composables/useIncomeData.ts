import type { IncomeStatement } from '~/types/api-models'
import type { FinancialPeriod } from '~/types'

export function useIncomeData(symbol: Ref<string>, period: Ref<FinancialPeriod>) {
  const { data, error, status, refresh, sorted, xLabel, yearColumns, buildTableRows }
    = useFinancialFetch<IncomeStatement>('income-statements', symbol, period)

  const chartData = computed(() =>
    sorted.value.map(s => ({
      year: xLabel(s),
      fiscalYear: s.fiscalYear,
      period: s.period,
      revenue: s.revenue,
      revenueGrowth: s.revenueYoyGrowth,
      costOfRevenue: s.costOfRevenue,
      costOfRevenueGrowth: s.costOfRevenueYoyGrowth,
      grossProfit: s.grossProfit,
      grossProfitGrowth: s.grossProfitYoyGrowth,
      operatingExpenses: s.operatingExpenses,
      operatingExpensesGrowth: s.operatingExpensesYoyGrowth,
      operatingIncome: s.operatingIncome,
      operatingIncomeGrowth: s.operatingIncomeYoyGrowth,
      netIncome: s.netIncome,
      netIncomeGrowth: s.netIncomeYoyGrowth,
      epsDiluted: s.epsDiluted,
      epsDilutedGrowth: s.epsDilutedYoyGrowth,
      ebitda: s.ebitda,
      ebitdaGrowth: s.ebitdaYoyGrowth,
      sharesOutstanding: s.weightedAverageShsOutDil,
      sharesOutstandingGrowth: s.weightedAverageShsOutDilYoyGrowth,
      rdExpense: s.researchAndDevelopmentExpenses,
      rdExpenseGrowth: s.researchAndDevelopmentExpensesYoyGrowth,
    })),
  )

  const { formatRatio } = useFormatters()

  const financialsTableData = buildTableRows([
    { label: 'Revenue', value: s => Number(s.revenue), growth: s => s.revenueYoyGrowth },
    {
      label: 'Cost of Revenue',
      value: s => Number(s.costOfRevenue),
      growth: s => s.costOfRevenueYoyGrowth,
      inverted: true,
    },
    { label: 'Gross Profit', value: s => Number(s.grossProfit), growth: s => s.grossProfitYoyGrowth },
    {
      label: 'Operating Expenses',
      value: s => Number(s.operatingExpenses),
      growth: s => s.operatingExpensesYoyGrowth,
    },
    { label: 'Operating Income', value: s => Number(s.operatingIncome), growth: s => s.operatingIncomeYoyGrowth },
    { label: 'Net Income', value: s => Number(s.netIncome), growth: s => s.netIncomeYoyGrowth },
    {
      label: 'EPS (Diluted)',
      value: s => Number(s.epsDiluted),
      growth: s => s.epsDilutedYoyGrowth,
      format: value => formatRatio(value),
    },
    { label: 'EBITDA', value: s => Number(s.ebitda), growth: s => s.ebitdaYoyGrowth },
    {
      label: 'Shares Outstanding',
      value: s => Number(s.weightedAverageShsOutDil),
      growth: s => s.weightedAverageShsOutDilYoyGrowth,
      inverted: true,
    },
    {
      label: 'R&D Expense',
      value: s => Number(s.researchAndDevelopmentExpenses),
      growth: s => s.researchAndDevelopmentExpensesYoyGrowth,
    },
  ])

  return {
    data,
    error,
    status,
    refresh,
    chartData,
    financialsTableData,
    yearColumns,
  }
}
