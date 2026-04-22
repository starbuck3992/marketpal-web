import type { BalanceSheet } from '~/types/api-models'
import type { FinancialPeriod } from '~/types'

export function useBalanceData(symbol: Ref<string>, period: Ref<FinancialPeriod>) {
  const { data, error, status, refresh, sorted, xLabel, yearColumns, buildTableRows }
    = useFinancialFetch<BalanceSheet>('balance-sheets', symbol, period)

  const chartData = computed(() =>
    sorted.value.map(s => ({
      year: xLabel(s),
      totalAssets: s.totalAssets,
      totalAssetsGrowth: s.totalAssetsYoyGrowth,
      totalLiabilities: s.totalLiabilities,
      totalLiabilitiesGrowth: s.totalLiabilitiesYoyGrowth,
      shareholderEquity: s.totalStockholdersEquity,
      shareholderEquityGrowth: s.totalStockholdersEquityYoyGrowth,
      cashAndEquivalents: s.cashAndCashEquivalents,
      cashAndEquivalentsGrowth: s.cashAndCashEquivalentsYoyGrowth,
      totalDebt: s.totalDebt,
      totalDebtGrowth: s.totalDebtYoyGrowth,
      netDebt: s.netDebt,
      netDebtGrowth: s.netDebtYoyGrowth,
      debtToEquity: s.totalStockholdersEquity
        ? s.totalDebt / s.totalStockholdersEquity
        : 0,
    })),
  )

  const { formatRatio } = useFormatters()

  const tableData = buildTableRows([
    { label: 'Total Assets', value: s => Number(s.totalAssets), growth: s => s.totalAssetsYoyGrowth },
    {
      label: 'Total Liabilities',
      value: s => Number(s.totalLiabilities),
      growth: s => s.totalLiabilitiesYoyGrowth,
      inverted: true,
    },
    {
      label: 'Shareholder Equity',
      value: s => Number(s.totalStockholdersEquity),
      growth: s => s.totalStockholdersEquityYoyGrowth,
    },
    {
      label: 'Cash & Equivalents',
      value: s => Number(s.cashAndCashEquivalents),
      growth: s => s.cashAndCashEquivalentsYoyGrowth,
    },
    {
      label: 'Total Debt',
      value: s => Number(s.totalDebt),
      growth: s => s.totalDebtYoyGrowth,
      inverted: true,
    },
    {
      label: 'Net Debt',
      value: s => Number(s.netDebt),
      growth: s => s.netDebtYoyGrowth,
      inverted: true,
    },
    {
      label: 'Debt/Equity',
      value: s => s.totalStockholdersEquity ? s.totalDebt / s.totalStockholdersEquity : 0,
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
