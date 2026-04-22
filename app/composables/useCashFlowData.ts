import type { CashFlowStatement } from '~/types/api-models'
import type { FinancialPeriod } from '~/types'

export function useCashFlowData(symbol: Ref<string>, period: Ref<FinancialPeriod>) {
  const { data, error, status, refresh, sorted, xLabel, yearColumns, buildTableRows }
    = useFinancialFetch<CashFlowStatement>('cash-flow-statements', symbol, period)

  const chartData = computed(() =>
    sorted.value.map(s => ({
      year: xLabel(s),
      operatingCF: s.operatingCashFlow,
      operatingCFGrowth: s.operatingCashFlowYoyGrowth,
      investingCF: s.netCashProvidedByInvestingActivities,
      investingCFGrowth: s.netCashProvidedByInvestingActivitiesYoyGrowth,
      financingCF: s.netCashProvidedByFinancingActivities,
      financingCFGrowth: s.netCashProvidedByFinancingActivitiesYoyGrowth,
      freeCashFlow: s.freeCashFlow,
      freeCashFlowGrowth: s.freeCashFlowYoyGrowth,
      capex: s.capitalExpenditure,
      capexGrowth: s.capitalExpenditureYoyGrowth,
      dividendsPaid: s.commonDividendsPaid,
      dividendsPaidGrowth: s.commonDividendsPaidYoyGrowth,
      shareBuybacks: s.commonStockRepurchased,
      shareBuybacksGrowth: s.commonStockRepurchasedYoyGrowth,
    })),
  )

  const tableData = buildTableRows([
    {
      label: 'Operating Cash Flow',
      value: s => Number(s.operatingCashFlow),
      growth: s => s.operatingCashFlowYoyGrowth,
    },
    {
      label: 'Capital Expenditures',
      value: s => Number(s.capitalExpenditure),
      growth: s => s.capitalExpenditureYoyGrowth,
    },
    { label: 'Free Cash Flow', value: s => Number(s.freeCashFlow), growth: s => s.freeCashFlowYoyGrowth },
    {
      label: 'Investing Cash Flow',
      value: s => Number(s.netCashProvidedByInvestingActivities),
      growth: s => s.netCashProvidedByInvestingActivitiesYoyGrowth,
    },
    {
      label: 'Financing Cash Flow',
      value: s => Number(s.netCashProvidedByFinancingActivities),
      growth: s => s.netCashProvidedByFinancingActivitiesYoyGrowth,
    },
    {
      label: 'Dividends Paid',
      value: s => Number(s.commonDividendsPaid),
      growth: s => s.commonDividendsPaidYoyGrowth,
    },
    {
      label: 'Share Buybacks',
      value: s => Number(s.commonStockRepurchased),
      growth: s => s.commonStockRepurchasedYoyGrowth,
    },
  ])

  return { data, error, status, refresh, chartData, tableData, yearColumns }
}
