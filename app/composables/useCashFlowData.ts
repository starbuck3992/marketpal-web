import type { CashFlowStatement } from '~/types/api-models'
import type { FinancialPeriod } from '~/types'

export function useCashFlowData(symbol: Ref<string>, period: Ref<FinancialPeriod>) {
  const { data, error, status, refresh, sorted, xLabel, yearColumns, buildTableRows }
    = useFinancialFetch<CashFlowStatement>('cash-flow-statements', symbol, period)

  const chartData = computed(() =>
    sorted.value.map(s => ({
      year: xLabel(s),
      operatingCF: s.operatingCashFlow,
      investingCF: s.netCashProvidedByInvestingActivities,
      financingCF: s.netCashProvidedByFinancingActivities,
      freeCashFlow: s.freeCashFlow,
      capex: s.capitalExpenditure,
      dividendsPaid: s.commonDividendsPaid,
      shareBuybacks: s.commonStockRepurchased,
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
