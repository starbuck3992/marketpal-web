import type { BalanceSheet } from '~/types/api-models'
import type { FinancialPeriod } from '~/types'

export function useBalanceData(symbol: Ref<string>, period: Ref<FinancialPeriod>) {
  const { data, error, status, refresh, sorted, xLabel, yearColumns, buildTableRows }
    = useFinancialFetch<BalanceSheet>('balance-sheets', symbol, period)

  const chartData = computed(() =>
    sorted.value.map(s => ({
      year: xLabel(s),
      totalAssets: s.totalAssets,
      totalLiabilities: s.totalLiabilities,
      shareholderEquity: s.totalStockholdersEquity,
      cashAndEquivalents: s.cashAndCashEquivalents,
      totalDebt: s.totalDebt,
      netDebt: s.netDebt,
      debtToEquity: s.totalStockholdersEquity
        ? Math.round((s.totalDebt / s.totalStockholdersEquity) * 100) / 100
        : 0,
    })),
  )

  const { formatRatio } = useFormatters()

  const tableData = buildTableRows([
    { label: 'Total Assets', value: statement => Number(statement.totalAssets) },
    { label: 'Total Liabilities', value: statement => Number(statement.totalLiabilities) },
    { label: 'Shareholder Equity', value: statement => Number(statement.totalStockholdersEquity) },
    { label: 'Cash & Equivalents', value: statement => Number(statement.cashAndCashEquivalents) },
    { label: 'Total Debt', value: statement => Number(statement.totalDebt) },
    { label: 'Net Debt', value: statement => Number(statement.netDebt) },
    {
      label: 'Debt/Equity',
      value: statement =>
        statement.totalStockholdersEquity
          ? statement.totalDebt / statement.totalStockholdersEquity
          : 0,
      format: (value: number) => formatRatio(value),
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
