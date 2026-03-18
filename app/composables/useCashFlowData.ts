import type { CashFlowStatement } from '~/types/api-models'
import type { FinancialPeriod } from '~/types'

export function useCashFlowData(symbol: Ref<string>, period: Ref<FinancialPeriod>) {
  const { data, error, status, refresh, sorted, xLabel, yearColumns, buildTableRows }
    = useFinancialFetch<CashFlowStatement>('cash-flow-statements', symbol, period)

  const chartData = computed(() =>
    sorted.value.map(statement => ({
      year: xLabel(statement),
      operating: statement.netCashProvidedByOperatingActivities,
      investing: statement.netCashProvidedByInvestingActivities,
      financing: statement.netCashProvidedByFinancingActivities,
    })),
  )

  const tableData = buildTableRows([
    { label: 'Operating Cash Flow', value: statement => Number(statement.operatingCashFlow) },
    { label: 'Capital Expenditures', value: statement => Number(statement.capitalExpenditure) },
    { label: 'Free Cash Flow', value: statement => Number(statement.freeCashFlow) },
    {
      label: 'Investing Cash Flow',
      value: statement => Number(statement.netCashProvidedByInvestingActivities),
    },
    {
      label: 'Financing Cash Flow',
      value: statement => Number(statement.netCashProvidedByFinancingActivities),
    },
    { label: 'Dividends Paid', value: statement => Number(statement.commonDividendsPaid) },
    { label: 'Share Buybacks', value: statement => Number(statement.commonStockRepurchased) },
  ])

  return { data, error, status, refresh, chartData, tableData, yearColumns }
}
