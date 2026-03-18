import type { BalanceSheet } from '~/types/api-models'
import type { FinancialPeriod } from '~/types'

export function useBalanceData(symbol: Ref<string>, period: Ref<FinancialPeriod>) {
  const { data, error, status, refresh, sorted, xLabel, yearColumns, buildTableRows }
    = useFinancialFetch<BalanceSheet>('balance-sheets', symbol, period)

  const balanceChartData = computed(() =>
    sorted.value.map(statement => ({
      year: xLabel(statement),
      totalAssets: statement.totalAssets,
      totalLiabilities: statement.totalLiabilities,
    })),
  )

  const debtEquityChartData = computed(() =>
    sorted.value.map(statement => ({
      year: xLabel(statement),
      debtToEquity: statement.totalStockholdersEquity
        ? Math.round((statement.totalDebt / statement.totalStockholdersEquity) * 100) / 100
        : 0,
    })),
  )

  const ratioFormat = (value: number) => (value ? value.toFixed(2) : '--')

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
      format: (value: number) => ratioFormat(value),
    },
  ])

  return {
    data,
    error,
    status,
    refresh,
    balanceChartData,
    debtEquityChartData,
    tableData,
    yearColumns,
  }
}
